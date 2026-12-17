'use strict';
/* ============ Ranking tab: global leaderboard with evolving stars for the top 3 ============ */
let rkPeriod='week',rkGender='all',rkSeq=0;
function renderRank(){
  const el=$('#t-rank');
  el.innerHTML='<div class="hero mid"><img src="hero.jpg" alt=""><div class="in"><h1>'+tr('الترتيب العالمي','Global ranking')+'</h1><p>'+tr('تنافس مع العدّائين حسب المسافة التي تقطعها','Compete with runners by distance covered')+'</p></div></div><div class="pad">'+
   '<div id="rkJoin"></div>'+
   '<div class="seg" id="rkPer"><button data-p="week" class="'+(rkPeriod==='week'?'on':'')+'">'+tr('الأسبوع','Week')+'</button><button data-p="month" class="'+(rkPeriod==='month'?'on':'')+'">'+tr('الشهر','Month')+'</button><button data-p="all" class="'+(rkPeriod==='all'?'on':'')+'">'+tr('الكل','All time')+'</button></div>'+
   '<div class="chips mt" id="rkGen">'+[['all',tr('الجميع','Everyone')],['m',tr('ذكور','Men')],['f',tr('إناث','Women')]].map(g=>'<button class="chip'+(rkGender===g[0]?' ac':'')+'" data-g="'+g[0]+'">'+g[1]+'</button>').join('')+'<button class="chip" id="rkRef" style="margin-inline-start:auto">'+ico('refresh')+' '+tr('تحديث','Refresh')+'</button></div>'+
   '<div id="rkBody" class="mt"><div class="empty">'+tr('جارٍ التحميل…','Loading…')+'</div></div></div>';
  $('#rkPer').onclick=e=>{const b=e.target.closest('button');if(b){rkPeriod=b.dataset.p;renderRank()}};
  $('#rkGen').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;if(b.id==='rkRef')return loadBoard();if(b.dataset.g){rkGender=b.dataset.g;renderRank()}};
  renderJoinCard();loadBoard();
}
function renderJoinCard(){
  const c=$('#rkJoin');if(!c)return;
  if(!SB.on){c.innerHTML='<div class="banner">'+ico('info')+' '+tr('<b>وضع تجريبي:</b> هذه لوحة محلية بأسماء افتراضية لتجربة الشكل. لتفعيل الترتيب العالمي الحقيقي اتبع دليل الإعداد (ملف README) وضع مفاتيح Supabase في config.js.','<b>Demo mode:</b> a local board with sample runners so you can try the look. To go live, follow the README and put your Supabase keys in config.js.')+'</div>';return}
  if(!signedIn()){c.innerHTML='<div class="card today"><div class="row"><span class="fl" style="font-size:1.8rem">'+ico('globe')+'</span><div><h3 style="margin:0">'+tr('انضم للترتيب العالمي','Join the global ranking')+'</h3><small>'+tr('أنشئ حساباً مجانياً لتظهر في اللوحة. يُرفع فقط اسم العرض والمسافات.','Create a free account to appear on the board. Only your display name and distances are uploaded.')+'</small></div></div><div class="row mt"><button class="btn grow" id="rkSu">'+tr('إنشاء حساب','Create account')+'</button><button class="btn soft grow" id="rkSi">'+tr('تسجيل الدخول','Sign in')+'</button></div></div>';
    $('#rkSu').onclick=()=>openAuth('signup');$('#rkSi').onclick=()=>openAuth('signin');return}
  if(!inBoard()){c.innerHTML='<div class="card today"><h3>'+tr('اختر اسمك في اللوحة','Pick your display name')+'</h3><small>'+tr('أنت مسجّل الدخول ('+esc(onl().email||'')+') لكن لم تنضم للوحة بعد.','You are signed in ('+esc(onl().email||'')+') but have not joined the board yet.')+'</small><div class="row mt"><button class="btn grow" id="rkJn">'+tr('انضم الآن','Join now')+'</button><button class="btn ghost" id="rkSo">'+tr('خروج','Sign out')+'</button></div></div>';
    $('#rkJn').onclick=()=>openJoin();$('#rkSo').onclick=()=>{sbSignOut();renderRank()};return}
  c.innerHTML='<div class="card flat row sb" style="padding:10px 14px"><div class="row">'+myAvatar('sm')+'<div><b>'+esc(onl().name||U.name)+'</b><br><small>'+tr('مُتصل ✓ تتم المزامنة تلقائياً','Online ✓ syncing automatically')+'</small></div></div><button class="btn sm ghost" id="rkSet">'+tr('إدارة','Manage')+'</button></div>';
  $('#rkSet').onclick=()=>openSettings();
}
async function loadBoard(){
  const id=++rkSeq,body=$('#rkBody');if(!body)return;
  body.innerHTML='<div class="empty">'+tr('جارٍ التحميل…','Loading…')+'</div>';
  let d;
  try{d=await getBoard(rkPeriod,rkGender)}
  catch(e){if(id!==rkSeq)return;body.innerHTML='<div class="empty">'+tr('تعذّر تحميل الترتيب. تحقق من الاتصال.','Could not load the ranking. Check your connection.')+'<br><button class="btn sm soft mt" id="rkRetry">'+tr('إعادة المحاولة','Retry')+'</button></div>';$('#rkRetry').onclick=loadBoard;return}
  if(id!==rkSeq)return;
  const rows=d.rows||[];
  if(!rows.length){body.innerHTML='<div class="empty">'+tr('لا يوجد عدّاؤون في هذه الفترة بعد. كن الأول! 🏁','No runners in this period yet. Be the first! 🏁')+'</div>';return}
  const top=rows.slice(0,3),rest=rows.slice(3);
  const pod=r=>{const t=starTier(r.total_km||0);return '<div class="pod p'+r.rank+'"><div class="starw">'+starSVG(r.rank,t,r.rank===1?60:44)+'</div>'+avatarOf(r.gender,r.avatar,'')+'<div class="nm">'+esc(r.username)+(r.is_me?' ✓':'')+'</div><div class="km num">'+fD(r.km,1)+' <small>'+uName()+'</small></div><small>'+starTierName(t)+'</small><div class="base">'+r.rank+'</div></div>'};
  const byRank=n=>top.find(x=>x.rank===n);
  let h=(d.cached?'<p class="hint ctr">'+tr('نسخة محفوظة (لا يوجد اتصال)','Cached copy (offline)')+'</p>':'')+'<div class="podium">'+[2,1,3].map(n=>byRank(n)?pod(byRank(n)):'<div></div>').join('')+'</div>';
  h+='<div class="lb">'+rest.map(r=>lbRow(r)).join('')+'</div>';
  if(d.me&&!rows.some(r=>r.is_me))h+='<p class="hint ctr">• • •</p><div class="lb">'+lbRow(d.me)+'</div>';
  if(d.me)h+='<button class="btn soft block mt" id="rkShare">'+ico('share')+' '+tr('شارك ترتيبي','Share my rank')+'</button>';
  h+='<p class="hint ctr mt">'+tr('⭐ نجمة المراكز الثلاثة الأولى تتطوّر مع إجمالي مسافتك: ناشئ ← صاعد ← متوهّج ← أسطورة ← خالد.','⭐ The top-3 star evolves with your all-time distance: Rookie → Rising → Blazing → Legend → Mythic.')+'</p>';
  body.innerHTML=h;
  const sh=$('#rkShare');if(sh)sh.onclick=()=>openShare(specRank(d.me,rkPeriod,d.players));
}
function lbRow(r){
  return '<div class="lbr'+(r.is_me?' me':'')+'"><div class="rk num">'+r.rank+'</div>'+avatarOf(r.gender,r.avatar,'')+'<div class="grow"><b>'+esc(r.username)+'</b><span class="tier">'+starTierName(starTier(r.total_km||0))+'</span><br><small>'+(r.days?r.days+' '+tr('أيام','days'):'')+'</small></div><div class="km num">'+fD(r.km,1)+' <small>'+uName()+'</small></div></div>';
}

/* ---------- auth modals ---------- */
function openAuth(mode){
  const su=mode==='signup';
  const m=openModal('<h3>'+(su?tr('إنشاء حساب أونلاين','Create an online account'):tr('تسجيل الدخول','Sign in'))+'</h3>'+
   '<label>'+tr('البريد الإلكتروني','Email')+'<input type="email" id="aem" autocomplete="email" inputmode="email" value="'+esc((onl()&&onl().email)||'')+'"></label>'+
   '<label>'+tr('كلمة المرور','Password')+'<input type="password" id="apw" autocomplete="'+(su?'new-password':'current-password')+'"></label>'+
   (su?'<label>'+tr('اسمك في لوحة الترتيب (3–20 حرفاً)','Your name on the board (3–20 characters)')+'<input type="text" id="anm" maxlength="20" value="'+esc(U.name)+'"></label>':'')+
   '<div id="aerr" class="hint" style="color:var(--bad)"></div><button class="btn block" id="ago">'+(su?tr('إنشاء الحساب','Create account'):tr('دخول','Sign in'))+'</button><button class="lnk" id="asw">'+(su?tr('لدي حساب، تسجيل الدخول','I have an account, sign in'):tr('ليس لدي حساب، إنشاء حساب','No account yet, create one'))+'</button>');
  $('#asw',m).onclick=()=>openAuth(su?'signin':'signup');
  $('#ago',m).onclick=async()=>{
    const em=$('#aem',m).value.trim(),pw=$('#apw',m).value,nm=su?$('#anm',m).value.trim():'',er=$('#aerr',m),btn=$('#ago',m);er.textContent='';
    if(!/^\S+@\S+\.\S+$/.test(em))return er.textContent=sbMsg('email');
    if(!pw||(su&&pw.length<6))return er.textContent=sbMsg('password');
    if(su&&(nm.length<3||nm.length>20))return er.textContent=sbMsg('name_len');
    btn.disabled=true;btn.textContent='…';
    try{
      if(su){const r=await sbSignUp(em,pw);U.online=Object.assign(U.online||{},{email:em});save();
        if(r.confirm){er.style.color='var(--ok)';er.textContent=tr('تم إنشاء الحساب. افتح بريدك وأكّد الرابط، ثم سجّل الدخول.','Account created. Open your email, confirm the link, then sign in.');btn.disabled=false;btn.textContent=tr('إنشاء الحساب','Create account');return}
        try{await sbJoin(nm)}catch(e2){closeModal();toast(sbMsg(e2));setTimeout(()=>openJoin(sbMsg(e2)),300);renderRank();return}
      }else{await sbSignIn(em,pw);if(!await sbRestoreProfile()){closeModal();renderRank();setTimeout(()=>openJoin(),300);return}}
      closeModal();toast(tr('تم الاتصال بالترتيب العالمي ✓','Connected to the global ranking ✓'));await sbSync().catch(()=>{});renderRank();
    }catch(e){er.style.color='var(--bad)';er.textContent=sbMsg(e);btn.disabled=false;btn.textContent=su?tr('إنشاء الحساب','Create account'):tr('دخول','Sign in')}
  };
}
function openJoin(msg){
  const m=openModal('<h3>'+tr('اسمك في لوحة الترتيب','Your name on the board')+'</h3><p class="hint">'+tr('سيراه الجميع. اختر اسماً من 3 إلى 20 حرفاً.','Everyone can see it. Pick 3–20 characters.')+'</p><input type="text" id="jnm" maxlength="20" value="'+esc(U.name)+'"><div id="jerr" class="hint" style="color:var(--bad)">'+esc(msg||'')+'</div><button class="btn block" id="jgo">'+tr('انضم للترتيب','Join the ranking')+'</button>');
  $('#jgo',m).onclick=async()=>{const nm=$('#jnm',m).value.trim(),b=$('#jgo',m);b.disabled=true;
    try{await sbJoin(nm);closeModal();toast(tr('انضممت للترتيب ✓','You joined the ranking ✓'));await sbSync().catch(()=>{});renderRank()}catch(e){$('#jerr',m).textContent=sbMsg(e);b.disabled=false}};
}
