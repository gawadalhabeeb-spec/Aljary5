'use strict';
/* ============ GPS tracker (runs, plan tasks and races share it) ============ */
class Tracker{
  constructor(o){
    this.cb=(o&&o.onUpdate)||function(){};this.step=(o&&o.step)||.1;
    this.dist=0;this.cp=[];this.last=null;this.lastT=0;this.acc=0;this.t0=0;this.running=false;this.paused=false;this.iv=null;this.w=null;this.wake=null;this.gpsOk=false;
  }
  elapsed(){return this.acc+(this.running&&!this.paused?(Date.now()-this.t0)/1000:0)}
  start(useGps){
    this.running=true;this.paused=false;this.t0=Date.now();
    if(useGps!==false&&navigator.geolocation){
      try{this.w=navigator.geolocation.watchPosition(p=>this.feed(p.coords.latitude,p.coords.longitude,p.coords.accuracy,p.timestamp),()=>{this.gpsOk=false;this.cb(this,'error')},{enableHighAccuracy:true,maximumAge:0,timeout:20000})}catch(e){}
    }
    try{if(navigator.wakeLock)navigator.wakeLock.request('screen').then(l=>{this.wake=l}).catch(()=>{})}catch(e){}
    this.iv=setInterval(()=>this.cb(this,'tick'),1000);this.cb(this,'tick');
  }
  /* one GPS fix; public so it can also be fed by tests */
  feed(lat,lng,acc,ts){
    if(!this.running||this.paused)return;
    if(acc>45)return;this.gpsOk=true;
    const c=[lat,lng],now=ts||Date.now();
    if(!this.last){this.last=c;this.lastT=now;this.cb(this,'fix');return}
    const d=hav(this.last,c),dt=Math.max(.5,(now-this.lastT)/1000);
    if(d<2.5)return;
    if(d/dt>12||d>250){this.last=c;this.lastT=now;return}
    const prev=this.dist;this.dist+=d/1000;this.last=c;this.lastT=now;
    while(this.dist>=(this.cp.length+1)*this.step){
      const target=(this.cp.length+1)*this.step,f=(target-prev)/(this.dist-prev||1),e=this.elapsed();
      this.cp.push(Math.round(e-(1-clamp(f,0,1))*dt));
    }
    this.cb(this,'move');
  }
  pause(){if(!this.running||this.paused)return;this.acc+=(Date.now()-this.t0)/1000;this.paused=true;this.last=null;this.cb(this,'tick')}
  resume(){if(!this.paused)return;this.paused=false;this.t0=Date.now();this.cb(this,'tick')}
  stop(){
    const sec=this.elapsed();this.running=false;clearInterval(this.iv);
    if(this.w!=null&&navigator.geolocation)try{navigator.geolocation.clearWatch(this.w)}catch(e){}
    try{this.wake&&this.wake.release()}catch(e){}
    return{km:this.dist,sec:sec,cp:this.cp.slice(),step:this.step};
  }
}

/* tiny beep for run/walk phase changes */
let _ac=null;
function beep(n){
  try{_ac=_ac||new (window.AudioContext||window.webkitAudioContext)();
    for(let i=0;i<(n||1);i++){const o=_ac.createOscillator(),g=_ac.createGain();o.frequency.value=i?1100:880;o.connect(g);g.connect(_ac.destination);
      const t=_ac.currentTime+i*.2;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.3,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.16);o.start(t);o.stop(t+.18)}}catch(e){}
}
