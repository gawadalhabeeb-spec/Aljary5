'use strict';
/* ============ Progress tab: calendar · weekly report · monthly report ============ */
let progSub='cal',calM=(()=>{const d=new Date();d.setDate(1);return d})(),repOff=0;
function renderProg(){
  const el=$('#t-prog');
  el.innerHTML='<div class="hero mid"><img src="hero.jpg" alt=""><div class="in"><h1>'+tr('تقدّمي','My progress')+'</h1><p>'+tr('تقويمك وتقاريرك الأسبوعية والشهرية','Your calendar plus weekly and monthly reports')+'</p></div></div><div class="pad"><div class="seg" id="pgSeg"><button data-s="cal" class="'+(progSub==='cal'?'on':'')+'">'+tr('التقويم','Calendar')+'</button><button data-s="week" class="'+(progSub==='week'?'on':'')+'">'+tr('أسبوعي','Weekly')+'</button><button data-s="month" class="'+(progSub==='month'?'on':'')+'">'+tr('شهري','Monthly')+'</button></div><div id="pgBody" class="mt"></div></div>';
  $('#pgSeg').onclick=e=>{const b=e.target.closest('button');if(b){if(b.dataset.s!==progSub)repOff=0;progSub=b.dataset.s;renderProg()}};
  if(progSub==='cal')renderCalendar();else renderReport(progSub);
}
function renderCalendar(){
  const b=$('#pgBody'),t=tk(),y=calM.getFullYear(),m=calM.getMonth(),first=(new Date(y,m,1).getDay()+1)%7,n=new Date(y,m+1,0).getDate(),st=streaks();
  let h='<div class="card"><div class="chead"><button id="cp">'+ico(LANG==='ar'?'chevR':'chevL')+'</button><b>'+monthName(m)+' '+y+'</b><button id="cn">'+ico(LANG==='ar'?'chevL':'chevR')+'</button></div><div id="grid">'+dayNames().map(x=>'<b>'+x+'</b>').join('')+'<i></i>'.repeat(first),ok=0,no=0;
  for(let i=1;i<=n;i++){const k=dk(new Date(y,m,i)),e=U.days[k];let c='';if(e){if(e.done){c=e.rest&&!e.km?'rs':'y';ok++}else{c='r';no++}}if(k>t)c+=' f';if(k===t)c+=' t';
    h+='<button class="d '+c+'" data-k="'+k+'">'+i+(e&&e.done&&e.km?'<small class="num">'+fD(e.km,1)+'</small>':e&&e.rest?'<small>☁</small>':'')+'</button>'}
  h+='</div><div class="legend"><span><i style="background:var(--ok);border-color:var(--ok)"></i>'+tr('أنجزت','Done')+'</span><span><i style="background:var(--s2);border-color:var(--ac)"></i>'+tr('راحة','Rest')+'</span><span><i style="background:var(--bad);border-color:var(--bad)"></i>'+tr('لم أنجز','Missed')+'</span><span style="margin-inline-start:auto">'+ok+' '+tr('منجز','done')+' · '+no+' '+tr('فائت','missed')+'</span></div></div>'+
   '<div class="card"><div class="stat6"><div><small>'+tr('السلسلة الحالية','Current streak')+'</small><b class="num">'+st.cur+'</b></div><div><small>'+tr('أفضل سلسلة','Best streak')+'</small><b class="num">'+st.best+'</b></div><div><small>'+tr('الأيام المنجزة','Days done')+'</small><b class="num">'+st.total+'</b></div><div><small>'+tr('آخر 7 أيام','Last 7 days')+'</small><b class="num">'+fD(rangeStats(dk(addD(todayD(),-6)),t).km,1)+'</b></div><div><small>'+tr('آخر 30 يوماً','Last 30 days')+'</small><b class="num">'+fD(rangeStats(dk(addD(todayD(),-29)),t).km,1)+'</b></div><div><small>'+tr('الإجمالي','Total')+'</small><b class="num">'+fD(totalKm(),0)+'</b></div></div></div>'+
   '<button class="btn block" id="logT">'+ico('plus')+tr('سجّل اليوم','Log today')+'</button>';
  b.innerHTML=h;
  $('#cp').onclick=()=>{calM.setMonth(calM.getMonth()-1);renderCalendar()};$('#cn').onclick=()=>{calM.setMonth(calM.getMonth()+1);renderCalendar()};
  $('#grid').onclick=e=>{const d=e.target.closest('.d');if(d)openDay(d.dataset.k)};$('#logT').onclick=()=>openDay(tk());
}
function openDay(k){
  const e=U.days[k]||{},dt=pd(k);
  const m=openModal('<h3>'+dt.getDate()+' '+monthName(dt.getMonth())+' '+dt.getFullYear()+'</h3><div class="row"><label class="grow">'+tr('المسافة','Distance')+' ('+uName()+')<input id="mk1" type="number" step="0.01" min="0" inputmode="decimal" value="'+(e.km?fD(e.km,2):fD(U.p.goal,2))+'"></label><label class="grow">'+tr('المدة (دقيقة)','Time (min)')+'<input id="mm1" type="number" min="0" inputmode="numeric" value="'+(e.min||U.p.mins||'')+'"></label></div>'+
   '<div class="row"><button class="btn ok grow" id="md">'+ico('check')+tr('أنجزت','Done')+'</button><button class="btn bad grow" id="mn">'+ico('close')+tr('لم أنجز','Missed')+'</button></div><button class="lnk" id="mc">'+tr('مسح تسجيل هذا اليوم','Clear this day')+'</button><button class="lnk" id="mx">'+tr('إغلاق','Close')+'</button>');
  const fin=v=>{if(v==null)delete U.days[k];else U.days[k]=v;save();closeModal();afterActivity()};
  $('#md',m).onclick=()=>{const km=Math.max(0,toKm(+$('#mk1',m).value||0)),min=Math.max(0,+$('#mm1',m).value||0);if(km>100)return toast(tr('المسافة كبيرة جداً','Distance is too large'));fin({done:true,km:r2(km),min:Math.round(min),ver:'manual'})};
  $('#mn',m).onclick=()=>fin({done:false,km:0,min:0});$('#mc',m).onclick=()=>fin(null);$('#mx',m).onclick=closeModal;
}
function renderReport(kind){
  const b=$('#pgBody'),r=buildReport(kind,repOff),c=r.cur,wk=kind==='week';
  const label=wk?fDate(r.from)+' — '+fDate(r.to):monthName(r.start.getMonth())+' '+r.start.getFullYear();
  const mx=Math.max(.1,...r.series.map(s=>s.v));
  const chg=r.change==null?'':'<span class="chip '+(r.change>=0?'ac':'')+'" style="'+(r.change<0?'background:var(--bad);color:#fff':'')+'">'+(r.change>=0?'▲ ':'▼ ')+Math.abs(r.change)+'%</span>';
  b.innerHTML='<div class="card"><div class="chead"><button id="rp">'+ico(LANG==='ar'?'chevR':'chevL')+'</button><b style="font-size:.9rem;text-align:center">'+label+'</b><button id="rn" '+(repOff>=0?'disabled style="opacity:.3"':'')+'>'+ico(LANG==='ar'?'chevL':'chevR')+'</button></div>'+
   '<div class="ctr"><div class="bigval num">'+fD(c.km,1)+' <small>'+uName()+'</small></div><div class="mt">'+chg+' <small>'+(r.change==null?'':tr('مقارنة بالفترة السابقة ('+fDU(r.prev.km,1)+')','vs previous period ('+fDU(r.prev.km,1)+')'))+'</small></div></div>'+
   '<div class="stat2 mt"><div><b class="num">'+c.runs+'</b><small>'+tr('أيام جري','Run days')+'</small></div><div><b class="num">'+c.active+'</b><small>'+tr('أيام نشاط','Active days')+'</small></div><div><b class="num">'+fMin(c.min)+'</b><small>'+tr('وقت الجري','Running time')+'</small></div><div><b class="num">'+fPace(c.pace)+'</b><small>'+paceU()+'</small></div></div></div>'+
   '<div class="card"><h3>'+(wk?tr('نشاطك خلال الأسبوع','Your week'):tr('نشاطك خلال الشهر','Your month'))+'</h3><div class="wk" style="height:120px">'+r.series.map(s=>'<div class="'+(s.v?'':'z')+'"><span class="num">'+(s.v?fD(s.v,1):'')+'</span><i style="height:'+Math.max(4,s.v/mx*84)+'px"></i>'+s.l+'</div>').join('')+'</div></div>'+
   '<div class="card"><div class="row"><span style="font-size:1.6rem">🧭</span><div><h3 style="margin:0">'+tr('رأي المدرب','Coach says')+'</h3></div></div><p class="hint" style="color:var(--tx)">'+reportNote(r)+'</p>'+
   (c.best?'<p class="hint">'+tr('أفضل يوم: ','Best day: ')+fDate(c.best.date)+' · '+fDU(c.best.km,1)+'</p>':'')+(hasPlan()?'<p class="hint">'+tr('مهام الخطة المنجزة في هذه الفترة: ','Plan tasks done in this period: ')+r.planDone+'</p>':'')+'</div>'+
   '<button class="btn block" id="rsh">'+ico('share')+tr('شارك التقرير','Share report')+'</button>';
  $('#rp').onclick=()=>{repOff--;renderReport(kind)};$('#rn').onclick=()=>{if(repOff<0){repOff++;renderReport(kind)}};
  $('#rsh').onclick=()=>openShare(specReport(r));
}
