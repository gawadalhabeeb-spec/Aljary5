'use strict';
/* ============ online: Supabase (auth + leaderboard) with no SDK, plus a local demo mode ============ */
const SB={
  cfg:window.ALJARY_CONFIG||{},
  get on(){return !!(this.cfg.SUPABASE_URL&&this.cfg.SUPABASE_ANON_KEY)},
  base(){return String(this.cfg.SUPABASE_URL).replace(/\/+$/,'')}
};
const onl=()=>U&&U.online;
const signedIn=()=>!!(SB.on&&onl()&&onl().refresh);
const inBoard=()=>signedIn()&&!!onl().joined;

function sbMsg(e){
  const m=String((e&&(e.msg||e.error_description||e.message||e.error))||e||'').toLowerCase();
  if(e&&e.net)return tr('لا يوجد اتصال بالإنترنت. حاول مرة أخرى.','No internet connection. Please try again.');
  if(m.indexOf('invalid login')>=0||m.indexOf('invalid_credentials')>=0)return tr('البريد أو كلمة المرور غير صحيحة.','Wrong email or password.');
  if(m.indexOf('already')>=0&&(m.indexOf('registered')>=0||m.indexOf('exists')>=0))return tr('هذا البريد مسجّل مسبقاً. سجّل الدخول بدلاً من ذلك.','This email is already registered. Sign in instead.');
  if(m.indexOf('password')>=0)return tr('كلمة المرور ضعيفة أو قصيرة (6 أحرف على الأقل).','Password is too weak or short (at least 6 characters).');
  if(m.indexOf('not confirmed')>=0||m.indexOf('confirm')>=0)return tr('أكّد بريدك من الرسالة التي وصلتك ثم سجّل الدخول.','Confirm your email from the message we sent, then sign in.');
  if(m.indexOf('rate')>=0||m.indexOf('too many')>=0)return tr('محاولات كثيرة. انتظر دقيقة ثم أعد المحاولة.','Too many attempts. Wait a minute and try again.');
  if(m.indexOf('email')>=0)return tr('اكتب بريداً إلكترونياً صحيحاً.','Enter a valid email address.');
  if(m==='name_taken')return tr('هذا الاسم مستعمل. اختر اسماً آخر.','That name is taken. Pick another one.');
  if(m==='name_len')return tr('الاسم من 3 إلى 20 حرفاً.','The name must be 3–20 characters.');
  if(m==='name_chars')return tr('الاسم يحتوي رموزاً غير مسموحة.','The name has characters that are not allowed.');
  return tr('حدث خطأ غير متوقع. حاول لاحقاً.','Something went wrong. Please try again later.');
}

async function sbFetch(path,opt){
  opt=opt||{};const ctl=typeof AbortController!=='undefined'?new AbortController():null;
  const to=setTimeout(()=>ctl&&ctl.abort(),15000);let r;
  try{r=await fetch(SB.base()+path,{method:opt.method||'POST',headers:Object.assign({'apikey':SB.cfg.SUPABASE_ANON_KEY,'Content-Type':'application/json'},opt.headers||{}),body:opt.body?JSON.stringify(opt.body):undefined,signal:ctl?ctl.signal:undefined})}
  catch(e){clearTimeout(to);throw{net:true}}
  clearTimeout(to);
  let j=null;try{j=await r.json()}catch(e){}
  if(!r.ok)throw Object.assign({status:r.status},j||{});
  return j;
}
function storeSession(j,email){
  const o=U.online=Object.assign(U.online||{},{email:email||(U.online&&U.online.email),uid:j.user&&j.user.id,access:j.access_token,refresh:j.refresh_token,exp:j.expires_at||(Math.floor(Date.now()/1000)+(j.expires_in||3600))});
  save();return o;
}
async function sbSignUp(email,pw){
  const j=await sbFetch('/auth/v1/signup',{body:{email:email,password:pw}});
  if(j&&j.access_token){storeSession(j,email);return{ok:true}}
  return{ok:true,confirm:true};
}
async function sbSignIn(email,pw){
  const j=await sbFetch('/auth/v1/token?grant_type=password',{body:{email:email,password:pw}});
  storeSession(j,email);return{ok:true};
}
async function sbToken(){
  const o=onl();if(!SB.on||!o||!o.refresh)return null;
  if(o.exp&&o.exp>Math.floor(Date.now()/1000)+60)return o.access;
  try{const j=await sbFetch('/auth/v1/token?grant_type=refresh_token',{body:{refresh_token:o.refresh}});storeSession(j);return U.online.access}
  catch(e){if(e&&!e.net&&(e.status===400||e.status===401||e.status===403)){U.online=Object.assign({},o,{access:null,refresh:null,joined:false});save()}return null}
}
async function sbRpc(name,args,needAuth){
  let tok=null;
  if(needAuth){tok=await sbToken();if(!tok)throw{msg:'auth'}}
  return sbFetch('/rest/v1/rpc/'+name,{body:args||{},headers:{'Authorization':'Bearer '+(tok||SB.cfg.SUPABASE_ANON_KEY)}});
}
async function sbJoin(name){
  const p=U.prof||{},av=p.av?avCode(p.av.s,p.av.c):0;
  const j=await sbRpc('join_leaderboard',{p_name:name,p_gender:p.g||'m',p_avatar:av},true);
  if(!j||!j.ok)throw{msg:(j&&j.error)||'x'};
  U.online.joined=true;U.online.name=name;save();return true;
}
async function sbRestoreProfile(){
  const j=await sbRpc('my_profile',{},true);
  if(j&&j.username){U.online.joined=true;U.online.name=j.username;save();return true}
  U.online.joined=false;save();return false;
}
function syncPayload(){
  const a=[];for(let i=0;i<=36;i++){const k=addK(tk(),-i),e=U.days[k],km=e&&e.done?(+e.km||0):0;a.push({d:k,km:km>0?r2(km):0,m:km>0?Math.round(+e.min||0):0})}
  return a;
}
let _syncT=null,_syncing=false;
function syncSoon(){clearTimeout(_syncT);_syncT=setTimeout(()=>{sbSync().catch(()=>{})},1500)}
async function sbSync(){
  if(!inBoard()||_syncing)return null;_syncing=true;
  try{const j=await sbRpc('sync_days',{p_days:syncPayload()},true);if(j&&j.ok){U.online.lastSync=Date.now();U.online.rejected=j.rejected||0;save()}return j}
  finally{_syncing=false}
}
async function sbLeave(){await sbRpc('leave_leaderboard',{},true);U.online.joined=false;save()}
function sbSignOut(){U.online=null;save()}

/* ---------- leaderboard data ---------- */
const DEMO_BOTS=[['ياسر','m',3,1],['ليلى','f',12,1.15],['Omar','m',17,.9],['نور','f',20,.8],['خالد','m',6,.7],['Lina','f',29,.62],['Yazan','m',9,.55],['رما','f',33,.48],['فادي','m',2,.4],['Hiba','f',41,.33],['Tarek','m',26,.27],['سارة','f',14,.2]];
function demoRows(period,gender){
  const base=period==='week'?44:period==='month'?170:1250;
  let rows=DEMO_BOTS.filter(b=>b[0]!==U.name).map(b=>({username:b[0],gender:b[1],avatar:b[2],km:r1(base*b[3]),days:Math.max(1,Math.round((period==='week'?6:period==='month'?22:200)*b[3])),total_km:r1(1250*b[3]),is_me:false}));
  const f=periodRange(period);const me=rangeStats(f.from,f.to),g=(U.prof&&U.prof.g)||'m';
  if(me.km>0)rows.push({username:U.name,gender:g,avatar:U.prof&&U.prof.av?avCode(U.prof.av.s,U.prof.av.c):0,km:r1(me.km),days:me.runs,total_km:r1(totalKm()),is_me:true});
  if(gender!=='all')rows=rows.filter(r=>r.gender===gender);
  rows.sort((a,b)=>b.km-a.km);rows.forEach((r,i)=>r.rank=i+1);return rows;
}
function periodRange(p){
  if(p==='week')return{from:dk(wkStart(new Date())),to:tk()};
  if(p==='month'){const d=new Date();d.setDate(1);return{from:dk(d),to:tk()}}
  return{from:'1970-01-01',to:tk()};
}
async function getBoard(period,gender){
  if(!SB.on){const rows=demoRows(period,gender);return{demo:true,rows:rows,me:rows.find(r=>r.is_me)||null,players:rows.length}}
  const ck='aj_lb_'+period+gender;
  try{
    if(inBoard())await sbSync().catch(()=>{});
    const rows=await sbRpc('get_leaderboard',{p_period:period,p_gender:gender,p_limit:50},signedIn());
    rows.forEach(r=>{r.km=+r.km;r.total_km=+r.total_km;r.rank=+r.rank});
    let me=rows.find(r=>r.is_me)||null,players=rows.length;
    if(!me&&inBoard()){try{const m=await sbRpc('get_my_rank',{p_period:period,p_gender:gender},true);if(m&&m[0]){me={rank:+m[0].rank,km:+m[0].km,total_km:+m[0].total_km,username:onl().name,is_me:true,gender:(U.prof&&U.prof.g)||'m',avatar:U.prof&&U.prof.av?avCode(U.prof.av.s,U.prof.av.c):0};players=+m[0].players}}catch(e){}}
    lsSet(ck,JSON.stringify({rows:rows,me:me,players:players,t:Date.now()}));
    return{rows:rows,me:me,players:players};
  }catch(e){
    let c=null;try{c=JSON.parse(lsGet(ck))}catch(x){}
    if(c)return Object.assign(c,{cached:true});
    throw e;
  }
}
