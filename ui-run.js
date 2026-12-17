'use strict';
/* ============ run screen: free runs and plan tasks tracked with GPS (with run/walk interval coaching) ============ */
function phaseAt(seq,sec){
  let a=0;for(let i=0;i<seq.length;i++){const e=a+seq[i].s;if(sec<e)return{i:i,ph:seq[i].ph,left:Math.ceil(e-sec),next:seq[i+1]||null,tot:seq[i].s};a=e}
  return{i:seq.length,ph:'done',left:0,next:null,tot:0};
}
function openRunPage(o){
  o=o||{};const n=o.plan||0;let task=null,meta=null;
  if(n){if(!guardOpen(n))return;task=planTasks()[n-1];meta=PLAN_META[U.plan.id]}
  const tx=task?taskText(task):null;
  let tk_=null,lastPh=-1,fin=false,pbody=null;
  openPage(n?tr('اليوم '+n+': '+tx.title,'Day '+n+': '+tx.title):tr('جري حر','Free run'),(body)=>{
    pbody=body;body.innerHTML=
     (task?'<div class="card flat"><div class="chips">'+taskChips(task)+'</div><small>'+tr('الحد الأدنى للإنجاز: '+fDU(task.km*meta.thr,2),'Minimum to count: '+fDU(task.km*meta.thr,2))+'</small></div>':'')+
     '<div id="phase"></div><div class="runbig"><div class="tm" id="rtm">00:00</div></div>'+
     '<div class="stat3"><div><b class="num" id="rkm">0</b><small>'+uName()+'</small></div><div><b class="num" id="rpc">--:--</b><small>'+paceU()+'</small></div><div><b class="num" id="rpr">0%</b><small>'+(task?tr('من الهدف','of target'):tr('نقاط GPS','GPS'))+'</small></div></div>'+
     '<div class="prog"><i id="rbar" style="width:0%"></i></div><p class="hint ctr" id="rgps">'+tr('جارٍ البحث عن إشارة GPS… اسمح باستخدام الموقع وأبقِ الشاشة مفتوحة.','Looking for a GPS signal… allow location and keep the screen on.')+'</p>'+
     '<div class="row mt"><button class="btn soft grow" id="rpa">'+ico('pause')+tr('إيقاف مؤقت','Pause')+'</button><button class="btn bad grow" id="rfn">'+ico('stop')+tr('إنهاء','Finish')+'</button></div>';
    tk_=new Tracker({onUpdate:upd});
    $('#rpa',body).onclick=()=>{if(tk_.paused){tk_.resume();$('#rpa',body).innerHTML=ico('pause')+tr('إيقاف مؤقت','Pause')}else{tk_.pause();$('#rpa',body).innerHTML=ico('play')+tr('متابعة','Resume')}};
    $('#rfn',body).onclick=finish;
    tk_.start(true);
  },{onClose:()=>{if(fin||!tk_||!tk_.running)return true;if(tk_.dist<.05&&tk_.elapsed()<20){tk_.stop();return true}if(confirm(tr('إنهاء الجري بدون حفظ؟ سيضيع التقدّم.','Leave without saving? Your progress will be lost.'))){tk_.stop();return true}return false}});
  function upd(t,ev){
    const b=pbody;if(!b||!$('#rtm',b))return;
    const sec=t.elapsed();$('#rtm',b).textContent=fT(sec);$('#rkm',b).textContent=fD(t.dist);
    $('#rpc',b).textContent=t.dist>.05?fPace(sec/t.dist):'--:--';
    if(task){const p=clamp(t.dist/task.km,0,1);$('#rbar',b).style.width=Math.round(p*100)+'%';$('#rpr',b).textContent=Math.round(t.dist/task.km*100)+'%'}
    else{$('#rpr',b).textContent=t.gpsOk?'✓':'…';$('#rbar',b).style.width=Math.min(100,t.dist/5*100)+'%'}
    if(t.gpsOk)$('#rgps',b).textContent=tr('إشارة GPS جيدة ✓','GPS signal OK ✓');
    if(ev==='error')$('#rgps',b).textContent=tr('تعذّر الوصول للموقع. فعّل صلاحية الموقع للمتصفح أو سجّل يدوياً.','Cannot access location. Enable location permission or log manually.');
    if(task&&task.p&&task.p.seq){
      const ph=phaseAt(task.p.seq,sec),el=$('#phase',b);
      if(ph.i!==lastPh){if(lastPh>=0){beep(ph.ph==='jog'?2:1);vibrate(ph.ph==='jog'?[200,80,200]:[300])}lastPh=ph.i}
      const name=ph.ph==='jog'?tr('🏃 جري خفيف','🏃 Easy jog'):ph.ph==='walk'?tr('🚶 مشي','🚶 Walk'):tr('✅ انتهت الجلسة','✅ Session complete');
      el.innerHTML='<div class="phase '+(ph.ph==='jog'?'jog':'')+'"><div class="pt">'+name+'</div><div class="num" style="font-size:2rem;font-weight:800">'+fT(ph.left)+'</div>'+(ph.next?'<small style="color:inherit;opacity:.8">'+tr('التالي: ','Next: ')+(ph.next.ph==='jog'?tr('جري','jog'):tr('مشي','walk'))+' '+dm(ph.next.s)+'</small>':'')+'</div>';
    }
  }
  function finish(){
    const r=tk_.stop();fin=true;
    const m=openModal('<h3>'+tr('ملخّص الجري','Run summary')+'</h3><div class="stat3"><div><b class="num">'+fD(r.km)+'</b><small>'+uName()+'</small></div><div><b class="num">'+fT(r.sec)+'</b><small>'+tr('الوقت','Time')+'</small></div><div><b class="num">'+fPace(r.km>.05?r.sec/r.km:0)+'</b><small>'+paceU()+'</small></div></div><div id="rerr" class="hint" style="color:var(--bad)"></div><div class="row"><button class="btn grow" id="rsv">'+ico('check')+tr('حفظ','Save')+'</button><button class="btn ghost" id="rds">'+tr('تجاهل','Discard')+'</button></div>');
    const km=r2(r.km),min=Math.max(r.sec>0?1:0,Math.round(r.sec/60));
    $('#rds',m).onclick=()=>{closeModal();fin=true;closePage()};
    $('#rsv',m).onclick=()=>{
      if(km<.05){$('#rerr',m).textContent=tr('لم تُسجَّل مسافة كافية. جرّب التسجيل اليدوي.','Not enough distance was recorded. Try manual logging.');return}
      if(task){
        const e={km:km,min:min,mode:'gps',steps:true,confirm:true},v=verifyTask(task,e);
        if(!v.ok){$('#rerr',m).innerHTML=verifyMsg(v.errs,task).map(x=>'• '+esc(x)).join('<br>')+'<br>'+tr('لم تُحتسب مهمة الخطة. يمكنك حفظها كجري حر.','The plan task was not counted. You can save it as a free run.');
          $('#rsv',m).textContent=tr('حفظ كجري حر','Save as free run');$('#rsv',m).onclick=()=>{closeModal();addActivity(tk(),{km:km,min:min,ver:'gps'});closePage();setTimeout(()=>afterFreeRun(km,min),280)};return}
        closeModal();const res=completeTask(n,e);closePage();setTimeout(()=>afterTaskDone(res,e),320);return;
      }
      closeModal();addActivity(tk(),{km:km,min:min,ver:'gps'});closePage();setTimeout(()=>afterFreeRun(km,min),320);
    };
  }
}
function afterFreeRun(km,min){
  confetti(90);
  const m=openModal('<div class="celebrate"><div style="font-size:3rem">🏃</div><h2>'+tr('أحسنت! تم حفظ جريتك','Nice! Run saved')+'</h2><div class="stat3"><div><b class="num">'+fD(km)+'</b><small>'+uName()+'</small></div><div><b class="num">'+min+'</b><small>'+tr('دقيقة','min')+'</small></div><div><b class="num">'+streaks().cur+'</b><small>'+tr('سلسلة','streak')+'</small></div></div><div class="row"><button class="btn grow" id="fsh">'+ico('share')+tr('شارك','Share')+'</button><button class="btn ghost" id="fcl">'+tr('إغلاق','Close')+'</button></div></div>');
  $('#fcl',m).onclick=closeModal;$('#fsh',m).onclick=()=>{closeModal();setTimeout(()=>openShare(specRun(tk(),km,min)),280)};
}
