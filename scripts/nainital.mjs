// Fetch once at build time. Never send visitor locations or request external map tiles in the browser.
import {gunzipSync} from 'node:zlib';
import {writeFile, readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

const anchor = [29.3856, 79.4592];
const project = ({lat,lon}) => [Math.round((lon-anchor[1])*97080),Math.round((anchor[0]-lat)*110850)];
const output = new URL('../assets/nainital-map.js',import.meta.url);
async function load(url) {
  const response = await fetch(url,{signal:AbortSignal.timeout(18000),headers:{'User-Agent':'VaibhavBodana-NainiLake/1.0 (https://vaibhavbodana.com)'}});
  if(!response.ok) throw Error('HTTP '+response.status);
  return response;
}
export function terrain(bytes){
  const tile = gunzipSync(bytes);
  const n = Math.sqrt(tile.length/2);
  if(n!==3601 && n!==1201) throw Error('Unexpected HGT tile');
  const heights=[];
  for(let z=-3600;z<=3600;z+=30){
    const row = Math.round((30-anchor[0]+z/110850)*(n-1));
    for(let x=-3600;x<=3600;x+=30){
      const col = Math.round((anchor[1]-79+x/97080)*(n-1));
      const h=tile.readInt16BE(2*(row*n+col));
      if(h<100||h>3500)throw Error('Missing elevation');
      heights.push(h);
    }
  }
  if(Math.abs(heights[29040]-1938)>80)throw Error('Unexpected lake level');
  return heights;
}
// Align roofs with each footprint, including buildings at an angle to Mall Road.
function building(pts,levels){
  let box,area=Infinity;
  for(let i=1;i<pts.length;i++){
    const dx=pts[i][0]-pts[i-1][0],dz=pts[i][1]-pts[i-1][1];
    const length=Math.hypot(dx,dz);
    if(length<1)continue;
    const c=dx/length,s=dz/length;
    let lo=Infinity,hi=-Infinity,bottom=Infinity,top=-Infinity;
    for(const [x,z] of pts){
      const u=x*c+z*s,v=z*c-x*s;
      lo=Math.min(lo,u);hi=Math.max(hi,u);
      bottom=Math.min(bottom,v);top=Math.max(top,v);
    }
    const w=hi-lo,d=top-bottom;
    if(w*d>=area)continue;
    const u=(hi+lo)/2,v=(top+bottom)/2;
    area=w*d;
    box=[Math.round(u*c-v*s),Math.round(u*s+v*c),Math.round(w),Math.round(d),
      parseInt(levels,10)||0,Math.round(Math.atan2(s,c)*1000)/1000];
  }
  if(box && Math.min(box[2],box[3])>=3 && Math.max(box[2],box[3])<=100)return box;
}
export function geography(data){
  const ways=data.elements.filter(e=>e.type==='way'&&e.geometry?.length>=2);
  const ring=ways.find(e=>e.id===82889387)?.geometry.map(project);
  if(!ring||ring.length<10||ring.some(([x,z])=>!(Math.hypot(x,z)<=1100))||
      ring[0][0]!==ring.at(-1)[0]||ring[0][1]!==ring.at(-1)[1])throw Error('Missing Naini Lake way');
  const area=Math.abs(ring.slice(1).reduce((a,[x,z],i)=>a+ring[i][0]*z-ring[i][1]*x,0))/2;
  if(area<385000||area>560000)throw Error('Check the lake boundary');
  const houses=[],roads=[];
  for(const {tags={},geometry} of ways){
    const pts=geometry.map(project);
    if(pts.some(([x,z])=>!(Math.hypot(x,z)<4400)))continue;
    if(tags.highway){roads.push(pts);continue;}
    if(!tags.building||pts.length<4||pts.length>500)continue;
    const house=building(pts,tags['building:levels']);
    if(house)houses.push(house);
  }
  return {ring,houses,roads};
}
async function fetchMap(query,map){
  try{
    const data=await (await load('https://overpass-api.de/api/interpreter?data='+encodeURIComponent(query))).json();
    if(data.remark)throw Error(data.remark);
    Object.assign(map,geography(data));
  }catch(error){
    if(map.ring)throw error;
    console.warn('Nainital: trying just the lake boundary after Overpass failed:',error.message);
    const {elements}=await (await load('https://api.openstreetmap.org/api/0.6/way/82889387/full.json')).json();
    const nodes=new Map(elements.filter(e=>e.type==='node').map(n=>[n.id,n]));
    const way=elements.find(e=>e.type==='way'&&e.id===82889387);
    map.ring=geography({elements:[{...way,geometry:way.nodes.map(id=>nodes.get(id))}]}).ring;
  }
}
async function build(){
  let map={};
  const prefix='window.NainiMap=';
  try{map=JSON.parse((await readFile(output,'utf8')).slice(prefix.length).trim().replace(/;$/,''));}catch{}
  const query='[out:json][timeout:14];(way(82889387);way["building"](29.373,79.442,29.402,79.479);way["highway"~"^(primary|secondary|tertiary|residential|unclassified|service)$"](29.373,79.442,29.402,79.479););out geom;';
  const jobs=await Promise.allSettled([
    load('https://s3.amazonaws.com/elevation-tiles-prod/skadi/N29/N29E079.hgt.gz').then(r=>r.arrayBuffer()).then(buf=>map.heights=terrain(Buffer.from(buf))),
    fetchMap(query,map)
  ]);
  for(const [i,job] of jobs.entries()) if(job.status==='rejected')console.warn('Nainital',i?'OpenStreetMap':'elevation',job.reason.message,'using local data');
  if(jobs.some(j=>j.status==='fulfilled'))await writeFile(output,prefix+JSON.stringify(map)+';\n');
  console.log('Nainital map:',map.heights?.length||0,'height samples,',map.ring?.length||0,'shore points,',map.houses?.length||0,'mapped structures');
}
if(process.argv[1]===fileURLToPath(import.meta.url)) await build();
