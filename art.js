'use strict';
/* ============ art: avatars · cups · ranking stars (all inline SVG) ============ */
const SKINS=['#f6d3b3','#e6b087','#c48a5e','#8d5a3b'];
const SKIN_SH=['#e8bd98','#d09a70','#ab7249','#74462c'];
const TOPS=['#e8b04a','#3ddc84','#3cc6d9','#ff8f5a','#a78bfa','#ff5d7a'];

function avatarSVG(g,skin,col,cls){
  const s=SKINS[(skin||0)%4],sh=SKIN_SH[(skin||0)%4],t=TOPS[(col||0)%6],hair='#2a1b13',fem=g==='f';
  const id='ac'+(Math.random()*1e6|0);
  let o='<svg class="av '+(cls||'')+'" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="'+id+'"><circle cx="50" cy="50" r="50"/></clipPath></defs><g clip-path="url(#'+id+')"><rect width="100" height="100" fill="#22314f"/>';
  if(fem)o+='<path d="M30 46c-5 20 0 32 9 38h22c9-6 14-18 9-38-3-19-13-28-20-28s-17 9-20 28z" fill="'+hair+'"/>';
  o+='<path d="M8 100c0-21 16-29 42-29s42 8 42 29z" fill="'+t+'"/>';
  o+='<path d="M40 74q10 9 20 0" stroke="rgba(0,0,0,.18)" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
  o+='<path d="M42 58h16v15c0 4-16 4-16 0z" fill="'+sh+'"/>';
  o+='<ellipse cx="50" cy="44" rx="16" ry="19" fill="'+s+'"/><circle cx="34.5" cy="46" r="3.2" fill="'+s+'"/><circle cx="65.5" cy="46" r="3.2" fill="'+s+'"/>';
  if(fem)o+='<path d="M32 45c-1.5-17 7-26 18-26s19.5 9 18 26c-4-5-7-10-9-14-7 5-17 6-26 2-1 3-1 8-1 12z" fill="'+hair+'"/>';
  else o+='<path d="M33.4 42c-1.6-15.5 6-24 16.6-24s18.2 8.5 16.6 24c-2-6-4-9.4-7-10.4-6 2-13 2-19.200 0-3 1-5 4.400-7.200 10.400z" fill="'+hair+'"/>';
  o+='<path d="M33.600 37.500c10-3.500 22.800-3.500 32.800 0l.4 4.200c-10-3.500-23-3.500-33.600 0z" fill="'+t+'"/>';
  o+='<circle cx="43.500" cy="47" r="1.900" fill="#1c1410"/><circle cx="56.500" cy="47" r="1.900" fill="#1c1410"/>';
  o+='<path d="M44.500 55q5.500 4.200 11 0" stroke="#8a3f2e" stroke-width="1.800" fill="none" stroke-linecap="round"/>';
  return o+'</g></svg>';
}
const codeAv=n=>({s:(n>>3)&3,c:n&7});
const avCode=(s,c)=>(s<<3)|c;
function avatarOf(g,code,cls){const a=codeAv(code||0);return avatarSVG(g==='f'?'f':'m',a.s,a.c,cls)}
function myAvatar(cls){const p=U&&U.prof;return p?avatarSVG(p.g,p.av?p.av.s:0,p.av?p.av.c:0,cls):avatarSVG('m',0,0,cls)}

/* ---------- cups ---------- */
function crownBody(id){
  return '<path d="M14 74L20 32l22 22 8-28 8 28 22-22 6 42z" fill="url(#'+id+')" stroke="rgba(0,0,0,.25)" stroke-width="1.500" stroke-linejoin="round"/>'+
   '<rect x="14" y="74" width="72" height="13" rx="5" fill="url(#'+id+')" stroke="rgba(0,0,0,.25)" stroke-width="1.500"/>'+
   '<circle cx="20" cy="32" r="4.500" fill="#ff4d6d"/><circle cx="50" cy="26" r="5.500" fill="#fff"/><circle cx="80" cy="32" r="4.500" fill="#38bdf8"/>'+
   '<circle cx="32" cy="80.500" r="3" fill="#fff" opacity=".85"/><circle cx="50" cy="80.500" r="3" fill="#ff4d6d"/><circle cx="68" cy="80.500" r="3" fill="#fff" opacity=".85"/>'+
   '<path d="M26 40l8 8M74 40l-8 8" stroke="#fff" stroke-width="2" opacity=".35" stroke-linecap="round"/>';
}
function cupSVG(c,size,locked){
  const id='cg'+c.i+(locked?'l':''),g=locked?['#7b8494','#3b4350']:c.g;
  let o='<svg viewBox="0 0 100 100" width="'+size+'" height="'+size+'" xmlns="http://www.w3.org/2000/svg" role="img"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stop-color="'+g[0]+'"/><stop offset="1" stop-color="'+g[1]+'"/></linearGradient></defs>';
  if(c.crown){o+=crownBody(id)}
  else{
    if(c.lvl>=2)o+='<path d="M25 54C14 53 7 45 5 34c9 1 16 5 20 12z" fill="url(#'+id+')" opacity=".9"/><path d="M75 54c11-1 18-9 20-20-9 1-16 5-20 12z" fill="url(#'+id+')" opacity=".9"/>';
    o+='<g fill="none" stroke="'+g[1]+'" stroke-width="4.200" stroke-linecap="round"><path d="M28 20H19c-5 0-5 15 4 18l6 2"/><path d="M72 20h9c5 0 5 15-4 18l-6 2"/></g>';
    o+='<path d="M27 12h46v20c0 17-10 29-23 31C37 61 27 49 27 32z" fill="url(#'+id+')"/>';
    o+='<rect x="25" y="9" width="50" height="6" rx="3" fill="'+g[0]+'" stroke="rgba(0,0,0,.18)"/>';
    o+='<path d="M46 62h8v14h-8z" fill="url(#'+id+')"/><path d="M31 77h38l-3 12H34z" fill="url(#'+id+')"/><rect x="26" y="88" width="48" height="7" rx="3.500" fill="'+g[1]+'"/>';
    o+='<path d="M33 17h6v25c-4-3-6-8-6-14z" fill="#fff" opacity=".38"/>';
    if(c.lvl>=1){let p='';for(let i=0;i<10;i++){const a=(-90+i*36)*Math.PI/180,r=i%2?4.400:10;p+=(50+r*Math.cos(a)).toFixed(1)+','+(34+r*Math.sin(a)).toFixed(1)+' '}o+='<polygon points="'+p+'" fill="#fff" opacity=".9"/>'}
    if(c.lvl>=2)o+='<path d="M50 70l2 4-2 4-2-4z" fill="#fff" opacity=".8"/>';
  }
  return o+'</svg>';
}

/* ---------- ranking star (evolves with the runner's all-time distance) ---------- */
const STAR_RANK=[null,['#fff1a8','#f59e0b'],['#f8fafc','#94a3b8'],['#fed7aa','#b45309']];
const STAR_TIERS=[0,50,150,400,1000];
const starTier=km=>{let t=0;STAR_TIERS.forEach((v,i)=>{if(km>=v)t=i});return t};
const starTierName=t=>[tr('ناشئ','Rookie'),tr('صاعد','Rising'),tr('متوهّج','Blazing'),tr('أسطورة','Legend'),tr('خالد','Mythic')][t]||'';
function starSVG(rank,tier,size){
  const c=STAR_RANK[rank]||STAR_RANK[3],id='sg'+rank+tier+(Math.random()*1e5|0);
  let pts='';for(let i=0;i<10;i++){const a=(-90+i*36)*Math.PI/180,r=i%2?14:31;pts+=(50+r*Math.cos(a)).toFixed(1)+','+(54+r*Math.sin(a)).toFixed(1)+' '}
  let o='<svg class="starsvg" viewBox="0 0 100 100" width="'+size+'" height="'+size+'" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+c[0]+'"/><stop offset="1" stop-color="'+c[1]+'"/></linearGradient></defs>';
  if(tier>=1)o+='<circle class="twk" cx="50" cy="54" r="42" fill="none" stroke="'+c[1]+'" stroke-width="2" opacity=".5"/>';
  if(tier>=2)for(let i=0;i<3;i++){const a=(i*120-30)*Math.PI/180;o+='<circle cx="'+(50+44*Math.cos(a)).toFixed(1)+'" cy="'+(54+44*Math.sin(a)).toFixed(1)+'" r="3.200" fill="'+c[0]+'"/>'}
  if(tier>=3)o+='<path d="M22 50c-9-1-16-7-19-16 9 0 16 3 21 9z" fill="'+c[0]+'" opacity=".9"/><path d="M78 50c9-1 16-7 19-16-9 0-16 3-21 9z" fill="'+c[0]+'" opacity=".9"/>';
  o+='<polygon points="'+pts+'" fill="url(#'+id+')" stroke="rgba(0,0,0,.25)" stroke-width="1.600" stroke-linejoin="round"/>';
  o+='<polygon points="'+pts+'" fill="none" stroke="#fff" stroke-width="1" opacity=".35" transform="translate(50 54) scale(.62) translate(-50 -54)"/>';
  if(tier>=4)o+='<path d="M36 16l4-9 5 6 5-8 5 8 5-6 4 9z" fill="#ffd34d" stroke="rgba(0,0,0,.3)" stroke-width="1"/>';
  return o+'</svg>';
}
