// Naini Lake, Uttarakhand. Local ENU metres with south-positive Z from 29.3856 N, 79.4592 E.
// See scripts/nainital.mjs and NAINITAL.md for projection, sources and offline approximations.
(() => {
  'use strict';
  const {sin,cos,atan2,sqrt,abs,min,max,PI,hypot,floor}=Math;
  const clamp=(n,a=0,b=1)=>min(b,max(a,n));
  const lerp=(a,b,t)=>a+(b-a)*t;
  const smooth=(a,b,x)=>{let f=clamp((x-a)/(b-a));return f*f*(3-2*f);};
  const fallbackRing=
[[-315,-607],[-286,-616],[-219,-597],[-171,-557],[-95,-486],[-47,-456],[-18,-458],[33,-357],[90,-295],[131,-233],[161,-160],[211,-100],[234,-11],[273,78],[287,140],[321,229],[344,390],[363,476],[385,518],[379,603],[354,664],[322,704],[157,720],[58,704],[17,667],[-13,605],[6,545],[44,493],[76,405],[97,334],[70,273],[14,211],[-6,158],[-95,53],[-175,5],[-212,-39],[-265,-46],[-317,-114],[-379,-188],[-421,-314],[-457,-375],[-450,-410],[-384,-462],[-361,-522],[-336,-568]]
  const map=window.NainiMap||{};
  let seed=12839;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const pick=a=>a[floor(rand()*a.length)];
  const rgb=c=>[(c>>16)/255,(c>>8&255)/255,(c&255)/255];
  const tint=(c,f)=>c.map(v=>v*f);
  const shore=map.ring||fallbackRing;
  function edges(points){
    const lines=[];
    for(let i=0;i<points.length;i++){
      const [x,z]=points[i], [a,b]=points[(i+1)%points.length];
      if(a!==x||z!==b)lines.push([x,z,a-x,b-z,1/((a-x)**2+(b-z)**2)]);
    }
    return lines;
  }
  const banks=edges(shore);
  function distance(x,z){
    let d=1e12,inside=false;
    for(let i=0;i<banks.length;i++){
      const e=banks[i],u=x-e[0],v=z-e[1];
      if((v>0)!==(v>e[3]) && u<e[2]*v/e[3])inside=!inside;
      const t=clamp((u*e[2]+v*e[3])*e[4]);
      d=min(d,(u-t*e[2])**2+(v-t*e[3])**2);
    }
    return (inside?-1:1)*sqrt(d);
  }
  function noise(x,z){
    return .46*sin(x*.87+sin(z*1.32))+.31*cos(z*1.54-x*.39)+.23*sin(3.7*x+z*1.94);
  }
  function dem(x,z){
    const u=clamp(x/30+120,0,239.999),v=clamp(z/30+120,0,239.999);
    const i=floor(u)+241*floor(v),t=u%1,H=map.heights;
    return lerp(lerp(H[i],H[i+1],t),lerp(H[i+241],H[i+242],t),v%1)-H[29040];
  }
  function height(x,z,d=distance(x,z)){
    if(d<0)return max(-15,d*.6);
    // The Mallital flats and the Tallital outflow interrupt the steep-sided basin.
    const nw=smooth(300,600,-z)*smooth(700,150,abs(x+.66*(-z)));
    const south=smooth(480,735,z)*smooth(540,65,abs(x-220));
    const ridge=noise(.006*x,.006*z);
    const near=d*(.48+.12*ridge-.36*nw-.46*south);
    const hills= (375+120*ridge+80*noise(.002*x,.002*z))*(1-.7*south);
    let h=lerp(near,hills,smooth(480,1220,d));
    if(map.heights) h=lerp(h,max(.6,dem(x,z)),smooth(12,100,d)*smooth(3590,3040,max(abs(x),abs(z))));
    return 1.1+max(0,h+min(7,d*.03)*noise(.05*x,.05*z))*smooth(9,52,d);
  }
  // Each mesh is drawn once per surface type using per-instance transforms and tints.
  function model(){
    const v=[];
    const tri=(a,b,c,shade=1,uv=[[0,0],[1,0],[1,1]],normal=null)=>{
      let u=b.map((x,i)=>x-a[i]),w=c.map((x,i)=>x-a[i]);
      const n=normal||[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];
      const l=hypot(...n)||1;
      [a,b,c].forEach((p,i)=>v.push(...p,n[0]/l,n[1]/l,n[2]/l,...uv[i],shade));
    };
    function quad(a,b,c,d,s=1){
      tri(a,b,c,s);tri(c,d,a,s,[[1,1],[0,1],[0,0]]);
    }
    function prism(a,b,y,h,N,shade=1,phase=0){
      const pt=(i,r,Y)=>[sin(i*2*PI/N+phase)*r,Y,cos(i*2*PI/N+phase)*r];
      for(let i=0;i<N;i++){
        const p=pt(i,a,y),q=pt(i+1,a,y),r=pt(i+1,b,y+h),s=pt(i,b,y+h);
        if(b)quad(p,q,r,s,shade);else tri(p,q,s,shade);
        if(b)tri([0,y+h,0],s,r,shade);
      }
    }
    return {v,tri,quad,prism};
  }
  function makeWorld(){
    seed=12839;
    const groups=[];
    const batch=(mesh,kind)=>{
      const instances=[];
      groups.push({kind,mesh:mesh.v,instances});
      return (x,y,z,w,h,d,a,c,aux=0)=>instances.push(x,y,z,w,h,d,a,...c,aux);
    };
    const ground=model(),cube=model(),roof=model(),tree=model(),spike=model(),round=model();
    cube.prism(Math.SQRT1_2,Math.SQRT1_2,0,1,4,1,PI/4);
    roof.prism(.77,.26,0,1,4,1,PI/4);
    spike.prism(.55,0,0,1,8);
    round.prism(.5,.5,0,1,8);
    // Broken tiers give cedar crowns an irregular, light-transmitting silhouette.
    for(let j=0;j<4;j++){
      const N=6,branch=i=>{const a=2*PI*i/N+j*2.3,r=(.46-.084*j)*(1+.14*sin(i*31+j));return [sin(a)*r,.09+j*.207+.078*sin(i*47+j),cos(a)*r];};
      for(let i=0;i<N;i++)tree.tri(branch(i),branch((i+1)%N),[.026*sin(j),.58+j*.14,0],.7+j*.12);
    }
    const terrain=batch(ground,0),block=batch(cube,1),house=batch(cube,2),cap=batch(roof,3),fir=batch(tree,4);
    const cone=batch(spike,1),pole=batch(round,1);
    terrain(0,0,0,1,1,1,0,[1,1,1]);
    const grid=[];
    for(let i=-112;i<=112;i++){
      const a=abs(i);
      grid.push(Math.sign(i)*(a<=54?a*16:864+22*(a-54)+.68*(a-54)**2));
    }
    const heights=grid.map(z=>grid.map(x=>height(x,z)));
    for(let j=1;j<grid.length;j++)for(let i=1;i<grid.length;i++){
      const pt=(a,b)=>[grid[a],heights[b][a],grid[b]];
      const a=pt(i-1,j-1),b=pt(i-1,j),c=pt(i,j),d=pt(i,j-1);
      if(a[1]+b[1]+c[1]+d[1]>-59){
        ground.tri(a,b,c);ground.tri(a,c,d);
      }
    }
    const wall=rgb(0x9b8268),asphalt=rgb(0x8f897b),cream=rgb(0xffe4b1),wood=rgb(0x875032),metal=rgb(0x413935);
    function road(x,z,a,b,w,y,thick,col){
      const len=hypot(b-z,a-x);
      if(len>.01)block((x+a)/2,y-thick,(z+b)/2,len+.5,thick,w,atan2(b-z,a-x),col);
    }
    function lodge(x,z,w,d,h,angle){
      const h0=height(x,z);
      const walls=tint(rgb(pick([0xfbe9c7,0xfdf2da,0xd39472,0xffcc8a,0xd5d6cd,0xe7d7ae,0xe9ad93])),.83+rand()*.19);
      const tiles=rgb(pick([0xa2412e,0x8f453d,0x557b74,0x244c51,0x477b7c,0x434f55,0x657877,0xa64c31]));
      const plinth=min(10,w*.4);
      block(x,h0-plinth,z,w,plinth,d,angle,wall);
      house(x,h0,z,w,h,d,angle,walls,rand());
      cap(x,h0+h,z,w,min(w,d)*.28,d,angle,tiles);
      if(rand()<.19)block(x,h0+h,z,w*.18,3.8,d*.19,angle,tiles);
    }
    const mapped=map.houses?.length>60, built=new Set();
    const cell=(x,z)=>floor(x/10)*1000+floor(z/10);
    if(mapped)for(const [x,z,w,d,n,angle=0] of map.houses){
      if(distance(x,z)<=9)continue;
      lodge(x,z,.94*w,.94*d,n?clamp(n,1,6)*3.5:6+rand()*8,angle);
      const r=hypot(w,d)*.5+5;
      for(let u=-r;u<=r;u+=8)for(let v=-r;v<=r;v+=8)built.add(cell(x+u,z+v));
    }
    if(map.roads)for(const line of map.roads){
      for(let i=1;i<line.length;i++){
        const [x,z]=line[i-1],[a,b]=line[i],L=hypot(a-x,b-z);
        if(L>280)continue;
        for(let k=0;k<L;k+=6){
          const u=k/L,v=min(1,(k+6)/L),X=lerp(x,a,u),Z=lerp(z,b,u);
          if(distance(X,Z)>12){
            road(X,Z,lerp(x,a,v),lerp(z,b,v),4,height(X,Z)+.7,2.5,asphalt);
            built.add(cell(X,Z));
          }
        }
      }
    }
    // Continuous embankment, quiet west trail and the built-up Mall Road promenade.
    let walk=0,lamp=0,facade=0;
    const sign=Math.sign(banks.reduce((s,[x,z,u,v])=>s+x*v-z*u,0));
    for(const [x,z,u,v] of banks){
      const len=hypot(u,v),nx=sign*v/len,nz=-sign*u/len;
      const east=nx>.08&&nz<.32,flat=z>620||z< -550;
      const w=east||flat?10:4;
      road(x,z,x+u,z+v,1.35,1.6,5,wall);
      road(x+nx*w*.45,z+nz*w*.45,x+u+nx*w*.45,z+v+nz*w*.45,w,1.52,3,asphalt);
      road(x,z,x+u,z+v,.24,2.53,.16,metal);
      for(let k=0;k<len;k+=4){
        const a=x+k*u/len,b=z+k*v/len;
        block(a,1.45,b,.16,1.17,.16,0,metal);
        if(walk+k>lamp){
          lamp=walk+k+23;
          pole(a+nx,1.45,b+nz,.14,4.4,.14,0,metal);
          block(a+nx,5.6,b+nz,.5,.69,.5,0,cream,3);
        }
        if(walk+k>facade&&(east||flat)&&(!mapped||!built.has(cell(a+nx*18,b+nz*18)))){
          facade=walk+k+14+rand()*11;
          const ax=a+nx*18,bz=b+nz*18;
          if(distance(ax,bz)>12&&rand()<.83)lodge(ax,bz,11+rand()*8,10+rand()*3,7+rand()*10,atan2(v,u));
        }
      }
      walk+=len;
    }
    // Forest and hillside neighbourhoods thin out at the ridges, especially above Thandi Sadak.
    const occupied=new Set();
    for(let j=0;j<25500;j++){
      const x=(rand()-.5)*4200,z=(rand()-.5)*3900;
      if(built.has(cell(x,z)))continue;
      const d=distance(x,z);if(d<17||hypot(x+458,z+394)<68)continue;
      const y=height(x,z,d);
      const density=clamp(.71+noise(x*.009,z*.009)*.59);
      const town=(x>z*.62+60||z< -526||z>630)&&y<315&&d<1130;
      const key=floor(x/20)*1000+floor(z/20);
      if(town&&!mapped&&rand()<.34*density&&!occupied.has(key)&&d>39){
        occupied.add(key);lodge(x,z,10+rand()*10,8+rand()*8,6+rand()*10,rand()*.93-.38);continue;
      }
      if(town&&rand()<.62*density)continue;
      const h=10+rand()*20+(d>500?9:0),w=h*(.45+rand()*.62);
      const col=tint(rgb(pick([0x235538,0x27534a,0x344e31,0x447131,0x768039,0x5f7332,0x385440])),.73+rand()*.6);
      fir(x,y-1.6,z,w,h,w,rand()*6.28,col,rand());
      if(d<200)pole(x,y-2,z,h*.034,h*.44,h*.034,0,wood);
    }
    // Naina Devi precinct, the Flats and the waterfront boat club.
    const closest=(x,z)=>shore.reduce((a,b)=>hypot(a[0]-x,a[1]-z)<hypot(b[0]-x,b[1]-z)?a:b);
    const [tx,tz]=closest(-464,-390);
    block(tx-14,-4,tz-9,41,7,43,.45,wall);
    for(let i=-1;i<=1;i++){
      const x=tx-12+i*10,z=tz-3-i*9,s=i===0?1.3:.85;
      block(x,3,z,9*s,6*s,10*s,.32,cream);
      cap(x,3+6*s,z,11*s,2*s,12*s,.32,rgb(0xaa3522));
      cone(x,3+7.8*s,z,8*s,12*s,8*s,0,rgb(0xe88a43));
      pole(x,3+17*s,z,.24,6,.24,0,cream);
      block(x+1.5,3+17*s+4,z,3,1.6,.15,0,rgb(0xff5818));
    }
    for(const [x,z] of [[-342,-511],[-220,-596],[132,-240],[309,180],[171,715],[341,652]]){
      const [a,b]=closest(x,z),angle=atan2(-b,-a);
      const X=a+cos(angle)*11,Z=b+sin(angle)*11;
      block(X,.38,Z,25,.58,4,angle,wood);
      block(X+cos(angle)*10,.38,Z+sin(angle)*10,4,.58,19,angle,wood);
      for(let j=-1;j<=1;j++)pole(X+cos(angle)*9-sin(angle)*8*j,-1,Z+sin(angle)*9+cos(angle)*8*j,.53,3,.53,0,metal);
    }
    return groups;
  }
  // Painted clinker boats: curved timber hull, bench seats, rower, oars and optional lateen sail.
  function boats(){
    const mesh=model(),{quad,tri}=mesh;
    function box(x,y,z,w,h,d,c){
      const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2,t=y+h;
      quad([l,y,b],[r,y,b],[r,t,b],[l,t,b],c);
      quad([r,y,a],[l,y,a],[l,t,a],[r,t,a],c);
      quad([l,y,a],[l,y,b],[l,t,b],[l,t,a],c);
      quad([r,y,b],[r,y,a],[r,t,a],[r,t,b],c);
      quad([l,t,b],[r,t,b],[r,t,a],[l,t,a],c);
    }
    function limb(a,b,width,c){
      const angle=atan2(b[2]-a[2],b[0]-a[0]);
      const A=[-sin(angle)*width,0,cos(angle)*width],B=[0,width,0];
      const off=(p,u,v)=>p.map((x,i)=>x+A[i]*u+B[i]*v);
      for(const [i,j] of [[1,1],[1,-1],[-1,-1],[-1,1]])
        quad(off(a,i,j),off(b,i,j),off(b,-j,i),off(a,-j,i),c);
    }
    function sphere(x,y,z,w,h,d,c){
      const pt=(i,j)=>[x+w*sin(i*PI/4)*cos(j*PI/4),y+h*sin(j*PI/4),z+d*cos(i*PI/4)*cos(j*PI/4)];
      for(let j=-2;j<2;j++)for(let i=0;i<8;i++)quad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),c);
    }
    const vertex=(i,s,w,h)=>{let t=i/8-1;return [3.45*t,h+.31*t**4,s*w*(1-.959*t*t)];};
    for(let i=0;i<16;i++)for(const s of [-1,1]){
      const panel=(a,b,c,d,k)=>quad(vertex(i,s,a,b),vertex(i+1,s,a,b),vertex(i+1,s,c,d),vertex(i,s,c,d),k);
      panel(.56,-.18,.88,.34,1);panel(.88,.34,.91,.41,2);panel(.91,.41,.94,.5,1);
      panel(.94,.5,.83,.52,3);panel(.83,.52,0,.13,4);
    }
    for(const i of [-1.75,-.15,1.35])box(i,.34,0,.41,.09,1.52-.15*i*i,3);
    for(let n=0;n<2;n++){
      const x=n?-1.56:-.05;
      sphere(x,.78,0,.21,.41,.29,n?7:5);
      sphere(x,1.303,0,.158,.19,.155,6);sphere(x,1.4,0,.166,.137,.17,8);
      for(const s of [-1,1]){
        limb([x,.54,s*.13],[x+.45,.53,s*.16],.10,8);
        limb([x+.45,.53,s*.16],[x+.58,.21,s*.16],.082,8);
        limb([x,1.02,s*.21],[x+.22,.8,s*.34],.074,n?7:5);
        limb([x+.22,.8,s*.34],[x+.45,.79,s*.32],.056,6);
        if(!n){
          limb([.45,.79,s*.26],[-.85,.03,s*2.54],.033,9);
          limb([-.69,.097,s*2.25],[-1.01,-.05,s*2.84],.092,9);
        }
      }
    }
    box(.49,.46,0,.065,6.4,.065,11);
    for(let i=0;i<7;i++){
      const a=i/7,b=(i+1)/7;
      const p=(u,v)=>[.44-(1-v)*u*3.29,1.73+4.92*v+u*.34*(1-v),.51*sin(PI*u)*(1-v)];
      tri(p(a,0),p(b,0),p(a,1),i<2?13:12);
    }
    tri([.55,1.72,0],[2.98,1.01,0],[.55,5.5,0],12);
    const palette=[0xb63e29,0xffa42c,0x247a8c,0x247459,0xe25a26,0x494ba3];
    const fleet=[];
    for(let i=0;i<42;i++){
      let x,z;
      for(let j=0;j<80;j++){
        x=rand()*820-425;z=rand()*1260-580;
        if(distance(x,z)<-54)break;
      }
      if(distance(x,z)<-39)fleet.push([x,z,rand()*6.28,i%7===0,rand()+.6,pick(palette)]);
    }
    // The camera opens above the central basin. Keep the two hero boats off the reading column.
    fleet.push([48,59,.08,false,.5,0xf35428],[78,33,-.53,true,.56,0xd66129],[18,-43,.13,true,.95,0xff9e30]);
    const instances=new Float32Array(fleet.length*11);
    return {kind:5,mesh:mesh.v,instances,update(t){
      fleet.forEach(([x,z,a,sail,speed,col],i)=>{
        const f=t*speed*.084+i*.2,d=(i>=fleet.length-3?5:17)*sin(f);
        const k=sail?1.47:1.17;
        instances.set([x+cos(a)*d,.045+.043*sin(f*20),z+sin(a)*d,k,k,k,a+.09*sin(f*2),...rgb(col),sail?1:0],i*11);
      });
    }};
  }

  const vertex=`#version 300 es
  precision highp float;
  precision highp int;
  layout(location=0) in vec3 point;
  layout(location=1) in vec3 face;
  layout(location=2) in vec2 coord;
  layout(location=3) in float shade;
  layout(location=4) in vec3 offset;
  layout(location=5) in vec3 dimensions;
  layout(location=6) in float angle;
  layout(location=7) in vec3 color;
  layout(location=8) in float param;
  uniform vec3 eye;
  uniform mat3 camera;
  uniform vec2 focal;
  uniform int kind;
  uniform float flip;
  uniform bool depthOnly;
  uniform mat3 lightBasis;
  uniform float clock;
  out vec3 pos,normal,tint,shadow;
  out vec2 uv;
  flat out vec2 code;
  void main(){
    vec3 p=point*dimensions;
    if(kind==5){
      if(shade>=11.&&param<.5){gl_Position=vec4(2,2,2,1);return;}
      if(shade==9.)p.x+=.49*sin(clock*1.42+offset.x*.034)*smoothstep(.32,2.6,abs(point.z));
      p.y+=.024*sin(clock*1.8+offset.z)*p.z;
    }
    float c=cos(angle),s=sin(angle);
    mat2 rot=mat2(c,s,-s,c);
    p.xz=rot*p.xz;
    normal=face/dimensions;normal.xz=rot*normal.xz;
    pos=p+offset;
    uv=coord;
    tint=color*(kind==4?shade:1.);
    code=vec2(shade,param);
    shadow=(lightBasis*pos)/vec3(1460.,1460.,3400.);
    if(depthOnly){gl_Position=vec4(shadow,1);return;}
    vec3 v=camera*(pos*vec3(1,flip,1)-eye);
    gl_Position=vec4(v.xy*focal,v.z*1.0001-.80004,v.z);
  }`;
  const screen=`#version 300 es
  precision highp float;
  precision highp int;
  out vec2 st;
  void main(){
    st=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
    gl_Position=vec4(st*2.-1.,0,1);
  }`;
  const common=`
  precision highp float;
  precision highp int;
  uniform vec3 eye,sun;
  uniform vec2 focal;
  uniform mat3 camera;
  uniform float flip;
  uniform sampler2D grain;
  out vec4 outColor;
  float sat(float x){return clamp(x,0.,1.);}
  float field(vec2 p){return textureLod(grain,p/256.,0.).r;}
  float fbm(vec2 p){
    return .54*field(p)+.27*field(p*2.11)+.13*field(p*4.45)+.06*field(p*9.28);
  }
  vec3 ray(vec2 u){return normalize(transpose(camera)*vec3((2.*u-1.)/focal,1.));}
  const vec3 sunshine=vec3(1.,.64,.305);
  vec3 air(vec3 rd){
    float f=max(0.,dot(rd,sun));
    vec3 horizon=mix(vec3(.92,.68,.42),vec3(1.82,.89,.39),pow(f,6.));
    return mix(horizon,vec3(.129,.353,.535),smoothstep(.01,.65,rd.y))+
      sunshine*(.85*pow(f,35.)+1.43*pow(f,520.)+8.*smoothstep(.99967,.99994,f));
  }
  // Store HDR as a square-root curve in filterable RGBA8 on mobile and desktop.
  vec4 packHDR(vec3 v){return vec4(sqrt(clamp(v/5.,0.,1.)),1.);}
  vec3 hdr(vec4 c){return 5.*c.rgb*c.rgb;}
  `;
  const sky=`#version 300 es
  ${common}
  in vec2 st;
  void main(){
    vec3 rd=ray(st)*vec3(1,flip,1);
    vec3 col=air(rd);
    if(rd.y>.03){
      vec2 p=rd.xz/(rd.y+.08)*vec2(2.8,5.3);
      float cloud=smoothstep(.48,.8,fbm(p))*smoothstep(.03,.25,rd.y);
      col=mix(col,vec3(1.25,.95,.76)+sunshine*pow(sat(dot(rd,sun)),16.),cloud*.79);
    }
    outColor=packHDR(col);
  }`;
  const land=`#version 300 es
  ${common}
  uniform highp sampler2D depthMap;
  uniform int kind;
  in vec3 pos,normal,tint,shadow;
  in vec2 uv;
  flat in vec2 code;
  float visibility(vec3 v){
    vec3 p=.5+.5*v;
    if(max(abs(v.x),abs(v.y))>.995)return 1.;
    vec2 d=1./vec2(textureSize(depthMap,0));
    float s=0.;
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)
      s+=step(p.z-.00037,texture(depthMap,p.xy+vec2(float(i),float(j))*d*1.14).r);
    return s/9.;
  }
  void main(){
    if(pos.y<0.)discard;
    vec3 delta=pos-eye*vec3(1,flip,1);
    vec3 rd=normalize(delta),n=normalize(normal);
    if(dot(n,rd)>0.)n=-n;
    float dist=length(delta),glare=pow(sat(dot(rd,sun)),10.);
    vec3 albedo=tint;
    float rough=.79,emit=0.,ao=.74+.26*sat(n.y),scatter=0.;
    vec2 co=pos.xz+pos.y*vec2(.412,1.41);
    if(kind==0){
      float f=fbm(co*.094),m=fbm(co*1.6);
      albedo=mix(vec3(.089,.186,.126),vec3(.44,.464,.235),f);
      albedo=mix(albedo,vec3(.47,.395,.317),smoothstep(.06,.6,1.-n.y)*.84);
      albedo*=.45+.63*m;ao*=.66+.41*f;
      float bump=field(co*1.5);
      n=normalize(n+.35*vec3(bump-field(co*1.5+vec2(.6,0)),0,bump-field(co*1.5+vec2(0,.6))));
    }else if(kind==1){
      albedo*=.78+.28*field(co*.82);
      if(code.y>2.)emit=2.;
    }else if(kind==2){
      vec2 cell=uv*vec2(5.,3.);
      vec2 f=fract(cell);
      if(abs(n.y)<.6&&f.x>.17&&f.x<.8&&f.y>.19&&f.y<.76){
        albedo=vec3(.16,.23,.265);rough=.14;
        if(field(floor(cell)*3.+code.y*189.)>.61){albedo=vec3(1.,.75,.39);emit=1.26;}
        if(abs(f.x-.48)<.039||abs(f.y-.48)<.038){emit=0.;albedo*=.75;}
      }
      ao*=.62+.38*uv.y;
    }else if(kind==3){
      albedo*=.88+.11*sin(uv.x*125.66);rough=.43;
    }else if(kind==4){
      float f=fbm(co*.98);
      if(f<.275&&dist<820.)discard;
      albedo*=.61+f*.85;
      scatter=.18*pow(sat(dot(rd,sun)),4.)*(.5+f);
      ao*=.67+.35*uv.y;
      n=normalize(n+vec3(f-.5,.32,field(co*.92)-.5));
    }else if(kind==5){
      float k=code.x;
      if(k==2.||k==12.)albedo=vec3(1.,.96,.812);
      if(k==3.||k==9.||k==11.)albedo=vec3(.63,.32,.13);
      if(k==4.)albedo=vec3(.36,.155,.073);
      if(k==5.)albedo=vec3(.985,.715,.25);
      if(k==6.)albedo=vec3(.69,.38,.23);
      if(k==8.)albedo=vec3(.095,.108,.125);
      rough=k>10.?.76:.33;
      if(k>=12.)scatter=.29;
      ao=.72+.28*smoothstep(.0,.8,pos.y);
    }
    albedo=pow(albedo,vec3(2.16));
    float sh=visibility(shadow),nl=sat(dot(n,sun)),nv=max(.03,dot(n,-rd));
    vec3 H=normalize(sun-rd);
    float nh=sat(dot(n,H)),a=rough*rough,k=.125*(rough+1.)*(rough+1.);
    float d=a*a/(3.14159*pow(max(.001,nh*nh*(a*a-1.)+1.),2.));
    float spec=(.035+.965*pow(1.-sat(dot(H,sun)),5.))*d*.25/
      (mix(nv,1.,k)*mix(nl,1.,k));
    vec3 ambient=vec3(.47,.63,.83)*ao*(.55+.45*sat(n.y));
    vec3 col=albedo*(ambient+emit*1.55)+sunshine*(albedo*(nl+scatter)+spec*nl)*sh*2.85;
    col+=vec3(.005,.009,.013);
    float fog=1.-exp(-dist*mix(.00036,.00013,smoothstep(80.,920.,eye.y)));
    vec3 haze=mix(vec3(.239,.342,.415),vec3(.86,.51,.233),glare);
    col=mix(col,haze,fog);
    // Short volume integral through the directional shadow field for sun shafts.
    if(glare>.06&&dist>60.){
      vec3 start=shadow*(1.-min(dist,1200.)/dist);
      float light=0.;
      for(int i=0;i<5;i++){
        vec3 p=mix(start,shadow,(float(i)+.5)/5.)*.5+.5;
        light+=step(p.z,texture(depthMap,p.xy).r);
      }
      col+=sunshine*light*.028*fog*glare;
    }
    outColor=packHDR(col);
  }`;
  const water=`#version 300 es
  ${common}
  in vec2 st;
  uniform sampler2D scene,mirror;
  uniform highp sampler2D depths;
  uniform vec3 drops[5];
  uniform vec4 wakes[3];
  uniform float clock;
  vec2 waves(vec2 p,float t){
    vec2 a=textureLod(grain,(p+vec2(.39,.24)*t)*.009,0.).gb;
    vec2 b=textureLod(grain,(p*vec2(.9,2.1)-vec2(.28,.16)*t)*.017,0.).gb;
    return (a+b-1.)*.066;
  }
  void main(){
    vec3 r=ray(st);
    vec4 sceneColor=texture(scene,st);
    // Depth neighbours near a surface occlude a portion of its ambient light.
    if(r.y>=0.&&eye.y>160.){outColor=sceneColor;return;}
    float t=-eye.y/min(-.00001,r.y);
    float viewDistance=t*(camera*r).z;
    float floorDepth=.40002/(1.00005-texture(depths,st).r);
    if(r.y>=0.||viewDistance>floorDepth+.02||t>2200.){
      vec2 pixel=1./vec2(textureSize(depths,0));
      float occ=0.;
      if(floorDepth<1800.){
        for(int i=0;i<6;i++){
          float a=float(i)*2.39996;
          vec2 delta=pixel*vec2(cos(a),sin(a))*(3.+6.*float(i)/6.);
          float dz=(floorDepth-.40002/(1.00005-texture(depths,st+delta).r))/floorDepth;
          occ+=smoothstep(.002,.017,dz)*(1.-smoothstep(.045,.18,dz));
        }
      }
      outColor=packHDR(hdr(sceneColor)*(1.-.057*occ));return;
    }
    vec2 p=eye.xz+r.xz*t;
    vec2 slope=waves(p,clock)*(1.-.78*smoothstep(45.,600.,t));
    float rings=0.;
    for(int i=0;i<5;i++){
      float age=clock-drops[i].z;
      if(age<0.||age>3.4)continue;
      vec2 v=p-drops[i].xy;
      float l=length(v),u=l-age*3.6;
      float s=sin(u*6.)*exp(-1.35*abs(u)-.73*age);
      rings+=s;slope+=s*v/(l+.2)*.39;
    }
    float foam=0.,contact=0.;
    for(int i=0;i<3;i++){
      vec2 r0=p-wakes[i].xy;
      vec2 dir=wakes[i].zw;
      float along=dot(r0,dir);
      float side=abs(dot(r0,vec2(dir.y,-dir.x)));
      contact=max(contact,1.-smoothstep(.72,1.4,length(vec2(along*.19,side*.69))));
      float s=side-.18*abs(along)-.76;
      float trail=(1.-smoothstep(1.,12.,abs(along)))*exp(-abs(s)*3.);
      foam+=trail*(.057+.045*sin(11.*s-clock*2.));
      slope+=dir.yx*trail*cos(14.*s-clock*1.9)*.089;
    }
    vec3 n=normalize(vec3(slope.x,1,slope.y));
    vec2 q=clamp(st+slope*vec2(.19,.85)*(.82+.36*sin(p.y*2.)),.001,.999);
    vec3 refl=hdr(texture(mirror,q))*.68+
      .16*(hdr(texture(mirror,q+vec2(.001,.002)))+hdr(texture(mirror,q-vec2(.001,.002))));
    float fresnel=.036+.964*pow(1.-sat(dot(-r,n)),5.);
    vec3 body=mix(vec3(.006,.067,.085),vec3(.018,.207,.178),fbm(p*.035));
    float flash=pow(sat(dot(reflect(r,n),sun)),920.)*smoothstep(.1,.96,refl.r);
    float coast=1.-smoothstep(.1,1.7,(floorDepth-viewDistance)*abs(r.y));
    vec3 col=mix(body,refl,.16+.78*fresnel)+sunshine*flash*1.68;
    col*=1.-.42*contact;
    col+=vec3(.22,.31,.27)*(max(0.,rings)+coast*.14)+foam;
    outColor=packHDR(col);
  }`;
  const post=`#version 300 es
  ${common}
  in vec2 st;
  uniform sampler2D sceneImage;
  uniform vec2 velocity;
  void main(){
    vec2 px=1./vec2(textureSize(sceneImage,0));
    vec3 color=hdr(texture(sceneImage,st));
    if(length(velocity)>.00003){
      color=(color*2.+hdr(texture(sceneImage,st+velocity))+hdr(texture(sceneImage,st-velocity)))*.25;
    }
    vec3 bloom=vec3(0.);
    for(int i=0;i<10;i++){
      float a=float(i)*2.39996;
      vec2 off=vec2(cos(a),sin(a))*px*(1.+float(i)*1.55);
      bloom+=max(vec3(0.),hdr(texture(sceneImage,st+off))-.86);
    }
    color=(color+.036*bloom)*vec3(1.06,1.,.96);
    color=mix(vec3(dot(color,vec3(.213,.715,.072))),color,1.12);
    color=max(vec3(.0),color*(1.04-.34*dot(st-.5,st-.5)));
    color=(color*(2.51*color+.03))/(color*(2.43*color+.59)+.14);
    outColor=vec4(pow(clamp(color,0.,1.),vec3(1./2.2)),1);
  }`;
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  function basis(yaw,pitch){
    const s=sin(yaw),c=cos(yaw),v=sin(pitch),u=cos(pitch);
    return [c,s*v,s*u,0,u,-v,s,-c*v,-c*u];
  }
  function create(canvas){
    const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,preserveDrawingBuffer:false});
    if(!gl)return null;
    const shader=(type,src)=>{
      const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
      return s;
    };
    function program(v,f){
      const p=gl.createProgram();
      for(const s of [shader(gl.VERTEX_SHADER,v),shader(gl.FRAGMENT_SHADER,f)]){gl.attachShader(p,s);gl.deleteShader(s);}
      gl.linkProgram(p);
      if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
      const locations=new Map();
      return {p,at(name){if(!locations.has(name))locations.set(name,gl.getUniformLocation(p,name));return locations.get(name);}};
    }
    const depth=program(vertex,'#version 300 es\nprecision highp float;precision highp int;void main(){}');
    const landPass=program(vertex,land),skyPass=program(screen,sky);
    const waterPass=program(screen,water),postPass=program(screen,post);
    function upload({mesh,instances,kind,update}){
      const vao=gl.createVertexArray();gl.bindVertexArray(vao);
      function data(array,dims,loc,instanced){
        const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
        gl.bufferData(gl.ARRAY_BUFFER,array,update&&instanced?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);
        let base=0,stride=4*dims.reduce((a,b)=>a+b,0);
        for(const dim of dims){
          gl.enableVertexAttribArray(loc);
          gl.vertexAttribPointer(loc,dim,gl.FLOAT,false,stride,base);
          if(instanced)gl.vertexAttribDivisor(loc,1);
          base+=4*dim;loc++;
        }
        return buf;
      }
      data(new Float32Array(mesh),[3,3,2,1],0,false);
      const instanceBuf=data(new Float32Array(instances),[3,3,1,3,1],4,true);
      const vertices=mesh.length/9,count=instances.length/11;
      mesh=null;
      if(!update)instances.length=0;
      return {draw(pass,t){
        gl.bindVertexArray(vao);
        if(update){
          update(t);gl.bindBuffer(gl.ARRAY_BUFFER,instanceBuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,instances);
        }
        gl.uniform1i(pass.at('kind'),kind);
        gl.drawArraysInstanced(gl.TRIANGLES,0,vertices,count);
      }};
    }
    const groups=makeWorld(),craft=boats();
    // Draw distant groves at lower density. The tree distribution stays deterministic on resize.
    for(const batch of groups)if(batch.kind===4){
      const a=batch.instances, near=[];
      for(let i=0;i<a.length;i+=11)if((i%3===0)||a[i]*a[i]+a[i+2]*a[i+2]<1500*1500)near.push(...a.slice(i,i+11));
      batch.instances=near;
    }
    const world=groups.map(upload),fleet=upload(craft);
    function texture(w,h,z=false,data=null){
      const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texImage2D(gl.TEXTURE_2D,0,z?gl.DEPTH_COMPONENT24:gl.RGBA8,w,h,0,z?gl.DEPTH_COMPONENT:gl.RGBA,z?gl.UNSIGNED_INT:gl.UNSIGNED_BYTE,data);
      for(const a of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,a,z?gl.NEAREST:gl.LINEAR);
      for(const a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,data?gl.REPEAT:gl.CLAMP_TO_EDGE);
      return tex;
    }
    function target(w,h,mode='both'){
      const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);
      function attach(point,d){
        const tex=texture(w,h,d);
        gl.framebufferTexture2D(gl.FRAMEBUFFER,point,gl.TEXTURE_2D,tex,0);
        return tex;
      }
      const color=mode!=='depth'?attach(gl.COLOR_ATTACHMENT0,false):null;
      const z=mode!=='color'?attach(gl.DEPTH_ATTACHMENT,true):null;
      if(!color){gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);}
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Incomplete lake render target');
      return {w,h,f,z,color,dispose(){gl.deleteFramebuffer(f);if(z)gl.deleteTexture(z);if(color)gl.deleteTexture(color);}};
    }
    // Wrap the height field at the seams before deriving the two normal-map components.
    const pixels=new Uint8Array(256*256*4);
    for(let i=0;i<pixels.length;i+=4)pixels[i]=rand()*256;
    const P=(x,y)=>pixels[4*((x&255)+256*(y&255))];
    for(let x=0;x<256;x++)for(let y=0;y<256;y++){
      const i=4*(x+256*y);
      pixels[i+1]=128+(P(x+1,y)-P(x-1,y))*.49;
      pixels[i+2]=128+(P(x,y+1)-P(x,y-1))*.49;
      pixels[i+3]=255;
    }
    const grain=texture(256,256,false,pixels);
    const small=matchMedia('(max-width: 760px)').matches;
    const shadowSize=small?1024:2048;
    const atlas=target(shadowSize,shadowSize,'depth');
    const sunAngle=-1.142,alt=.331;
    const sun=[sin(sunAngle)*cos(alt),sin(alt),-cos(sunAngle)*cos(alt)];
    const lightBasis=basis(sunAngle+PI,alt);
    const drops=new Float32Array(15).fill(-100),wakes=new Float32Array(12);
    let cam=basis(0,0),eye=[0,0,0],focal=[1,1],clock=0,previous=null,step=0;
    let targets=[],width=0,height=0,base,reflection,combined,reflected,film;
    function use(pass,flip=1){
      gl.useProgram(pass.p);
      gl.uniformMatrix3fv(pass.at('camera'),false,cam);
      gl.uniformMatrix3fv(pass.at('lightBasis'),false,lightBasis);
      gl.uniform3fv(pass.at('sun'),sun);gl.uniform3fv(pass.at('eye'),eye);
      gl.uniform2fv(pass.at('focal'),focal);
      gl.uniform1f(pass.at('clock'),clock);gl.uniform1f(pass.at('flip'),flip);
      gl.uniform1i(pass.at('depthOnly'),pass===depth?1:0);
      bind(pass,'grain',grain,0);
      if(pass===landPass)bind(pass,'depthMap',atlas.z,1);
    }
    function bind(pass,name,tex,n){
      gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(pass.at(name),n);
    }
    function to(dst){
      gl.bindFramebuffer(gl.FRAMEBUFFER,dst?.f||null);
      gl.viewport(0,0,dst?.w||width,dst?.h||height);
    }
    function quad(){
      gl.bindVertexArray(null);gl.disable(gl.DEPTH_TEST);
      gl.drawArrays(gl.TRIANGLES,0,3);
    }
    to(atlas);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
    use(depth);world.forEach(g=>g.draw(depth,0));
    function resize(w,h){
      const scale=min(devicePixelRatio||1,1.65,sqrt((small?970000:1930000)/(w*h)),2600/max(w,h));
      const W=max(1,floor(w*scale)),H=max(1,floor(h*scale));
      if(W===width&&H===height)return;
      targets.forEach(t=>t.dispose());
      canvas.width=width=W;canvas.height=height=H;
      const a=max(1,floor(W*.55)),b=max(1,floor(H*.55));
      targets=[base=target(W,H),reflection=target(a,b),combined=target(W,H),reflected=target(a,b),film=target(W,H,'color')];
      previous=null;
    }
    function scenery(dst,flip){
      to(dst);gl.clear(gl.DEPTH_BUFFER_BIT);
      use(skyPass,flip);quad();
      gl.enable(gl.DEPTH_TEST);use(landPass,flip);
      world.forEach(g=>g.draw(landPass,0));
    }
    function dynamic(src,dst,flip){
      to(dst);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,src.f);
      gl.blitFramebuffer(0,0,dst.w,dst.h,0,0,dst.w,dst.h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);
      gl.enable(gl.DEPTH_TEST);use(landPass,flip);
      fleet.draw(landPass,clock);
    }
    function render(w,h,yaw,tilt,zoom,t,still){
      resize(w,h);clock=t;
      const velocity=[0,0];
      if(!previous||previous[0]!==yaw||previous[1]!==tilt||previous[2]!==zoom){
        if(previous&&!still){
          velocity[0]=clamp((yaw-previous[0])*.123,-.006,.006);
          velocity[1]=clamp((tilt-previous[1])*.123,-.006,.006);
        }
        previous=[yaw,tilt,zoom];
        const high=smooth(.10,1.54,tilt);
        const portrait=smooth(1.25,.66,w/h);
        eye=[(83-7*portrait)*(1-high),12.1+1160*high,(79+6*portrait)*(1-high)];
        cam=basis(yaw,tilt);
        const f=zoom*(1.78-.63*high);
        focal=[f*h/w,f];
        scenery(base,1);scenery(reflection,-1);
      }
      dynamic(base,combined,1);dynamic(reflection,reflected,-1);
      to(film);use(waterPass);
      bind(waterPass,'scene',combined.color,1);bind(waterPass,'mirror',reflected.color,2);
      bind(waterPass,'depths',combined.z,3);
      gl.uniform3fv(waterPass.at('drops[0]'),drops);
      for(let i=0;i<3;i++){
        const k=craft.instances.length-(3-i)*11,a=craft.instances[k+6];
        wakes.set([craft.instances[k],craft.instances[k+2],cos(a),sin(a)],i*4);
      }
      gl.uniform4fv(waterPass.at('wakes[0]'),wakes);quad();
      to(null);use(postPass);bind(postPass,'sceneImage',film.color,1);
      gl.uniform2fv(postPass.at('velocity'),velocity);quad();
    }
    function splash(x,y){
      const dir=[(2*x-1)/focal[0],(1-2*y)/focal[1],1];
      const a=dot(cam.slice(0,3),dir),b=dot(cam.slice(3,6),dir),c=dot(cam.slice(6,9),dir);
      if(b>=0)return false;
      const X=eye[0]-a*eye[1]/b,Z=eye[2]-c*eye[1]/b;
      if(distance(X,Z)>-1)return false;
      drops.set([X,Z,clock],3*(step++%5));return true;
    }
    function projectLandmark(x,z){
      const v=[x-eye[0],2-eye[1],z-eye[2]];
      const screen=i=>cam[i]*v[0]+cam[3+i]*v[1]+cam[6+i]*v[2];
      const depth=screen(2);
      if(depth<.4)return [-1,-1];
      return [.5+.5*screen(0)*focal[0]/depth,.5-.5*screen(1)*focal[1]/depth];
    }
    return {render,splash,projectLandmark,reset(){drops.fill(-100);previous=null;}};
  }
  window.NainiLake={create};
})();
