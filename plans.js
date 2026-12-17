'use strict';
/* ============ plans: 60-day beginner · 60-day intermediate · 90-day advanced ============ */
const PLAN_META={
 b:{id:'b',days:60,icon:'🌱',thr:.75,slow:22,
    name:['خطة المبتدئين','Beginner plan'],goal:['من الصفر إلى جري 5 كم','From zero to a 5 km run'],
    who:['لمن لا يجري حالياً أو بدأ حديثاً. تدرّج لطيف بين الجري والمشي.','For anyone who does not run yet. A gentle run/walk build-up.'],
    freq:['3 تمارين + مشي خفيف + 3 أيام راحة كل أسبوع','3 workouts + 1 easy walk + 3 rest days a week']},
 m:{id:'m',days:60,icon:'🔥',thr:.85,slow:13,
    name:['خطة المتوسطين','Intermediate plan'],goal:['من 5 كم إلى سباق 10 كم','From 5 km to a 10 km race'],
    who:['لمن يستطيع جري 5 كم تقريباً بلا توقف ويريد رفع المستوى.','For runners who can run about 5 km non-stop and want to level up.'],
    freq:['4 جريات + مشي استشفاء + يومان راحة كل أسبوع','4 runs + a recovery walk + 2 rest days a week']},
 a:{id:'a',days:90,icon:'⚡',thr:.85,slow:11,
    name:['خطة المتقدمين','Advanced plan'],goal:['90 يوماً نحو نصف ماراثون (21.1 كم)','90 days to a half marathon (21.1 km)'],
    who:['لمن يجري بانتظام ويتحمّل حمل تدريبي عالياً. برنامج مكثّف بفترات سرعة وجري طويل.','For regular runners who can handle a high load: intervals, tempo and long runs.'],
    freq:['6 جريات + يوم راحة كل أسبوع، مع أسابيع تخفيف','6 runs + 1 rest day a week, with recovery weeks']}
};
const pmName=id=>lx({ar:PLAN_META[id].name[0],en:PLAN_META[id].name[1]});
const pm=(id,f)=>PLAN_META[id][f][LANG==='ar'?0:1];

const KIND_EM={rest:'😴',walk:'🚶',rw:'🏃',cont:'🏃',easy:'🏃',int:'⚡',tempo:'🔥',long:'🛣️',rec:'🧘',test:'🏁'};
const T=(n,wk,kind,km,min,p)=>({n:n,wk:wk,kind:kind,km:r1(km),min:Math.round(min||0),p:p||{}});

/* ---- beginner ---- */
const B_WEEKS=[
 [[60,120,6],[60,120,6],[60,120,7]],
 [[90,120,5],[90,120,6],[90,120,6]],
 [[120,120,5],[120,120,5],[120,90,6]],
 [[180,120,4],[180,120,5],[180,90,5]],
 [[300,120,3],[360,120,3],[420,120,3]],
 [[480,120,2],[600,120,2],[600,120,2]],
 [[720,120,2],[720,120,2],[840,120,2]],
 [['c',20],['c',25],['c',28]]
];
const B_WALK=[20,20,25,25,30,30,30,30];
const JOG_B=.115,WALK_B=.075;
function bSession(n,wk,s){
  if(s[0]==='c'){const j=s[1];return T(n,wk,'cont',(j*JOG_B+10*WALK_B)*.95,j+10,{jog:j})}
  const j=s[0],w=s[1],r=s[2],seq=[{ph:'walk',s:300}];
  for(let i=0;i<r;i++){seq.push({ph:'jog',s:j});if(i<r-1)seq.push({ph:'walk',s:w})}
  seq.push({ph:'walk',s:300});
  const tj=r*j/60,tw=(300+(r-1)*w+300)/60;
  return T(n,wk,'rw',(tj*JOG_B+tw*WALK_B)*.95,tj+tw,{j:j,w:w,r:r,seq:seq});
}
function buildB(){
  const a=[];
  for(let w=0;w<8;w++){
    const s=B_WEEKS[w],b=w*7;
    a.push(bSession(b+1,w+1,s[0]));
    a.push(T(b+2,w+1,'rest',0,0));
    a.push(bSession(b+3,w+1,s[1]));
    a.push(T(b+4,w+1,'walk',B_WALK[w]*WALK_B*1.1,B_WALK[w],{mins:B_WALK[w]}));
    a.push(bSession(b+5,w+1,s[2]));
    a.push(T(b+6,w+1,'rest',0,0));
    a.push(T(b+7,w+1,'rest',0,0));
  }
  a.push(T(57,9,'easy',3,0,{easy:1}));
  a.push(T(58,9,'rest',0,0));
  a.push(T(59,9,'walk',1.6,20,{mins:20}));
  a.push(T(60,9,'test',5,0,{name:'5K'}));
  return a;
}

/* ---- intermediate ---- */
const M_WEEKS=[
 {e:3,q:['int',5,120,120],e2:3,l:5},{e:3.5,q:['int',6,120,120],e2:3,l:6},{e:4,q:['tempo',15],e2:3.5,l:7},{e:3,q:['int',5,120,120],e2:3,l:5},
 {e:4.5,q:['int',5,180,120],e2:4,l:8},{e:5,q:['tempo',20],e2:4,l:9},{e:5,q:['int',6,180,120],e2:4.5,l:10},{e:4,q:['tempo',15],e2:3.5,l:6}
];
function buildM(){
  const a=[],pc=6.3;
  M_WEEKS.forEach((W,w)=>{
    const b=w*7,wk=w+1;let q;
    if(W.q[0]==='int'){const f=W.q[2],r=W.q[3],reps=W.q[1];q=T(b+3,wk,'int',(20+reps*(f+r)/60)/pc,20+reps*(f+r)/60,{reps:reps,f:f,r:r})}
    else q=T(b+3,wk,'tempo',(20+W.q[1])/pc,20+W.q[1],{tempo:W.q[1]});
    a.push(T(b+1,wk,'easy',W.e,W.e*pc));a.push(T(b+2,wk,'rest',0,0));a.push(q);
    a.push(T(b+4,wk,'easy',W.e2,W.e2*pc));a.push(T(b+5,wk,'rest',0,0));
    a.push(T(b+6,wk,'long',W.l,W.l*pc*1.05));a.push(T(b+7,wk,'walk',2.4,30,{mins:30,rec:1}));
  });
  a.push(T(57,9,'easy',3,19));a.push(T(58,9,'rest',0,0));a.push(T(59,9,'easy',2,13,{shake:1}));a.push(T(60,9,'test',10,0,{name:'10K'}));
  return a;
}

/* ---- advanced ---- */
const A_F=[.85,.9,.95,.78,1,1.05,1.1,.85,1.15,1.2,1,.8];
const A_TEMPO=[20,22,25,18,28,30,32,20,35,38,25,20];
const A_SETS=[
 {ar:'6 × 800 م',en:'6 × 800 m',main:4.8},{ar:'5 × 1000 م',en:'5 × 1000 m',main:5},{ar:'8 × 400 م',en:'8 × 400 m',main:3.2},
 {ar:'4 × 1200 م',en:'4 × 1200 m',main:4.8},{ar:'3 × 1600 م',en:'3 × 1600 m',main:4.8},{ar:'هرمي 400-800-1200-800-400',en:'Pyramid 400-800-1200-800-400',main:3.6},
 {ar:'6 × 1000 م',en:'6 × 1000 m',main:6},{ar:'10 × 400 م',en:'10 × 400 m',main:4}
];
const A_SETIDX=[0,1,2,0,3,4,5,2,6,7,1,0];
const hk=v=>Math.round(v*2)/2;
function buildA(){
  const a=[];
  A_F.forEach((f,w)=>{
    const b=w*7,wk=w+1,set=A_SETS[A_SETIDX[w]],tm=A_TEMPO[w],pe=5.5;
    const e1=hk(6*f),e2=hk(6*f),q1=hk(4+set.main*1.4),q2=hk(20/5.75+tm/4.9),L=Math.min(22,hk(15*f)),rec=f<.9?4:5;
    a.push(T(b+1,wk,'easy',e1,e1*pe));
    a.push(T(b+2,wk,'int',q1,q1*5.3,{set:set}));
    a.push(T(b+3,wk,'easy',e2,e2*pe,{strides:1}));
    a.push(T(b+4,wk,'tempo',q2,q2*5.1,{tempo:tm}));
    a.push(T(b+5,wk,'rest',0,0));
    a.push(T(b+6,wk,'long',L,L*pe*1.05));
    a.push(T(b+7,wk,'rec',rec,rec*6));
  });
  a.push(T(85,13,'easy',8,44));
  a.push(T(86,13,'int',7,37,{set:{ar:'4 × 1000 م',en:'4 × 1000 m',main:4},light:1}));
  a.push(T(87,13,'easy',5,28,{strides:1}));
  a.push(T(88,13,'rest',0,0));
  a.push(T(89,13,'easy',3,17,{shake:1}));
  a.push(T(90,13,'test',21.1,0,{name:'HM'}));
  return a;
}
const _planCache={};
function getPlan(id){if(!_planCache[id])_planCache[id]=id==='b'?buildB():id==='m'?buildM():buildA();return _planCache[id]}

/* ---- text for a task (built at render time, so language and unit changes apply) ---- */
const dm=s=>r1(s/60)+' '+tr('د','min');
function taskText(t){
  const k=t.kind,p=t.p||{},K=fDU(t.km,1);
  const sWarm=tr('سخّن بمشي سريع 5 دقائق','Warm up with a 5-minute brisk walk');
  const sCool=tr('برّد بمشي ثم إطالة خفيفة','Cool down with an easy walk and light stretching');
  const sWarmR=tr('سخّن بجري خفيف 10–15 دقيقة','Warm up with 10–15 minutes of easy jogging');
  const sCoolR=tr('برّد بجري خفيف ثم إطالة','Cool down with easy jogging and stretching');
  switch(k){
   case 'rest':return{title:tr('يوم راحة','Rest day'),desc:tr('الراحة جزء من التدريب: جسمك يصير أقوى أثناء التعافي. لا جري اليوم، فقط اعتنِ بنفسك.','Rest is part of training: you get stronger while you recover. No running today, just look after yourself.'),
     steps:[tr('أنام 7–8 ساعات الليلة','I will sleep 7–8 hours tonight'),tr('شربت ماءً كافياً اليوم','I drank enough water today'),tr('أجريت إطالة خفيفة 10 دقائق','I did 10 minutes of light stretching')]};
   case 'walk':return{title:p.rec?tr('مشي استشفاء','Recovery walk'):tr('مشي سريع','Brisk walk'),desc:tr('امشِ '+p.mins+' دقيقة بوتيرة تسمح لك بالكلام. الهدف نحو '+K+'.','Walk for '+p.mins+' minutes at a pace where you can still talk. Target about '+K+'.'),
     steps:[tr('ارتديت حذاءً مريحاً','I wore comfortable shoes'),tr('مشيت '+p.mins+' دقيقة بوتيرة سريعة','I walked '+p.mins+' minutes briskly'),tr('أنهيت بإطالة خفيفة','I finished with light stretching')]};
   case 'rw':return{title:tr('جري ومشي بالتناوب','Run / walk intervals'),
     desc:tr('كرّر '+p.r+' مرات: جري خفيف '+dm(p.j)+' ثم مشي '+dm(p.w)+'. المدة الكلية نحو '+t.min+' دقيقة، والمسافة نحو '+K+'. لا تركض بسرعة، يجب أن تستطيع الكلام.','Repeat '+p.r+' times: '+dm(p.j)+' easy jog, then '+dm(p.w)+' walk. Total about '+t.min+' minutes and '+K+'. Keep it slow enough to talk.'),
     steps:[sWarm,tr('أنجزت كل التكرارات ('+p.r+' × جري '+dm(p.j)+')','I finished every repeat ('+p.r+' × '+dm(p.j)+' jog)'),sCool]};
   case 'cont':return{title:tr('جري متواصل','Continuous jog'),desc:tr('اجرِ '+p.jog+' دقيقة متواصلة بوتيرة مريحة بين مشيتين قصيرتين (5 دقائق للتسخين والتبريد). الهدف نحو '+K+'.','Jog '+p.jog+' minutes without stopping at an easy pace, with a 5-minute walk before and after. Target about '+K+'.'),
     steps:[sWarm,tr('جريت '+p.jog+' دقيقة متواصلة','I jogged '+p.jog+' minutes continuously'),sCool]};
   case 'easy':return{title:p.shake?tr('جري تنشيط خفيف','Shake-out jog'):tr('جري خفيف','Easy run'),desc:tr('اجرِ '+K+' بوتيرة مريحة تسمح لك بالكلام.'+(p.strides?' في النهاية أضف 4 تسارعات قصيرة (20 ثانية).':'')+(p.shake?' الهدف أن تبقى منتعشاً قبل التحدي.':''),'Run '+K+' at a conversational pace.'+(p.strides?' Finish with 4 short strides (20 s).':'')+(p.shake?' The goal is to stay fresh for the big day.':'')),
     steps:[sWarm,tr('أنجزت '+K+' بوتيرة مريحة','I ran '+K+' at an easy pace'),sCool]};
   case 'int':{const set=p.set?lx(p.set):(p.reps+' × ('+dm(p.f)+' '+tr('سريع','fast')+' + '+dm(p.r)+' '+tr('هرولة','easy jog')+')');
     return{title:tr('فترات سرعة','Speed intervals'),desc:tr('إحماء 10–15 دقيقة، ثم: '+set+(p.set?' بوتيرة سباق 5 كم مع هرولة بين التكرارات':'')+'، ثم تبريد 10 دقائق. المسافة الكلية نحو '+K+'.','Warm up 10–15 minutes, then: '+set+(p.set?' at 5K race pace with easy jogs between reps':'')+', then cool down 10 minutes. Total about '+K+'.'),
     steps:[sWarmR,tr('نفّذت المجموعة كاملة: '+set,'I completed the full set: '+set),sCoolR]}}
   case 'tempo':return{title:tr('جري إيقاعي','Tempo run'),desc:tr('إحماء 10 دقائق، ثم '+p.tempo+' دقيقة بوتيرة "صعبة لكن مسيطر عليها"، ثم تبريد 10 دقائق. المسافة الكلية نحو '+K+'.','Warm up 10 minutes, then '+p.tempo+' minutes at a "comfortably hard" pace, then cool down 10 minutes. Total about '+K+'.'),
     steps:[sWarmR,tr('أنجزت '+p.tempo+' دقيقة إيقاعية','I held '+p.tempo+' minutes at tempo pace'),sCoolR]};
   case 'long':return{title:tr('الجري الطويل','Long run'),desc:tr('اجرِ '+K+' ببطء وثبات. هدف اليوم التحمّل لا السرعة. خذ ماءً معك.','Run '+K+' slowly and steadily. Today is about endurance, not speed. Carry water.'),
     steps:[sWarmR,tr('أكملت '+K+' بوتيرة ثابتة','I completed '+K+' at a steady pace'),sCoolR]};
   case 'rec':return{title:tr('جري استشفاء','Recovery run'),desc:tr('اجرِ '+K+' ببطء شديد لتحريك الساقين دون إجهاد.','Run '+K+' very slowly to loosen your legs without stress.'),
     steps:[sWarm,tr('جريت '+K+' ببطء','I ran '+K+' very slowly'),sCool]};
   case 'test':{const nm=p.name==='HM'?tr('نصف ماراثون','Half marathon'):(p.name||'');return{title:tr('التحدي النهائي: '+nm,'Final challenge: '+nm),desc:tr('هذا هو يومك! اجرِ '+K+' بوتيرة تتحكم بها. ابدأ ببطء وزد السرعة في النصف الثاني.','This is your day! Run '+K+' at a pace you control. Start slow and speed up in the second half.'),
     steps:[sWarm,tr('أنجزت '+K,'I finished '+K),sCool]}}
  }
  return{title:'',desc:'',steps:[]};
}
const taskShort=t=>{const x=taskText(t);return x.title};
