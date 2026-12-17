-- ============================================================
--  الجري · Aljary — إعداد الأونلاين على Supabase
--  الصق هذا الملف كاملاً في: SQL Editor ← New query ← Run
--  (يمكن تشغيله أكثر من مرة بأمان)
-- ============================================================

-- 1) الجداول ---------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  username    text not null,
  gender      text not null default 'm' check (gender in ('m','f')),
  avatar      int  not null default 0 check (avatar between 0 and 63),
  created_at  timestamptz not null default now(),
  constraint username_len check (char_length(username) between 3 and 20)
);
create unique index if not exists profiles_username_ci on public.profiles (lower(username));

create table if not exists public.daily (
  user_id uuid not null references public.profiles(id) on delete cascade,
  day     date not null,
  km      numeric(6,2) not null check (km > 0 and km <= 100),
  min     int  not null default 0 check (min >= 0 and min <= 1440),
  primary key (user_id, day)
);
create index if not exists daily_day_idx on public.daily (day);

-- 2) الأمان: لا وصول مباشر للجداول، كل شيء عبر الدوال ---------
alter table public.profiles enable row level security;
alter table public.daily    enable row level security;
revoke all on public.profiles from anon, authenticated;
revoke all on public.daily    from anon, authenticated;

-- 3) الدوال ----------------------------------------------------

-- الانضمام للوحة الصدارة (أو تحديث الاسم/الصورة)
create or replace function public.join_leaderboard(p_name text, p_gender text, p_avatar int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); nm text := btrim(coalesce(p_name,''));
begin
  if uid is null then return jsonb_build_object('ok',false,'error','auth'); end if;
  if char_length(nm) < 3 or char_length(nm) > 20 then return jsonb_build_object('ok',false,'error','name_len'); end if;
  if nm ~ '[<>"''&]' then return jsonb_build_object('ok',false,'error','name_chars'); end if;
  if p_gender not in ('m','f') then p_gender := 'm'; end if;
  begin
    insert into profiles(id, username, gender, avatar)
    values (uid, nm, p_gender, greatest(0, least(63, coalesce(p_avatar,0))))
    on conflict (id) do update set username = excluded.username, gender = excluded.gender, avatar = excluded.avatar;
  exception when unique_violation then
    return jsonb_build_object('ok',false,'error','name_taken');
  end;
  return jsonb_build_object('ok',true);
end $$;

-- ملفي الشخصي
create or replace function public.my_profile()
returns jsonb language sql security definer set search_path = public stable as $$
  select coalesce((select jsonb_build_object('username',username,'gender',gender,'avatar',avatar) from profiles where id = auth.uid()), 'null'::jsonb)
$$;

-- مزامنة آخر الأيام: [{d:"2026-12-15", km:5.2, m:34}, ...]
-- km = 0 يعني حذف اليوم. يتم رفض القيم غير المنطقية (سرعة أعلى من ~24 كم/س، أو يوم قديم/مستقبلي).
create or replace function public.sync_days(p_days jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); it jsonb; d date; k numeric; m int; ok_n int := 0; bad_n int := 0;
begin
  if uid is null then return jsonb_build_object('ok',false,'error','auth'); end if;
  if not exists (select 1 from profiles where id = uid) then return jsonb_build_object('ok',false,'error','no_profile'); end if;
  if jsonb_typeof(p_days) <> 'array' or jsonb_array_length(p_days) > 60 then return jsonb_build_object('ok',false,'error','bad_input'); end if;
  for it in select * from jsonb_array_elements(p_days) loop
    begin
      d := (it->>'d')::date; k := round((it->>'km')::numeric, 2); m := coalesce((it->>'m')::int, 0);
    exception when others then bad_n := bad_n + 1; continue;
    end;
    if d < current_date - 40 or d > current_date + 1 then bad_n := bad_n + 1; continue; end if;
    if k <= 0 then delete from daily where user_id = uid and day = d; ok_n := ok_n + 1; continue; end if;
    if k > 100 or m < 0 or m > 1440 then bad_n := bad_n + 1; continue; end if;
    if m > 0 and (m::numeric / k) < 2.5 then bad_n := bad_n + 1; continue; end if;   -- أسرع من 2:30 د/كم مرفوض
    if m = 0 and k > 15 then bad_n := bad_n + 1; continue; end if;                     -- بدون وقت: حتى 15 كم فقط
    insert into daily(user_id, day, km, min) values (uid, d, k, m)
    on conflict (user_id, day) do update set km = excluded.km, min = excluded.min;
    ok_n := ok_n + 1;
  end loop;
  return jsonb_build_object('ok',true,'accepted',ok_n,'rejected',bad_n);
end $$;

-- لوحة الصدارة: p_period = week | month | all ، p_gender = all | m | f
-- الأسبوع يبدأ من السبت (بتوقيت UTC).
create or replace function public.get_leaderboard(p_period text default 'week', p_gender text default 'all', p_limit int default 50)
returns table(rank bigint, username text, gender text, avatar int, km numeric, days bigint, total_km numeric, is_me boolean)
language plpgsql security definer set search_path = public stable as $$
declare since date;
begin
  since := case p_period
    when 'week'  then current_date - ((extract(dow from current_date)::int + 1) % 7)
    when 'month' then date_trunc('month', current_date)::date
    else date '1970-01-01' end;
  return query
  with agg as (
    select p.id, p.username, p.gender, p.avatar,
           coalesce(sum(d.km) filter (where d.day >= since), 0)::numeric as pkm,
           count(*) filter (where d.day >= since) as pdays,
           coalesce(sum(d.km), 0)::numeric as tkm
    from profiles p left join daily d on d.user_id = p.id
    where (p_gender = 'all' or p.gender = p_gender)
    group by p.id
  )
  select (row_number() over (order by a.pkm desc, a.tkm desc, a.username))::bigint,
         a.username, a.gender, a.avatar, a.pkm, a.pdays, a.tkm, (a.id = auth.uid())
  from agg a where a.pkm > 0
  order by 1
  limit greatest(1, least(coalesce(p_limit,50), 100));
end $$;

-- ترتيبي أنا (حتى لو لم أكن ضمن أول 50)
create or replace function public.get_my_rank(p_period text default 'week', p_gender text default 'all')
returns table(rank bigint, km numeric, total_km numeric, players bigint)
language plpgsql security definer set search_path = public stable as $$
declare since date;
begin
  since := case p_period
    when 'week'  then current_date - ((extract(dow from current_date)::int + 1) % 7)
    when 'month' then date_trunc('month', current_date)::date
    else date '1970-01-01' end;
  return query
  with agg as (
    select p.id, coalesce(sum(d.km) filter (where d.day >= since), 0)::numeric as pkm, coalesce(sum(d.km),0)::numeric as tkm
    from profiles p left join daily d on d.user_id = p.id
    where (p_gender = 'all' or p.gender = p_gender) group by p.id
  ), ranked as (
    select id, pkm, tkm, (rank() over (order by pkm desc))::bigint as rk from agg where pkm > 0
  )
  select r.rk, r.pkm, r.tkm, (select count(*) from ranked)::bigint from ranked r where r.id = auth.uid();
end $$;

-- مغادرة اللوحة وحذف بياناتي الأونلاين
create or replace function public.leave_leaderboard()
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return jsonb_build_object('ok',false,'error','auth'); end if;
  delete from profiles where id = auth.uid();
  return jsonb_build_object('ok',true);
end $$;

-- 4) الصلاحيات -------------------------------------------------
revoke all on function public.join_leaderboard(text,text,int)     from public, anon;
revoke all on function public.my_profile()                        from public, anon;
revoke all on function public.sync_days(jsonb)                    from public, anon;
revoke all on function public.leave_leaderboard()                 from public, anon;
revoke all on function public.get_leaderboard(text,text,int)      from public;
revoke all on function public.get_my_rank(text,text)              from public, anon;

grant execute on function public.join_leaderboard(text,text,int)  to authenticated;
grant execute on function public.my_profile()                     to authenticated;
grant execute on function public.sync_days(jsonb)                 to authenticated;
grant execute on function public.leave_leaderboard()              to authenticated;
grant execute on function public.get_my_rank(text,text)           to authenticated;
grant execute on function public.get_leaderboard(text,text,int)   to anon, authenticated;   -- مشاهدة اللوحة متاحة للجميع
