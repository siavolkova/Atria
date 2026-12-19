function initYear(F){const {DATA,EVENTS,WIN,DOTS,BADS,BANDS,AGE,LANES,FC,PRG,SOL}=F;
const COL = {good:"var(--p-g)",bad:"var(--p-r)",mid:"var(--p-y)",act:"var(--now)",matrix:"var(--matrix)",chg:"var(--p-v)"};
const PALS=[[0,[239,68,68]],[.35,[249,115,22]],[.62,[234,179,8]],[1,[34,197,94]]];
function PAL(t){t=Math.max(0,Math.min(1,t));for(let i=1;i<PALS.length;i++){const [a,ca]=PALS[i-1],[b,cb]=PALS[i];if(t<=b){const f=(t-a)/(b-a);return "rgb("+ca.map((c,j)=>Math.round(c+(cb[j]-c)*f)).join(",")+")";}}return "rgb(143,211,166)";}
let DEFS=null;
const MON = ["янв","фев","мар","апр","май","июн","июл","авг","сен","окт","ноя","дек"];
const MONFULL = ["Январь","Февраль","Март","Апрель","Май","Июнь","Июль","Август","Сентябрь","Октябрь","Ноябрь","Декабрь"];
const GEN={"Меркурий":"Меркурия","Луна":"Луны","Солнце":"Солнца","Венера":"Венеры","Марс":"Марса","Юпитер":"Юпитера","Сатурн":"Сатурна"};
const WINC={work:["var(--now)","работа"],home:["var(--home)","дом"],love:["var(--love)","партнёр"]};
const NS="http://www.w3.org/2000/svg", svg=document.getElementById("svg"), chart=document.getElementById("chart"), tip=document.getElementById("tip");
const DAY=864e5, T0=Date.parse(F.T0), T1=Date.parse(F.T1), YEAR=365.2425*DAY;
const P=s=>Date.parse(s);
const CT=DATA.curve.map(r=>P(r[0]));
let va=T0, vb=T1, GEO={L:54,R:14,W:900};
const ON={sa:true,ne:true,pl:true,lu:true,ch:true,win:true,ev:true};
document.querySelectorAll("#legend button.tg").forEach(bt=>bt.onclick=()=>{const k=bt.dataset.k;ON[k]=!ON[k];bt.setAttribute("aria-pressed",String(ON[k]));render();});
const ru=s=>`${+s.slice(8)} ${MON[+s.slice(5,7)-1]} ${s.slice(0,4)}`;
function clampView(){
  let w=vb-va; const minW=21*DAY, maxW=T1-T0;
  if(w<minW){const c=(va+vb)/2;va=c-minW/2;vb=c+minW/2;w=minW;}
  if(w>maxW){va=T0;vb=T1;return;}
  if(va<T0){va=T0;vb=T0+w;} if(vb>T1){vb=T1;va=T1-w;}
}
function scaleName(){
  const y=(vb-va)/YEAR;
  if(y>=1.6) return Math.round(y)+" "+(Math.round(y)%10===1&&Math.round(y)!==11?"год":[2,3,4].includes(Math.round(y)%10)&&![12,13,14].includes(Math.round(y))?"года":"лет");
  if(y>=0.85) return "год";
  const m=Math.round(y*12); if(m>=2) return m+" мес.";
  return Math.round((vb-va)/DAY/7)+" нед.";
}
function render(){
  clampView();
  while(svg.firstChild) svg.removeChild(svg.firstChild);
  const W=Math.max(320, chart.clientWidth-22), L=54, R=14;
  const span=vb-va, yrs=span/YEAR, pxY=(W-L-R)/yrs;
  const labels = pxY>=700;
  const LN=Object.keys(LANES), LH=26, T=94, H=LN.length*LH+6, base=T+H;
  const X = t => L + ((typeof t==="string"?P(t):t)-va)/span*(W-L-R);
  const vis=(a,b)=>P(b)>=va && P(a)<=vb;
  const el=(tag,attrs,txt,parent)=>{const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(txt!=null)e.textContent=txt;(parent||svg).appendChild(e);return e;};
  DEFS=el("defs",{}); const clip=el("clipPath",{id:"cp"}); el("rect",{x:L,y:0,width:W-L-R,height:2000},null,clip);
  const g=el("g",{"clip-path":"url(#cp)"});
  const E=(tag,attrs,txt)=>el(tag,attrs,txt,g);
  const fit=(t,wd)=>t.length*6.4+8<wd;
  el("text",{x:2,y:20,style:"font-size:10px;font-weight:600;fill:var(--lane-l)"},"год");
  el("text",{x:2,y:40,style:"font-size:10px;font-weight:600;fill:var(--lane-l)"},"возраст");
  el("text",{x:2,y:80,style:"font-size:10px;font-weight:600;fill:var(--lane-l)"},"прогноз");
  el("text",{x:2,y:60,style:"font-size:10px;font-weight:600;fill:var(--lane-l)"},"соляр");


  for(const [a,b,tone,tt,tip] of SOL){ if(!vis(a,b))continue;
    const xa=X(a)+1.5,wd=Math.max(1,X(b)-xa-1.5);
    const r=E("rect",{x:xa,y:48,width:wd,height:16,rx:5,style:"fill:var(--p-v);fill-opacity:.22"}); r.dataset.tip=tip; r.style.cursor="pointer";
    const ag=+a.slice(0,4)-F.BY, yr=ag+" "+(ag%10===1&&ag%100!==11?"год":([2,3,4].includes(ag%10)&&![12,13,14].includes(ag%100)?"года":"лет")), full=yr+" · "+tt, wv=Math.min(X(b),W-R)-Math.max(xa,L), lab=fit(full,wv)?full:(fit(yr,wv)?yr:"");
    if(lab)E("text",{x:Math.max(xa,L)+6,y:60,style:"font-size:10.5px;font-weight:600;pointer-events:none"},lab);
  }
  for(const [yr,tone,tt,tx] of FC){ const a=yr+"-01-01", b=(+yr+1)+"-01-01"; if(!vis(a,b))continue;
    const xa=X(a)+1.5,wd=Math.max(1,X(b)-xa-1.5);
    const fillc={bad:"var(--p-r)",good:"var(--p-g)",chg:"var(--p-v)",mid:"var(--p-y)"}[tone]||"var(--p-y)";
    const r=E("rect",{x:xa,y:68,width:wd,height:16,rx:5,style:`fill:${fillc};fill-opacity:.22`}); r.dataset.tip="Прогноз по астрологии, "+yr+": "+tt+"\n\n"+tx; r.style.cursor="pointer";
    const wv=Math.min(X(b),W-R)-Math.max(xa,L); const full=yr+" · "+tt, lab=fit(full,wv)?full:(fit(yr,wv)?yr:"");
    if(lab)E("text",{x:Math.max(xa,L)+6,y:80,style:`fill:${fillc};font-size:10.5px;font-weight:600;pointer-events:none`},lab);
  }
  // matrix
  for(const [bi,[a,b,t,op,col,tp]] of BANDS.entries()){ if(!vis(a,b))continue;
    const xa=X(a)+1.5,wd=Math.max(1,X(b)-xa-1.5); const rr=E("rect",{x:xa,y:8,width:wd,height:16,rx:4,style:"fill:var(--band-"+(bi%2?"a":"b")+")"}); rr.dataset.tip=tp; rr.style.cursor="pointer";
    const short=t.split(" · ")[0].replace("год ","")+(t.includes("·")?" "+t.split(" · ")[1].split(" + ")[0]:"");
    const wv=Math.min(X(b),W-R)-Math.max(xa,L);
    const lab=fit(t,wv)?t:(fit(short,wv)?short:(fit("00",wv)?t.replace("год ","").split(" ")[0]:""));
    if(lab)E("text",{x:Math.max(xa,L)+6,y:20,style:"fill:var(--band-t);pointer-events:none"},lab);
  }
  for(const [ai,[a,b,n,nm,tp]] of AGE.entries()){ if(!vis(a,b))continue;
    const xa=X(a)+1.5,wd=Math.max(1,X(b)-xa-1.5);
    const r=E("rect",{x:xa,y:28,width:wd,height:16,rx:4,style:"fill:var(--band-"+(ai%2?"a":"b")+")"}); r.dataset.tip=tp; r.style.cursor="pointer";
    const full="возраст · "+n+" "+nm, mid=n+" "+nm, wv=Math.min(X(b),W-R)-Math.max(xa,L);
    const lab=fit(full,wv)?full:(fit(mid,wv)?mid:(fit(String(n),wv)?String(n):""));
    if(lab)E("text",{x:Math.max(xa,L)+6,y:40,style:"fill:var(--band-t);pointer-events:none"},lab);
  }
  // ticks
  const wpx=pxY/52.18, wk=wpx>=7, mlab=pxY>260, everyMonth=pxY>110;
  if(wk){ let t=P("2021-01-04"); t+=Math.floor((va-t)/(7*DAY))*7*DAY;
    const every=wpx>=15?1:(wpx>=9?2:4); let n=0;
    for(;t<=vb;t+=7*DAY){ if(t<va)continue; const s=new Date(t).toISOString().slice(0,10), x=X(t);
      E("line",{x1:x,x2:x,y1:T,y2:base,stroke:"var(--line)","stroke-width":.5,"stroke-dasharray":"2 3"});
    }
  }
  const ya=new Date(va).getUTCFullYear(), yb=new Date(vb).getUTCFullYear();
  for(let y=ya;y<=yb;y++) for(let m=0;m<12;m++){
    const s=`${y}-${String(m+1).padStart(2,"0")}-01`, t=P(s); if(t<va-40*DAY||t>vb) continue; const x=X(t);
    if(m===0||everyMonth) E("line",{x1:x,x2:x,y1:T,y2:base,stroke:m===0?"var(--muted)":"var(--line)","stroke-width":m===0?1:.8,opacity:m===0?.5:1});
    if(mlab||(everyMonth&&m%3===0)) E("text",{x:x+3,y:base+16},MON[m]);
  }
  el("line",{x1:L,x2:W-R,y1:base,y2:base,stroke:"var(--muted)","stroke-width":1});
  
  // curves
  let i0=0; while(i0<CT.length-1&&CT[i0]<va-2*DAY)i0++; let i1=i0; while(i1<CT.length-1&&CT[i1]<vb+2*DAY)i1++;
  const stepN=Math.max(1,Math.floor((i1-i0)/(W*1.5)));
  const hits=[];
  function area(idx,color,soft,name){
    const pts=[]; for(let i=i0;i<=i1;i+=stepN) pts.push([X(CT[i]),base-DATA.curve[i][idx]*(H-8)]);
    const d="M"+pts.map(p=>p[0].toFixed(1)+","+p[1].toFixed(1)).join("L");
    E("path",{d:d+`L${pts[pts.length-1][0]},${base}L${pts[0][0]},${base}Z`,fill:"none",stroke:"none","pointer-events":"none"});
    E("path",{d,fill:"none",stroke:color,"stroke-width":1.2,"stroke-linejoin":"round","pointer-events":"none"});
    hits.push([d,idx,name]);
  }
  {const SN={work:"работа",money:"деньги",home:"дом",love:"любовь",study:"учёба",self:"силы"};
   LN.forEach((k,li)=>{ const [nm,plus,minus,segs]=LANES[k]; const y0=T+4+li*LH;
    el("text",{x:2,y:y0+15,style:"font-size:10px;font-weight:600;fill:var(--lane-l)"},SN[k]);
    E("rect",{x:L,y:y0,width:W-L-R,height:LH-6,rx:6,style:"fill:var(--track)",opacity:.04});
    for(const [a,b,sg,pk,why,note] of segs){ if(!vis(a,b))continue;
      const xa=X(a), wd=Math.max(3,X(b)-xa+X("2021-01-02")-X("2021-01-01"));
      const v=sg*Math.min(1,.25+pk*1.25), col=sg===0?PAL(.62):PAL((v+1)/2), gid="lg"+li+"_"+Math.round(xa); const fd=Math.min(.35,10/Math.max(wd,1));
      const r=E("rect",{x:xa,y:y0,width:Math.max(2,wd),height:LH-6,rx:6,style:`fill:${col};fill-opacity:.42`}); E("rect",{x:xa,y:y0,width:Math.min(3,wd),height:LH-6,rx:1.5,style:`fill:${col};pointer-events:none`});
      r.dataset.tip=`${nm[0].toUpperCase()+nm.slice(1)}: ${ru(a)} – ${ru(b)}${note?" · "+note:""}\n${sg>0?"Благоприятно: "+plus:(sg<0?"Трудно: "+minus:"Важный период, неоднозначно: большие перемены в этой теме, не обязательно плохие")}\n\nПо карте: ${why.join("; ")}`; r.style.cursor="pointer";
      const lab=note||"", wv=Math.min(xa+wd,W-R)-Math.max(xa,L);
      if(lab&&fit(lab,wv)) E("text",{x:Math.max(xa,L)+8,y:y0+14,style:`fill:${col};font-size:10.5px;font-weight:600;pointer-events:none`},lab);
    }});
  }
  for(const [d,idx,name] of hits){ const hp=E("path",{d,fill:"none",stroke:"transparent","stroke-width":12,"pointer-events":"stroke"}); hp.dataset.line=idx; hp.dataset.name=name; }
  GEO={L,R,W};
  // today
  const today=Date.now();
  if(today>=va&&today<=vb){ const x=X(today); E("line",{x1:x,x2:x,y1:T-6,y2:base,stroke:"var(--now)","stroke-width":1.2,"stroke-dasharray":"4 3"}); const th=E("line",{x1:x,x2:x,y1:T-6,y2:base,stroke:"transparent","stroke-width":12,"pointer-events":"stroke"}); th.dataset.tip="Сегодня · "+ru(new Date(today).toISOString().slice(0,10)); }
  // переломы (прогрессии и дирекции)
  el("text",{x:2,y:base+34,style:"font-size:10px;font-weight:600;fill:var(--lane-l)"},"переломы");
  E("rect",{x:L,y:base+22,width:W-L-R,height:16,rx:5,style:"fill:var(--track)",opacity:.04});
  {let lastEnd=-1e9; const evs=PRG.EV.filter(([a,b])=>vis(a,b)).sort((p,q)=>p[5]<q[5]?-1:1);
   for(const [a,b,tone,tech,txt,ex] of evs){ const col={good:"var(--p-g)",bad:"var(--p-r)",mid:"var(--p-y)"}[tone];
     const xa=X(a),wd=Math.max(2,X(b)-xa); E("rect",{x:xa,y:base+22,width:wd,height:16,rx:5,style:`fill:${col};fill-opacity:.1;pointer-events:none`}); }
   const xs=evs.map(e=>X(e[5]));
   evs.forEach(([a,b,tone,tech,txt,ex],k)=>{ const col={good:"var(--p-g)",bad:"var(--p-r)",mid:"var(--p-y)"}[tone], x=xs[k];
     const sh=txt.split(": ").slice(-1)[0].split(",")[0].replace(".",""), w=sh.length*6.2+12, nx=k+1<xs.length?xs[k+1]:W-R;
     if(labels && x>L && x+8>lastEnd && x+8+w<Math.min(nx,W-R)){ E("text",{x:x+8,y:base+34,style:"font-size:10px;pointer-events:none"},sh); lastEnd=x+8+w; }
     const c=E("circle",{cx:x,cy:base+30,r:4.5,style:`fill:${col}`}); c.dataset.tip=`${ru(ex)} (действует примерно ${ru(a)} – ${ru(b)})\n${txt}\n\nПо карте: ${tech}`; c.style.cursor="pointer";
   });}
  // этап (прогрессивная Луна)
  el("text",{x:2,y:base+56,style:"font-size:10px;font-weight:600;fill:var(--lane-l)"},"этап");
  for(const [a,b,h,tt] of PRG.ST){ if(!vis(a,b))continue;
    const xa=X(a)+1.5,wd=Math.max(1,X(b)-xa-1.5);
    const r=E("rect",{x:xa,y:base+44,width:wd,height:16,rx:5,style:"fill:var(--band-a)"}); r.dataset.tip=`Этап жизни: ${ru(a)} – ${ru(b)}\n${tt[0].toUpperCase()+tt.slice(1)}.\n\nЭти два-три года внимание и чувства крутятся вокруг этой темы.`; r.style.cursor="pointer";
    const wv=Math.min(X(b),W-R)-Math.max(xa,L), lab=fit(tt,wv)?tt:"";
    if(lab)E("text",{x:Math.max(xa,L)+6,y:base+56,style:"font-size:10.5px;font-weight:600;pointer-events:none"},lab);
  }
  // events
  const nRows = 3, step = 13;
  const used=Array.from({length:nRows},()=>[]); let maxY=base+82;
  for(const [d,k,ttl,mean] of EVENTS){ const tt=P(d); if(tt<va||tt>vb)continue;
    const x=X(tt), w = 11;
    let r=0; while(r<nRows-1 && used[r].some(([a,b])=>x<b && x+w>a)) r++;
    used[r].push([x-5.5,x+5.5]);
    const y=base+76+r*step; maxY=Math.max(maxY,y+12);
    const c=E("circle",{cx:x,cy:y,r:4.5,fill:COL[k],"stroke-width":1.5,class:"evd",style:"stroke:var(--dot-ring,#fff)"}); c.dataset.tip=`${ru(d)}\n${ttl}\n${mean}`; c.style.cursor="pointer";
  }
  svg.setAttribute("viewBox",`0 0 ${W} ${Math.max(base+82,maxY)}`); svg.style.width=W+"px";
  document.getElementById("zval").textContent=scaleName();
  const pos=document.getElementById("pos"); pos.value=Math.round((va-T0)/Math.max(1,(T1-T0)-(vb-va))*1000)||0; pos.disabled=(vb-va)>=(T1-T0)-DAY;
  const yy=new Date((va+vb)/2).getUTCFullYear(), isYear=Math.abs((vb-va)/YEAR-1)<.05;
  {const ys=document.getElementById("ysel"); ys.value=isYear&&yy>=F.Y0&&yy<=F.Y1?String(yy):""; if(isYear&&yy>=F.Y0&&yy<=F.Y1&&window.YV_READY) yearView(yy);}
}
function zoomAt(f,cx){ // f<1 zoom in; cx = fraction 0..1 of view
  const c=va+(vb-va)*(cx??.5), w=(vb-va)*f; va=c-w*(cx??.5); vb=va+w; render(); }
document.getElementById("zin").onclick=()=>zoomAt(1/1.6);
document.getElementById("zout").onclick=()=>zoomAt(1.6);
document.getElementById("zall").onclick=()=>{va=T0;vb=T1;render();};
const showYear=y=>{va=P(`${y}-01-01`);vb=P(`${y+1}-01-01`);render();};
document.getElementById("zyear").onclick=()=>{const t=(va+vb)/2;showYear(new Date(t).getUTCFullYear());};
const pan=f=>{const w=vb-va;va+=w*f;vb+=w*f;render();};
document.getElementById("pl").onclick=()=>pan(-.5); document.getElementById("pr").onclick=()=>pan(.5);
document.getElementById("pos").oninput=e=>{const w=vb-va;va=T0+(T1-T0-w)*e.target.value/1000;vb=va+w;render();};
document.getElementById("ysel").onchange=e=>{if(e.target.value) showYear(+e.target.value);};
// drag / wheel / pinch
const frac=cx=>{const r=svg.getBoundingClientRect(),W=r.width;return Math.min(1,Math.max(0,(cx-r.left-54*(W/svg.viewBox.baseVal.width))/(W-68*(W/svg.viewBox.baseVal.width))));};
chart.addEventListener("wheel",e=>{
  if(e.ctrlKey||e.metaKey){e.preventDefault();zoomAt(Math.exp(e.deltaY*0.01),frac(e.clientX));}
  else if(Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.shiftKey){e.preventDefault();pan((e.deltaX||e.deltaY)/chart.clientWidth);}
},{passive:false});
let drag=null, pinch=null;
chart.addEventListener("pointerdown",e=>{if(e.pointerType==="touch")return;drag={x:e.clientX,a:va,b:vb};chart.classList.add("drag");chart.setPointerCapture(e.pointerId);});
chart.addEventListener("pointermove",e=>{
  if(drag){const dx=(e.clientX-drag.x)/chart.clientWidth*(drag.b-drag.a);va=drag.a-dx;vb=drag.b-dx;render();return;}
  let t=e.target.dataset&&e.target.dataset.tip;
  if(!t&&e.target.dataset&&e.target.dataset.line){
    const r=svg.getBoundingClientRect(), sx=(e.clientX-r.left)*svg.viewBox.baseVal.width/r.width;
    const tt=va+(sx-GEO.L)/(GEO.W-GEO.L-GEO.R)*(vb-va); let k=Math.round((tt-T0)/DAY); k=Math.max(0,Math.min(CT.length-1,k));
    const v=DATA.curve[k][+e.target.dataset.line];
    t=`${e.target.dataset.name}\n${ru(DATA.curve[k][0])} · сила ${Math.round(v*100)}%`;
  }
  if(t){const ln=t.split("\n"),esc=x=>x.replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));tip.innerHTML=`<b>${esc(ln[0])}</b>`+(ln.length>1?`<span>${esc(ln.slice(1).join("\n"))}</span>`:"");tip.style.whiteSpace="pre-line";if(tip.style.display!=="block"){tip.classList.remove("pop");void tip.offsetWidth;tip.classList.add("pop");}tip.style.display="block";tip.style.left=Math.min(innerWidth-310,e.clientX+12)+"px";tip.style.top=(e.clientY+14)+"px";}
  else tip.style.display="none";
});
const endDrag=()=>{drag=null;chart.classList.remove("drag");};
chart.addEventListener("pointerup",endDrag); chart.addEventListener("pointercancel",endDrag);
chart.addEventListener("pointerleave",()=>{tip.style.display="none";});
chart.addEventListener("click",e=>{const t=e.target.dataset&&e.target.dataset.tip;if(t&&matchMedia("(hover:none)").matches){tip.textContent=t;tip.style.whiteSpace="pre-line";tip.style.display="block";tip.style.left=Math.min(innerWidth-310,e.clientX+12)+"px";tip.style.top=(e.clientY+14)+"px";}});
chart.addEventListener("touchstart",e=>{
  if(e.touches.length===2){const [p,q]=e.touches;pinch={d:Math.hypot(p.clientX-q.clientX,p.clientY-q.clientY),c:frac((p.clientX+q.clientX)/2),a:va,b:vb};drag=null;}
  else if(e.touches.length===1){drag={x:e.touches[0].clientX,y:e.touches[0].clientY,a:va,b:vb,h:null};}
},{passive:true});
chart.addEventListener("touchmove",e=>{
  if(pinch&&e.touches.length===2){e.preventDefault();const [p,q]=e.touches;const d=Math.hypot(p.clientX-q.clientX,p.clientY-q.clientY);
    const w=(pinch.b-pinch.a)*pinch.d/d, c=pinch.a+(pinch.b-pinch.a)*pinch.c; va=c-w*pinch.c; vb=va+w; render();}
  else if(drag&&e.touches.length===1){const t=e.touches[0];
    if(drag.h===null) drag.h=Math.abs(t.clientX-drag.x)>Math.abs(t.clientY-drag.y);
    if(drag.h){e.preventDefault();const dx=(t.clientX-drag.x)/chart.clientWidth*(drag.b-drag.a);va=drag.a-dx;vb=drag.b-dx;render();}}
},{passive:false});
chart.addEventListener("touchend",()=>{pinch=null;drag=null;});
let rt; new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(render,120);}).observe(chart);

// по годам: табы, внутри — карточки периодов, окна, лучшие/тяжёлые дни и события по месяцам выбранного года
const YS=Array.from({length:F.Y1-F.Y0+1},(_,i)=>F.Y0+i);
let SELY=null;
(function tagCards(){ let last=F.Y0;
  document.querySelectorAll(".summary .card").forEach(c=>{
    const ys=(c.querySelector(".k").textContent.match(/20\d\d/g)||[]).map(Number);
    const lo=ys.length?Math.min(...ys):last, hi=ys.length?Math.max(...ys):last; last=hi;
    c.dataset.from=lo; c.dataset.to=hi;
  });
})();
const inY=(d,y)=>+d.slice(0,4)===y, ovY=(a,b,y)=>+a.slice(0,4)<=y&&+b.slice(0,4)>=y;
function yearView(y){
  if(y===SELY) return; SELY=y;
  document.querySelectorAll("#ytabs button").forEach(t=>{const on=+t.dataset.y===y;t.setAttribute("aria-selected",on);t.tabIndex=on?0:-1;if(on)t.scrollIntoView({block:"nearest",inline:"nearest"});});
  document.getElementById("yhead").textContent=`${y} год`;
  let n=0; document.querySelectorAll(".summary .card").forEach(c=>{const on=+c.dataset.from<=y&&+c.dataset.to>=y;c.hidden=!on;n+=on;});
  document.querySelector(".summary").hidden=!n;
  document.getElementById("wins").innerHTML=["work","home","love"].map(k=>{
    const [c]=WINC[k], title={work:"Окна для работы",home:"Окна для переезда и дома",love:"Окна для встречи партнёра"}[k];
    const L=WIN[k].filter(([a,b])=>ovY(a,b,y)); if(!L.length) return "";
    return `<div class="card"><h2 style="color:${c}">${title}</h2><ul>`+L.map(([a,b,best,why])=>`<li class="${best?"top":""}"><b>${ru(a)} – ${ru(b)}</b><br><span>${why.join("; ")}</span></li>`).join("")+`</ul></div>`;
  }).join("");
  const W=BADS.filter(([d])=>inY(d,y)), B=DOTS.filter(([d])=>inY(d,y));
  const wo=document.getElementById("worst"), be=document.getElementById("best");
  wo.hidden=!W.length; be.hidden=!B.length;
  wo.innerHTML=`<h2 style="color:var(--heavy)">Самые тяжёлые дни ${y}</h2><ul>`+W.map(([d,t])=>`<li><b>${ru(d)}</b> · ${t}</li>`).join("")+`</ul>`;
  be.innerHTML=`<h2 style="color:var(--luck)">Самые удачные дни ${y}</h2><ul>`+B.map(([d,t,v,hv])=>`<li><b>${ru(d)}</b> · ${t}${hv?' <span>(на тяжёлом фоне)</span>':''}</li>`).join("")+`</ul>`;
  const byM={};
  for(const e of EVENTS){ if(inY(e[0],y)) (byM[e[0].slice(0,7)] ||= []).push(e); }
  const ks=Object.keys(byM).sort();
  document.getElementById("months").innerHTML=ks.length?`<h2 class="ysec">События по месяцам</h2>`+ks.map(k=>{
    const [yy,m]=k.split("-");
    return `<section class="month"><h2>${MONFULL[+m-1]} ${yy}</h2>`+byM[k].map(([d,kind,t,mean])=>`<div class="ev"><div class="d">${+d.slice(8)} ${MON[+d.slice(5,7)-1]}</div><i class="dot" style="background:${COL[kind]}"></i><div><b>${t}</b> <span class="m">— ${mean}</span></div></div>`).join("")+`</section>`;
  }).join(""):"";
}
(function(){
  const T=document.getElementById("ytabs");
  T.innerHTML=YS.map(y=>`<button type="button" role="tab" data-y="${y}" aria-controls="ypanel">${y}</button>`).join("");
  T.onclick=e=>{const b=e.target.closest("button"); if(!b) return; yearView(+b.dataset.y); showYear(+b.dataset.y);};
  T.onkeydown=e=>{const i=YS.indexOf(SELY), d=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0; if(!d) return; e.preventDefault();
    const y=YS[Math.min(YS.length-1,Math.max(0,i+d))]; yearView(y); showYear(y); T.querySelector(`[data-y="${y}"]`).focus();};
})();
window.YV_READY=1;
function ledger(){ yearView(Math.min(Math.max(new Date().getFullYear(),F.Y0),F.Y1)); }
render(); ledger();
return {showYear,render,Y0:F.Y0,Y1:F.Y1};}