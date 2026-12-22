// Imagen de reserva para proyectos sin foto: un pequeño micelio generado desde el id del proyecto (siempre el mismo).
// Sin dependencias. hongo(id, color, fondo, px) devuelve un <canvas> cuadrado.
window.hongo=(id,color,fondo,px=256)=>{
 let h=2166136261;for(const c of id){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}
 const rnd=()=>{h|=0;h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const c=document.createElement('canvas');c.width=c.height=px;const g=c.getContext('2d'),m=px/2;
 g.fillStyle=fondo;g.fillRect(0,0,px,px);g.strokeStyle=color;g.lineCap='round';
 const rama=(x,y,a,l,w,d)=>{for(let i=0;i<l;i++){a+=(rnd()-.5)*.55;const x2=x+Math.cos(a)*px*.018,y2=y+Math.sin(a)*px*.018;
   g.globalAlpha=.35+.5*w/3;g.lineWidth=w*px/256;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke();x=x2;y=y2;
   if(Math.hypot(x-m,y-m)>px*.47)return;if(d>0&&rnd()<.09)rama(x,y,a+(rnd()<.5?-1:1)*(.5+rnd()*.6),Math.floor(l*.7),Math.max(.6,w*.7),d-1)}};
 const n=4+Math.floor(rnd()*4),a0=rnd()*6.28;
 for(let k=0;k<n;k++)rama(m,m,a0+k*6.28/n+(rnd()-.5)*.6,18+Math.floor(rnd()*14),2.6,3);
 g.globalAlpha=1;g.fillStyle=color;g.beginPath();g.arc(m,m,px*.035,0,6.29);g.fill();
 return c;
};
