'use strict';
/* ============ Coach tab: plan picker · trail map with locks · task verification · celebrations ============ */
let coachPick=false,pickSel=null;
const lvlRank={b:0,m:1,a:2};

function renderCoach(){
  const el=$('#t-coach');
  if(!hasPlan()||coachPick){renderPlanPicker(el);return}
  const pl=U.plan,meta=PLAN_META[pl.id],pg=planProgress(),t=currentTask();
  el.innerHTML='<div class="hero mid"><img src="hero.jpg" alt=""><div class="in"><h1>'+tr('مدربك الشخصي','Your personal coach')+'</h1><p>'+tr('خطوة بخطوة، يوماً بعد يوم','Step by step, day by day')+'</p></div></div><div class="pad">'+
   '<div class="card"><div class="row sb"><div class="row"><span style="font-size:1.8rem">'+meta.icon+'</span><div><h3 style="margin:0">'+pm(pl.id,'name')+'</h3><small>'+pm(pl.id,'goal')+'</small></div></div><span class="chip ac num">'+pg.done+'/'+pg.total+'</span></div><div class="prog"><i style="width:'+pg.pct+'%"></i></div><small>'+(pl.fin?tr('اكتملت الخطة 🎉','Plan complete 🎉'):tr('الأسبوع '+(t?t.wk:'')+' · اليوم '+pl.cur+' من '+meta.days,'Week '+(t?t.wk:'')+' · day '+pl.cur+' of '+meta.days))+'</small></div>'+
   '<div id="taskCard">'+taskCardHtml()+'</div>'+
   '<div class="card"><div class="row sb"><h3>'+tr('خريطة الخطة','Plan map')+'</h3><small>'+tr('مسار '+meta.days+' يوماً','A '+meta.days+'-day trail')+'</small></div>'+trailHtml()+
   '<div class="legend"><span><i style="background:var(--ac);border-color:var(--ac)"></i>'+tr('منجز','Done')+'</span><span><i style="border-color:var(--ac)"></i>'+tr('اليوم','Today')+'</span><span><i style="border-style:dashed;border-color:var(--ac)"></i>'+tr('يفتح غداً','Opens tomorrow')+'</span><span><i style="opacity:.5"></i>'+tr('مقفل','Locked')+'</span></div></div>'+
   '<div class="card"><h3>'+tr('نصائح المدرب لك','Coach tips for you')+'</h3>'+coachTips().map(x=>'<div class="tipc"><span class="em">'+x.e+'</span><div><b>'+x.t+'</b><p>'+x.d+'</p></div></div>').join('')+'</div>'+
   '<div class="row"><button class="btn ghost grow" id="chgPlan">'+tr('تغيير الخطة','Change plan')+'</button><button class="btn ghost grow" id="editProf">'+tr('تعديل ملفي','Edit my profile')+'</button></div></div>';
  $('#chgPlan').onclick=()=>{coachPick=true;pickSel=null;renderCoach()};
  $('#editProf').onclick=()=>startOnb('profile');
  const tb=$('.trailbox',el);if(tb)tb.onclick=e=>{const b=e.target.closest('.node');if(b)openDayDetail(+b.dataset.n)};
}
function taskCardHtml(){
  const pl=U.plan,meta=PLAN_META[pl.id];
  if(pl.fin)return '<div class="card today"><div class="celebrate"><div style="font-size:3rem">🏆</div><h2>'+tr('أكملت '+pm(pl.id,'name'),'You completed the '+pm(pl.id,'name'))+'</h2><p class="hint">'+tr('اختر الخطة التالية لتواصل التقدّم.','Pick the next plan to keep progressing.')+'</p></div></div>';
  const n=pl.cur,t=planTasks()[n-1],x=taskText(t),s=planState(n);
  const head='<div class="row sb"><span class="chip ac">'+tr('اليوم ','Day ')+n+'</span><span class="chip">'+tr('الأسبوع ','Week ')+t.wk+'</span></div>';
  if(s==='wait')return '<div class="card today">'+head+'<div class="big">'+ico('lock')+' '+tr('أنجزت مهمة اليوم 👏','Today is done 👏')+'</div><p class="hint">'+tr('اليوم '+n+' ('+x.title+') يفتح غداً. لا يمكن تجاوز الأيام: الراحة جزء من التدريب.','Day '+n+' ('+x.title+') opens tomorrow. Days cannot be skipped: rest is part of training.')+'</p></div>';
  const need=t.kind==='rest'?'':'<p class="hint">'+ico('info')+' '+tr('لتُحتسب المهمة يلزم على الأقل '+fDU(t.km*meta.thr,2)+' مع تتبع GPS أو تأكيد يدوي بالخطوات.','To count, you need at least '+fDU(t.km*meta.thr,2)+', either tracked with GPS or confirmed manually with the checklist.')+'</p>';
  return '<div class="card today">'+head+'<div class="big">'+KIND_EM[t.kind]+' '+x.title+'</div><div class="chips">'+taskChips(t)+'</div><p class="hint" style="color:var(--tx)">'+x.desc+'</p>'+
   '<div class="task-steps">'+x.steps.map(s=>'<div class="row" style="align-items:flex-start;font-size:.88rem;color:var(--mu)"><span style="color:var(--ac)">'+ico('check')+'</span><span>'+s+'</span></div>').join('')+'</div>'+need+'<div class="row">'+taskActionsHtml(t)+'</div></div>';
}
function trailHtml(){
  const pl=U.plan,tasks=planTasks(),total=tasks.length,cols=7,rowH=64,rows=Math.ceil(total/cols),rtl=LANG==='ar',W=700,H=rows*rowH+8;
  const P=tasks.map((_,i)=>{const r=Math.floor(i/cols),c0=i%cols,col=r%2===0?c0:cols-1-c0;let x=(col+.5)/cols;if(rtl)x=1-x;return{x:x,px:x*W,y:r*rowH+42,r:r}});
  let d='',dd='';const upto=Math.min(total-1,pl.fin?total-1:pl.cur-1);
  P.forEach((p,i)=>{if(!i){d=dd='M'+p.px.toFixed(1)+' '+p.y;return}const q=P[i-1];let seg;
    if(q.r===p.r)seg=' L'+p.px.toFixed(1)+' '+p.y;else{const bl=(q.px>W/2?1:-1)*80;seg=' C'+(q.px+bl).toFixed(1)+' '+q.y+' '+(p.px+bl).toFixed(1)+' '+p.y+' '+p.px.toFixed(1)+' '+p.y}
    d+=seg;if(i<=upto)dd+=seg});
  let h='<div class="trailbox" style="height:'+H+'px"><svg class="path" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none"><path d="'+d+'"/><path class="dn" d="'+dd+'"/></svg>';
  for(let r=0;r<rows;r++)h+='<span class="wlbl" style="top:'+(r*rowH+46)+'px">'+(r<9||total<=60?tr('أسبوع ','Week ')+(r+1):tr('أسبوع ','Week ')+(r+1))+'</span>';
  tasks.forEach((t,i)=>{
    const s=planState(t.n),p=P[i],last=i===total-1;
    const inner=s==='done'?ico('check'):s==='lock'?ico('lock'):s==='wait'?ico('clock'):last?ico('flag'):t.n;
    h+='<button class="node '+s+(t.kind==='rest'?' rest':'')+(last?' fin':'')+'" data-n="'+t.n+'" style="left:'+(p.x*100).toFixed(2)+'%;top:'+p.y+'px" aria-label="'+t.n+'">'+(s==='open'&&!last?t.n:inner)+'</button>';
  });
  return h+'</div>';
}
function openDayDetail(n){
  const pl=U.plan,t=planTasks()[n-1],s=planState(n),x=taskText(t);
  if(s==='lock')return toast(tr('🔒 اليوم '+n+' مقفل. أكمل اليوم '+pl.cur+' أولاً.','🔒 Day '+n+' is locked. Finish day '+pl.cur+' first.'));
  if(s==='wait')return toast(tr('⏳ يفتح غداً. أنجزت مهمة اليوم.','⏳ Opens tomorrow. Today is already done.'));
  if(s==='open'){const c=$('#taskCard');if(c)c.scrollIntoView({behavior:'smooth',block:'center'});return}
  const d=pl.done[n],ver=d.ver==='gps'?tr('موثّق بالـGPS ✓','GPS verified ✓'):d.ver==='rest'?tr('راحة مؤكَّدة','Rest confirmed'):tr('تأكيد يدوي','Manual confirmation');
  const m=openModal('<h3>✅ '+tr('اليوم '+n+': '+x.title,'Day '+n+': '+x.title)+'</h3><p class="hint">'+fDate(d.date)+'</p><div class="stat3"><div><b class="num">'+(t.kind==='rest'?'—':fD(d.km))+'</b><small>'+uName()+'</small></div><div><b class="num">'+(t.kind==='rest'?'—':d.min)+'</b><small>'+tr('دقيقة','min')+'</small></div><div><b>'+(t.kind==='rest'?'😴':fPace(d.km>0?d.min*60/d.km:0))+'</b><small>'+paceU()+'</small></div></div><span class="chip">'+ver+'</span>'+
   (t.kind!=='rest'?'<div class="row mt"><button class="btn soft grow" id="dsh">'+ico('share')+tr('شارك','Share')+'</button></div>':'')+'<button class="lnk" id="dcl">'+tr('إغلاق','Close')+'</button>');
  $('#dcl',m).onclick=closeModal;const sh=$('#dsh',m);if(sh)sh.onclick=()=>{closeModal();setTimeout(()=>openShare(specTask(n,PLAN_META[pl.id].days,t,d)),280)};
}

/* ---------- plan picker ---------- */
function renderPlanPicker(el){
  const rec=recommendPlan(),h=healthInfo();pickSel=pickSel||rec;
  el.innerHTML='<div class="hero mid"><img src="hero.jpg" alt=""><div class="in"><h1>'+tr('اختر خطتك','Choose your plan')+'</h1><p>'+tr('كل يوم مهمة، وكل مهمة تتأكد قبل أن تفتح التي بعدها','Every day a task; each one is verified before the next one unlocks')+'</p></div></div><div class="pad">'+
   (h?'<div class="banner">'+tr('بحسب مستواك ('+({0:'مبتدئ',1:'مبتدئ متقدّم',2:'متوسط',3:'متقدم'})[(U.prof&&U.prof.exp)||0]+') ومؤشر كتلة جسمك '+h.bmi.toFixed(1)+' نقترح لك: ','Based on your level and BMI '+h.bmi.toFixed(1)+', we suggest: ')+'<b>'+pm(rec,'name')+'</b></div>':'')+
   '<div class="plans">'+['b','m','a'].map(id=>planCardHtml(id,id===rec,id===pickSel)).join('')+'</div>'+
   '<div class="card flat mt"><small>'+tr('🔒 تُقفل الأيام القادمة حتى تُنجز مهمة اليوم، ويُفتح اليوم التالي في اليوم الذي بعده. تحتاج للتأكيد بتتبع GPS أو بقائمة خطوات ومسافة منطقية.','🔒 Upcoming days stay locked until you finish today, and the next one opens the following day. Confirm with GPS tracking or a checklist plus a realistic distance.')+'</small></div>'+
   '<div class="row mt"><button class="btn grow" id="goPlan">'+tr('ابدأ هذه الخطة','Start this plan')+'</button>'+(hasPlan()?'<button class="btn ghost" id="cancelPick">'+tr('رجوع','Back')+'</button>':'')+'</div></div>';
  $('.plans',el).onclick=e=>{const b=e.target.closest('.pcard');if(b){pickSel=b.dataset.id;const sc=el.scrollTop;renderPlanPicker(el);el.scrollTop=sc}};
  $('#goPlan').onclick=()=>startPlanFlow(pickSel);
  const cp=$('#cancelPick');if(cp)cp.onclick=()=>{coachPick=false;renderCoach()};
}
function startPlanFlow(id){
  const rec=recommendPlan();
  if(hasPlan()&&!U.plan.fin&&!confirm(tr('سيتم إيقاف خطتك الحالية وبدء الخطة الجديدة من اليوم 1. المتابعة؟','Your current plan will stop and the new one starts at day 1. Continue?')))return;
  if(lvlRank[id]>lvlRank[rec]&&!confirm(tr('هذه الخطة أصعب من مستواك المقترح. هل تريد المتابعة؟','This plan is harder than your suggested level. Continue anyway?')))return;
  planStart(id);coachPick=false;pickSel=null;U.p.goal={b:2,m:5,a:8}[id];save();renderCoach();toast(tr('بدأت '+pm(id,'name')+' 💪','Started the '+pm(id,'name')+' 💪'));
}

/* ---------- task completion (manual + rest) with verification ---------- */
function guardOpen(n){
  if(!hasPlan()||planState(n)!=='open'){toast(tr('هذا اليوم غير متاح الآن','This day is not available right now'));return false}return true;
}
function taskManual(n){
  if(!guardOpen(n))return;
  const t=planTasks()[n-1],x=taskText(t);
  const m=openModal('<h3>'+KIND_EM[t.kind]+' '+tr('اليوم '+n+': '+x.title,'Day '+n+': '+x.title)+'</h3><p class="hint">'+tr('أدخل أرقام تمرينك الفعلية، وعلّم الخطوات.','Enter your real numbers and tick the steps.')+'</p>'+
   '<div class="row"><label class="grow">'+tr('المسافة','Distance')+' ('+uName()+')<input id="tmk" type="number" step="0.01" min="0" inputmode="decimal" placeholder="'+fD(t.km,1)+'"></label><label class="grow">'+tr('المدة (دقيقة)','Time (min)')+'<input id="tmm" type="number" min="0" inputmode="numeric" placeholder="'+(t.min||'')+'"></label></div>'+
   '<div class="task-steps">'+x.steps.map(s=>'<label><input type="checkbox" class="stp"><span>'+s+'</span></label>').join('')+'</div>'+
   '<label class="sw"><input type="checkbox" id="tcf">'+tr('أؤكد أنني أنجزت هذا التمرين بنفسي','I confirm I really did this workout myself')+'</label>'+
   '<div id="terr" class="hint" style="color:var(--bad)"></div><div class="row"><button class="btn grow" id="tok">'+ico('check')+tr('تأكيد وإنجاز اليوم','Confirm and finish the day')+'</button><button class="btn ghost" id="tno">'+tr('إلغاء','Cancel')+'</button></div>');
  $('#tno',m).onclick=closeModal;
  $('#tok',m).onclick=()=>{
    const e={km:toKm(+$('#tmk',m).value||0),min:+$('#tmm',m).value||0,mode:'manual',steps:$$('.stp',m).every(c=>c.checked),confirm:$('#tcf',m).checked};
    const v=verifyTask(t,e);
    if(!v.ok){$('#terr',m).innerHTML=verifyMsg(v.errs,t).map(x=>'• '+esc(x)).join('<br>');return}
    closeModal();const res=completeTask(n,e);setTimeout(()=>afterTaskDone(res,e),280);
  };
}
function taskRest(n){
  if(!guardOpen(n))return;
  const t=planTasks()[n-1],x=taskText(t);
  const m=openModal('<h3>😴 '+tr('يوم راحة','Rest day')+'</h3><p class="hint">'+x.desc+'</p><div class="task-steps">'+x.steps.map(s=>'<label><input type="checkbox" class="stp"><span>'+s+'</span></label>').join('')+'</div><div id="terr" class="hint" style="color:var(--bad)"></div><div class="row"><button class="btn grow" id="tok">'+ico('check')+tr('أكّد الراحة','Confirm rest')+'</button><button class="btn ghost" id="tno">'+tr('إلغاء','Cancel')+'</button></div>');
  $('#tno',m).onclick=closeModal;
  $('#tok',m).onclick=()=>{const e={km:0,min:0,mode:'manual',steps:$$('.stp',m).every(c=>c.checked),confirm:true},v=verifyTask(t,e);
    if(!v.ok){$('#terr',m).textContent=verifyMsg(v.errs,t)[0];return}
    closeModal();const res=completeTask(n,e);setTimeout(()=>afterTaskDone(res,e),280)};
}
function afterTaskDone(res,e){
  const pl=U.plan,n=res.t.n,meta=PLAN_META[pl.id],t=res.t;
  confetti(res.fin?220:120);vibrate([90,50,140]);
  const nxt=res.fin?'':tr('اليوم '+(n+1)+' يفتح غداً. أحسنت!','Day '+(n+1)+' unlocks tomorrow. Well done!');
  const m=openModal('<div class="celebrate"><div style="font-size:3.2rem">'+(res.fin?'🏆':'✅')+'</div><h2>'+(res.fin?tr('أنهيت '+pm(pl.id,'name')+' كاملة!','You finished the whole '+pm(pl.id,'name')+'!'):tr('اكتمل اليوم '+n,'Day '+n+' complete'))+'</h2><p class="hint">'+(res.fin?tr('إنجاز حقيقي بعد '+meta.days+' يوماً من الالتزام. افتخر بنفسك!','A real achievement after '+meta.days+' days of commitment. Be proud!'):nxt)+'</p>'+
   (t.kind!=='rest'?'<div class="stat3"><div><b class="num">'+fD(e.km)+'</b><small>'+uName()+'</small></div><div><b class="num">'+Math.round(e.min)+'</b><small>'+tr('دقيقة','min')+'</small></div><div><b class="num">'+streaks().cur+'</b><small>'+tr('سلسلة','streak')+'</small></div></div>':'')+
   '<div class="row"><button class="btn grow" id="ash">'+ico('share')+tr('شارك إنجازك','Share it')+'</button><button class="btn ghost" id="acl">'+tr('متابعة','Continue')+'</button></div></div>');
  $('#acl',m).onclick=closeModal;$('#ash',m).onclick=()=>{closeModal();setTimeout(()=>openShare(specTask(n,meta.days,t,e)),280)};
}

/* ---------- cup celebration ---------- */
function onNewCups(got){showWhenFree(()=>{
  const c=got[got.length-1];confetti(200);vibrate([120,60,120,60,200]);
  const m=openModal('<div class="celebrate">'+cupSVG(c,150).replace('<svg ','<svg class="cupbig" ')+'<h2>'+tr('🎉 '+cupName(c),'🎉 '+cupName(c))+'</h2><p class="hint">'+tr('حافظت على سلسلة '+c.days+' أيام متتالية. استمر!','You kept a '+c.days+'-day streak. Keep going!')+'</p>'+
   (got.length>1?'<p class="hint">'+tr('كؤوس جديدة: ','New cups: ')+got.map(x=>cupName(x)).join('، ')+'</p>':'')+
   '<div class="row"><button class="btn grow" id="csh">'+ico('share')+tr('شارك الكأس','Share cup')+'</button><button class="btn soft grow" id="cal">'+ico('trophy')+tr('الإنجازات','Achievements')+'</button></div><button class="lnk" id="ccl">'+tr('إغلاق','Close')+'</button></div>');
  $('#ccl',m).onclick=closeModal;$('#csh',m).onclick=()=>{closeModal();setTimeout(()=>openShare(specCup(c)),280)};$('#cal',m).onclick=()=>{closeModal();setTimeout(openAchievements,280)};
})}
