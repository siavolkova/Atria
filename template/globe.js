function initGlobe(F){const LINES=F.LINES,FEAT=F.FEAT,WORLD=F.WORLD,CITIES=F.CITIES,LINE_CITIES=F.LINE_CITIES;

const ORDER = ["sun","moon","mercury","venus","mars","jupiter","saturn","uranus","neptune","pluto"];
LINES.splice(0, LINES.length, ...LINES.filter(p => ORDER.includes(p.key)).sort((a,b)=>ORDER.indexOf(a.key)-ORDER.indexOf(b.key)));

const COLORS = {sun:"#E0B400",mercury:"#12B886",venus:"#5BC06A",jupiter:"#1E9E56",mars:"#E03131",saturn:"#F08C7E",uranus:"#E64980",neptune:"#F76707",pluto:"#C8102E",moon:"#8C9BB5"};
const ANG_RU = {ASC:"Асц",DSC:"Дсц",MC:"MC",IC:"IC"};
const ANG_FULL = {ASC:"Асцендент — восходит",DSC:"Десцендент — заходит",MC:"MC — в зените",IC:"IC — под ногами"};
const MEAN = {
  sun:{ASC:"сила, заметность, уверенность",DSC:"партнёры, признание через других",MC:"карьера, статус",IC:"корни, своё место, дом"},
  moon:{ASC:"чувствительность, эмоции на виду",DSC:"эмоции через близких людей",MC:"публичность, известность",IC:"уют, эмоциональный дом"},
  mercury:{ASC:"ум, контакты, быстрота",DSC:"общение, договоры",MC:"работа со словом и цифрами",IC:"дом, учёба, общение"},
  venus:{ASC:"обаяние, лёгкость",DSC:"люди, отношения, комфорт",MC:"успех через красоту",IC:"уютный дом, красота"},
  mars:{ASC:"энергия, резкость",DSC:"конфликты, напряжение",MC:"борьба в карьере",IC:"конфликты дома"},
  jupiter:{ASC:"удача, рост, новые возможности",DSC:"удача через людей",MC:"карьерный рост",IC:"большой дом, удача в быту"},
  saturn:{ASC:"давление, нагрузка",DSC:"тяжёлые отношения",MC:"тяжёлый труд, статус",IC:"тяжесть, ограничения дома"},
  uranus:{ASC:"перемены, свобода",DSC:"внезапные люди",MC:"резкие повороты",IC:"нестабильный дом"},
  neptune:{ASC:"размытость, вдохновение",DSC:"иллюзии в людях",MC:"неясная карьера",IC:"туманный дом"},
  pluto:{ASC:"трансформация",DSC:"тяжёлые связи",MC:"власть, кризисы",IC:"кризисы дома"}
};
// города на зелёных линиях (Юпитер, Венера, Меркурий, до ~100 км) и в зоне линий Солнца (до ~400 км), время 00:28

const state = {on:new Set(LINES.map(p=>p.key)), angles:new Set(["ASC","DSC","MC","IC"]), off:new Set(), sel:"jupiter", zoom:1};
const vis = f => state.on.has(f.key) && state.angles.has(f.ang) && !state.off.has(f.key+"|"+f.ang);

const land = topojson.feature(WORLD, WORLD.objects.land);
const borders = topojson.mesh(WORLD, WORLD.objects.countries, (a,b)=>a!==b);
const graticule = d3.geoGraticule10();
function densify(c){const out=[];for(let i=0;i<c.length;i++){if(i){const [x0,y0]=c[i-1],[x1,y1]=c[i];let dx=x1-x0;if(dx>180)dx-=360;if(dx<-180)dx+=360;const n=Math.ceil(Math.max(Math.abs(dx),Math.abs(y1-y0))/0.5);for(let k=1;k<n;k++){let x=x0+dx*k/n;if(x>180)x-=360;if(x<-180)x+=360;out.push([x,y0+(y1-y0)*k/n]);}}out.push(c[i]);}return out;}
function onLand(c){const parts=[];let cur=[];for(const pt of densify(c)){if(d3.geoContains(land,pt))cur.push(pt);else{if(cur.length>1)parts.push(cur);cur=[];}}if(cur.length>1)parts.push(cur);return parts;}
const mkFeatures = src => src.flatMap(p => Object.entries(p.lines).filter(([a,c])=>c.length>1).map(([a,c])=>({key:p.key,ang:a,geo:{type:"MultiLineString",coordinates:onLand(c)}}))).filter(f=>f.geo.coordinates.length);
let features = FEAT.map(f=>({key:f.key,ang:f.ang,geo:{type:"MultiLineString",coordinates:f.c}}));

const canvas = document.getElementById("globecv");
const ctx = canvas.getContext("2d");
let W=800, dpr=1;
const proj = d3.geoOrthographic().clipAngle(90).precision(0.3).rotate(F.START);
const path = d3.geoPath(proj, ctx);

function resize(){
  const r = canvas.getBoundingClientRect();
  dpr = Math.min(window.devicePixelRatio||1, 2);
  W = Math.max(280, Math.round(r.width));
  canvas.width = W*dpr; canvas.height = W*dpr;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  proj.translate([W/2,W/2]).scale(W*0.46*state.zoom);
  draw();
}

function draw(){
  ctx.clearRect(0,0,W,W);
  ctx.beginPath(); path({type:"Sphere"}); ctx.fillStyle="#0C0D14"; ctx.fill();
  ctx.beginPath(); path(graticule); ctx.strokeStyle="rgba(170,165,255,.08)"; ctx.lineWidth=0.7; ctx.stroke();
  ctx.beginPath(); path(land); ctx.fillStyle="#1E1F2C"; ctx.fill();
  ctx.beginPath(); path(borders); ctx.strokeStyle="rgba(255,255,255,.12)"; ctx.lineWidth=0.6; ctx.stroke();

  for(const f of features){
    if(!vis(f)) continue;
    const sel = f.key===state.sel;
    ctx.beginPath(); path(f.geo);
    ctx.setLineDash(f.ang==="DSC"||f.ang==="IC" ? [7,6] : []);
    ctx.lineWidth = sel ? 3.2 : 2;
    ctx.globalAlpha = sel ? 1 : 0.75;
    ctx.strokeStyle = COLORS[f.key];
    ctx.stroke();
  }
  ctx.setLineDash([]); ctx.globalAlpha=1;

  const c = proj.invert([W/2,W/2]);
  const boxes=[];
  ctx.font = "500 10.5px 'Onest', system-ui, sans-serif";
  for(const [name,lat,lon] of CITIES){ if(d3.geoDistance([lon,lat],c) > Math.PI/2 - 0.05) continue; const [x,y]=proj([lon,lat]); const tw=ctx.measureText(name).width; boxes.push(name==="Тараз"?[x,y+5,x+tw+16,y+22]:[x-4,y-9,x+tw+16,y+8]); }
  const hit=b=>boxes.some(a=>b[0]<a[2]&&b[2]>a[0]&&b[1]<a[3]&&b[3]>a[1]);
  ctx.font = "400 9.5px 'Onest', system-ui, sans-serif";
  for(const [name,lat,lon] of LINE_CITIES){
    if(d3.geoDistance([lon,lat],c) > Math.PI/2 - 0.05) continue;
    const [x,y] = proj([lon,lat]);
    ctx.beginPath(); ctx.arc(x,y,2.6,0,2*Math.PI); ctx.fillStyle="#D9DCE6"; ctx.fill();
    ctx.lineWidth=1.2; ctx.strokeStyle="#0C0D14"; ctx.stroke();
    const t=name, tw=ctx.measureText(t).width, bx=[x+4,y-7,x+tw+10,y+6];
    if(hit(bx)) continue; boxes.push(bx);
    ctx.fillStyle="rgba(12,13,20,.7)"; ctx.fillRect(x+4,y-7,tw+6,13);
    ctx.fillStyle="#A3A8B8"; ctx.fillText(t,x+7,y+3);
  }
  ctx.font = "500 10.5px 'Onest', system-ui, sans-serif";
  for(const [name,lat,lon] of CITIES){
    if(d3.geoDistance([lon,lat],c) > Math.PI/2 - 0.05) continue;
    const [x,y] = proj([lon,lat]);
    ctx.beginPath(); ctx.arc(x,y,3.4,0,2*Math.PI); ctx.fillStyle="#9C97F5"; ctx.fill();
    ctx.lineWidth=1.5; ctx.strokeStyle="#0C0D14"; ctx.stroke();
    if(name==="Тараз"){ctx.fillStyle="rgba(12,13,20,.8)";const tw0=ctx.measureText(name).width;ctx.fillRect(x+6,y+5,tw0+8,17);ctx.fillStyle="#F2F3F7";ctx.fillText(name,x+10,y+18);continue;}
    const tw = ctx.measureText(name).width;
    ctx.fillStyle="rgba(12,13,20,.8)"; ctx.fillRect(x+6,y-8,tw+8,15);
    ctx.fillStyle="#F2F3F7"; ctx.fillText(name,x+10,y+3);
  }
  ctx.beginPath(); path({type:"Sphere"}); ctx.strokeStyle="rgba(170,165,255,.35)"; ctx.lineWidth=1; ctx.stroke();
}

let dragging=false, anim=null, moved=0;

let start=null;
canvas.addEventListener("pointerdown",e=>{dragging=true;anim=null;moved=0;canvas.setPointerCapture(e.pointerId);start={x:e.clientX,y:e.clientY,r:proj.rotate()};});
canvas.addEventListener("pointermove",e=>{
  if(!dragging) return;
  moved=Math.max(moved,Math.hypot(e.clientX-start.x,e.clientY-start.y));
  if(moved<5) return;
  hidePop();
  const k = 90/(proj.scale());
  const r=[start.r[0]+(e.clientX-start.x)*k, Math.max(-80,Math.min(80,start.r[1]-(e.clientY-start.y)*k)), 0];
  proj.rotate(r); draw();
});
canvas.addEventListener("pointerup",e=>{const wasClick=dragging&&moved<5;dragging=false;if(wasClick)pick(e);});
canvas.addEventListener("pointercancel",()=>{dragging=false;});

function flyTo(lon,lat){
  const from=proj.rotate(), to=[-lon,-lat,0];
  const ip=d3.interpolate(from,[from[0]+(((to[0]-from[0])%360+540)%360-180),to[1],0]);
  const t0=performance.now(), dur=900; anim=true;
  (function step(t){const k=Math.min(1,(t-t0)/dur);proj.rotate(ip(d3.easeCubicInOut(k)));draw();if(k<1)requestAnimationFrame(step);else anim=null;})(t0);
  hidePop();
}

const pop=document.getElementById("pop"), box=document.getElementById("box");
function hidePop(){pop.hidden=true;}
function fmt(v,a,b){return Math.abs(v).toFixed(1)+"° "+(v>=0?a:b);}
function segDist(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;let t=l?((px-ax)*dx+(py-ay)*dy)/l:0;t=Math.max(0,Math.min(1,t));return Math.hypot(px-ax-t*dx,py-ay-t*dy);}
function pick(e){
  const r=canvas.getBoundingClientRect(); const px=e.clientX-r.left, py=e.clientY-r.top;
  const c=proj.invert([W/2,W/2]); let best=null, bd=14;
  for(const f of features){
    if(!vis(f)) continue;
    for(const part of f.geo.coordinates){
    let prev=null;
    for(const pt of part){
      const p = d3.geoDistance(pt,c)<Math.PI/2 ? proj(pt) : null;
      if(p&&prev&&Math.hypot(p[0]-prev[0],p[1]-prev[1])<W/3){ const d=segDist(px,py,prev[0],prev[1],p[0],p[1]); if(d<bd){bd=d;best=f;} }
      prev=p;
    }
    }
  }
  if(!best){hidePop();return;}
  const ll=proj.invert([px,py]);
  const p=LINES.find(x=>x.key===best.key);
  pop.innerHTML=`<div class="pop-h"><span class="dot" style="background:${COLORS[best.key]}"></span>${p.name} · ${ANG_RU[best.ang]}</div><div class="pop-sub">${ANG_FULL[best.ang]}</div><div>${MEAN[best.key][best.ang]}</div>${ll?`<div class="pop-c">${fmt(ll[1],"с. ш.","ю. ш.")}, ${fmt(ll[0],"в. д.","з. д.")}</div>`:""}<button type="button" class="pop-x" aria-label="Закрыть">×</button>`;
  pop.querySelector(".pop-x").onclick=hidePop;
  pop.hidden=false;
  const bw=box.clientWidth, bh=box.clientHeight, pw=pop.offsetWidth, ph=pop.offsetHeight;
  let x=px+14, y=py+14;
  if(x+pw>bw-8) x=px-pw-14; if(x<8) x=8;
  if(y+ph>bh-8) y=py-ph-14; if(y<8) y=8;
  pop.style.left=x+"px"; pop.style.top=y+"px";
  state.sel=best.key; syncPlanets(); renderInfo(); draw();
}
const setZoom=z=>{hidePop();state.zoom=Math.max(.8,Math.min(4,z));proj.scale(W*0.46*state.zoom);draw();};
document.getElementById("zoomIn").onclick=()=>setZoom(state.zoom*1.35);
document.getElementById("zoomOut").onclick=()=>setZoom(state.zoom/1.35);

const pl=document.getElementById("planets");
for(const p of LINES){
  const b=document.createElement("button"); b.type="button"; b.className="chip"; b.id="pl-"+p.key;
  b.setAttribute("aria-pressed","true");
  b.innerHTML=`<span class="dot" style="background:${COLORS[p.key]}"></span>${p.name}`;
  b.onclick=()=>{
    if(state.sel!==p.key){ state.sel=p.key; state.on.add(p.key); }
    else if(state.on.has(p.key)){ state.on.delete(p.key); }
    else state.on.add(p.key);
    syncPlanets(); renderInfo(); draw();
  };
  pl.appendChild(b);
}
function syncPlanets(){ for(const p of LINES){ const b=document.getElementById("pl-"+p.key); b.setAttribute("aria-pressed",state.on.has(p.key)?"true":"false"); b.style.borderColor = p.key===state.sel ? COLORS[p.key] : ""; } }

const an=document.getElementById("angles");
for(const a of ["ASC","MC","DSC","IC"]){
  const b=document.createElement("button"); b.type="button"; b.className="chip"; b.id="ang-"+a;
  b.setAttribute("aria-pressed","true");
  b.innerHTML=`<span class="stroke${a==="DSC"||a==="IC"?" dash":""}"></span>${ANG_RU[a]}`;
  b.onclick=()=>{ state.angles.has(a)?state.angles.delete(a):state.angles.add(a); b.setAttribute("aria-pressed",state.angles.has(a)?"true":"false"); draw(); };
  an.appendChild(b);
}

function renderInfo(){
  const p=LINES.find(x=>x.key===state.sel);
  const rows=["ASC","MC","DSC","IC"].map(a=>{const on=!state.off.has(p.key+"|"+a);return `<button type="button" class="lt" data-l="${a}" aria-pressed="${on}"><span class="stroke${a==="DSC"||a==="IC"?" dash":""}" style="border-top-color:${COLORS[p.key]}"></span><span class="k">${ANG_RU[a]}</span><span>${MEAN[p.key][a]}</span></button>`}).join("");
  document.getElementById("info").innerHTML=`<h2><span class="dot" style="background:${COLORS[p.key]};width:12px;height:12px"></span>${p.name}</h2><p class="lt-hint">Нажмите на линию, чтобы выключить или включить её</p><div class="lts">${rows}</div><div class="lt-all"><button type="button" data-all="on">Все линии вкл.</button><button type="button" data-all="off">Все линии выкл.</button></div>`;
  document.querySelectorAll("#info [data-l]").forEach(b=>b.onclick=()=>{const k=p.key+"|"+b.dataset.l; state.off.has(k)?state.off.delete(k):state.off.add(k); if(!state.off.has(k)) state.on.add(p.key); renderInfo(); syncPlanets(); draw();});
  document.querySelectorAll("#info [data-all]").forEach(b=>b.onclick=()=>{state.off.clear(); if(b.dataset.all==="off"){for(const q of LINES)for(const a of ["ASC","MC","DSC","IC"])state.off.add(q.key+"|"+a);} else {for(const q of LINES)state.on.add(q.key); state.angles=new Set(["ASC","DSC","MC","IC"]); document.querySelectorAll("[id^=ang-]").forEach(x=>x.setAttribute("aria-pressed","true"));} hidePop(); renderInfo(); syncPlanets(); draw();});
}

const ct=document.getElementById("cities");
for(const [name,lat,lon] of CITIES){
  const b=document.createElement("button"); b.type="button"; b.textContent=name;
  b.onclick=()=>flyTo(lon,lat); ct.appendChild(b);
}

draw();
syncPlanets(); renderInfo();
new ResizeObserver(resize).observe(document.getElementById("box"));
resize();

return {};}