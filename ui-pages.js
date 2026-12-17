'use strict';
/* ============ pages: achievements · time predictor · settings ============ */

/* ---------- achievements (cups + badges) ---------- */
let achTab='cups';
function openAchievements(){openPage(tr('الإنجازات','Achievements'),renderAch)}
function renderAch(body){
  const st=streaks(),nc=nextCup(),earned=cupsEarned();
  let h='<div class="card today"><div class="stat3"><div><b class="num fl">'+st.cur+'</b><small>'+tr('السلسلة الحالية','Current streak')+'</small></div><div><b class="num">'+st.best+'</b><small>'+tr('أفضل سلسلة','Best streak')+'</small></div><div><b class="num">'+earned+'/'+CUPS.length+'</b><small>'+tr('الكؤوس','Cups')+'</small></div></div>'+
   (nc?'<div class="prog"><i style="width:'+clamp(st.cur/nc.days*100,3,100)+'%"></i></div><small>'+tr('التالي: '+cupName(nc)+' عند '+nc.days+' أيام متتالية (باقي '+Math.max(0,nc.days-st.cur)+')','Next: '+cupName(nc)+' at '+nc.days+' days in a row ('+Math.max(0,nc.days-st.cur)+' to go)')+'</small>':'<small>'+tr('جمعت كل الكؤوس! أنت أسطورة 👑','You collected every cup! Legend 👑')+'</small>')+'</div>'+
   '<div class="seg" id="achSeg"><button data-t="cups" class="'+(achTab==='cups'?'on':'')+'">'+tr('الكؤوس','Cups')+'</button><button data-t="badges" class="'+(achTab==='badges'?'on':'')+'">'+tr('الشارات','Badges')+'</button></div><div class="mt">';
  if(achTab==='cups'){
    h+='<p class="hint">'+tr('تكسب الكأس بالحفاظ على نشاطك لأيام متتالية (يشمل أيام الراحة المؤكَّدة في خطتك). الكؤوس التي تكسبها تبقى لك دائماً.','Earn cups by staying active on consecutive days (confirmed rest days in your plan count). Cups you earn are yours forever.')+'</p><div class="cups">'+
     CUPS.map(c=>{const e=!!U.cups[c.id];return '<button class="cup '+(e?'':(c===nc?'nx':'lk'))+'" data-i="'+c.i+'">'+cupSVG(c,68,!e)+'<b>'+(LANG==='ar'?c.ar:c.en)+'</b><small class="num">'+c.days+' '+tr('أيام','days')+'</small></button>'}).join('')+'</div>';
  }else{
    h+=badgeList().map(b=>'<div class="badge '+(b.ok?'':'lk')+'"><div class="m">'+(b.ok?b.e:'🔒')+'</div><div class="grow"><b>'+(LANG==='ar'?b.ar:b.en)+'</b><div class="hint" style="margin:0">'+(LANG==='ar'?b.da:b.de)+'</div></div><span class="chip'+(b.ok?' ac':'')+'">'+(b.ok?tr('مكتسب','Earned'):tr('مقفل','Locked'))+'</span></div>').join('');
  }
  body.innerHTML=h+'</div>';
  $('#achSeg',body).onclick=e=>{const b=e.target.closest('button');if(b){achTab=b.dataset.t;renderAch(body)}};
  const cg=$('.cups',body);if(cg)cg.onclick=e=>{const b=e.target.closest('.cup');if(b)openCupDetail(CUPS[+b.dataset.i])};
}
function openCupDetail(c){
  const e=U.cups[c.id],st=streaks();
  const m=openModal('<div class="celebrate">'+cupSVG(c,150,!e).replace('<svg ','<svg class="cupbig" ')+'<h2>'+cupName(c)+'</h2><p class="hint">'+(e?tr('كسبتها في '+fDate(e)+' بعد '+c.days+' أيام متتالية.','Earned on '+fDate(e)+' after '+c.days+' days in a row.'):tr('تُفتح بعد '+c.days+' أيام متتالية. سلسلتك الحالية '+st.cur+'، وباقي '+Math.max(0,c.days-st.cur)+'.','Unlocks after '+c.days+' days in a row. Your streak is '+st.cur+', '+Math.max(0,c.days-st.cur)+' to go.'))+'</p><div class="row">'+(e?'<button class="btn grow" id="cdsh">'+ico('share')+tr('شارك','Share')+'</button>':'')+'<button class="btn ghost grow" id="cdcl">'+tr('إغلاق','Close')+'</button></div></div>');
  $('#cdcl',m).onclick=closeModal;const s=$('#cdsh',m);if(s)s.onclick=()=>{closeModal();setTimeout(()=>openShare(specCup(c)),280)};
}

/* ---------- time predictor ---------- */
let prKm=5;
function openPredictor(){openPage(tr('توقع الوقت','Time predictor'),renderPredictor)}
function renderPredictor(body){
  body.innerHTML='<div class="card"><label>'+tr('المسافة','Distance')+'</label><div class="row"><input id="prD" type="number" step="0.01" min="0.1" max="100" inputmode="decimal" style="margin:6px 0" value="'+fD(prKm,2)+'"><div class="seg" id="prU" style="min-width:128px"><button data-u="km" class="'+(!isMi()?'on':'')+'">'+tr('كم','km')+'</button><button data-u="mi" class="'+(isMi()?'on':'')+'">'+tr('ميل','mi')+'</button></div></div><div class="chips mt" id="prP">'+RACE_DIST.map(d=>'<button class="chip'+(sameDist(d.km,prKm)?' ac':'')+'" data-km="'+d.km+'">'+(LANG==='ar'?d.ar:d.en)+'</button>').join('')+'</div></div><div id="prRes"></div>';
  const calc=()=>{
    const p=predictTimes(prKm),box=$('#prRes',body);
    const card=(em,t,sec,sub)=>'<div class="card row sb"><div class="row"><span style="font-size:2rem">'+em+'</span><div><h3 style="margin:0">'+t+'</h3><small>'+sub+'</small></div></div><div class="ctr"><div class="bigval num" style="font-size:1.7rem">'+fT(sec)+'</div><small class="num">'+fPace(sec/prKm)+' '+paceU()+'</small></div></div>';
    const spd=sec=>DB.set.unit==='mi'?r1(prKm/MI/(sec/3600))+' '+tr('ميل/س','mph'):r1(prKm/(sec/3600))+' '+tr('كم/س','km/h');
    box.innerHTML=card('🚶',tr('مشي','Walking'),p.walk,spd(p.walk))+card('🏃',tr('هرولة','Jogging'),p.jog,spd(p.jog))+card('💨',tr('ركض','Running'),p.run,spd(p.run))+
     '<div class="banner">'+(p.basis==='history'?tr('التوقع مبني على أفضل أداء حديث لك ('+fDU(p.be.km,2)+' في '+fT(p.be.sec)+').','Based on your best recent effort ('+fDU(p.be.km,2)+' in '+fT(p.be.sec)+').'):tr('تقدير أولي حسب مستواك وعمرك ووزنك. سجّل تمارينك أو سباقاتك وسيصبح التوقع أدق.','A first estimate from your level, age and weight. Log runs or races and it gets more accurate.'))+'</div>';
  };
  const set=v=>{if(v>=.1&&v<=100){prKm=v;calc()}};
  $('#prD',body).oninput=e=>{const v=toKm(+e.target.value);if(v)set(v);$$('#prP .chip',body).forEach(c=>c.classList.toggle('ac',sameDist(+c.dataset.km,prKm)))};
  $('#prP',body).onclick=e=>{const c=e.target.closest('.chip');if(c){prKm=+c.dataset.km;renderPredictor(body)}};
  $('#prU',body).onclick=e=>{const b=e.target.closest('button');if(b){DB.set.unit=b.dataset.u;save();refreshUI();renderPredictor(body)}};
  calc();
}

/* ---------- settings ---------- */
let deferredInstall=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e});
const isStandalone=()=>(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone;
function openSettings(){openPage(tr('الإعدادات','Settings'),renderSettings)}
function renderSettings(body){
  const p=U.p,pr=U.prof||{},on=signedIn();
  body.innerHTML=
  '<div class="card"><div class="who">'+myAvatar()+'<div class="grow"><b>'+esc(U.name)+'</b><br><small>'+(U.pin?tr('حساب محمي برمز','PIN-protected account'):tr('حساب بدون رمز','Account without PIN'))+'</small></div><button class="btn sm ghost" id="sEdit">'+ico('edit')+tr('ملفي','Profile')+'</button></div><div class="stat6"><div><small>'+tr('العمر','Age')+'</small><b class="num">'+(pr.age||'—')+'</b></div><div><small>'+tr('الطول','Height')+'</small><b class="num">'+(pr.h||'—')+'</b></div><div><small>'+tr('الوزن','Weight')+'</small><b class="num">'+(pr.w||'—')+'</b></div></div></div>'+
  '<div class="card"><h3>'+ico('globe')+' '+tr('الحساب الأونلاين','Online account')+'</h3>'+(!SB.on?'<p class="hint">'+tr('الأونلاين غير مفعّل بعد في هذه النسخة. اتبع دليل الإعداد (README) لربط Supabase.','Online is not enabled in this build yet. Follow the README to connect Supabase.')+'</p>':
     on?'<p class="hint">'+esc(onl().email||'')+' · '+(inBoard()?tr('منضم للترتيب باسم ','On the board as ')+'<b>'+esc(onl().name||'')+'</b>':tr('لم تنضم للترتيب بعد','Not on the board yet'))+'</p><div class="btns"><button class="btn ghost" id="sSync">'+ico('refresh')+tr('مزامنة الآن','Sync now')+'</button>'+(inBoard()?'<button class="btn ghost" id="sLeave">'+tr('مغادرة الترتيب وحذف بياناتي','Leave and delete my online data')+'</button>':'<button class="btn" id="sJoin">'+tr('انضم للترتيب','Join ranking')+'</button>')+'<button class="btn ghost" id="sOut">'+tr('تسجيل خروج الأونلاين','Sign out online')+'</button></div>':
     '<p class="hint">'+tr('سجّل لتظهر في الترتيب العالمي وتنافس غيرك.','Sign in to appear on the global ranking.')+'</p><button class="btn block" id="sGoRank">'+tr('إنشاء حساب / دخول','Create account / sign in')+'</button>')+'</div>'+
  '<div class="card"><h3>'+tr('اللغة والوحدات','Language and units')+'</h3><div class="seg"><button data-l="ar" class="'+(LANG==='ar'?'on':'')+'">العربية</button><button data-l="en" class="'+(LANG==='en'?'on':'')+'">English</button></div><div class="seg mt" id="sUnit"><button data-u="km" class="'+(!isMi()?'on':'')+'">'+tr('كيلومتر','Kilometres')+'</button><button data-u="mi" class="'+(isMi()?'on':'')+'">'+tr('ميل','Miles')+'</button></div></div>'+
  '<div class="card"><h3>'+tr('لون التطبيق','App colour')+'</h3><div class="themes" id="sTh">'+THEMES.map(t=>'<button class="theme'+(DB.set.theme===t.id?' sel':'')+'" data-t="'+t.id+'"><div class="sw2"><i style="background:'+t.c[0]+'"></i><i style="background:'+t.c[1]+'"></i><i style="background:'+t.c[2]+'"></i></div>'+(LANG==='ar'?t.ar:t.en)+'</button>').join('')+'</div></div>'+
  '<div class="card"><h3>'+tr('أيقونة التطبيق','App icon')+'</h3><div class="icons" id="sIc">'+ICONS.map(i=>'<button class="icn'+(DB.set.icon===i.id?' sel':'')+'" data-i="'+i.id+'"><img src="'+iconUrl(i.id,192)+'" alt="">'+(LANG==='ar'?i.ar:i.en)+'</button>').join('')+'</div><p class="hint">'+tr('يتغيّر شكل الأيقونة داخل التطبيق فوراً. أما أيقونة الشاشة الرئيسية في هاتفك فيحدّدها نظام الهاتف وقت التثبيت: بعد اختيار الأيقونة احذف التطبيق من الشاشة الرئيسية ثم ثبّته من جديد.','The icon changes inside the app instantly. The home-screen icon is fixed by your phone at install time: after picking an icon, remove the app from your home screen and install it again.')+'</p>'+
     (isStandalone()?'':deferredInstall?'<button class="btn block" id="sInst">'+ico('download')+tr('تثبيت التطبيق على جهازي','Install the app')+'</button>':'<p class="hint">'+tr('للتثبيت: على أندرويد افتح قائمة المتصفح واختر «تثبيت التطبيق». على آيفون: زر المشاركة ثم «إضافة إلى الشاشة الرئيسية».','To install: on Android open the browser menu and choose “Install app”. On iPhone: Share, then “Add to Home Screen”.')+'</p>')+'</div>'+
  '<div class="card"><h3>'+tr('الأهداف والتذكير','Goals and reminders')+'</h3><label>'+tr('هدف الأسبوع','Weekly goal')+' ('+uName()+')<input type="number" step="0.5" min="1" inputmode="decimal" data-p="wgoal" value="'+fD(p.wgoal,1)+'"></label><label>'+tr('هدف اليوم','Daily goal')+' ('+uName()+')<input type="number" step="0.1" min="0.5" inputmode="decimal" data-p="goal" value="'+fD(p.goal,1)+'"></label>'+
     '<label class="sw"><input type="checkbox" data-p="remOn" '+(p.remOn?'checked':'')+'>'+tr('تذكير يومي','Daily reminder')+'</label><label>'+tr('وقت التذكير','Reminder time')+'<input type="time" data-p="remTime" value="'+p.remTime+'"></label><div class="btns"><button class="btn ghost" id="sPerm">'+tr('السماح بالتنبيهات','Allow notifications')+'</button><button class="btn ghost" id="sIcs">'+tr('أضف التذكير لتقويم هاتفي','Add to phone calendar')+'</button></div><p class="hint">'+tr('التنبيهات: ','Notifications: ')+'<span id="permSt">'+permTxt()+'</span>. '+tr('تصل عندما يكون التطبيق مفتوحاً أو في الخلفية. للتذكير المضمون استعمل زر التقويم.','They arrive while the app is open or in the background. For a guaranteed reminder use the calendar button.')+'</p></div>'+
  '<div class="card"><h3>'+tr('الشاشة الرئيسية','Home screen')+'</h3><button class="btn soft block" id="sW">'+ico('sliders')+tr('تخصيص الإضافات (السلسلة، الرسم الأسبوعي…)','Customize widgets (streak, weekly chart…)')+'</button></div>'+
  '<div class="card"><h3>'+tr('النسخ الاحتياطي','Backup')+'</h3><div class="btns"><button class="btn ghost" id="sEx">'+ico('download')+tr('تصدير بياناتي','Export my data')+'</button><button class="btn ghost" id="sIm">'+tr('استيراد نسخة','Import backup')+'</button><button class="btn bad" id="sDel" style="flex-basis:100%">'+ico('trash')+tr('حذف كل سجلاتي','Delete all my records')+'</button></div></div>'+
  '<button class="btn ghost block" id="sOutApp">'+tr('تسجيل الخروج من الحساب','Log out of this account')+'</button><p class="hint ctr mt">Aljary v4 · Horizon Myth Studios</p>';

  $('#sEdit',body).onclick=()=>{closePage();setTimeout(()=>startOnb('profile'),250)};
  $('.seg',body).onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.l){setLang(b.dataset.l);renderChrome();renderTab(CUR);rerenderPage()}};
  $('#sUnit',body).onclick=e=>{const b=e.target.closest('button');if(b){DB.set.unit=b.dataset.u;save();renderChrome();renderTab(CUR);rerenderPage()}};
  $('#sTh',body).onclick=e=>{const b=e.target.closest('.theme');if(b){DB.set.theme=b.dataset.t;save();applyTheme(b.dataset.t);$$('.theme',body).forEach(x=>x.classList.toggle('sel',x===b))}};
  $('#sIc',body).onclick=e=>{const b=e.target.closest('.icn');if(b){DB.set.icon=b.dataset.i;save();applyIcon(b.dataset.i);$$('.icn',body).forEach(x=>x.classList.toggle('sel',x===b));toast(tr('تم تغيير الأيقونة ✓','Icon changed ✓'))}};
  const ins=$('#sInst',body);if(ins)ins.onclick=async()=>{try{deferredInstall.prompt();await deferredInstall.userChoice}catch(e){}deferredInstall=null;rerenderPage()};
  body.onchange=e=>{const k=e.target.dataset.p;if(!k)return;const t=e.target;let v=t.type==='checkbox'?t.checked:t.value;if(k==='wgoal'||k==='goal'){v=toKm(+v);if(!(v>0))return}U.p[k]=v;save()};
  $('#sPerm',body).onclick=askPerm;$('#sIcs',body).onclick=ics;$('#sW',body).onclick=openWidgetEditor;
  $('#sEx',body).onclick=()=>dl('aljary-backup-'+tk()+'.json',JSON.stringify({v:4,prof:U.prof,p:U.p,days:U.days,plan:U.plan,planHist:U.planHist,cups:U.cups,races:U.races,ui:U.ui}),'application/json');
  $('#sIm',body).onclick=()=>$('#file').click();
  $('#sDel',body).onclick=()=>{if(confirm(tr('حذف كل أيام التتبع والخطة والكؤوس والسباقات؟ لا يمكن التراجع.','Delete all tracked days, the plan, cups and races? This cannot be undone.'))){U.days={};U.plan=null;U.planHist=[];U.cups={};U.races=[];save();syncSoon();refreshUI();rerenderPage();toast(tr('تم الحذف','Deleted'))}};
  $('#sOutApp',body).onclick=()=>{closeAllPages();DB.session=null;U=null;save();Object.keys(DB.users).length?showLogin():startOnb('new')};
  const gr=$('#sGoRank',body);if(gr)gr.onclick=()=>{closePage();setTimeout(()=>go('rank'),260)};
  const sy=$('#sSync',body);if(sy)sy.onclick=async()=>{try{await sbSync();toast(tr('تمت المزامنة ✓','Synced ✓'))}catch(e){toast(sbMsg(e))}};
  const sj=$('#sJoin',body);if(sj)sj.onclick=()=>openJoin();
  const sl=$('#sLeave',body);if(sl)sl.onclick=async()=>{if(!confirm(tr('سيتم حذف اسمك ومسافاتك من الخادم. المتابعة؟','Your name and distances will be removed from the server. Continue?')))return;try{await sbLeave();toast(tr('تمت المغادرة','Left the ranking'));rerenderPage()}catch(e){toast(sbMsg(e))}};
  const so=$('#sOut',body);if(so)so.onclick=()=>{sbSignOut();rerenderPage()};
}
$('#file').onchange=e=>{const f=e.target.files[0];if(!f||!U)return;f.text().then(t=>{try{const j=JSON.parse(t);
  if(j.p)Object.assign(U.p,j.p);if(j.prof)U.prof=j.prof;if(j.days)Object.assign(U.days,j.days);if(j.cups)Object.assign(U.cups,j.cups);if(j.plan)U.plan=j.plan;if(j.planHist)U.planHist=j.planHist;
  if(j.races){const ids={};U.races.forEach(r=>ids[r.id]=1);j.races.forEach(r=>{if(!ids[r.id])U.races.push(r)})}
  save();checkCups(true);refreshUI();rerenderPage();toast(tr('تم الاستيراد ✓','Imported ✓'))}catch(x){toast(tr('ملف غير صالح','Invalid file'))}});e.target.value=''};
function ics(){
  const [h,m]=U.p.remTime.split(':'),s=tk().replace(/-/g,'')+'T'+h+m+'00';
  dl('aljary-reminder.ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Aljary//AR','BEGIN:VEVENT','UID:aljary-'+Date.now()+'@aljary','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART:'+s,'DURATION:PT'+(U.p.mins||45)+'M','RRULE:FREQ=DAILY','SUMMARY:'+tr('وقت الجري','Time to run'),'DESCRIPTION:'+tr('هدف اليوم ','Today goal ')+fDU(U.p.goal,1),'BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:'+tr('وقت الجري','Time to run'),'END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n'),'text/calendar');
}
