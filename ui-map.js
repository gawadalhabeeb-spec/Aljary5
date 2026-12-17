'use strict';
/* ============ Route measurement (Leaflet) — kept from the original app, now unit-aware ============ */
let map=null,pts=[],lines=[],mode='foot',rid=0,lastM=0;
function renderMapText(){
  $('#q').placeholder=tr('ابحث عن مكان لإضافته كنقطة','Search for a place to add as a point');$('#go').textContent=tr('بحث','Search');
  const ms=$$('.modes button');ms[0].textContent=tr('مستقيم','Straight');ms[1].textContent=tr('جري / مشي','Run / walk');ms[2].textContent=tr('سيارة','Car');
  $('#undo').textContent=tr('تراجع','Undo');$('#clr').textContent=tr('مسح','Clear');$('#me').textContent=tr('موقعي','My location');$('#setg').textContent=tr('هدفاً لليوم','Set as goal');
  $('#sheetCap').innerHTML=tr('المسافة الكلية (','Total distance (')+'<span id="cnt">'+pts.length+'</span>'+tr(' نقطة)',' points)');
  if(map)paint(legsCache,lastM,noteCache);else{$('#tot').textContent='0 '+uName()}
}
let legsCache=[],noteCache='';
function initMap(){
  if(map)return setTimeout(()=>map.invalidateSize(),60);
  if(typeof L==='undefined'){$('#map').innerHTML='<p class="hint" style="padding:90px 20px;text-align:center">'+tr('الخريطة تحتاج اتصالاً بالإنترنت عند أول تحميل.','The map needs an internet connection on first load.')+'</p>';return}
  map=L.map('map',{zoomControl:false}).setView([35,38.5],7);
  const osm=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map);
  const sat=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Esri'});
  const topo=L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',{maxZoom:17,attribution:'© OpenTopoMap'});
  L.control.layers({[tr('خريطة','Map')]:osm,[tr('قمر صناعي','Satellite')]:sat,[tr('تضاريس','Terrain')]:topo}).addTo(map);
  L.control.zoom({position:'topright'}).addTo(map);
  map.on('click',e=>{$('#sres').style.display='none';addPt(e.latlng)});
  paint([],0);setTimeout(()=>map.invalidateSize(),60);
}
const mkIcon=n=>L.divIcon({className:'',iconSize:[28,28],iconAnchor:[14,14],html:'<div class="mk">'+n+'</div>'});
function addPt(ll){
  const m=L.marker(ll,{draggable:true,icon:mkIcon(pts.length+1)}).addTo(map),p={m:m};pts.push(p);
  m.on('dragend',calc);
  m.on('click',()=>{if(confirm(tr('حذف هذه النقطة؟','Delete this point?'))){map.removeLayer(m);pts.splice(pts.indexOf(p),1);pts.forEach((q,i)=>q.m.setIcon(mkIcon(i+1)));calc()}});
  calc();
}
function paint(legs,total,note){
  legsCache=legs;noteCache=note||'';lastM=total;
  $('#tot').textContent=fD(total/1000)+' '+uName();$('#note').textContent=note||'';const c=$('#cnt');if(c)c.textContent=pts.length;
  $('#legs').innerHTML=legs.map((d,i)=>'<div><span>'+(i+1)+' ← '+(i+2)+'</span><b class="num">'+fD(d/1000)+' '+uName()+'</b></div>').join('')||'<p class="hint">'+tr('اضغط على الخريطة لإضافة نقاط بلا حد أقصى. اسحب النقطة لتعديلها.','Tap the map to add as many points as you like. Drag a point to adjust it.')+'</p>';
}
function calc(){
  const id=++rid;lines.forEach(l=>map.removeLayer(l));lines=[];
  const ll=pts.map(p=>p.m.getLatLng()),legs=[];let total=0;
  for(let i=1;i<ll.length;i++){const d=ll[i-1].distanceTo(ll[i]);legs.push(d);total+=d}
  const css=getComputedStyle(document.documentElement).getPropertyValue('--ac').trim()||'#e8b04a';
  if(ll.length>1)lines.push(L.polyline(ll,{color:css,weight:mode==='line'?4:2,dashArray:mode==='line'?null:'5 7'}).addTo(map));
  paint(legs,total,mode==='line'?tr('مسافة بخط مستقيم','Straight-line distance'):'');
  if(ll.length<2||mode==='line')return;
  paint(legs,total,tr('جارٍ حساب المسار...','Calculating route…'));
  const prof=mode==='foot'?'routed-foot/route/v1/foot':'routed-car/route/v1/driving';
  fetch('https://routing.openstreetmap.de/'+prof+'/'+ll.map(p=>p.lng+','+p.lat).join(';')+'?overview=full&geometries=geojson').then(r=>r.json()).then(j=>{
    if(id!==rid)return;
    if(!j.routes||!j.routes[0])return paint(legs,total,tr('لا يوجد مسار معروف، تظهر المسافة المستقيمة','No known route, showing the straight line'));
    const rt=j.routes[0];lines.push(L.geoJSON(rt.geometry,{style:{color:'#3ea6ff',weight:5,opacity:.9}}).addTo(map));
    paint(rt.legs.map(l=>l.distance),rt.distance,mode==='foot'?tr('بالمسار (مشي/جري)','By path (run/walk)'):tr('بالطريق (سيارة)','By road (car)'));
  }).catch(()=>{if(id===rid)paint(legs,total,tr('تعذّر الاتصال، تظهر المسافة المستقيمة','Offline, showing the straight line'))});
}
function bindMap(){
  $$('.modes button').forEach(b=>b.onclick=()=>{mode=b.dataset.m;$$('.modes button').forEach(x=>x.classList.toggle('on',x===b));if(map)calc()});
  $('#undo').onclick=()=>{const p=pts.pop();if(p&&map){map.removeLayer(p.m);calc()}};
  $('#clr').onclick=()=>{if(!map)return;pts.forEach(p=>map.removeLayer(p.m));pts=[];calc()};
  $('#me').onclick=()=>{if(!map)return;navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>{const l=L.latLng(p.coords.latitude,p.coords.longitude);map.setView(l,15);addPt(l)},()=>toast(tr('اسمح باستخدام الموقع','Allow location access')),{enableHighAccuracy:true,timeout:15000}):toast(tr('الموقع غير مدعوم','Location is not supported'))};
  $('#setg').onclick=()=>{if(lastM<100)return toast(tr('ارسم مساراً أولاً','Draw a route first'));U.p.goal=Math.round(lastM/10)/100;save();toast(tr('صار هدف اليوم '+fDU(U.p.goal,2),'Today\'s goal is now '+fDU(U.p.goal,2)))};
  $('#grab').onclick=()=>$('#sheet').classList.toggle('min');
  const search=()=>{
    const q=$('#q').value.trim();if(!q||!map)return;const b=$('#sres');b.style.display='block';b.innerHTML='<div>'+tr('جارٍ البحث...','Searching…')+'</div>';
    fetch('https://nominatim.openstreetmap.org/search?format=json&limit=6&accept-language='+LANG+'&q='+encodeURIComponent(q)).then(r=>r.json()).then(l=>{
      b.innerHTML='';if(!l.length)return b.innerHTML='<div>'+tr('لا نتائج. جرّب اسماً آخر.','No results. Try another name.')+'</div>';
      l.forEach(it=>{const d=document.createElement('div');d.textContent=it.display_name;d.onclick=()=>{b.style.display='none';const ll=L.latLng(+it.lat,+it.lon);map.setView(ll,14);addPt(ll)};b.appendChild(d)});
    }).catch(()=>b.innerHTML='<div>'+tr('تعذّر البحث. تحقق من الإنترنت.','Search failed. Check your connection.')+'</div>');
  };
  $('#go').onclick=search;$('#q').onkeydown=e=>{if(e.key==='Enter')search()};
}
