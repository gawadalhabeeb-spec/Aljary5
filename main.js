'use strict';
/* ============ main: chrome · navigation · reminders · PWA ============ */
const TAB_ID={home:'t-home',map:'mapTab',coach:'t-coach',rank:'t-rank',prog:'t-prog'};
let CUR='home';
function renderChrome(){
  document.documentElement.lang=LANG;document.documentElement.dir=LANG==='ar'?'rtl':'ltr';
  $('#btnRace').innerHTML=ico('timer')+'<span>'+tr('السباق','Race')+'</span>';
  const n=U?cupsEarned():0;
  $('#btnAch').innerHTML=ico('trophy')+'<span>'+tr('الإنجازات','Achievements')+'</span>'+(n?'<span class="bd num">'+n+'</span>':'');
  $('#btnSet').innerHTML=ico('sliders');
  const NAV=[['home','home',tr('الرئيسية','Home')],['map','map',tr('الخريطة','Map')],['coach','coach',tr('المدرب','Coach')],['rank','rank',tr('الترتيب','Ranking')],['prog','prog',tr('تقدّمي','Progress')]];
  $('#bar').innerHTML=NAV.map(x=>'<button data-t="'+x[0]+'" class="'+(CUR===x[0]?'on':'')+'">'+ico(x[1])+'<span>'+x[2]+'</span></button>').join('');
  renderMapText();
}
function renderTab(t){
  if(!U)return;
  if(t==='home')renderHome();else if(t==='map')initMap();else if(t==='coach')renderCoach();else if(t==='rank')renderRank();else if(t==='prog')renderProg();
}
function go(t){
  CUR=t;$$('.tab').forEach(x=>x.classList.toggle('on',x.id===TAB_ID[t]));$$('#bar button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));
  if(t==='coach')coachPick=false;renderTab(t);
}
function refreshUI(){if(!U||!$('#app').classList.contains('on'))return;renderChrome();if(CUR!=='map')renderTab(CUR)}

/* ---------- reminders (while the app is open or in the background) ---------- */
function chk(){
  if(!U||!U.p.remOn||!('Notification' in window)||Notification.permission!=='granted')return;
  const n=new Date(),t=dk(n);if(U.p.notified===t||(U.days[t]&&U.days[t].done))return;
  const [h,m]=U.p.remTime.split(':');
  if(n.getHours()*60+n.getMinutes()>=Number(h)*60+Number(m)){
    U.p.notified=t;save();
    const ct=currentTask(),body=ct&&planState(U.plan.cur)==='open'?taskText(ct).title+(ct.km?' · '+fDU(ct.km,1):''):tr('هدفك اليوم '+fDU(U.p.goal,1)+'. هيا ابدأ!','Today\'s goal is '+fDU(U.p.goal,1)+'. Let\'s go!');
    if(navigator.serviceWorker&&navigator.serviceWorker.ready)navigator.serviceWorker.ready.then(r=>r.showNotification(tr('حان وقت الجري 🏃','Time to run 🏃'),{body:body,icon:iconUrl(DB.set.icon,192),badge:iconUrl(DB.set.icon,192),tag:'aj-'+t})).catch(()=>{});
  }
}

/* ---------- init ---------- */
(function init(){
  setLang(LANG);applyTheme(DB.set.theme);applyIcon(DB.set.icon);
  $('#splashTxt').textContent=tr('اضغط للمتابعة','Tap to continue');
  $('#btnRace').onclick=()=>openRace();$('#btnAch').onclick=()=>openAchievements();$('#btnSet').onclick=()=>openSettings();
  $('#bar').onclick=e=>{const b=e.target.closest('button');if(b)go(b.dataset.t)};
  bindMap();
  $('#splash').onclick=boot;setTimeout(()=>$('#splash').classList.contains('on')&&boot(),2600);
  setInterval(chk,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden){chk();if(U&&typeof syncSoon==='function')syncSoon()}});
  if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
})();
