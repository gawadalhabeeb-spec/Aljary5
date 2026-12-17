'use strict';
/* ============ Home tab: today's task, quick actions, customizable widgets ============ */
const hoursToMidnight=()=>{const n=new Date(),m=new Date(n);m.setHours(24,0,0,0);return Math.max(1,Math.ceil((m-n)/36e5))};
function ringSVG(pct,size,sw,col){
  const r=(size-sw)/2,c=2*Math.PI*r,v=clamp(pct,0,1);
  return '<svg viewBox="0 0 '+size+' '+size+'"><circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="var(--line)" stroke-width="'+sw+'"/><circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="'+(col||'var(--ac)')+'" stroke-width="'+sw+'" stroke-linecap="round" stroke-dasharray="'+(c*v).toFixed(1)+' '+c.toFixed(1)+'"/></svg>';
}
function taskChips(t){
  const c=[];if(t.km>0)c.push('<span class="chip">'+ico('route')+' '+fDU(t.km,1)+'</span>');
  if(t.min>0)c.push('<span class="chip">'+ico('clock')+' '+fMin(t.min)+'</span>');
  return c.join('');
}
function taskActionsHtml(t){
  if(t.kind==='rest')return '<button class="btn grow" data-act="rest">'+ico('moon')+tr('أكّد يوم الراحة','Confirm rest day')+'</button>';
  return '<button class="btn grow" data-act="gps">'+ico('play')+tr('ابدأ بالتتبع GPS','Start with GPS')+'</button><button class="btn soft grow" data-act="manual">'+ico('edit')+tr('سجّل يدوياً','Log manually')+'</button>';
}
function todayCardHtml(){
  if(!hasPlan())return '<div class="card today lift"><span class="chip ac">'+tr('ابدأ هنا','Start here')+'</span><div class="big">'+tr('اختر خطتك التدريبية','Pick your training plan')+'</div><p class="hint">'+tr('خطط من 60 و90 يوماً بمهام يومية متدرجة وأيام راحة، مع قفل للأيام القادمة.','60 and 90-day plans with gradual daily tasks, rest days and locked upcoming days.')+'</p><div class="row"><button class="btn grow" data-act="coach">'+tr('اختر خطتك','Choose a plan')+'</button><button class="btn soft grow" data-act="free">'+tr('جري حر','Free run')+'</button></div></div>';
  const pl=U.plan,meta=PLAN_META[pl.id];
  if(pl.fin)return '<div class="card today lift"><span class="chip ac">🎉 '+pm(pl.id,'name')+'</span><div class="big">'+tr('أكملت الخطة! أنت بطل','Plan complete! You are a champion')+'</div><p class="hint">'+tr('اختر خطة جديدة أو واصل بجري حر.','Pick a new plan or keep going with free runs.')+'</p><div class="row"><button class="btn grow" data-act="coach">'+tr('خطة جديدة','New plan')+'</button><button class="btn soft grow" data-act="free">'+tr('جري حر','Free run')+'</button></div></div>';
  const n=pl.cur,t=planTasks()[n-1],x=taskText(t),s=planState(n);
  const head='<div class="row sb"><span class="chip ac">'+tr('اليوم ','Day ')+n+' / '+meta.days+'</span><span class="mu" style="font-size:.8rem">'+pm(pl.id,'name')+'</span></div>';
  if(s==='wait')return '<div class="card today lift">'+head+'<div class="big">'+ico('lock')+' '+tr('أنجزت مهمة اليوم 👏','Today is done 👏')+'</div><p class="hint">'+tr('اليوم '+n+' يفتح غداً (بعد نحو '+hoursToMidnight()+' ساعة). الراحة جزء من الخطة.','Day '+n+' unlocks tomorrow (in about '+hoursToMidnight()+' h). Recovery is part of the plan.')+'</p><div class="row"><button class="btn soft grow" data-act="coach">'+tr('خريطة الخطة','Plan map')+'</button><button class="btn soft grow" data-act="free">'+tr('جري حر','Free run')+'</button></div></div>';
  return '<div class="card today lift">'+head+'<div class="big">'+KIND_EM[t.kind]+' '+x.title+'</div><div class="chips">'+taskChips(t)+'</div><p class="hint">'+x.desc+'</p><div class="row">'+taskActionsHtml(t)+'</div></div>';
}
const WDEF={
  streak:{wide:false,t:()=>tr('السلسلة','Streak')},ring:{wide:false,t:()=>tr('هدف الأسبوع','Weekly goal')},week:{wide:true,t:()=>tr('نشاطك آخر 7 أيام','Last 7 days')},
  rank:{wide:false,t:()=>tr('ترتيبي','My rank')},health:{wide:false,t:()=>tr('صحتي','My health')},tip:{wide:true,t:()=>tr('نصيحة اليوم','Tip of the day')}
};
function widgetHtml(id){
  if(id==='streak'){const st=streaks(),nc=nextCup();return '<div class="card" data-act="ach" style="cursor:pointer"><h3>'+WDEF.streak.t()+'</h3><div class="row"><span class="fl" style="font-size:2.3rem">'+ico('flame')+'</span><div><div class="bigval num" style="font-size:2.2rem;text-align:start">'+st.cur+'</div><small>'+tr('يوم متتالٍ','days in a row')+'</small></div></div>'+(nc?'<div class="prog"><i style="width:'+clamp(st.cur/nc.days*100,3,100)+'%"></i></div><small>'+tr('التالي: '+cupName(nc)+' ('+nc.days+' أيام)','Next: '+cupName(nc)+' ('+nc.days+' days)')+'</small>':'<small>'+tr('جمعت كل الكؤوس! 👑','All cups collected! 👑')+'</small>')+'</div>'}
  if(id==='ring'){const k=weekKm(0),g=weekGoal();return '<div class="card"><h3>'+WDEF.ring.t()+'</h3><div class="ringbox">'+ringSVG(k/g,104,10)+'<div class="c"><div class="num">'+fD(k,1)+'<small>/ '+fD(g,0)+' '+uName()+'</small></div></div></div></div>'}
  if(id==='week'){
    const bars=[];for(let i=6;i>=0;i--){const d=addD(todayD(),-i);bars.push({l:dayShort(d),v:dayKm(dk(d)),t:i===0})}
    const mx=Math.max(1,...bars.map(b=>b.v));
    return '<div class="card wide"><div class="row sb"><h3>'+WDEF.week.t()+'</h3><small class="num">'+fDU(bars.reduce((s,b)=>s+b.v,0),1)+'</small></div><div class="wk">'+bars.map(b=>'<div class="'+(b.v?'':'z')+(b.t?' t':'')+'"><span class="num">'+(b.v?fD(b.v,1):'')+'</span><i style="height:'+Math.max(4,b.v/mx*66)+'px"></i>'+(b.t?'<b>':'')+b.l+(b.t?'</b>':'')+'</div>').join('')+'</div></div>'}
  if(id==='rank'){
    let me=null;try{const c=JSON.parse(lsGet('aj_lb_weekall'));me=c&&c.me}catch(e){}
    return '<div class="card" data-act="rank" style="cursor:pointer"><h3>'+WDEF.rank.t()+'</h3>'+(me&&inBoard()?'<div class="bigval num" style="text-align:start;font-size:2rem">#'+me.rank+'</div><small>'+tr('هذا الأسبوع عالمياً','worldwide this week')+'</small>':'<div class="row"><span class="fl">'+ico('globe')+'</span><small>'+(SB.on?tr('انضم للترتيب العالمي وتنافس مع العدّائين','Join the global ranking and compete'):tr('جرّب لوحة الترتيب (تجريبية)','Try the leaderboard (demo)'))+'</small></div>')+'</div>'}
  if(id==='health'){const h=healthInfo();return '<div class="card" data-act="settings"><h3>'+WDEF.health.t()+'</h3>'+(h?'<div class="stat2"><div><b class="num">'+h.bmi.toFixed(1)+'</b><small>BMI</small></div><div><b class="num">'+h.water+'</b><small>'+tr('لتر ماء','L water')+'</small></div></div>':'<small>'+tr('أضف طولك ووزنك','Add your height and weight')+'</small>')+'</div>'}
  if(id==='tip'){const i=Math.floor((Date.now()/864e5))%TIPS.length;return '<div class="card wide"><h3>💡 '+WDEF.tip.t()+'</h3><p class="hint" style="margin:0;color:var(--tx)">'+TIPS[i][LANG==='ar'?0:1]+'</p></div>'}
  return '';
}
function renderHome(){
  const el=$('#t-home'),st=streaks();
  const dt=new Date(),ds=dayNames()[(dt.getDay()+1)%7]+' '+dt.getDate()+' '+monthName(dt.getMonth());
  el.innerHTML='<div class="hero tall"><img src="hero.jpg" alt=""><div class="in"><p>'+greeting()+' · '+ds+'</p><h1>'+esc(U.name)+'</h1><div class="chips" style="margin-top:8px"><span class="chip">'+ico('flame')+' '+st.cur+' '+tr('يوم متتالٍ','day streak')+'</span><span class="chip">'+ico('route')+' '+fDU(totalKm(),0)+'</span></div></div></div>'+
   '<div class="pad">'+todayCardHtml()+
   '<div class="qa"><button data-act="free">'+ico('play')+tr('جري حر','Free run')+'</button><button data-act="pred">'+ico('clock')+tr('توقع الوقت','Predictor')+'</button><button data-act="map">'+ico('map')+tr('قياس مسافة','Measure')+'</button><button data-act="report">'+ico('chart')+tr('تقريري','Report')+'</button></div>'+
   '<div class="grid2">'+U.ui.wOrder.filter(w=>U.ui.wOff.indexOf(w)<0).map(w=>{let h=widgetHtml(w);if(WDEF[w]&&WDEF[w].wide)return h;return h}).join('')+'</div>'+
   '<button class="lnk" data-act="wedit">'+ico('sliders')+' '+tr('تخصيص الشاشة الرئيسية','Customize home screen')+'</button></div>';
}
function openWidgetEditor(){
  const draw=()=>{const m=openModal('<h3>'+tr('تخصيص الشاشة الرئيسية','Customize home screen')+'</h3><p class="hint">'+tr('أظهر أو أخفِ الإضافات ورتّبها كما تحب.','Show, hide and reorder your widgets.')+'</p>'+
    U.ui.wOrder.map((w,i)=>'<div class="wrow"><label class="sw" style="margin:0;flex:1"><input type="checkbox" data-w="'+w+'" '+(U.ui.wOff.indexOf(w)<0?'checked':'')+'>'+WDEF[w].t()+'</label><div class="mv"><button data-u="'+i+'" '+(i===0?'disabled':'')+'>'+ico('up')+'</button><button data-d="'+i+'" '+(i===U.ui.wOrder.length-1?'disabled':'')+'>'+ico('down')+'</button></div></div>').join('')+
    '<button class="btn block mt" id="wdone">'+tr('تم','Done')+'</button>');
    m.onchange=e=>{const w=e.target.dataset.w;if(!w)return;const i=U.ui.wOff.indexOf(w);if(e.target.checked){if(i>=0)U.ui.wOff.splice(i,1)}else if(i<0)U.ui.wOff.push(w);save()};
    m.onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=U.ui.wOrder;
      if(b.dataset.u!=null){const i=+b.dataset.u;[a[i-1],a[i]]=[a[i],a[i-1]];save();draw()}
      else if(b.dataset.d!=null){const i=+b.dataset.d;[a[i+1],a[i]]=[a[i],a[i+1]];save();draw()}
      else if(b.id==='wdone'){closeModal();renderHome()}};
  };draw();
}
function handleAct(a){
  switch(a){
    case 'gps':return openRunPage({plan:U.plan.cur});
    case 'manual':return taskManual(U.plan.cur);
    case 'rest':return taskRest(U.plan.cur);
    case 'coach':return go('coach');
    case 'free':return openRunPage({});
    case 'pred':return openPredictor();
    case 'map':return go('map');
    case 'report':progSub='week';return go('prog');
    case 'rank':return go('rank');
    case 'ach':return openAchievements();
    case 'settings':return openSettings();
    case 'wedit':return openWidgetEditor();
  }
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||!U)return;if(b.closest('#modal')&&!b.dataset.global)return;handleAct(b.dataset.act)});
