'use strict';
/* ============ Race timer: GPS or manual stopwatch, live ghost vs your past races ============ */
let raceKm=5,raceMode='gps',raceLive=null;
function openRace(){openPage(tr('مؤقت السباق','Race timer'),renderRaceSetup,{onClose:()=>{if(raceLive&&raceLive.cdIv)clearInterval(raceLive.cdIv);if(raceLive&&raceLive.running){if(!confirm(tr('إنهاء السباق بدون حفظ؟','Leave the race without saving?')))return false;raceLive.tk.stop();raceLive.running=false}raceLive=null;return true}})}
function pastRaceHtml(km){
  const list=racesFor(km),pb=list[0];
  if(!list.length)return '<div class="empty">'+tr('لا توجد سباقات سابقة لهذه المسافة. هذا السباق سيصبح رقمك المرجعي 🏁','No past races for this distance. This one will become your benchmark 🏁')+'</div>';
  const recent=U.races.filter(r=>sameDist(r.distKm,km)).slice(0,6),avg=list.reduce((s,r)=>s+r.sec,0)/list.length;
  const mx=Math.max(...recent.map(r=>r.sec)),mn=Math.min(...recent.map(r=>r.sec));
  return '<div class="stat3"><div><b class="num">'+fT(pb.sec)+'</b><small>'+tr('أفضل زمن 🏆','Personal best 🏆')+'</small></div><div><b class="num">'+fT(avg)+'</b><small>'+tr('المتوسط','Average')+'</small></div><div><b class="num">'+list.length+'</b><small>'+tr('سباقات','Races')+'</small></div></div>'+
   '<table class="rtab"><tr><th>'+tr('التاريخ','Date')+'</th><th>'+tr('الزمن','Time')+'</th><th>'+paceU()+'</th><th>'+tr('مقابل الأفضل','vs best')+'</th></tr>'+recent.map(r=>{const d=r.sec-pb.sec;return '<tr><td>'+fDate(r.date)+'</td><td class="num">'+fT(r.sec)+(r.id===pb.id?' 🏆':'')+'</td><td class="num">'+fPace(r.sec/r.distKm)+'</td><td class="num delta '+(d<=0?'up':'dn')+'">'+(d===0?'—':(d>0?'+':'−')+fT(Math.abs(d)))+'</td></tr>'}).join('')+'</table>'+
   (recent.length>1?'<div class="wk" style="height:80px;margin-top:10px">'+recent.slice().reverse().map(r=>'<div><i style="height:'+(20+(r.sec-mn)/(mx-mn||1)*40)+'px;background:'+(r.id===pb.id?'var(--ok)':'var(--ac)')+'"></i></div>').join('')+'</div><small class="mu">'+tr('كلما قصر العمود كان أسرع','A shorter bar means a faster time')+'</small>':'');
}
function renderRaceSetup(body){
  const chips=RACE_DIST.map(d=>'<button class="chip'+(sameDist(d.km,raceKm)?' ac':'')+'" data-km="'+d.km+'">'+(LANG==='ar'?d.ar:d.en)+'</button>').join('');
  body.innerHTML='<div class="card"><h3>'+tr('اختر مسافة السباق','Pick the race distance')+'</h3><div class="chips" id="rcP">'+chips+'</div><label class="mt">'+tr('أو مسافة مخصصة','Or a custom distance')+' ('+uName()+')<input type="number" id="rcC" step="0.01" min="0.2" max="100" inputmode="decimal" placeholder="'+fD(raceKm,2)+'"></label>'+
   '<div class="seg" id="rcM"><button data-m="gps" class="'+(raceMode==='gps'?'on':'')+'">📍 '+tr('تتبع GPS','GPS tracking')+'</button><button data-m="manual" class="'+(raceMode==='manual'?'on':'')+'">⏱️ '+tr('مؤقت فقط','Timer only')+'</button></div><p class="hint">'+(raceMode==='gps'?tr('الأفضل في الخارج. تُحسب المسافة تلقائياً وتظهر المقارنة المباشرة مع رقمك القياسي.','Best outdoors. Distance is tracked automatically with a live comparison to your best.'):tr('للمضمار أو جهاز الجري. أنت تضغط «جولة» عند كل علامة وتنهي السباق بنفسك.','For a track or treadmill. Tap “Split” at each marker and finish the race yourself.'))+'</p>'+
   '<button class="btn block" id="rcGo">'+ico('play')+tr('ابدأ السباق','Start race')+' · '+distLabel(raceKm)+'</button></div>'+
   '<div class="card"><h3>'+tr('سباقاتك السابقة · ','Your past races · ')+distLabel(raceKm)+'</h3>'+pastRaceHtml(raceKm)+'</div>';
  $('#rcP',body).onclick=e=>{const c=e.target.closest('.chip');if(c){raceKm=+c.dataset.km;renderRaceSetup(body)}};
  $('#rcC',body).onchange=e=>{const v=toKm(+e.target.value);if(v>=.2&&v<=100){raceKm=v;renderRaceSetup(body)}};
  $('#rcM',body).onclick=e=>{const b=e.target.closest('button');if(b){raceMode=b.dataset.m;renderRaceSetup(body)}};
  $('#rcGo',body).onclick=()=>raceCountdown(body);
}
function raceCountdown(body){
  let n=3;body.innerHTML='<div class="count num" id="cd">3</div><p class="hint ctr">'+distLabel(raceKm)+'</p>';beep(1);
  const iv=setInterval(()=>{n--;if(n>0){$('#cd',body).textContent=n;beep(1)}else{clearInterval(iv);beep(2);vibrate(200);startRace(body)}},1000);
  raceLive={running:false,cdIv:iv,tk:{stop(){}}};
}
function timeAtDist(cp,step,dist,sec,d){return ghostTime({cp:cp,step:step,distKm:dist,sec:sec},d)}
function startRace(body){
  const km=raceKm,mode=raceMode,pb=raceBest(km),unitKm=isMi()?MI:1;let splits=[],lastSplitSec=0,done=false;
  body.innerHTML='<div class="card flat ctr"><b>'+distLabel(km)+'</b> · <small>'+(mode==='gps'?'📍 GPS':'⏱️ '+tr('مؤقت','Timer'))+'</small></div><div class="runbig"><div class="tm" id="rtm">00:00</div></div>'+
   '<div id="rgh"></div><div class="stat3"><div><b class="num" id="rkm">0</b><small>'+uName()+'</small></div><div><b class="num" id="rpc">--:--</b><small>'+paceU()+'</small></div><div><b class="num" id="rpj">--:--</b><small>'+tr('الوصول المتوقع','Projected')+'</small></div></div>'+
   '<div class="prog"><i id="rbar" style="width:0%"></i></div><div class="splits" id="rsp"></div><p class="hint ctr" id="rgps"></p>'+
   '<div class="row mt">'+(mode==='manual'?'<button class="btn soft grow" id="rlap">'+ico('flag')+tr('جولة','Split')+'</button>':'<button class="btn soft grow" id="rpa">'+ico('pause')+tr('إيقاف','Pause')+'</button>')+'<button class="btn bad grow" id="rfn">'+ico('stop')+tr('إنهاء','Finish')+'</button></div>';
  const tkr=new Tracker({step:.1,onUpdate:upd});raceLive={running:true,tk:tkr};
  function upd(t,ev){
    if(done||!$('#rtm',body))return;
    const sec=t.elapsed();$('#rtm',body).textContent=fT(sec);
    let d=t.dist,ghost='';
    if(mode==='gps'){
      $('#rkm',body).textContent=fD(d);$('#rbar',body).style.width=clamp(d/km*100,0,100)+'%';$('#rpc',body).textContent=d>.05?fPace(sec/d):'--:--';
      $('#rpj',body).textContent=d>.2?fT(sec/d*km):'--:--';
      $('#rgps',body).textContent=t.gpsOk?tr('إشارة GPS جيدة ✓','GPS signal OK ✓'):tr('جارٍ البحث عن إشارة GPS… اسمح باستخدام الموقع.','Looking for GPS… allow location access.');
      while(d>=(splits.length+1)*unitKm&&splits.length<Math.floor(km/unitKm+1e-9)+1){
        const at=timeAtDist(t.cp,t.step,d,sec,(splits.length+1)*unitKm);splits.push(at);const sp=at-(splits.length>1?splits[splits.length-2]:0);
        $('#rsp',body).insertAdjacentHTML('afterbegin','<div><span>'+(splits.length)+' '+uName()+'</span><b class="num">'+fT(sp)+'</b></div>');vibrate(80);
      }
      if(d>=km){done=true;return finishRace(timeAtDist(t.cp,t.step,d,sec,km),km)}
    }else{
      $('#rkm',body).textContent=splits.length||0;$('#rpc',body).textContent='--:--';
      if(pb){$('#rpj',body).textContent=fT(pb.sec);$('#rbar',body).style.width=clamp(sec/pb.sec*100,0,100)+'%'}
    }
    const g=$('#rgh',body);
    if(pb){
      if(mode==='gps'&&d>.05){const gt=ghostTime(pb,d),diff=sec-gt;ghost='<div class="ghost '+(diff<=0?'ahead':'behind')+'"><span>'+tr('مقابل رقمك القياسي ('+fT(pb.sec)+')','vs your best ('+fT(pb.sec)+')')+'</span><b class="num">'+(diff<=0?'−':'+')+fT(Math.abs(diff))+' '+(diff<=0?'▲':'▼')+'</b></div>'}
      else if(mode==='manual'){const left=pb.sec-sec;ghost='<div class="ghost '+(left>=0?'ahead':'behind')+'"><span>'+tr('رقمك القياسي ','Your best ')+fT(pb.sec)+'</span><b class="num">'+(left>=0?tr('باقي ','left ')+fT(left):tr('تجاوزته +','over +')+fT(-left))+'</b></div>'}
      else ghost='<div class="ghost"><span>'+tr('رقمك القياسي ','Your best ')+fT(pb.sec)+'</span><b>🏆</b></div>';
    }else ghost='<div class="ghost"><span>'+tr('أول سباق لك على هذه المسافة 🏁','Your first race at this distance 🏁')+'</span></div>';
    g.innerHTML=ghost;
  }
  tkr.start(mode==='gps');
  const pa=$('#rpa',body);if(pa)pa.onclick=()=>{if(tkr.paused){tkr.resume();pa.innerHTML=ico('pause')+tr('إيقاف','Pause')}else{tkr.pause();pa.innerHTML=ico('play')+tr('متابعة','Resume')}};
  const lp=$('#rlap',body);if(lp)lp.onclick=()=>{const s=tkr.elapsed();splits.push(s);$('#rsp',body).insertAdjacentHTML('afterbegin','<div><span>'+tr('جولة ','Split ')+splits.length+'</span><b class="num">'+fT(s-lastSplitSec)+'</b></div>');lastSplitSec=s;$('#rkm',body).textContent=splits.length;vibrate(60)};
  $('#rfn',body).onclick=()=>{if(done)return;
    if(mode==='gps'){const sec=tkr.elapsed(),d=tkr.dist;if(d<.1){if(confirm(tr('لم تُسجَّل مسافة. إنهاء بدون حفظ؟','No distance recorded. Leave without saving?'))){tkr.stop();raceLive=null;closePage()}return}
      if(!confirm(tr('لم تصل لمسافة السباق بعد ('+fDU(d,2)+'). حفظ كسباق أقصر؟','You have not reached the race distance yet ('+fDU(d,2)+'). Save as a shorter race?')))return;done=true;finishRace(sec,d)}
    else{done=true;askManualDistance(tkr.elapsed())}};
  function askManualDistance(sec){
    const m=openModal('<h3>'+tr('كم قطعت فعلياً؟','How far did you actually go?')+'</h3><label>'+tr('المسافة','Distance')+' ('+uName()+')<input type="number" id="mdk" step="0.01" inputmode="decimal" value="'+fD(km,2)+'"></label><button class="btn block" id="mdo">'+tr('حفظ السباق','Save race')+'</button>');
    $('#mdo',m).onclick=()=>{const d=toKm(+$('#mdk',m).value);if(!(d>=.2&&d<=100))return toast(tr('أدخل مسافة صحيحة','Enter a valid distance'));closeModal();finishRace(sec,d)};
  }
  function finishRace(sec,dist){
    tkr.stop();raceLive={running:false,tk:tkr};
    const keep=Math.floor(dist/.1+1e-9),cp=mode==='gps'?tkr.cp.slice(0,keep):[];
    const prev=U.races.filter(r=>sameDist(r.distKm,dist)).sort((a,b)=>b.date<a.date?-1:1)[0];
    const r={date:tk(),distKm:r3(dist),sec:Math.round(sec),cp:cp,step:.1,mode:mode};saveRace(r);
    const list=racesFor(dist),rank=list.findIndex(x=>x.id===r.id)+1,pbNow=rank===1,oldPb=list[1];
    if(pbNow)confetti(220);vibrate([100,50,100,50,250]);
    const dPb=oldPb?r.sec-oldPb.sec:null,dLast=prev?r.sec-prev.sec:null;
    const dl_=(d)=>d==null?'—':'<span class="delta '+(d<=0?'up':'dn')+'">'+(d<=0?'−':'+')+fT(Math.abs(d))+'</span>';
    const m=openModal('<div class="celebrate"><div style="font-size:3rem">'+(pbNow?'🏆':'🏁')+'</div><h2>'+(pbNow?(list.length>1?tr('رقم قياسي جديد!','New personal best!'):tr('أول سباق مسجَّل!','First race recorded!')):tr('أنهيت السباق','Race finished'))+'</h2><div class="bigval num">'+fT(r.sec)+'</div><div class="stat3"><div><b class="num">'+fDU(r.distKm,2)+'</b><small>'+tr('المسافة','Distance')+'</small></div><div><b class="num">'+fPace(r.sec/r.distKm)+'</b><small>'+paceU()+'</small></div><div><b class="num">'+rank+'/'+list.length+'</b><small>'+tr('ترتيبه بين سباقاتك','Rank among your races')+'</small></div></div>'+
     '<table class="rtab"><tr><td>'+tr('مقابل أفضل زمن سابق','vs previous best')+'</td><td class="num">'+dl_(dPb)+'</td></tr><tr><td>'+tr('مقابل آخر سباق','vs your last race')+'</td><td class="num">'+dl_(dLast)+'</td></tr></table><div class="row mt"><button class="btn grow" id="rsh">'+ico('share')+tr('شارك','Share')+'</button><button class="btn ghost grow" id="rcl">'+tr('تم','Done')+'</button></div></div>');
    $('#rcl',m).onclick=()=>{closeModal();raceLive=null;closePage()};
    $('#rsh',m).onclick=()=>{closeModal();setTimeout(()=>{openShare(specRace(r,rank,list.length));},280)};
  }
}
const r3=n=>Math.round(n*1000)/1000;
