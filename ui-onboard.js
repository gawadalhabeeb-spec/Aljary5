'use strict';
/* ============ splash · login · onboarding ============ */
const show=id=>$$('.scr').forEach(s=>s.classList.toggle('on',s.id===id));

function boot(){
  const u=DB.users[DB.session];
  if(u)enter(DB.session);else if(Object.keys(DB.users).length)showLogin();else startOnb('new');
}
function enter(id){
  DB.session=id;U=DB.users[id];migrateUser(U);save();
  applyTheme(DB.set.theme);applyIcon(DB.set.icon);
  show('app');renderChrome();checkCups(true);go('home');chk();
  if(typeof sbToken==='function'&&SB.on&&U.online&&U.online.refresh)sbSync().catch(()=>{});
  if(!U.prof)setTimeout(()=>startOnb('profile'),250);
}

/* ---------- login ---------- */
let loginSel=null;
function showLogin(){loginSel=DB.session&&DB.users[DB.session]?DB.session:Object.keys(DB.users)[0];renderLogin();show('login')}
function renderLogin(){
  const ids=Object.keys(DB.users),u=DB.users[loginSel];
  $('#login').innerHTML='<div class="hero mid"><img src="hero.jpg" alt=""><div class="in"><h1>'+tr('أهلاً بعودتك','Welcome back')+'</h1><p>'+tr('سجّل الدخول لمتابعة تقدمك','Sign in to continue your progress')+'</p></div></div>'+
   '<div class="obwrap"><div class="chips" id="lacc" style="margin-bottom:14px">'+ids.map(i=>{const x=DB.users[i],p=x.prof;return '<button class="opt'+(i===loginSel?' sel':'')+'" data-id="'+i+'" style="padding:8px 12px">'+(p?avatarSVG(p.g,p.av?p.av.s:0,p.av?p.av.c:0,''):'<span class="em">🏃</span>')+'<span>'+esc(x.name)+'</span></button>'}).join('')+'</div>'+
   (u&&u.pin?'<label>'+tr('الرمز السري','PIN')+'<input id="lp" type="password" inputmode="numeric" maxlength="8" autocomplete="off"></label>':'<p class="hint">'+tr('هذا حساب بدون رمز.','This account has no PIN.')+'</p>')+
   '<button class="btn block" id="lg">'+tr('دخول','Sign in')+'</button><button class="lnk" id="lnew">'+tr('إنشاء حساب جديد','Create a new account')+'</button>'+
   '<div class="seg mt2"><button data-l="ar" class="'+(LANG==='ar'?'on':'')+'">العربية</button><button data-l="en" class="'+(LANG==='en'?'on':'')+'">English</button></div></div>';
  $('#lacc').onclick=e=>{const b=e.target.closest('.opt');if(b){loginSel=b.dataset.id;renderLogin()}};
  $('#lg').onclick=async()=>{const x=DB.users[loginSel];if(!x)return;if(x.pin&&await hash(x.name+':'+($('#lp').value.trim()))!==x.pin)return toast(tr('الرمز غير صحيح','Wrong PIN'));enter(loginSel)};
  $('#lnew').onclick=()=>startOnb('new');
  $('#login .seg').onclick=e=>{const b=e.target.closest('button');if(b){setLang(b.dataset.l);renderLogin()}};
}

/* ---------- onboarding ---------- */
let ob=null;
const OB_NEW=['welcome','gender','who','body','exp','goal','sched','limits','plan','account'];
const OB_PROF=['gender','who','body','exp','goal','sched','limits','plan'];
function startOnb(mode){
  const old=U&&U.prof?U.prof:{};
  ob={mode:mode,step:0,g:old.g||'m',skin:old.av?old.av.s:1,col:old.av?old.av.c:0,name:mode==='profile'&&U?U.name:'',age:old.age||25,h:old.h||172,w:old.w||70,exp:old.exp==null?0:old.exp,goal:old.goal||'fit',dpw:old.dpw||3,tod:old.tod||'m',
     remOn:true,remTime:'06:00',limits:old.limits||[],plan:null,gset:false};
  ob.ST=mode==='new'?OB_NEW:OB_PROF;
  buildOnbShell();show('onb');renderOb();
}
function buildOnbShell(){
  $('#onb').innerHTML='<div class="hero" id="obHero"><img src="hero.jpg" alt=""><div class="in"><h1>'+tr('الجري','Aljary')+'</h1><p>'+tr('اركض نحو أفضل نسخة منك','Run toward your best self')+'</p></div></div>'+
   '<div class="obwrap"><div id="dots"></div><div id="obBody"></div><div class="nav"><button class="btn ghost" id="prev">'+tr('السابق','Back')+'</button><button class="btn grow" id="next">'+tr('التالي','Next')+'</button></div></div>';
  $('#next').onclick=obNext;$('#prev').onclick=()=>{if(ob.step>0){ob.step--;renderOb()}else if(DB.session||Object.keys(DB.users).length){if(ob.mode==='profile'){show('app')}else showLogin()}};
}
function obNext(){
  const s=ob.ST[ob.step];
  if(s==='who'){if(ob.mode==='new'&&!ob.name.trim())return toast(tr('اكتب اسمك','Enter your name'))}
  if(s==='plan'&&ob.mode==='profile')return finishOnb(false);
  ob.step++;renderOb();
}
function obProfile(){return{g:ob.g,av:{s:ob.skin,c:ob.col},age:ob.age,h:ob.h,w:ob.w,exp:ob.exp,goal:ob.goal,dpw:ob.dpw,tod:ob.tod,limits:ob.limits}}
function renderOb(){
  const s=ob.ST[ob.step],n=ob.ST.length;let h='';
  $('#dots').innerHTML=ob.ST.map((_,i)=>'<i class="'+(i<=ob.step?'on':'')+'"></i>').join('');
  $('#obHero').className='hero '+(s==='welcome'?'tall':'');$('#obHero').style.height=s==='welcome'?'':'110px';
  const H=(a,b,c,d)=>'<h2 class="ob-h">'+tr(a,b)+'</h2><p class="ob-s">'+tr(c,d)+'</p>';
  if(s==='welcome')h='<h2 class="ob-h">'+tr('خطط تدريب، تتبع GPS، كؤوس وترتيب عالمي','Training plans, GPS, cups and a global ranking')+'</h2><p class="ob-s">'+tr('نسألك بضعة أسئلة لنبني لك تجربة تناسب جسمك وهدفك.','A few quick questions so we can tailor everything to you.')+'</p><div class="seg"><button data-l="ar" class="'+(LANG==='ar'?'on':'')+'">العربية</button><button data-l="en" class="'+(LANG==='en'?'on':'')+'">English</button></div>';
  if(s==='gender')h=H('من سيركض معنا؟','Who is running?','اختر ما يناسبك لنخصّص التدريب لك.','Pick what fits so we can tailor your training.')+
    '<div class="gcards"><button class="gcard'+(ob.g==='m'?' sel':'')+'" data-g="m">'+avatarSVG('m',ob.skin,ob.col)+'<span>'+tr('ذكر','Male')+'</span></button><button class="gcard'+(ob.g==='f'?' sel':'')+'" data-g="f">'+avatarSVG('f',ob.skin,ob.col)+'<span>'+tr('أنثى','Female')+'</span></button></div>'+
    '<p class="hint ctr mt">'+tr('لون البشرة','Skin tone')+'</p><div class="dotrow" id="skins">'+SKINS.map((c,i)=>'<button data-i="'+i+'" class="'+(i===ob.skin?'sel':'')+'" style="background:'+c+'" aria-label="skin '+i+'"></button>').join('')+'</div>'+
    '<p class="hint ctr">'+tr('لون القميص','Shirt colour')+'</p><div class="dotrow" id="tops">'+TOPS.map((c,i)=>'<button data-i="'+i+'" class="'+(i===ob.col?'sel':'')+'" style="background:'+c+'" aria-label="colour '+i+'"></button>').join('')+'</div>';
  if(s==='who')h=H('عرّفنا بنفسك','Tell us about you','الاسم والعمر يساعدان المدرب على اختيار الإيقاع المناسب.','Name and age help the coach pick the right pace.')+
    (ob.mode==='new'?'<label>'+tr('اسمك','Your name')+'<input type="text" id="obName" maxlength="20" value="'+esc(ob.name)+'" autocomplete="off"></label>':'')+
    '<label>'+tr('العمر','Age')+'</label><div class="bigval num" id="ageV">'+ob.age+' <small>'+tr('سنة','years')+'</small></div><input type="range" id="age" min="10" max="90" value="'+ob.age+'">';
  if(s==='body')h=H('طولك ووزنك','Your height and weight','نستعملهما لحساب مؤشر كتلة الجسم، السعرات، وكمية الماء المناسبة.','Used for BMI, calories and a hydration target.')+
    '<label>'+tr('الطول','Height')+'</label><div class="bigval num" id="hV">'+ob.h+' <small>cm</small></div><input type="range" id="hh" min="120" max="220" value="'+ob.h+'">'+
    '<label>'+tr('الوزن','Weight')+'</label><div class="bigval num" id="wV">'+ob.w+' <small>kg</small></div><input type="range" id="ww" min="30" max="200" value="'+ob.w+'"><div class="bmi"><i id="bmiPin"></i></div><p class="hint" id="bmiTxt"></p>';
  if(s==='exp')h=H('ما مستواك الحالي؟','What is your current level?','اختر الأقرب لحالتك. لا يوجد خيار خاطئ.','Pick the closest one. There is no wrong answer.')+
    '<div class="opts one">'+[[0,'🌱','لا أجري حالياً','I do not run right now','أبدأ من الصفر أو عدت بعد انقطاع طويل','Starting from zero or after a long break'],[1,'🚶','أمشي أو أجري أحياناً','I walk or jog sometimes','أقل من 3 كم بلا توقف','Less than 3 km non-stop'],[2,'🏃','أجري 5 كم تقريباً بلا توقف','I can run about 5 km non-stop','أجري مرتين أو ثلاثاً أسبوعياً','I run two or three times a week'],[3,'⚡','عدّاء منتظم','Regular runner','10 كم فأكثر أو 25 كم+ أسبوعياً','10 km or more, or 25+ km a week']].map(o=>'<button class="opt'+(ob.exp===o[0]?' sel':'')+'" data-v="'+o[0]+'"><span class="em">'+o[1]+'</span><span>'+tr(o[2],o[3])+'<small>'+tr(o[4],o[5])+'</small></span></button>').join('')+'</div>';
  if(s==='goal')h=H('ما هدفك الأساسي؟','What is your main goal?','سنضبط نصائح المدرب حسب هدفك.','The coach tips will follow your goal.')+
    '<div class="opts">'+[['fit','💪','لياقة عامة','General fitness'],['lose','⚖️','إنقاص الوزن','Lose weight'],['race','🏁','سباق أو تحدّي','A race or challenge'],['health','❤️','صحة وراحة نفسية','Health and calm'],['fun','🎉','المتعة فقط','Just for fun']].map(o=>'<button class="opt'+(ob.goal===o[0]?' sel':'')+'" data-v="'+o[0]+'"><span class="em">'+o[1]+'</span><span>'+tr(o[2],o[3])+'</span></button>').join('')+'</div>';
  if(s==='sched')h=H('جدولك الأسبوعي','Your weekly schedule','كم يوماً تستطيع التدرّب، ومتى تفضّل؟','How many days can you train, and when?')+
    '<label>'+tr('أيام التدريب في الأسبوع','Training days per week')+'</label><div class="chips" id="dpw" style="margin:8px 0 14px">'+[2,3,4,5,6].map(v=>'<button class="chip'+(ob.dpw===v?' ac':'')+'" data-v="'+v+'" style="padding:9px 18px;font-size:1rem">'+v+'</button>').join('')+'</div>'+
    '<label>'+tr('الوقت المفضّل','Preferred time')+'</label><div class="seg" id="tod" style="margin:8px 0 14px">'+[['m','🌅',tr('صباحاً','Morning')],['a','☀️',tr('ظهراً','Midday')],['e','🌙',tr('مساءً','Evening')]].map(o=>'<button data-v="'+o[0]+'" class="'+(ob.tod===o[0]?'on':'')+'">'+o[1]+' '+o[2]+'</button>').join('')+'</div>'+
    '<label class="sw"><input type="checkbox" id="ron" '+(ob.remOn?'checked':'')+'>'+tr('تذكير يومي بالتمرين','Daily workout reminder')+'</label><input type="time" id="rt" value="'+ob.remTime+'"><button class="btn ghost block" id="perm">'+tr('اسمح لنا بإرسال التذكيرات','Allow reminders')+'</button><p class="hint" id="permSt">'+permTxt()+'</p>';
  if(s==='limits')h=H('هل هناك ما يجب أن نراعيه؟','Anything we should know?','اختيار اختياري. يبقى على جهازك ويساعد المدرب على نصائح أكثر أماناً.','Optional. It stays on your device and keeps the coach advice safe.')+
    '<div class="chips" id="lim">'+[['none','✅',tr('لا شيء','Nothing')],['knees','🦵',tr('ألم الركبة','Knee pain')],['ankles','🦶',tr('الكاحل / القدم','Ankle / foot')],['back','🧍',tr('أسفل الظهر','Lower back')],['heart','❤️',tr('القلب أو الضغط','Heart or blood pressure')],['asthma','🫁',tr('الربو / التنفس','Asthma / breathing')],['recent','🩹',tr('إصابة حديثة','Recent injury')]].map(o=>'<button class="chip'+(ob.limits.indexOf(o[0])>=0?' ac':'')+'" data-v="'+o[0]+'" style="padding:9px 14px;font-size:.92rem">'+o[1]+' '+o[2]+'</button>').join('')+'</div><p class="hint mt">'+tr('هذا التطبيق لا يغني عن الطبيب. إن كانت لديك حالة صحية فاستشره قبل البدء.','This app is not a substitute for a doctor. If you have a health condition, check with one before you start.')+'</p>';
  if(s==='plan'){
    const pr=obProfile(),rec=recommendPlan(pr),hi=healthInfo(pr);if(!ob.plan)ob.plan=rec;
    h=H('خطتك المقترحة','Your suggested plan','اخترنا لك الأنسب حسب مستواك وجسمك. يمكنك اختيار غيرها.','Picked from your level and body. You can choose another one.')+
     (hi?'<div class="card flat"><div class="stat3"><div><b class="num">'+hi.bmi.toFixed(1)+'</b><small>BMI · '+hi.cat.t+'</small></div><div><b class="num">'+hi.water+'</b><small>'+tr('لتر ماء/يوم','L water/day')+'</small></div><div><b class="num">'+hi.kcalRun+'</b><small>'+tr('سعرة لكل كم','kcal per km')+'</small></div></div></div>':'')+
     '<div class="plans">'+['b','m','a'].map(id=>planCardHtml(id,id===rec,id===ob.plan)).join('')+'</div><p class="hint">'+tr('يمكنك تغيير الخطة لاحقاً من تبويب المدرب.','You can change the plan later in the Coach tab.')+'</p>';
  }
  if(s==='account')h=H('احفظ تقدمك','Save your progress','أنشئ حساباً على هذا الجهاز برمز سري، أو تابع كضيف.','Create an account on this device with a PIN, or continue as a guest.')+
    '<div class="card flat row"><div style="width:52px">'+avatarSVG(ob.g,ob.skin,ob.col)+'</div><div><b>'+esc(ob.name)+'</b><br><small>'+tr('رمز سري (4 إلى 8 أرقام)','PIN (4 to 8 digits)')+'</small></div></div>'+
    '<label>'+tr('رمز سري (اختياري)','PIN (optional)')+'<input type="password" id="ap" inputmode="numeric" maxlength="8" autocomplete="off"></label><button class="btn block" id="mk">'+tr('ابدأ الرحلة','Start the journey')+'</button><p class="hint">'+tr('البيانات محفوظة على هذا الجهاز. ويمكنك لاحقاً الانضمام للترتيب العالمي من تبويب الترتيب.','Your data stays on this device. You can join the global ranking later from the Ranking tab.')+'</p>';
  $('#obBody').innerHTML=h;
  $('#next').style.display=s==='account'?'none':'';$('#next').textContent=s==='plan'&&ob.mode==='profile'?tr('ابدأ','Start'):tr('التالي','Next');
  $('#prev').style.visibility=(ob.step===0&&ob.mode==='new'&&!Object.keys(DB.users).length)?'hidden':'visible';
  bindOb(s);
}
const permTxt=()=>!('Notification' in window)?tr('غير مدعوم في هذا المتصفح','Not supported in this browser'):({granted:tr('مسموح ✓','Allowed ✓'),denied:tr('مرفوض، فعّله من إعدادات المتصفح','Blocked, enable it in browser settings'),default:tr('لم يُطلب الإذن بعد','Not requested yet')})[Notification.permission];
function askPerm(){if(!('Notification' in window))return toast(tr('متصفحك لا يدعم التنبيهات','Notifications are not supported'));Notification.requestPermission().then(r=>{toast(r==='granted'?tr('تم السماح بالتنبيهات ✓','Notifications allowed ✓'):tr('لم يُسمح بالتنبيهات','Notifications not allowed'));const e=$('#permSt');if(e)e.textContent=permTxt()})}
function bmiUpdate(){
  const p=obProfile(),b=bmiVal(p),c=bmiCat(b),i=$('#bmiPin');if(!i)return;
  i.style.insetInlineStart=clamp((b-14)/(40-14)*100,0,100)+'%';
  const hi=healthInfo(p);$('#bmiTxt').textContent='BMI '+b.toFixed(1)+' · '+c.t+' — '+tr('الوزن الصحي لطولك تقريباً '+hi.minKg+'–'+hi.maxKg+' كغ','healthy weight for your height is about '+hi.minKg+'–'+hi.maxKg+' kg');
}
function bindOb(s){
  const b=$('#obBody');
  if(s==='welcome')$('.seg',b).onclick=e=>{const x=e.target.closest('button');if(x){setLang(x.dataset.l);buildOnbShell();renderOb()}};
  if(s==='gender'){
    $('.gcards',b).onclick=e=>{const x=e.target.closest('.gcard');if(x){ob.g=x.dataset.g;renderOb()}};
    $('#skins').onclick=e=>{const x=e.target.closest('button');if(x){ob.skin=+x.dataset.i;renderOb()}};
    $('#tops').onclick=e=>{const x=e.target.closest('button');if(x){ob.col=+x.dataset.i;renderOb()}};
  }
  if(s==='who'){const n=$('#obName');if(n)n.oninput=e=>ob.name=e.target.value;$('#age').oninput=e=>{ob.age=+e.target.value;$('#ageV').innerHTML=ob.age+' <small>'+tr('سنة','years')+'</small>'}}
  if(s==='body'){$('#hh').oninput=e=>{ob.h=+e.target.value;$('#hV').innerHTML=ob.h+' <small>cm</small>';bmiUpdate()};$('#ww').oninput=e=>{ob.w=+e.target.value;$('#wV').innerHTML=ob.w+' <small>kg</small>';bmiUpdate()};bmiUpdate()}
  if(s==='exp'||s==='goal')b.onclick=e=>{const x=e.target.closest('.opt');if(!x)return;if(s==='exp')ob.exp=+x.dataset.v;else ob.goal=x.dataset.v;ob.plan=null;renderOb()};
  if(s==='sched'){
    $('#dpw').onclick=e=>{const x=e.target.closest('.chip');if(x){ob.dpw=+x.dataset.v;renderOb()}};
    $('#tod').onclick=e=>{const x=e.target.closest('button');if(x){ob.tod=x.dataset.v;ob.remTime=({m:'06:30',a:'12:30',e:'18:30'})[ob.tod];renderOb()}};
    $('#ron').onchange=e=>ob.remOn=e.target.checked;$('#rt').onchange=e=>ob.remTime=e.target.value;$('#perm').onclick=askPerm;
  }
  if(s==='limits')$('#lim').onclick=e=>{const x=e.target.closest('.chip');if(!x)return;const v=x.dataset.v;
    if(v==='none')ob.limits=['none'];else{ob.limits=ob.limits.filter(y=>y!=='none');const i=ob.limits.indexOf(v);if(i>=0)ob.limits.splice(i,1);else ob.limits.push(v)}ob.plan=null;renderOb()};
  if(s==='plan')b.onclick=e=>{const x=e.target.closest('.pcard');if(x){ob.plan=x.dataset.id;renderOb()}};
  if(s==='account'){$('#mk').onclick=()=>finishOnb(false);}
}
function planCardHtml(id,rec,sel){
  return '<button class="pcard'+(rec?' rec':'')+(sel?' sel':'')+'" data-id="'+id+'" style="text-align:start;color:var(--tx);'+(sel?'box-shadow:inset 0 0 0 2px var(--ac)':'')+'">'+(rec?'<span class="chip ac tag">'+tr('مقترحة لك','Suggested')+'</span>':'')+
   '<div class="row"><span style="font-size:1.8rem">'+PLAN_META[id].icon+'</span><div><h3 style="margin:0">'+pm(id,'name')+'</h3><small>'+pm(id,'goal')+'</small></div></div>'+
   '<div class="row mt" style="align-items:baseline"><span class="d num">'+PLAN_META[id].days+'</span><span class="mu">'+tr('يوماً','days')+'</span></div><p class="hint">'+pm(id,'who')+'</p><small>'+pm(id,'freq')+'</small></button>';
}
async function finishOnb(guestNoPin){
  const pr=obProfile(),rec=recommendPlan(pr),planId=ob.plan||rec;
  const gk={b:2,m:5,a:8}[planId],wg=Math.round(gk*ob.dpw);
  const pFields={goal:gk,wgoal:wg,remOn:ob.remOn,remTime:ob.remTime,mins:{b:30,m:45,a:60}[planId]};
  if(ob.mode==='profile'){
    U.prof=pr;Object.assign(U.p,pFields);if(!hasPlan())planStart(planId);save();show('app');go('home');toast(tr('تم تحديث ملفك 👏','Profile updated 👏'));return;
  }
  const name=ob.name.trim(),pin=($('#ap')&&$('#ap').value.trim())||'';
  if(pin&&!/^\d{4,8}$/.test(pin))return toast(tr('الرمز من 4 إلى 8 أرقام','PIN must be 4 to 8 digits'));
  const id='u'+Date.now(),nu=defUser(name,pin?await hash(name+':'+pin):'');
  nu.prof=pr;Object.assign(nu.p,pFields);DB.users[id]=nu;DB.session=id;U=nu;planStart(planId);save();
  enter(id);toast(tr('أهلاً '+name+'! خطتك جاهزة 🎉','Welcome '+name+'! Your plan is ready 🎉'));
}
