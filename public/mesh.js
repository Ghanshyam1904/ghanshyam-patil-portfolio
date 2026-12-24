// Three conceptual illustrations. The coordinates are not measurements.
(() => {
const canvas=document.querySelector('#mesh'), ctx=canvas.getContext('2d');
if(!ctx) return;
const {PI,sin,cos,exp,hypot,pow}=Math, tau=2*PI;
let slide=0, seed=71;
function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
function dot(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()}
function line(x,y,a,b,c,w=.7){
 ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke()
}
function glow(x,y,r,clr){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,clr);g.addColorStop(1,'rgba(0,60,85,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
}
function point(x,y){
 glow(x,y,24,'#3cffcf8c');dot(x,y,3,'#eafffb');ctx.strokeStyle='#97ffe888';ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,y,7,0,tau);ctx.stroke()
}
function field(){
 glow(360,229,314,'#0c645b44');
 for(let x=24;x<690;x+=56)for(let y=22;y<512;y+=56){
  line(x-2,y,x+2,y,'#b1f6ed47');line(x,y-2,x,y+2,'#b1f6ed47');
 }
 for(let i=0;i<640;i++){
  const x=rand()*700, y=rand()*520;ctx.globalAlpha=.14+.6*rand();dot(x,y,.16+rand()*.83,'#7cccc2')
 }
 ctx.globalAlpha=1;
}
function mountain(){
 function bump(x,y,a,b,w,h){return exp(-(((x-a)/w)**2+((y-b)/h)**2))}
 function surface(u,v){
  const x=350+u*320+v*118,base=323+142*v-55*u;
  let h=186*bump(u,v,.29,-.27,.36,.56)+100*bump(u,v,-.38,.18,.44,.5)+
  101*bump(u,v,.79,.15,.46,.42)+51*bump(u,v,.04,.78,.4,.32);
  h+= (sin(11*u-2*v)+sin(17*u+5*v)*.42+cos(13*v+3*u)*.72+cos(28*u-8*v)*.3+sin(48*u+7*v+cos(v*15))*.16)*(.068*h+4);
  return [x,base-h,h]
 }
 for(let j=0;j<=116;j++){
  const v=j/58-1;
  const pts=Array.from({length:291},(_,i)=>surface((i-145)/143,v));
  ctx.beginPath();ctx.moveTo(pts[0][0],530);
  for(const [x,y] of pts)ctx.lineTo(x,y);
  ctx.lineTo(pts.at(-1)[0],530);
  ctx.fillStyle='#080f15';ctx.fill();
  for(let i=0;i<290;i++){
   const [x,y,h]=pts[i],[a,b]=pts[i+1],e=Math.min(1,i/30,(290-i)/30);
   const light=Math.min(1,.09+.65*h/220+.13*cos(v*10)+.08*sin(x/24)+.14);
   const bright=j%5===0;
   ctx.globalAlpha=e*Math.max(.04,light)*(.71+(bright?.35:0));
   line(x,y,a,b,h>135?'#6dffda':(v>.43?'#3887d8':'#2aead0'),bright?1.05:.67);
   if(i%2===0){
    ctx.globalAlpha=Math.min(.97,e*(light*.92+.1+rand()*.15));
    dot(x,y,.46+light*.53,h>130?'#b6fff0':(v>.35?'#54b2fc':'#46ebce'))
   }
   if(i%3===0&&j>0){
    const [x0,y0]=surface((i-145)/143,v-1/58);
    ctx.globalAlpha=e*.19;line(x,y,x0,y0,'#39d9cd',.5)
   }
  }
  ctx.globalAlpha=1;
 }
 for(let i=0;i<2400;i++){
  const [x,y]=surface(rand()*2-1,rand()*2-1);ctx.globalAlpha=rand()*.65;dot(x,y-rand()**4*96,rand()*.95,'#87ffeb');
 }
 ctx.globalAlpha=1;
 for(const [u,v,d] of [[-.54,.26,78],[.245,-.165,53],[.66,.34,105]]){
  const [x,y]=surface(u,v);line(x,y,x,y-d,'#6ad7c9aa');dot(x,y-d,2,'#a2eae5');point(x,y)
 }
}
function render(){
 const width=Math.min(1800,Math.round(canvas.clientWidth*Math.min(2.25,window.devicePixelRatio||1)));
 if(!width)return;
 canvas.width=width;canvas.height=Math.round(width*520/700);ctx.setTransform(width/700,0,0,width/700,0,0);
 seed=71;field();[mountain,network,inspection][slide]();
}
function network(){
 const nodes=[];
 for(let i=0;i<520;i++){
  const a=rand()*tau,b=Math.acos(2*rand()-1),r=201*pow(rand(),.22);
  nodes.push([350+1.2*r*cos(a)*sin(b),252+r*cos(b),r*sin(a)*sin(b)])
 }
 nodes.sort((a,b)=>a[2]-b[2]);
 for(let i=0;i<nodes.length;i++){
  const [x,y,z]=nodes[i];
  for(let j=i+1;j<nodes.length;j++){
   const [u,v,w]=nodes[j];if(w-z>85)break;
   const d=hypot(x-u,y-v,z-w);if(d>85)continue;
   ctx.globalAlpha=(1-d/85)*(.48+.0018*z);
   line(x,y,u,v,z>0?'#62ffd2':'#459fff',.85);
  }
  ctx.globalAlpha=.5+.002*z;
  dot(x,y,1.55+.004*z,z>0?'#8affa8':'#64dbff');
 }
 ctx.globalAlpha=1;
 const path=[[147,277],[234,316],[312,204],[391,262],[476,116],[553,219]];
 path.forEach(([x,y],i)=>{if(i)line(...path[i-1],x,y,'#b8fff0',1.4);point(x,y)})
}
function inspection(){
 const pts=[];
 for(let i=0;i<215;i++) for(let j=0;j<98;j++){
  const a=tau*i/215,b=tau*j/98;
  const r=144+(47+8*cos(12*a))*cos(b);
  const x=r*cos(a),y=r*sin(a),z=55*sin(b)+32*sin(a*3);
  pts.push([350+1.18*x,258+y*.73-z*.68,y*.68+z*.73,cos(b)*sin(a)*.68+sin(b)*.73]);
 }
 pts.sort((a,b)=>a[2]-b[2]);
 for(const [x,y,z,s] of pts){
  ctx.globalAlpha=.21+.7*(z+200)/400;
  dot(x,y,.55+1.22*(s+1)/2,z>0?'#72fada':'#409fea')
 }
 ctx.globalAlpha=1;
 for(const i of [-1,1])for(const j of [-1,1]){
  const x=350+i*270,y=258+j*187;
  line(x,y,x-i*22,y,'#7effda',1.4);line(x,y,x,y-j*22,'#7effda',1.4);
  const a=494+i*34,b=300+j*33;
  line(a,b,a-i*15,b,'#ffda9e',2);line(a,b,a,b-j*15,'#ffda9e',2)
 }
 glow(494,300,48,'#ffb36677');dot(494,300,4,'#ffd0a0')
}
render();
const names=['Coastal weather modeling','Financial graph retrieval','Visual defect detection'];
const targets=['coastal','graph','vision'];
let last=canvas.clientWidth;
if('ResizeObserver' in window)new ResizeObserver(()=>{
 if(last!==canvas.clientWidth){last=canvas.clientWidth;render()}
}).observe(canvas);
const label=document.querySelector('#feature');
document.querySelectorAll('[data-step]').forEach(button=>button.addEventListener('click',()=>{
 slide=(slide+Number(button.dataset.step)+3)%3;
 label.href='#'+targets[slide];
 label.querySelector('span').textContent=names[slide];
 document.querySelector('#number').textContent='0'+(slide+1);
 render()
}));
label.addEventListener('click',()=>{
 const target=document.getElementById(targets[slide]);
 if(target.tagName==='DETAILS')target.open=true
});
})();
