// A torus knot sampled as a lattice. Only redraw when the display size changes.
(() => {
  const canvas = document.getElementById('mesh');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const tau = 2 * Math.PI, {cos, sin} = Math;
  function center(t) {
    return [sin(t) + 2*sin(2*t), cos(t) - 2*cos(2*t), -1.12*sin(3*t)];
  }
  function cross(a,b) {
    return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  }
  function unit(v) {
    const length = Math.hypot(...v);
    return v.map(x => x/length);
  }
  function rotate([x,y,z]) {
    const a = .23, b = -.23, c = .38;
    const ty = y*cos(a)-z*sin(a), tz = y*sin(a)+z*cos(a);
    const tx = x*cos(b)+tz*sin(b);
    return [tx*cos(c)-ty*sin(c),tx*sin(c)+ty*cos(c),-x*sin(b)+tz*cos(b)];
  }
  const slices = 244, rails = 60;
  const lattice = [];
  for (let i=0; i<slices; i++) {
    const t = tau*i/slices;
    const p = center(t);
    const v = unit([cos(t)+4*cos(2*t),-sin(t)+4*sin(2*t),-3.36*cos(3*t)]);
    const n = unit(cross(v,[0,0,1])), m = cross(n,v);
    const section = [];
    for (let j=0; j<rails; j++) {
      const angle = tau*j/rails + t*2;
      const r = .78 + .13*sin(3*t + .4) + .06*cos(3*angle+t);
      const normal = n.map((x,k) => cos(angle)*x + sin(angle)*m[k]);
      const [x,y,z] = rotate(p.map((x,k) => x + r*normal[k]));
      const facing = rotate(normal)[2];
      section.push({x,y,z,facing});
    }
    lattice.push(section);
  }
  const quads=[];
  for (let i=0;i<slices;i++) for (let j=0;j<rails;j++) {
    const here = lattice[i], next = lattice[(i+1)%slices], k=(j+1)%rails;
    const corners=[here[j],next[j],next[k],here[k]];
    const facing=corners.reduce((s,p)=>s+p.facing,0)/4;
    if (facing < -.02) continue;
    const z=corners.reduce((s,p)=>s+p.z,0)/4;
    quads.push({corners, z, facing, i,j});
  }
  quads.sort((a,b)=>a.z-b.z);
  const xs=lattice.flat().map(p=>p.x), ys=lattice.flat().map(p=>p.y);
  const left=Math.min(...xs), top=Math.min(...ys);
  const w=Math.max(...xs)-left, h=Math.max(...ys)-top;
  const scale=448/Math.max(w,h);
  function draw() {
    const size=Math.min(1600,Math.round(canvas.clientWidth*Math.max(2,window.devicePixelRatio)));
    if (!size || canvas.width===size) return;
    canvas.width = canvas.height = size;
    const px=size/500;
    ctx.setTransform(px,0,0,px,0,0);
    ctx.translate(250-(left+w/2)*scale,250-(top+h/2)*scale);
    ctx.lineJoin='round';
    for (const {corners,z,facing,i,j} of quads) {
      const [a,b,c,d]=corners;
      const shine=(1-Math.max(0,facing))**1.35;
      const depth=Math.max(0,Math.min(1,(z+1.8)/4.3));
      const light=.20+.62*depth + shine*.17;
      const color=`rgb(${24+66*light} ${89+154*light} 255)`;
      ctx.beginPath();
      ctx.moveTo(a.x*scale,a.y*scale);
      ctx.lineTo(b.x*scale,b.y*scale);
      ctx.lineTo(c.x*scale,c.y*scale);
      ctx.lineTo(d.x*scale,d.y*scale);
      ctx.closePath();
      ctx.globalAlpha=1;
      ctx.strokeStyle=ctx.fillStyle=`rgb(10 ${24+21*depth} ${45+34*depth})`;
      ctx.lineWidth=.68;
      ctx.fill();ctx.stroke();
      ctx.globalAlpha=.20+depth*.23;
      ctx.lineWidth=.5;
      ctx.strokeStyle=color;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(a.x*scale,a.y*scale);
      ctx.lineTo(b.x*scale,b.y*scale);
      ctx.globalAlpha=light*.73;
      ctx.lineWidth=.58;
      ctx.stroke();
      ctx.beginPath();
      ctx.fillStyle=color;
      ctx.globalAlpha=Math.min(1,light*1.22);
      ctx.arc(a.x*scale,a.y*scale,.52+.54*depth,0,tau);
      ctx.fill();
    }
  }
  draw();
  if ('ResizeObserver' in window) new ResizeObserver(draw).observe(canvas);
})();
