// A small 3D scene rendered with a pinhole camera. Petals are curved meshes,
// rotated around all three axes and shaded on both sides in warm light.
(() => {
  const canvas = document.getElementById('garden'), context = canvas.getContext('2d');
  if (!context) return;
  const art = document.getElementById('paintings');
  const motion = document.getElementById('motion');
  const sin = Math.sin, cos = Math.cos, pi = Math.PI, rand = Math.random;
  let w,h,f,frame=0,time=0,prev=0,turn=0,turnTarget=0;
  let tx=0,ty=0,camX=0,camY=0;
  const mesh=[];
  // A cupped, tapered petal with a slightly pleated top edge.
  for (let i=0;i<=8;i++){
    const v=i/8, row=[];
    for(let j=0;j<=4;j++){
      const u=(j-2)/2;
      row.push([u*Math.pow(Math.max(0,sin(pi*v)),.58)*(.47+.37*v),
        2*v-1-.06*cos(u*5)*v*v, .4*u*u*sin(pi*v)+.44*v*v-.23*v]);
    }
    mesh.push(row);
  }
  const motes=Array.from({length:135},()=>({
    x:rand()*1.3-.15, y:rand()*1.3-.15, z:.65+rand()*2.4, s:rand()*pi*2, r:.45+rand()*1.5
  }));
  const petals=Array.from({length:14},(_,i)=>({
    x:rand()*1.3-.15, y:rand()*1.3-.15,z:.72+rand()*1.45, s:rand()*pi*2,
    v: .012+rand()*.023, size: .58+rand()*.72, rose:i%3===0
  })).sort((a,b)=>b.z-a.z);
  function resize(){
    const pixel=Math.min(window.devicePixelRatio||1,1.75);
    w=canvas.clientWidth;h=canvas.clientHeight;f=Math.max(320,h*.96);
    canvas.width=Math.round(pixel*w);canvas.height=Math.round(pixel*h);
    context.setTransform(pixel,0,0,pixel,0,0);
  }
  const unit=(a,b,c)=>{
    const len = Math.hypot(a,b,c)||1;
    return [a/len,b/len,c/len];
  };
  function renderPetal(p,x,y,opacity){
    const t=time+p.s;
    const a=sin(t*.92)*1.6+.5, b=t*.53+.9*sin(t*.9), c=t*.47+turn*.23;
    const ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b),cc=cos(c),sc=sin(c);
    const depth=f*p.z,scale=p.size*Math.max(5, Math.min(12,w*.0072));
    const points=mesh.map(row=>row.map(([u,v,r])=>{
      const vy=v*ca-r*sa, vz=r*ca+v*sa, vx=u*cb+vz*sb;
      const z=depth+(vz*cb-u*sb)*scale, k=f/z;
      return [w*.5+(x+(vx*cc-vy*sc)*scale)*k,h*.5+(y+(vy*cc+vx*sc)*scale)*k,z];
    }));
    const faces=[];
    for(let i=0;i<8;i++)for(let j=0;j<4;j++){
      const a=points[i][j],b=points[i][j+1],c=points[i+1][j+1],d=points[i+1][j];
      const l=a.map((val,i)=>c[i]-val),m=b.map((val,i)=>d[i]-val);
      const n=unit(l[1]*m[2]-l[2]*m[1],l[2]*m[0]-l[0]*m[2],l[0]*m[1]-l[1]*m[0]);
      const light=Math.abs(n[0]*.5-n[1]*.6+n[2]*.62);
      faces.push({quad:[a,b,c,d],z:a[2]+b[2]+c[2]+d[2],light:light*.83+i*.022});
    }
    context.globalAlpha=opacity;
    context.lineWidth=.65;
    for(const face of faces.sort((a,b)=>b.z-a.z)){
      const l=face.light;
      context.fillStyle=context.strokeStyle=p.rose ?
        'hsl('+(351+20*l)+' 83% '+(39+44*l)+'%)':'hsl('+(16+24*l)+' 96% '+(36+32*l)+'%)';
      context.beginPath();
      face.quad.forEach(p=>context.lineTo(p[0],p[1]));
      context.closePath();context.fill();context.stroke();
    }
  }
  function draw(now){
    if(now-prev<1000/32){frame=requestAnimationFrame(draw);return;}
    const dt=Math.min(.065,(now-prev)/1000);
    prev=now;time+=dt;
    turnTarget*=Math.exp(-2.1*dt);
    turn+=(turnTarget-turn)*(1-Math.exp(-5*dt));
    camX+=(tx-camX)*dt*2.6;camY+=(ty-camY)*dt*2.6;
    art.style.setProperty('--px',(-camX*6-turn*4)+'px');
    art.style.setProperty('--py',-camY*5+'px');
    context.clearRect(0,0,w,h);
    context.globalCompositeOperation='lighter';
    for (const p of motes){
      p.y-=dt*.009/p.z;
      if(p.y<-.15)p.y=1.15;
      const x=p.x*w+(sin(time*.45+p.s)*14-camX*25-turn*16)/p.z;
      const y=p.y*h+(cos(time*.23+p.s)*9-camY*25)/p.z, r=p.r/p.z;
      context.globalAlpha=(.48+.38*sin(time*1.2+p.s*3))*(x<w*.52 && y>h*.25 && y<h*.75?.38:1);
      const glow=context.createRadialGradient(x,y,0,x,y,r*6);
      glow.addColorStop(0,'#ffefac');glow.addColorStop(.13,'#ffd074');glow.addColorStop(.29,'#ffa13347');glow.addColorStop(1,'#ff871000');
      context.fillStyle=glow;context.fillRect(x-r*6,y-r*6,r*12,r*12);
    }
    context.globalCompositeOperation='source-over';
    for(const p of petals){
      p.y+=p.v*dt;
      p.x-=dt*(.010+.014*sin(p.s+.73*time)+.095*turn)/p.z;
      if(p.x<-.15)p.x+=1.3;
      if(p.x>1.15)p.x-=1.3;
      if(p.y>1.15){p.y=-.15;p.x=rand()*1.2;}
      const x=(p.x-.5)*w*p.z+cos(time*.55+p.s)*22-camX*44;
      const y=(p.y-.5)*h*p.z+sin(time*.67+p.s)*17-camY*38;
      const overText=w>h ? x<w*.07 && Math.abs(y)<h*.3 : y>0;
      renderPetal(p,x,y,overText?.14:Math.min(.94,1.08/p.z));
    }
    frame=requestAnimationFrame(draw);
  }
  function start(){
    cancelAnimationFrame(frame);
    if(!motion.checked || document.hidden) {
      context.clearRect(0,0,w,h);
      art.style.removeProperty('--px');art.style.removeProperty('--py');
      return;
    }
    prev=performance.now();
    frame=requestAnimationFrame(draw);
  }
  addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;},{passive:true});
  addEventListener('pageturn',e=>{turnTarget=e.detail;});
  addEventListener('resize',resize);
  addEventListener('motionchange',start);
  document.addEventListener('visibilitychange',start);
  resize();start();
})();
