'use strict';
/* ============ core: helpers · state · units · themes · ui primitives ============ */
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[].slice.call((r||document).querySelectorAll(s));
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let LANG=lsGet('aj_lang')||'ar';
const tr=(a,e)=>LANG==='ar'?a:e;
const lx=o=>o?(typeof o==='string'?o:(o[LANG]||o.ar)):'';
const pad=n=>(n<10?'0':'')+n;
const r1=n=>Math.round(n*10)/10,r2=n=>Math.round(n*100)/100;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- state ---------- */
const DB_KEY='aj_db';
function loadDB(){let d=null;try{d=JSON.parse(localStorage.getItem(DB_KEY))}catch(e){}
  d=d&&typeof d==='object'?d:{};d.users=d.users||{};d.session=d.session||null;
  d.set=Object.assign({theme:'midnight',icon:'classic',unit:'km'},d.set||{});return d}
let DB=loadDB(),U=null;
const save=()=>{try{localStorage.setItem(DB_KEY,JSON.stringify(DB))}catch(e){}};

const WIDGETS=['streak','ring','week','rank','health','tip'];
function defUser(name,pin){return{name:name,pin:pin||'',prof:null,
  p:{goal:3,wgoal:10,maxKm:5,mins:45,remOn:true,remTime:'06:00',tips:[],notified:''},
  days:{},plan:null,planHist:[],cups:{},races:[],ui:{wOrder:WIDGETS.slice(),wOff:[]},online:null}}
function migrateUser(u){
  const d=defUser(u.name,u.pin);
  u.p=Object.assign({},d.p,u.p||{});u.days=u.days||{};u.planHist=u.planHist||[];u.cups=u.cups||{};u.races=u.races||[];
  u.ui=Object.assign({},d.ui,u.ui||{});WIDGETS.forEach(w=>{if(u.ui.wOrder.indexOf(w)<0)u.ui.wOrder.push(w)});
  if(u.prof===undefined)u.prof=null;if(u.plan===undefined)u.plan=null;if(u.online===undefined)u.online=null;
  return u}
Object.keys(DB.users).forEach(id=>migrateUser(DB.users[id]));

/* ---------- dates ---------- */
const dk=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const pd=s=>{const p=s.split('-');return new Date(+p[0],+p[1]-1,+p[2])};
const todayD=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const tk=()=>dk(new Date());
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const addK=(k,n)=>dk(addD(pd(k),n));
const dayDiff=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const wkStart=d=>{const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-((x.getDay()+1)%7));return x};
const MONTHS_AR=['كانون الثاني','شباط','آذار','نيسان','أيار','حزيران','تموز','آب','أيلول','تشرين الأول','تشرين الثاني','كانون الأول'];
const MONTHS_EN=['January','February','March','April','May','June','July','August','September','October','November','December'];
const monthName=m=>(LANG==='ar'?MONTHS_AR:MONTHS_EN)[m];
const dayNames=()=>LANG==='ar'?['سبت','أحد','اثنين','ثلاثاء','أربعاء','خميس','جمعة']:['Sat','Sun','Mon','Tue','Wed','Thu','Fri'];
const dayShort=d=>(LANG==='ar'?['ح','ن','ث','ر','خ','ج','س']:['S','M','T','W','T','F','S'])[d.getDay()];
const fDate=k=>{const d=pd(k);return d.getDate()+' '+monthName(d.getMonth())+' '+d.getFullYear()};

/* ---------- units & formats ---------- */
const MI=1.609344;
const isMi=()=>DB.set.unit==='mi';
const dist=km=>isMi()?km/MI:km;
const toKm=v=>isMi()?v*MI:v;
const uName=()=>isMi()?tr('ميل','mi'):tr('كم','km');
function fD(km,dec){const v=dist(km||0);const d=dec==null?(v<10?2:1):dec;const m=Math.pow(10,d);return String(Math.round(v*m)/m)}
const fDU=(km,dec)=>fD(km,dec)+' '+uName();
function fT(sec){sec=Math.max(0,Math.round(sec||0));const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;return h?h+':'+pad(m)+':'+pad(s):pad(m)+':'+pad(s)}
function fPace(secPerKm){if(!(secPerKm>0)||!isFinite(secPerKm))return '--:--';let s=Math.round(isMi()?secPerKm*MI:secPerKm);return Math.floor(s/60)+':'+pad(s%60)}
const paceU=()=>isMi()?tr('د/ميل','min/mi'):tr('د/كم','min/km');
function fMin(m){m=Math.round(m||0);if(m<60)return m+' '+tr('دقيقة','min');const h=Math.floor(m/60),r=m%60;return h+' '+tr('ساعة','h')+(r?(LANG==='ar'?' و':' ')+r+' '+tr('دقيقة','min'):'')}
function fDur(m){m=Math.round(m||0);const h=Math.floor(m/60),r=m%60;return h?h+':'+pad(r)+' h':m+' min'}

/* ---------- bilingual tips (used in widgets & settings) ---------- */
const TIPS=[
 ['سخّن 5 إلى 10 دقائق قبل كل جري.','Warm up for 5–10 minutes before every run.'],
 ['زِد حمل التدريب تدريجياً، وبما لا يتجاوز 10% في الأسبوع.','Increase your weekly load gradually, by no more than about 10%.'],
 ['اختر حذاء جري مناسباً لقدمك واستبدله كل 600–800 كم.','Wear running shoes that fit and replace them every 600–800 km.'],
 ['اشرب الماء قبل الجري وأثناءه وبعده.','Drink water before, during and after your run.'],
 ['نم 7 إلى 8 ساعات ليتعافى جسمك.','Sleep 7–8 hours so your body can recover.'],
 ['تنفّس بانتظام: شهيق بالأنف وزفير بالفم.','Breathe steadily: in through the nose, out through the mouth.'],
 ['تناول كربوهيدرات قبل الجري وبروتيناً بعده.','Eat carbs before a run and protein after it.'],
 ['خصّص يوماً أو يومين للراحة أسبوعياً.','Take one or two rest days every week.'],
 ['أنهِ الجري بتبريد وتمارين إطالة.','Finish with a cool-down and some stretching.'],
 ['الاستمرار أهم من السرعة: اجرِ ببطء ولكن كل يوم.','Consistency beats speed: run slowly, but keep showing up.']
];

/* ---------- themes & icons ---------- */
const THEMES=[
 {id:'midnight',ar:'منتصف الليل',en:'Midnight',c:['#0b1220','#131d31','#e8b04a']},
 {id:'forest',ar:'غابة',en:'Forest',c:['#07140f','#163326','#7ee081']},
 {id:'ocean',ar:'محيط',en:'Ocean',c:['#06141c','#143549','#3cc6d9']},
 {id:'sunset',ar:'غروب',en:'Sunset',c:['#170f1f','#30203f','#ff8f5a']},
 {id:'lavender',ar:'لافندر',en:'Lavender',c:['#0f1022','#252749','#a78bfa']},
 {id:'dawn',ar:'فجر (فاتح)',en:'Dawn (light)',c:['#f1f5f3','#e6eee9','#12985a']}
];
function applyTheme(id){const t=THEMES.find(x=>x.id===id)||THEMES[0];document.documentElement.setAttribute('data-theme',t.id);const m=$('meta[name=theme-color]');if(m)m.content=t.c[0]}
const ICONS=[
 {id:'classic',ar:'كلاسيكي',en:'Classic'},{id:'circle',ar:'دائري',en:'Circle'},{id:'blue',ar:'أزرق',en:'Blue'},
 {id:'sunset',ar:'غروب',en:'Sunset'},{id:'violet',ar:'بنفسجي',en:'Violet'},{id:'gold',ar:'ذهبي',en:'Gold'},{id:'photo',ar:'صورة',en:'Photo'}
];
const iconUrl=(id,size)=>id==='classic'||!id?'icon-'+size+'.png':'icons/'+id+'-'+size+'.png';
function applyIcon(id){
  const a=$('#lnkIcon'),b=$('#lnkApple'),m=$('#lnkManifest'),bi=$('#brandImg');
  if(a)a.href=iconUrl(id,192);if(b)b.href=iconUrl(id,192);if(bi)bi.src=iconUrl(id,192);
  if(m)m.href=id==='classic'||!id?'manifest.json':'manifest-'+id+'.json';
}

/* ---------- inline icons ---------- */
const IC={
 home:'<path d="M3 11l9-8 9 8v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/>',
 map:'<path d="M12 21s-7-6.2-7-11a7 7 0 1114 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
 coach:'<path d="M5 21V4M5 4h12l-2.5 4.5L17 13H5"/>',
 rank:'<path d="M3 21h18M5 21v-8h4v8M10 21V5h4v16M15 21v-5h4v5"/>',
 prog:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 sliders:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
 trophy:'<path d="M8 21h8M12 17v4M7 4h10l-1 8H8L7 4zM7 7H4v2a4 4 0 004 4M17 7h3v2a4 4 0 01-4 4"/>',
 timer:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 2.5M9.5 2.5h5"/>',
 flame:'<path d="M12 3c.8 4 5 5.5 5 10.2a5 5 0 01-10 0c0-2 1-3.2 2-4.2 0 2 1 3 2 3 0-4-1.2-6 1-9z"/>',
 lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
 check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 play:'<path d="M7 4.5v15l12-7.5z"/>',
 pause:'<path d="M8 5v14M16 5v14"/>',
 stop:'<rect x="6" y="6" width="12" height="12" rx="2"/>',
 share:'<path d="M12 3v13M7 8l5-5 5 5M5 14v5a2 2 0 002 2h10a2 2 0 002-2v-5"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',
 close:'<path d="M6 6l12 12M18 6L6 18"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/>',
 refresh:'<path d="M20 11a8 8 0 10-.9 4.5M20 4v7h-7"/>',
 bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
 drop:'<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"/>',
 moon:'<path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z"/>',
 star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
 edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',
 trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
 up:'<path d="M6 15l6-6 6 6"/>',down:'<path d="M6 9l6 6 6-6"/>',
 chevR:'<path d="M9 5l7 7-7 7"/>',chevL:'<path d="M15 5l-7 7 7 7"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 route:'<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h8a3.5 3.5 0 000-7H8a3.5 3.5 0 010-7h8"/>',
 chart:'<path d="M4 21V11M10 21V4M16 21v-8M22 21H2"/>',
 download:'<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
 flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
};
const FILLED={play:1,star:0};
function ico(n,extra){const back=n==='back'?(LANG==='ar'?'chevR':'chevL'):n;return '<svg class="i'+(FILLED[n]?' f':'')+(extra?' '+extra:'')+'" viewBox="0 0 24 24" aria-hidden="true">'+(IC[back]||'')+'</svg>'}

/* ---------- toast · modal · pages ---------- */
function toast(t,ms){const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',ms||2600)}
function openModal(html,onClose){const m=$('#modal');$('#mbox').innerHTML='<div class="grab"></div>'+html;m.classList.add('on');m._cb=onClose||null;$('#mbox').scrollTop=0;return $('#mbox')}
const _mq=[];
function showWhenFree(fn){if(modalOpen())_mq.push(fn);else fn()}
function closeModal(){const m=$('#modal');if(!m.classList.contains('on'))return;m.classList.remove('on');const cb=m._cb;m._cb=null;if(cb)cb();if(_mq.length){const f=_mq.shift();setTimeout(f,260)}}
const modalOpen=()=>$('#modal').classList.contains('on');

const PAGES=[];let popIgnore=0;
function openPage(title,renderFn,opts){
  const el=document.createElement('div');el.className='page';
  el.innerHTML='<header><button class="pb" aria-label="back">'+ico('back')+'</button><h2>'+esc(title)+'</h2><span class="hx"></span></header><div class="body"></div>';
  document.body.appendChild(el);
  const pg={el:el,body:$('.body',el),title:title,render:renderFn,onClose:opts&&opts.onClose,hx:$('.hx',el)};
  PAGES.push(pg);try{history.pushState({aj:PAGES.length},'')}catch(e){}
  $('.pb',el).onclick=()=>closePage();
  renderFn(pg.body,pg);
  return pg;
}
function closePage(fromPop){
  const pg=PAGES[PAGES.length-1];if(!pg)return false;
  if(pg.onClose&&pg.onClose()===false)return false;
  PAGES.pop();pg.el.remove();
  if(!fromPop){popIgnore++;try{history.back()}catch(e){popIgnore--}}
  return true;
}
function closeAllPages(){while(PAGES.length)closePage()}
window.addEventListener('popstate',()=>{
  if(popIgnore>0){popIgnore--;return}
  if(modalOpen()){closeModal();try{history.pushState({aj:PAGES.length},'')}catch(e){}return}
  if(PAGES.length){if(!closePage(true)){try{history.pushState({aj:PAGES.length},'')}catch(e){}}}
});
const rerenderPage=()=>{const pg=PAGES[PAGES.length-1];if(pg){pg.body.innerHTML='';pg.render(pg.body,pg)}};

/* ---------- confetti ---------- */
function confetti(n){
  const c=$('#fx');if(!c||(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches))return;
  const x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;
  const cs=getComputedStyle(document.documentElement),cols=[cs.getPropertyValue('--ac').trim()||'#e8b04a',cs.getPropertyValue('--ac2').trim()||'#ff7b54','#ffffff','#3ddc84','#5aa9ff'];
  const P=Array.from({length:n||130},()=>({x:Math.random()*c.width,y:-20-Math.random()*c.height*.4,vx:(Math.random()-.5)*3,vy:2+Math.random()*4,s:5+Math.random()*7,r:Math.random()*6,vr:(Math.random()-.5)*.3,c:cols[Math.random()*cols.length|0]}));
  let f=0;(function tick(){x.clearRect(0,0,c.width,c.height);P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;p.vy+=.04;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);x.restore()});
    if(++f<170)requestAnimationFrame(tick);else x.clearRect(0,0,c.width,c.height)})();
}
function vibrate(p){try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}}

/* ---------- misc ---------- */
async function hash(s){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('aj:'+s));return [].map.call(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('')}catch(e){return 'p:'+s}}
function hav(a,b){const r=Math.PI/180,x=Math.sin((b[0]-a[0])*r/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin((b[1]-a[1])*r/2)**2;return 12742000*Math.asin(Math.sqrt(x))}
function dl(name,txt,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(a.href)},500)}
function greeting(){const h=new Date().getHours();return h<5?tr('ليلة سعيدة','Good night'):h<12?tr('صباح الخير','Good morning'):h<18?tr('مساء النور','Good afternoon'):tr('مساء الخير','Good evening')}
function setLang(l){LANG=l;lsSet('aj_lang',l);document.documentElement.lang=l;document.documentElement.dir=l==='ar'?'rtl':'ltr'}
