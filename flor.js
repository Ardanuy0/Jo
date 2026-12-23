// Portada: filotaxis de los proyectos (prototipo en lentes/intro-filotaxis, versión sin conexiones en el centro;
// elegida por el usuario 2026-12-22). Cada proyecto nace en el centro y empuja a los anteriores, que flotan girando
// hacia fuera; al parar el crecimiento se dibujan las espirales (8.º y 13.º siguientes) y el conjunto gira despacio
// hacia la derecha mientras cada proyecto se mueve un poco. Formas: círculo = diseñar, cuadrado = investigar,
// rombo = facilitar. Con ratón, los proyectos cercanos se apartan un poco y las líneas los siguen (usuario 2026-12-22);
// en pausa o con movimiento reducido, no. Al clicar un proyecto se infla un poco, se llena del color de su área en el
// micelio y vuelve a su estado (usuario 2026-12-23); en pausa o con movimiento reducido solo toma el color. Decorativa (aria-hidden): los mismos proyectos están en el micelio, la matriz y la galería.
(function(){
const TAU=Math.PI*2,GA=Math.PI*(3-Math.sqrt(5)),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,ease=x=>.5-.5*Math.cos(Math.PI*cl(x));
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
let TINTA='#e6eee9',FONDO='#0f1915';
function colores(){const e=getComputedStyle(document.documentElement);TINTA=e.getPropertyValue('--p1').trim()||TINTA;FONDO=e.getPropertyValue('--noche').trim()||FONDO}
const T0=.6,DT=.14,DEC=.7,W0=.13,CK=48,TW=.1;
let CX=.627,CXT=.627,S=1,P=[],TB=0,TG=0,FIN=0,cv,ctx,t=0,parado=false,visible=true,ult=0,raf=0;
function linea(pts,{w=3,sid=0,fr=1,a=1}={}){
 const n=Math.floor(cl(fr)*(pts.length-1));if(n<1||a<=0)return;
 const q=pts.slice(0,n+1).map((p,i)=>[(p[0]+.8*Math.sin(i*.31+sid*1.3)+.4*Math.sin(i*.93+sid*2.1))*S,(p[1]+.8*Math.sin(i*.27+sid*1.9)-.4*Math.sin(i*.81+sid))*S]);
 ctx.globalAlpha=a;ctx.lineWidth=w*S;ctx.beginPath();ctx.moveTo(q[0][0],q[0][1]);
 for(let i=1;i<q.length-1;i++)ctx.quadraticCurveTo(q[i][0],q[i][1],(q[i][0]+q[i+1][0])/2,(q[i][1]+q[i+1][1])/2);
 ctx.lineTo(q[q.length-1][0],q[q.length-1][1]);ctx.stroke();ctx.globalAlpha=1}
const circ=(x,y,r,g)=>Array.from({length:37},(_,i)=>{const a=g-Math.PI/2+i/36*TAU;return [x+r*Math.cos(a),y+r*Math.sin(a)]});
const poli=P=>{const o=[];for(let i=0;i<P.length-1;i++)for(let j=0;j<8;j++)o.push([lerp(P[i][0],P[i+1][0],j/8),lerp(P[i][1],P[i+1][1],j/8)]);o.push(P[P.length-1]);return o};
const forma=(f,x,y,r,g)=>{const R=([u,v])=>[x+u*Math.cos(g)-v*Math.sin(g),y+u*Math.sin(g)+v*Math.cos(g)];
 return f==='cuadrado'?poli([[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([u,v])=>R([u*r*.88,v*r*.88]))):
  f==='rombo'?poli([[0,-1],[1,0],[0,1],[-1,0],[0,-1]].map(([u,v])=>R([u*r*1.2,v*r*1.2]))):circ(x,y,r,g)};
const curva=(A,B,k)=>{const mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2,dx=B[0]-A[0],dy=B[1]-A[1],c=[mx-dy*k,my+dx*k];return Array.from({length:23},(_,i)=>{const s=i/22,u=1-s;return [u*u*A[0]+2*u*s*c[0]+s*s*B[0],u*u*A[1]+2*u*s*c[1]+s*s*B[1]]})};
const FORMA=p=>{const m=(p.modo||[])[0];return m==='investigar'?'cuadrado':['facilitar','ensenar','conectar','emprender'].includes(m)?'rombo':'circulo'};
// ratón: cada proyecto se aparta del puntero (más a ~70 unidades, nada a partir de ~230) y vuelve con un muelle suave
let mx=null,my=0;const ALC=70,EMP=46;
function empuja(dt){
 let px=null,py=0;
 if(mx!==null){const r=cv.getBoundingClientRect(),d=cv.width/r.width/S;px=(mx-r.left)*d;py=(my-r.top)*d}
 const C=[(cv.width*CX)/S,(cv.height*.5)/S],n=Math.max(1,Math.ceil(dt/.02)),h=dt/n;
 P.forEach(p=>{let ox=0,oy=0;
  if(px!==null&&t>=p.b){const q=sitio(p,t,C),dx=q.x-px,dy=q.y-py,k=EMP/ALC*Math.exp(-(dx*dx+dy*dy)/(2*ALC*ALC));ox=dx*k;oy=dy*k}
  const w=6+1.6*Math.sin(p.i*2.4);  // unos responden algo antes que otros
  for(let i=0;i<n;i++){p.vx+=((ox-p.ox)*w*w-1.3*w*p.vx)*h;p.vy+=((oy-p.oy)*w*w-1.3*w*p.vy)*h;p.ox+=p.vx*h;p.oy+=p.vy*h}})}
// clic: cada proyecto guarda cuánto lleva encendido (p.e, en segundos); sube rápido, se pasa un poco y se deshincha
const DUR=1.5,TOCA=26,infla=e=>e<.16?ease(e/.16)*1.12:e<.34?lerp(1.12,1,ease((e-.16)/.18)):1-ease((e-.6)/(DUR-.6));
function cerca(X,Y){
 const r=cv.getBoundingClientRect();if(!r.width||X<r.left||X>r.right||Y<r.top||Y>r.bottom)return null;
 const d=cv.width/r.width/S,x=(X-r.left)*d,y=(Y-r.top)*d;let m=TOCA,o=null;
 P.forEach(p=>{if(!p.q)return;const k=Math.hypot(p.q.x-x,p.q.y-y);if(k<m){m=k;o=p}});return o}
const libre=e=>!e.target.closest||!e.target.closest('a,button,input,dialog,[role=dialog],header');
function toca(e){
 if(!libre(e)||String(getSelection()))return;const p=cerca(e.clientX,e.clientY);if(!p)return;
 const s=document.createElement('i');s.style.cssText=`display:none;color:var(--h-${p.area})`;cv.parentNode.appendChild(s);p.c=getComputedStyle(s).color;s.remove();  // al momento: la paleta puede cambiar
 p.e=0;if(RM||parado){clearTimeout(p.tm);pinta();p.tm=setTimeout(()=>{p.e=null;pinta()},900)}}
function te(x){const T1=TG-DEC/2;if(x<=T1)return x;const u=cl((x-T1)/DEC);return T1+DEC*(u-u*u/2)}
function sitio(p,x,C){const a=Math.max(0,(te(x)-p.b)/DT),th=p.b/DT*GA-TW*Math.sqrt(a)*TAU/6+W0*x,r=CK*Math.sqrt(a),i=p.i;
 const vx=3.2*Math.sin(x*.7+i*1.7)+1.4*Math.sin(x*1.3+i*.6),vy=3.2*Math.cos(x*.6+i*2.3)+1.4*Math.sin(x*1.1+i*1.1);
 return {x:C[0]+r*Math.cos(th)+vx,y:C[1]+r*Math.sin(th)*.98+vy,a,th:th+.12*Math.sin(x*.5+i)}}
function pinta(){
 const W=cv.width,H=cv.height;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);if(!P.length)return;
 // la flor mide ~640 unidades; se ajusta al alto; su centro (CX, fracción del ancho) lo decide centra()
 S=Math.min(W/893,H/800);const C=[(W*CX)/S,(H*.5)/S];
 ctx.strokeStyle=TINTA;ctx.lineCap=ctx.lineJoin='round';
 const x=RM?FIN+2:t,pos=P.map(p=>{if(x<p.b)return null;const q=sitio(p,x,C);q.x+=p.ox;q.y+=p.oy;p.q=q;return q});
 [[8,.1,1.5,0],[13,-.1,1.1,.7]].forEach(([s,k,w,d],f)=>{for(let i=0;i+s<P.length;i++){const A=pos[i],B=pos[i+s];if(!A||!B)continue;
  const g=(x-(TG+.1+d+i*.025))/.6;if(g>0)linea(curva([A.x,A.y],[B.x,B.y],k),{w,sid:i+f*50,fr:ease(g),a:.42})}});
 P.forEach((p,i)=>{const q=pos[i];if(!q)return;const on=p.e!=null,quieto=RM||parado,z=on?(quieto?1:infla(p.e)):0,r=lerp(2,11,ease(q.a/1.2))*(1+(quieto?0:.6*z));
  ctx.fillStyle=FONDO;ctx.beginPath();ctx.arc(q.x*S,q.y*S,(r+4)*S,0,TAU);ctx.fill();
  const F=forma(p.f,q.x,q.y,r,q.th);
  if(on){ctx.globalAlpha=cl(z);ctx.fillStyle=p.c;ctx.beginPath();F.forEach(([u,v],j)=>ctx[j?'lineTo':'moveTo'](u*S,v*S));ctx.fill();ctx.globalAlpha=1}
  linea(F,{w:2.4,sid:i,a:.9})});
 // el año, mientras crece
 const u=P.filter(p=>x>=p.b).pop();if(u&&x<TG+.8){ctx.globalAlpha=.7*(1-cl((x-TG)/.8));ctx.fillStyle=TINTA;ctx.font=`italic ${Math.round(24*S)}px Georgia,serif`;ctx.textAlign='center';ctx.fillText(u.inicio,C[0]*S,(C[1]+360)*S);ctx.globalAlpha=1}}
function cuadro(ahora){raf=0;const dt=Math.min(.1,(ahora-ult)/1000);ult=ahora;t+=dt;CX+=(CXT-CX)*(1-Math.exp(-dt*3));empuja(dt);P.forEach(p=>{if(p.e!=null&&(p.e+=dt)>=DUR)p.e=null});pinta();sigue()}
function sigue(){if(cv&&!RM&&!parado&&visible&&!raf){ult=performance.now();raf=requestAnimationFrame(cuadro)}}
// acerca la flor al texto (usuario 2026-12-23): se queda con el 40 % del hueco que habría con el centro en .627, y nunca menos de 44 px
function centra(ya){
 const pa=document.getElementById('pasos');if(!pa)return;
 const r=cv.getBoundingClientRect(),R=325*Math.min(r.width/893,r.height/800),cx=r.left+r.width*.627,cy=r.top+r.height*.5,g=document.createRange(),w=document.createTreeWalker(pa,4);let h=1e9;
 while(w.nextNode()){if(!w.currentNode.data.trim())continue;g.selectNodeContents(w.currentNode);
  for(const q of g.getClientRects()){const dy=Math.max(q.top-cy,cy-q.bottom,0);if(dy<R)h=Math.min(h,cx-Math.sqrt(R*R-dy*dy)-q.right)}}
 CXT=h>1e8?.627:.627-Math.max(0,h-Math.max(44,h*.4))/r.width;if(ya||RM||parado){CX=CXT;pinta()}}
function tam(){const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);centra(true);pinta()}
window.Flor={
 color(){colores();if(cv)pinta()},
 inicia(c,proyectos,area){cv=c;colores();ctx=c.getContext('2d');
  P=proyectos.slice().sort((a,b)=>a.inicio-b.inicio||a.id.localeCompare(b.id)).map((p,i)=>({id:p.id,i,inicio:p.inicio,f:FORMA(p),area:area(p),e:null,b:T0+i*DT,ox:0,oy:0,vx:0,vy:0}));
  TB=P[P.length-1].b;TG=TB+DT*1.3;FIN=TG+2.2;
  new ResizeObserver(tam).observe(c);
  new IntersectionObserver(e=>{visible=e[0].isIntersecting;sigue()}).observe(c);
  if(!RM){addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;mx=e.clientX;my=e.clientY},{passive:true});
   document.documentElement.addEventListener('pointerleave',()=>{mx=null});addEventListener('blur',()=>{mx=null})}
  addEventListener('click',toca);
  addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;c.parentNode.style.cursor=visible&&libre(e)&&cerca(e.clientX,e.clientY)?'pointer':''},{passive:true});
  new MutationObserver(()=>requestAnimationFrame(()=>centra())).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  tam();sigue()},
 pausa(v){if(v!==parado&&P.some(p=>p.e!=null)){P.forEach(p=>{clearTimeout(p.tm);p.e=null});pinta()}parado=v;if(v&&raf){cancelAnimationFrame(raf);raf=0}sigue()}
};
})();
