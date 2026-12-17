'use strict';
/* ============ share: beautiful achievement images drawn on a canvas ============ */
const SHARE_BGS=[
 {id:'photo',css:'url(hero.jpg) 62% 40%/cover'},
 {id:'neon',css:'linear-gradient(135deg,#02140a,#18a34a)'},
 {id:'dawn',css:'linear-gradient(180deg,#2b1f4a,#ff7a45 70%,#ffd27a)'},
 {id:'ocean',css:'linear-gradient(180deg,#052538,#0b6a85 60%,#5fd0d8)'},
 {id:'night',css:'linear-gradient(180deg,#070b1d,#243a7a)'},
 {id:'light',css:'linear-gradient(135deg,#f4f7f5,#cfe9da)'}
];
const _imgCache={};
function loadImg(src){return _imgCache[src]||(_imgCache[src]=new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src}))}
const svgImg=s=>{const i=new Image();return new Promise((res,rej)=>{i.onload=()=>res(i);i.onerror=rej;i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)})};
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

async function paintBg(x,id,W,H){
  const R=rng(7);
  if(id==='photo'){
    try{const im=await loadImg('hero.jpg'),ar=W/H,sh=im.height,sw=Math.min(im.width,sh*ar),sx=clamp(1290-sw/2,0,im.width-sw);x.drawImage(im,sx,0,sw,sh,0,0,W,H)}catch(e){x.fillStyle='#0b1220';x.fillRect(0,0,W,H)}
  }else if(id==='neon'){
    x.fillStyle='#02060a';x.fillRect(0,0,W,H);
    let g=x.createRadialGradient(W*.2,H*.85,10,W*.2,H*.85,W*.9);g.addColorStop(0,'rgba(60,255,90,.55)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
    g=x.createRadialGradient(W*.9,H*.1,10,W*.9,H*.1,W*.7);g.addColorStop(0,'rgba(120,255,60,.35)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
    x.lineCap='round';for(let i=0;i<5;i++){x.strokeStyle='rgba(120,255,80,'+(.5-i*.08)+')';x.lineWidth=18-i*3;x.beginPath();x.moveTo(-50,H*.9-i*40);x.bezierCurveTo(W*.3,H*.55-i*30,W*.65,H*1.05-i*20,W+50,H*.45-i*50);x.stroke()}
    x.strokeStyle='rgba(255,255,255,.12)';x.lineWidth=3;for(let i=0;i<22;i++){const y=R()*H,l=80+R()*240,xx=R()*W;x.beginPath();x.moveTo(xx,y);x.lineTo(xx+l,y);x.stroke()}
  }else if(id==='dawn'){
    let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#241a45');g.addColorStop(.5,'#c2467a');g.addColorStop(.75,'#ff7a45');g.addColorStop(1,'#ffd27a');x.fillStyle=g;x.fillRect(0,0,W,H);
    const sy=H*.66;g=x.createRadialGradient(W*.5,sy,10,W*.5,sy,W*.55);g.addColorStop(0,'rgba(255,240,180,.95)');g.addColorStop(.25,'rgba(255,200,120,.5)');g.addColorStop(1,'rgba(255,160,80,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
    x.fillStyle='#fff3c8';x.beginPath();x.arc(W*.5,sy,W*.08,0,7);x.fill();
    [['#4a2a5e',.72,.1],['#2d1b45',.8,.14],['#150f2a',.9,.1]].forEach((l,k)=>{x.fillStyle=l[0];x.beginPath();x.moveTo(0,H);let xx=0;const R2=rng(11+k);while(xx<=W+60){x.lineTo(xx,H*l[1]-R2()*H*l[2]);xx+=40+R2()*70}x.lineTo(W,H);x.fill()});
  }else if(id==='ocean'){
    let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#052538');g.addColorStop(.55,'#0b6a85');g.addColorStop(1,'#5fd0d8');x.fillStyle=g;x.fillRect(0,0,W,H);
    for(let k=0;k<6;k++){x.fillStyle='rgba(255,255,255,'+(.05+k*.018)+')';x.beginPath();x.moveTo(0,H);const y0=H*(.55+k*.07);for(let xx=0;xx<=W;xx+=12)x.lineTo(xx,y0+Math.sin(xx/(110+k*18)+k)*(26+k*5));x.lineTo(W,H);x.fill()}
  }else if(id==='night'){
    let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#070b1d');g.addColorStop(1,'#243a7a');x.fillStyle=g;x.fillRect(0,0,W,H);
    for(let i=0;i<150;i++){x.fillStyle='rgba(255,255,255,'+(.2+R()*.7)+')';x.beginPath();x.arc(R()*W,R()*H*.7,.8+R()*2.2,0,7);x.fill()}
    x.fillStyle='#fdf6d8';x.beginPath();x.arc(W*.8,H*.14,56,0,7);x.fill();x.fillStyle='#0b1432';x.beginPath();x.arc(W*.8+22,H*.14-10,50,0,7);x.fill();
    x.fillStyle='#0a0f26';x.beginPath();x.moveTo(0,H);const R3=rng(5);let xx=0;while(xx<=W+60){x.lineTo(xx,H*.84-R3()*H*.07);xx+=50+R3()*60}x.lineTo(W,H);x.fill();
  }else{
    x.fillStyle='#f3f7f4';x.fillRect(0,0,W,H);
    const ac=getComputedStyle(document.documentElement).getPropertyValue('--ac').trim()||'#12985a';
    x.fillStyle='#cfe9da';x.beginPath();x.arc(W*.9,H*.1,W*.45,0,7);x.fill();x.fillStyle='#e3f2e9';x.beginPath();x.arc(W*.05,H*.95,W*.5,0,7);x.fill();
    x.strokeStyle=ac;x.globalAlpha=.25;x.lineWidth=10;x.lineCap='round';for(let i=0;i<4;i++){x.beginPath();x.moveTo(-20,H*.7+i*34);x.quadraticCurveTo(W*.5,H*.45+i*40,W+20,H*.72+i*30);x.stroke()}x.globalAlpha=1;
  }
}
function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()}
function fitText(x,t,maxW,size,weight){let s=size;do{x.font=weight+' '+s+'px "Readex Pro",Cairo,system-ui,sans-serif';if(x.measureText(t).width<=maxW||s<26)break;s-=4}while(true);return s}

async function drawShare(cv,spec,bg,fmt){
  const W=1080,H=fmt==='story'?1920:1350;cv.width=W;cv.height=H;const x=cv.getContext('2d');
  try{await Promise.race([document.fonts.load('700 40px "Readex Pro"'),new Promise(r=>setTimeout(r,800))])}catch(e){}
  await paintBg(x,bg,W,H);
  const light=bg==='light',ink=light?'#10201a':'#ffffff',mu=light?'#4a5f55':'rgba(255,255,255,.78)',ac=getComputedStyle(document.documentElement).getPropertyValue('--ac').trim()||'#e8b04a';
  if(!light&&bg!=='neon'){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(0,0,0,.45)');g.addColorStop(.38,'rgba(0,0,0,.12)');g.addColorStop(.62,'rgba(0,0,0,.4)');g.addColorStop(1,'rgba(0,0,0,.8)');x.fillStyle=g;x.fillRect(0,0,W,H)}
  x.direction=LANG==='ar'?'rtl':'ltr';x.textAlign='center';x.textBaseline='middle';
  const pad=70;
  /* header: logo + brand + date */
  try{const lg=await loadImg('logo.jpg');x.save();rr(x,pad,pad,104,104,28);x.clip();x.drawImage(lg,pad,pad,104,104);x.restore()}catch(e){}
  x.textAlign='left';x.fillStyle=ink;x.font='700 52px "Readex Pro",Cairo,sans-serif';x.direction='ltr';x.fillText('Aljary',pad+126,pad+40);
  x.fillStyle=mu;x.font='400 30px "Readex Pro",Cairo,sans-serif';x.direction=LANG==='ar'?'rtl':'ltr';x.fillText(tr('الجري','Running app'),pad+126,pad+82);
  x.textAlign='right';x.direction='ltr';x.fillStyle=mu;x.font='400 34px "Readex Pro",Cairo,sans-serif';x.fillText(spec.date||fDate(tk()),W-pad,pad+52);
  x.textAlign='center';x.direction=LANG==='ar'?'rtl':'ltr';
  /* hero graphic */
  const story=fmt==='story',mid=H*(story?.34:.275);let gy=mid;
  if(spec.cup){const gs=story?520:330,im=await svgImg(cupSVG(spec.cup,gs,false));x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=50;x.drawImage(im,W/2-gs/2,mid-gs/2+(story?10:0),gs,gs);x.shadowBlur=0;gy=mid+gs/2+40}
  else if(spec.star){const gs=story?480:310,im=await svgImg(starSVG(spec.star.rank,spec.star.tier,gs));x.drawImage(im,W/2-gs/2,mid-gs/2+(story?10:0),gs,gs);gy=mid+gs/2+(story?78:76)}
  else gy=mid-40;
  /* big number */
  if(spec.big){
    x.fillStyle=ac;const s=fitText(x,spec.big.v,W-2*pad,spec.cup||spec.star?150:230,'700');x.direction='ltr';x.fillText(spec.big.v,W/2,gy+(spec.cup||spec.star?20:90));
    x.direction=LANG==='ar'?'rtl':'ltr';x.fillStyle=ink;x.font='600 54px "Readex Pro",Cairo,sans-serif';x.fillText(spec.big.l,W/2,gy+(spec.cup||spec.star?125:230));gy+=(spec.cup||spec.star?190:300);
  }
  x.fillStyle=ink;const ts=fitText(x,spec.title||'',W-2*pad,spec.big?64:96,'700');x.fillText(spec.title||'',W/2,gy+40);
  if(spec.sub){x.fillStyle=mu;fitText(x,spec.sub,W-2*pad-40,40,'400');x.fillText(spec.sub,W/2,gy+40+ts*.95)}
  /* stats */
  const st=(spec.stats||[]).slice(0,3);
  if(st.length){
    const bw=(W-2*pad-(st.length-1)*24)/st.length,by=H-(story?560:410),bh=170;
    st.forEach((s,i)=>{const bx=pad+i*(bw+24);x.fillStyle=light?'rgba(255,255,255,.75)':'rgba(255,255,255,.14)';rr(x,bx,by,bw,bh,34);x.fill();
      x.fillStyle=ink;x.direction='ltr';fitText(x,s.v,bw-30,58,'700');x.fillText(s.v,bx+bw/2,by+66);x.fillStyle=mu;x.direction=LANG==='ar'?'rtl':'ltr';x.font='400 30px "Readex Pro",Cairo,sans-serif';x.fillText(s.l,bx+bw/2,by+130)});
  }
  /* footer: avatar + name */
  const fy=H-pad-52;
  try{const av=await svgImg(myAvatar());x.save();x.beginPath();x.arc(pad+52,fy,52,0,7);x.clip();x.drawImage(av,pad,fy-52,104,104);x.restore()}catch(e){}
  x.textAlign='left';x.fillStyle=ink;x.direction=LANG==='ar'?'rtl':'ltr';x.font='700 44px "Readex Pro",Cairo,sans-serif';x.fillText(U.name,pad+128,fy-12);
  x.fillStyle=mu;x.font='400 28px "Readex Pro",Cairo,sans-serif';x.fillText(tr('أركض نحو أفضل نسخة مني','Running toward my best self'),pad+128,fy+28);
  x.textAlign='right';x.fillStyle=ac;x.direction='ltr';x.font='700 34px "Readex Pro",Cairo,sans-serif';x.fillText('#Aljary',W-pad,fy);
}

let _shareState=null;
function openShare(spec){
  const st=_shareState={spec:spec,bg:lsGet('aj_sbg')||'photo',fmt:lsGet('aj_sfmt')||'post',busy:false};
  const m=openModal('<h3>'+tr('شارك إنجازك','Share your achievement')+'</h3><canvas id="shcv" class="shcv"></canvas>'+
   '<div class="bgs" id="shbgs">'+SHARE_BGS.map(b=>'<button data-b="'+b.id+'" style="background:'+b.css+'" aria-label="'+b.id+'"></button>').join('')+'</div>'+
   '<div class="seg" id="shfmt"><button data-f="post">'+tr('منشور 4:5','Post 4:5')+'</button><button data-f="story">'+tr('ستوري 9:16','Story 9:16')+'</button></div>'+
   '<div class="row mt"><button class="btn grow" id="shgo">'+ico('share')+tr('مشاركة','Share')+'</button><button class="btn soft grow" id="shsave">'+ico('download')+tr('حفظ الصورة','Save image')+'</button></div>');
  const redraw=async()=>{
    $$('#shbgs button',m).forEach(b=>b.classList.toggle('sel',b.dataset.b===st.bg));$$('#shfmt button',m).forEach(b=>b.classList.toggle('on',b.dataset.f===st.fmt));
    if(st.busy)return;st.busy=true;try{await drawShare($('#shcv'),st.spec,st.bg,st.fmt)}catch(e){}st.busy=false;
  };
  $('#shbgs',m).onclick=e=>{const b=e.target.closest('button');if(b){st.bg=b.dataset.b;lsSet('aj_sbg',st.bg);redraw()}};
  $('#shfmt',m).onclick=e=>{const b=e.target.closest('button');if(b){st.fmt=b.dataset.f;lsSet('aj_sfmt',st.fmt);redraw()}};
  const blob=()=>new Promise(r=>$('#shcv').toBlob(r,'image/png'));
  $('#shsave').onclick=async()=>{const b=await blob();if(!b)return;const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='aljary-'+tk()+'.png';document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(a.href)},800);toast(tr('تم حفظ الصورة','Image saved'))};
  $('#shgo').onclick=async()=>{const b=await blob();if(!b)return;const f=new File([b],'aljary.png',{type:'image/png'});
    try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Aljary',text:tr('إنجازي في تطبيق الجري','My achievement in Aljary')});return}}catch(e){if(e&&e.name==='AbortError')return}
    $('#shsave').click()};
  redraw();
}

/* ---------- spec builders ---------- */
function specRun(k,km,min){
  const pace=km>0&&min>0?min*60/km:0;
  return{title:tr('أنهيت جريتي اليوم','Run complete'),sub:tr('كل خطوة تقرّبني من هدفي','Every step brings me closer'),date:fDate(k),big:{v:fD(km),l:uName()},
    stats:[{v:fT(min*60),l:tr('الوقت','Time')},{v:fPace(pace),l:paceU()},{v:String(streaks().cur),l:tr('أيام متتالية','Day streak')}]};
}
function specTask(n,total,t,e){
  const x=taskText(t);return{title:tr('أنجزت اليوم '+n+' من '+total,'Day '+n+' of '+total+' done'),sub:x.title,date:fDate(tk()),
    big:t.kind==='rest'?null:{v:fD(e.km),l:uName()},cup:null,
    stats:[{v:n+'/'+total,l:tr('الخطة','Plan')},{v:t.kind==='rest'?'😴':fT(e.min*60),l:t.kind==='rest'?tr('راحة','Rest'):tr('الوقت','Time')},{v:String(streaks().cur),l:tr('أيام متتالية','Day streak')}]};
}
function specCup(c){
  return{title:cupName(c),sub:tr('حافظت على '+c.days+' أيام متتالية','Kept a '+c.days+'-day streak'),date:U.cups[c.id]?fDate(U.cups[c.id]):fDate(tk()),cup:c,big:{v:String(c.days),l:tr('يوماً متتالياً','days in a row')},
    stats:[{v:cupsEarned()+'/'+CUPS.length,l:tr('الكؤوس','Cups')},{v:fDU(totalKm(),0),l:tr('إجمالي المسافة','Total distance')},{v:String(streaks().best),l:tr('أفضل سلسلة','Best streak')}]};
}
function specReport(r){
  const c=r.cur,wk=r.kind==='week';
  return{title:wk?tr('تقريري الأسبوعي','My weekly report'):tr('تقريري الشهري','My monthly report'),sub:r.change==null?'':(r.change>=0?'▲ ':'▼ ')+Math.abs(r.change)+'% '+tr('عن الفترة السابقة','vs last period'),
    date:fDate(r.from)+' – '+fDate(r.to),big:{v:fD(c.km),l:uName()},
    stats:[{v:String(c.runs),l:tr('أيام جري','Run days')},{v:fT(c.min*60),l:tr('الوقت','Time')},{v:fPace(c.pace),l:paceU()}]};
}
function specRace(r,rankIdx,total){
  return{title:tr('سباق '+distLabel(r.distKm),distLabel(r.distKm)+' race'),sub:rankIdx===1?tr('رقم شخصي قياسي جديد! 🏆','New personal best! 🏆'):tr('المركز '+rankIdx+' من '+total+' من سباقاتي','#'+rankIdx+' of '+total+' of my races'),date:fDate(r.date),big:{v:fT(r.sec),l:tr('الزمن','Time')},
    stats:[{v:fDU(r.distKm,2),l:tr('المسافة','Distance')},{v:fPace(r.sec/r.distKm),l:paceU()},{v:String(rankIdx),l:tr('الترتيب','Rank')}]};
}
function specRank(row,period,players){
  const tier=starTier(row.total_km||0),per={week:tr('هذا الأسبوع','this week'),month:tr('هذا الشهر','this month'),all:tr('كل الوقت','all time')}[period];
  return{title:tr('المركز '+row.rank+' عالمياً','Rank #'+row.rank+' worldwide'),sub:per+(players?' · '+tr(players+' لاعب',players+' runners'):''),date:fDate(tk()),star:row.rank<=3?{rank:row.rank,tier:tier}:null,
    big:{v:fD(row.km),l:uName()},stats:[{v:'#'+row.rank,l:tr('الترتيب','Rank')},{v:fDU(row.total_km||0,0),l:tr('الإجمالي','All-time')},{v:starTierName(tier),l:tr('مستوى النجمة','Star level')}]};
}
