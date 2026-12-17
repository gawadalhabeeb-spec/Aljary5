'use strict';
/* ============ engine: stats · streaks · cups · plan state · verification · predictor · reports ============ */

/* ---------- health & profile ---------- */
const bmiVal=pr=>{const p=pr||(U&&U.prof);return p&&p.h&&p.w?p.w/Math.pow(p.h/100,2):null};
function bmiCat(b){return b<18.5?{k:'under',t:tr('نحافة','Underweight')}:b<25?{k:'ok',t:tr('وزن صحي','Healthy weight')}:b<30?{k:'over',t:tr('وزن زائد','Overweight')}:{k:'obese',t:tr('سمنة','Obesity range')}}
function healthInfo(pr){
  const p=pr||U.prof;if(!p||!p.h||!p.w)return null;const b=bmiVal(p),m=p.h/100;
  return{bmi:b,cat:bmiCat(b),minKg:Math.round(18.5*m*m),maxKg:Math.round(24.9*m*m),water:Math.round(p.w*35/100)/10,kcalRun:Math.round(p.w*1.0),kcalWalk:Math.round(p.w*.55)}
}
function recommendPlan(pr){
  const p=pr||U.prof||{},exp=p.exp||0,b=bmiVal(p)||22,age=p.age||30;
  let id=exp>=3?'a':exp===2?'m':'b';
  if(id==='a'&&(age>=60||b>=35))id='m';
  if(id==='m'&&(b>=38))id='b';
  return id;
}
function coachTips(){
  const p=U.prof||{},b=bmiVal(),h=healthInfo(),L=p.limits||[],o=[];
  if(h)o.push({e:'💧',t:tr('هدف الماء اليومي','Daily water target'),d:tr('نحو '+h.water+' لتر يومياً، وأكثر في أيام الجري.','About '+h.water+' L a day, and more on run days.')});
  if(h)o.push({e:'🔥',t:tr('الطاقة التي تحرقها','Energy you burn'),d:tr('نحو '+h.kcalRun+' سعرة لكل كم جري، و'+h.kcalWalk+' سعرة لكل كم مشي (تقدير تقريبي).','Roughly '+h.kcalRun+' kcal per km running and '+h.kcalWalk+' kcal per km walking (rough estimate).')});
  if(b&&b>=30)o.push({e:'🦵',t:tr('حماية المفاصل','Protect your joints'),d:tr('ابدأ بخطة المبتدئين، فضّل الأسطح اللينة (مضمار أو عشب)، واختر حذاءً بوسادة جيدة. المشي السريع يحسب إنجازاً كاملاً.','Start with the beginner plan, prefer soft surfaces and well-cushioned shoes. Brisk walking is a real workout too.')});
  if(b&&b<18.5)o.push({e:'🍽️',t:tr('غذاء كافٍ','Fuel enough'),d:tr('وزنك أقل من المعدل الصحي لطولك. لا ترفع الحمل بسرعة وتأكد من تناول سعرات وبروتين كافيين.','Your weight is below the healthy range for your height. Do not ramp up fast and make sure you eat enough calories and protein.')});
  if(p.age>=50)o.push({e:'⏱️',t:tr('تسخين أطول','Longer warm-up'),d:tr('خصّص 10 دقائق للتسخين وحافظ على أيام الراحة. يفضّل فحص طبي عام قبل التدريبات القوية.','Give yourself 10 minutes to warm up and protect rest days. A general check-up before hard training is wise.')});
  if(L.indexOf('knees')>=0||L.indexOf('ankles')>=0||L.indexOf('back')>=0)o.push({e:'🛡️',t:tr('حذر من الإصابة','Injury caution'),d:tr('أخبرتنا عن ألم سابق. قلّل السرعة، قلّل الجري على الإسفلت، وأوقف التمرين عند أي ألم حاد.','You mentioned joint or back trouble. Keep the pace easy, limit hard surfaces and stop if you feel sharp pain.')});
  if(L.indexOf('heart')>=0||L.indexOf('asthma')>=0)o.push({e:'🩺',t:tr('استشر طبيبك','Talk to your doctor'),d:tr('بسبب حالة القلب أو التنفس، استشر طبيبك قبل بدء الخطة، وتوقف فوراً إذا شعرت بدوخة أو ضيق نفس غير معتاد.','Because of heart or breathing conditions, check with your doctor before starting and stop at once if you feel dizzy or unusually short of breath.')});
  if(p.goal==='lose')o.push({e:'⚖️',t:tr('إنقاص الوزن','Weight loss'),d:tr('الجري يساعد لكن الغذاء هو الأساس. ابتعد عن الحميات القاسية، وخسارة 0.5 كغ أسبوعياً وتيرة آمنة.','Running helps but food matters most. Avoid crash diets; about 0.5 kg a week is a safe pace.')});
  if(p.goal==='race')o.push({e:'🏁',t:tr('التحضير لسباق','Race preparation'),d:tr('استعمل مؤقت السباق لقياس تقدمك كل 3–4 أسابيع، وجرّب ملابسك وتغذيتك قبل يوم السباق.','Use the race timer every 3–4 weeks to track progress and rehearse kit and fuel before race day.')});
  o.push({e:'🩹',t:tr('تنبيه','Note'),d:tr('هذه إرشادات عامة وليست نصيحة طبية. توقف عند الألم أو الدوخة وراجع مختصاً عند الحاجة.','This is general guidance, not medical advice. Stop if you feel pain or dizziness and see a professional when needed.')});
  return o;
}

/* ---------- activity & stats ---------- */
const doneDays=()=>Object.keys(U.days).filter(k=>U.days[k]&&U.days[k].done).sort();
function runDays(){return doneDays().filter(k=>+U.days[k].km>0).map(k=>({date:k,km:+U.days[k].km||0,min:+U.days[k].min||0}))}
const totalKm=()=>runDays().reduce((s,r)=>s+r.km,0);
function streaks(){
  const ks=doneDays();let best=0,run=0,prev=null;
  ks.forEach(k=>{const d=pd(k);run=prev&&Math.round((d-prev)/864e5)===1?run+1:1;if(run>best)best=run;prev=d});
  let cur=0;const c=todayD();if(!(U.days[dk(c)]&&U.days[dk(c)].done))c.setDate(c.getDate()-1);
  while(U.days[dk(c)]&&U.days[dk(c)].done){cur++;c.setDate(c.getDate()-1)}
  return{best:best,cur:cur,total:ks.length};
}
function rangeStats(from,to){
  const rs=runDays().filter(r=>r.date>=from&&r.date<=to);
  const km=rs.reduce((s,r)=>s+r.km,0),min=rs.reduce((s,r)=>s+r.min,0);
  const pr=rs.filter(r=>r.min>0);const pk=pr.reduce((s,r)=>s+r.km,0),pm_=pr.reduce((s,r)=>s+r.min,0);
  let best=null;rs.forEach(r=>{if(!best||r.km>best.km)best=r});
  const active=doneDays().filter(k=>k>=from&&k<=to).length;
  return{km:km,min:min,runs:rs.length,active:active,pace:pk>0?pm_*60/pk:0,best:best,list:rs};
}
const dayKm=k=>U.days[k]&&U.days[k].done?(+U.days[k].km||0):0;
function weekKm(off){const s=addD(wkStart(new Date()),(off||0)*7);return rangeStats(dk(s),dk(addD(s,6))).km}
const weekGoal=()=>Math.max(1,+U.p.wgoal||10);

function addActivity(key,a){
  const e=U.days[key]||{done:false,km:0,min:0};
  if(a.rest){if(!e.done)U.days[key]={done:true,km:0,min:0,rest:true,ver:'rest'}}
  else{
    e.done=true;e.rest=false;e.km=r2((+e.km||0)+(+a.km||0));e.min=Math.round((+e.min||0)+(+a.min||0));
    e.ver=(e.ver==='gps'||a.ver==='gps')?'gps':(a.ver||'manual');e.runs=(e.runs||0)+1;U.days[key]=e;
  }
  save();afterActivity();
}
function afterActivity(){
  const got=checkCups();
  if(typeof syncSoon==='function')syncSoon();
  if(typeof refreshUI==='function')refreshUI();
  if(got.length&&typeof onNewCups==='function')setTimeout(()=>onNewCups(got),400);
}

/* ---------- cups (streak trophies) ---------- */
const CUP_DEF=[
 [3,'الفضة','Silver',['#f1f5f9','#94a3b8']],[4,'الذهب','Gold',['#fde68a','#d97706']],[5,'البلاتين','Platinum',['#e0f2fe','#7aa2c2']],
 [6,'الياقوت الأحمر','Ruby',['#fda4af','#be123c']],[7,'الزمرد','Emerald',['#86efac','#047857']],[8,'الياقوت الأزرق','Sapphire',['#93c5fd','#1d4ed8']],
 [10,'التوباز','Topaz',['#fdba74','#c2410c']],[12,'الجمشت','Amethyst',['#d8b4fe','#7e22ce']],[14,'اللؤلؤ','Pearl',['#fdf2f8','#b9a2b8']],
 [16,'المرجان','Coral',['#ffb4a2','#e5593f']],[18,'اليشم','Jade',['#99f6e4','#0f766e']],[21,'العقيق الأسود','Onyx',['#9ca3af','#111827']],
 [24,'الأوبال','Opal',['#c7d2fe','#38bdf8']],[27,'الأكوامارين','Aquamarine',['#a5f3fc','#0e7490']],[30,'العقيق الأحمر','Garnet',['#fca5a5','#7f1d1d']],
 [35,'السترين','Citrine',['#fef08a','#ca8a04']],[40,'الألماس','Diamond',['#ecfeff','#67e8f9']],[45,'الألماس الأزرق','Blue diamond',['#bfdbfe','#2563eb']],
 [50,'الألماس الوردي','Pink diamond',['#fbcfe8','#db2777']],[55,'الألماس الأسود','Black diamond',['#6b7280','#030712']],[60,'ضوء النجوم','Starlight',['#fef9c3','#a855f7']],
 [65,'المذنّب','Comet',['#bae6fd','#f97316']],[70,'المجرّة','Galaxy',['#c4b5fd','#312e81']],[75,'العنقاء','Phoenix',['#fde047','#dc2626']],
 [80,'العملاق','Titan',['#d4d4d8','#52525b']],[85,'الأسطورة','Legend',['#fcd34d','#b45309']],[90,'التاج','Crown',['#fde047','#ca8a04']]
];
const CUPS=CUP_DEF.map((c,i)=>({i:i,id:'c'+c[0],days:c[0],ar:c[1],en:c[2],g:c[3],lvl:i<9?0:i<18?1:2,crown:i===CUP_DEF.length-1}));
const cupName=c=>(LANG==='ar'?'كأس ':'')+(LANG==='ar'?c.ar:c.en)+(LANG==='ar'?'':' cup');
function checkCups(useBest){
  const st=streaks(),v=useBest?Math.max(st.best,st.cur):st.cur,got=[];
  CUPS.forEach(c=>{if(!U.cups[c.id]&&v>=c.days){U.cups[c.id]=tk();got.push(c)}});
  if(got.length)save();return got;
}
const nextCup=()=>CUPS.find(c=>!U.cups[c.id])||null;
const cupsEarned=()=>CUPS.filter(c=>U.cups[c.id]).length;

function badgeList(){
  const tot=totalKm(),runs=runDays().length,st=streaks();
  const pl=(U.planHist||[]).concat(U.plan&&U.plan.fin?[U.plan]:[]).filter(x=>x.fin).map(x=>x.id);
  const b=[
   {e:'👟',ar:'أول جري',en:'First run',da:'سجّل أول تمرين',de:'Log your first run',ok:runs>=1},
   {e:'🌍',ar:'10 كم',en:'10 km total',da:'اجمع 10 كم',de:'Reach 10 km in total',ok:tot>=10},
   {e:'🚀',ar:'50 كم',en:'50 km total',da:'اجمع 50 كم',de:'Reach 50 km in total',ok:tot>=50},
   {e:'🏔️',ar:'100 كم',en:'100 km total',da:'اجمع 100 كم',de:'Reach 100 km in total',ok:tot>=100},
   {e:'🛰️',ar:'250 كم',en:'250 km total',da:'اجمع 250 كم',de:'Reach 250 km in total',ok:tot>=250},
   {e:'🌌',ar:'500 كم',en:'500 km total',da:'اجمع 500 كم',de:'Reach 500 km in total',ok:tot>=500},
   {e:'🏁',ar:'أول سباق',en:'First race',da:'أنهِ سباقاً بمؤقت السباق',de:'Finish a race with the race timer',ok:(U.races||[]).length>=1},
   {e:'🔁',ar:'أسبوع كامل',en:'Perfect week',da:'7 أيام متتالية',de:'7 days in a row',ok:st.best>=7},
   {e:'🌱',ar:'خريج المبتدئين',en:'Beginner graduate',da:'أكمل خطة المبتدئين (60 يوماً)',de:'Finish the 60-day beginner plan',ok:pl.indexOf('b')>=0},
   {e:'🔥',ar:'خريج المتوسطين',en:'Intermediate graduate',da:'أكمل خطة المتوسطين (60 يوماً)',de:'Finish the 60-day intermediate plan',ok:pl.indexOf('m')>=0},
   {e:'⚡',ar:'خريج المتقدمين',en:'Advanced graduate',da:'أكمل خطة المتقدمين (90 يوماً)',de:'Finish the 90-day advanced plan',ok:pl.indexOf('a')>=0}
  ];
  return b;
}

/* ---------- plan state ---------- */
const hasPlan=()=>!!(U.plan&&U.plan.id);
function planStart(id){
  if(U.plan&&U.plan.id)U.planHist.push(Object.assign({},U.plan,{ended:tk()}));
  U.plan={id:id,start:tk(),cur:1,done:{},fin:false};save();
}
function planUnlockKey(){const pl=U.plan;if(!pl||pl.fin)return null;if(pl.cur<=1)return pl.start;const prev=pl.done[pl.cur-1];return prev?addK(prev.date,1):pl.start}
function planState(n){
  const pl=U.plan;if(!pl)return 'lock';if(pl.done[n])return 'done';
  if(n===pl.cur&&!pl.fin)return tk()>=planUnlockKey()?'open':'wait';
  return 'lock';
}
const planTasks=()=>hasPlan()?getPlan(U.plan.id):[];
const planProgress=()=>{if(!hasPlan())return{done:0,total:0,pct:0};const t=PLAN_META[U.plan.id].days,d=Object.keys(U.plan.done).length;return{done:d,total:t,pct:Math.round(d/t*100)}};
function currentTask(){if(!hasPlan()||U.plan.fin)return null;return getPlan(U.plan.id)[U.plan.cur-1]||null}

/* verification: returns {ok, errs:[{c,v}]} */
function verifyTask(task,e){
  const meta=PLAN_META[U.plan.id],errs=[];
  if(task.kind==='rest'){if(!e.steps)errs.push({c:'steps'});return{ok:!errs.length,errs:errs}}
  const need=task.km*meta.thr,km=+e.km||0,min=+e.min||0;
  if(km<need-1e-6)errs.push({c:'dist',v:need});
  if(min<=0)errs.push({c:'time0'});
  else{
    if((task.kind==='rw'||task.kind==='walk'||task.kind==='cont')&&task.min&&min<task.min*.8)errs.push({c:'time',v:Math.ceil(task.min*.8)});
    if(km>0.2){const pace=min/km,slow=task.kind==='walk'?24:meta.slow;if(pace<2.5)errs.push({c:'fast'});else if(pace>slow)errs.push({c:'slow'})}
  }
  if(e.mode!=='gps'){if(!e.steps)errs.push({c:'steps'});if(!e.confirm)errs.push({c:'confirm'})}
  return{ok:!errs.length,errs:errs};
}
function verifyMsg(errs,task){
  const m={dist:x=>tr('المسافة أقل من المطلوب. يلزم على الأقل '+fDU(x.v,2)+'.','Distance is too short. You need at least '+fDU(x.v,2)+'.'),
    time0:()=>tr('أدخل مدة التمرين بالدقائق.','Enter the workout time in minutes.'),
    time:x=>tr('المدة أقل من المطلوب. يلزم على الأقل '+x.v+' دقيقة.','Time is too short. You need at least '+x.v+' minutes.'),
    fast:()=>tr('السرعة المُدخلة غير واقعية. تأكد من المسافة والدقائق.','That pace is not realistic. Check the distance and minutes.'),
    slow:()=>tr('الوتيرة بطيئة جداً لهذا التمرين. تأكد من الأرقام.','That pace is too slow for this workout. Check the numbers.'),
    steps:()=>tr('علّم كل خطوات القائمة أولاً.','Tick every checklist step first.'),
    confirm:()=>tr('أكّد أنك أنجزت التمرين بنفسك.','Confirm that you really did the workout.')};
  return errs.map(x=>m[x.c](x));
}
function completeTask(n,e){
  const pl=U.plan,t=getPlan(pl.id)[n-1],key=tk();
  pl.done[n]={date:key,km:r2(+e.km||0),min:Math.round(+e.min||0),ver:e.mode==='gps'?'gps':(t.kind==='rest'?'rest':'manual')};
  pl.cur=n+1;if(n>=PLAN_META[pl.id].days){pl.fin=true;pl.finDate=key}
  save();
  if(t.kind==='rest')addActivity(key,{rest:true});else addActivity(key,{km:e.km,min:e.min,ver:e.mode,plan:n});
  return{t:t,fin:!!pl.fin};
}

/* ---------- races ---------- */
const RACE_DIST=[
 {km:1,ar:'1 كم',en:'1 km'},{km:MI,ar:'1 ميل',en:'1 mile'},{km:3,ar:'3 كم',en:'3 km'},{km:5,ar:'5 كم',en:'5 km'},
 {km:10,ar:'10 كم',en:'10 km'},{km:21.0975,ar:'نصف ماراثون',en:'Half marathon'},{km:42.195,ar:'ماراثون',en:'Marathon'}
];
const sameDist=(a,b)=>Math.abs(a-b)/Math.max(a,b)<.012;
const racesFor=km=>U.races.filter(r=>sameDist(r.distKm,km)).sort((a,b)=>a.sec-b.sec);
const raceBest=km=>racesFor(km)[0]||null;
function distLabel(km){const f=RACE_DIST.find(x=>sameDist(x.km,km));return f?(LANG==='ar'?f.ar:f.en):fDU(km,2)}
function ghostTime(race,d){
  if(!race)return null;
  const xs=[0],ys=[0],step=race.step||.1;
  (race.cp||[]).forEach((t,i)=>{xs.push((i+1)*step);ys.push(t)});
  if(xs[xs.length-1]<race.distKm-1e-6){xs.push(race.distKm);ys.push(race.sec)}
  if(d<=0)return 0;
  for(let i=1;i<xs.length;i++){if(d<=xs[i])return ys[i-1]+(ys[i]-ys[i-1])*(d-xs[i-1])/(xs[i]-xs[i-1])}
  return race.sec*d/race.distKm;
}
function saveRace(r){
  r.id='r'+Date.now();U.races.unshift(r);if(U.races.length>200)U.races.length=200;save();
  addActivity(r.date,{km:r.distKm,min:r.sec/60,ver:r.mode==='gps'?'gps':'manual'});
  return r;
}

/* ---------- predictor ---------- */
function bestEffort(){
  const cutoff=addK(tk(),-180);let best=null;
  const cand=(km,sec)=>{if(!(km>=1&&sec>0))return;const t5=sec*Math.pow(5/km,1.06);if(!best||t5<best.t5)best={km:km,sec:sec,t5:t5}};
  U.races.forEach(r=>{if(r.date>=cutoff)cand(r.distKm,r.sec)});
  runDays().forEach(r=>{if(r.date>=cutoff&&r.km>=1.5&&r.km<=25&&r.min>0)cand(r.km,r.min*60)});
  return best;
}
function predictTimes(d){
  const p=U.prof||{},b=bmiVal(),age=p.age||30,exp=p.exp||0;
  let ws=5;if(age>=60)ws-=.5;if(b&&b>=30)ws-=.4;
  const walk=d/ws*3600*(1+Math.max(0,d-8)*.006);
  const be=bestEffort();let run,jog,basis;
  if(be){run=be.sec*Math.pow(d/be.km,1.06);jog=run*1.2;basis='history'}
  else{let base=[8,9,10.5,12][exp];if(b&&b>=30)base-=1.2;else if(b&&b>=27)base-=.6;if(age>=50)base-=.6;base=Math.max(6.5,base);
    run=5/base*3600*Math.pow(d/5,1.06);jog=run*1.2;basis='profile'}
  jog=Math.min(jog,walk*.85);run=Math.min(run,jog*.95);
  return{walk:walk,jog:jog,run:run,basis:basis,be:be};
}

/* ---------- reports ---------- */
function periodBounds(kind,off){
  if(kind==='week'){const s=addD(wkStart(new Date()),off*7);return{from:dk(s),to:dk(addD(s,6)),start:s}}
  const d=new Date();d.setDate(1);d.setHours(0,0,0,0);d.setMonth(d.getMonth()+off);
  return{from:dk(d),to:dk(new Date(d.getFullYear(),d.getMonth()+1,0)),start:d};
}
function buildReport(kind,off){
  const b=periodBounds(kind,off),pb=periodBounds(kind,off-1);
  const cur=rangeStats(b.from,b.to),prev=rangeStats(pb.from,pb.to);
  const series=[];
  if(kind==='week'){for(let i=0;i<7;i++){const d=addD(b.start,i),k=dk(d);series.push({l:dayShort(d),v:dayKm(k),k:k})}}
  else{const n=pd(b.to).getDate();let w=0;while(w*7<n){const f=addD(b.start,w*7),t=addD(b.start,Math.min(n-1,w*7+6));series.push({l:(w*7+1)+'–'+Math.min(n,w*7+7),v:rangeStats(dk(f),dk(t)).km});w++}}
  let planDone=0;if(U.plan)Object.keys(U.plan.done).forEach(n=>{const d=U.plan.done[n].date;if(d>=b.from&&d<=b.to)planDone++});
  const change=prev.km>0?Math.round((cur.km-prev.km)/prev.km*100):null;
  return{kind:kind,off:off,from:b.from,to:b.to,cur:cur,prev:prev,series:series,planDone:planDone,change:change,start:b.start};
}
function reportNote(r){
  const c=r.cur,pv=r.prev,ch=r.change,wk=r.kind==='week';
  if(!c.runs)return tr('لا يوجد جري مسجّل في هذه الفترة. ابدأ بخطوة صغيرة اليوم، حتى 15 دقيقة تكفي.','No runs logged in this period. Start with one small step today; even 15 minutes counts.');
  let s='';
  if(ch==null)s=tr('بداية جيدة! هذه أولى فتراتك المسجّلة.','A good start! This is your first recorded period.');
  else if(ch>35)s=tr('قفزت '+ch+'% عن الفترة السابقة. جميل، لكن حافظ على التدرّج وامنح جسمك وقتاً للتعافي.','Up '+ch+'% on the last period. Great, but keep it gradual and give your body time to recover.');
  else if(ch>=5)s=tr('تحسّن '+ch+'% عن الفترة السابقة. استمرارك يؤتي ثماره.','Up '+ch+'% on the last period. Your consistency is paying off.');
  else if(ch>-5)s=tr('أداء ثابت مقارنة بالفترة السابقة. الثبات أساس التطور.','Steady compared with the last period. Consistency is the foundation of progress.');
  else s=tr('انخفض '+Math.abs(ch)+'% عن الفترة السابقة. لا بأس، عُد بتمرين خفيف وسيعود الإيقاع.','Down '+Math.abs(ch)+'% on the last period. That is fine; come back with an easy session and the rhythm returns.');
  if(c.pace&&pv.pace&&c.pace<pv.pace*.97)s+=' '+tr('وتيرتك أسرع من قبل.','Your pace is faster than before.');
  if(wk&&c.runs>=5)s+=' '+tr('تذكّر أن تضع يوم راحة.','Remember to schedule a rest day.');
  return s;
}
