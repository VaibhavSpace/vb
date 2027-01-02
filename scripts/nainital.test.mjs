import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {gzipSync} from 'node:zlib';
import {geography,terrain} from './nainital.mjs';

const source=readFileSync(new URL('../assets/nainital.js',import.meta.url),'utf8');
function scene(map={}){
  const window={NainiMap:map};
  runInNewContext(source.replace('window.NainiLake={create};','window.test={fallbackRing,distance,makeWorld,boats};'),{window});
  return window.test;
}
const toGeo=([x,z])=>({lat:29.3856-z/110850,lon:79.4592+x/97080});
const ring=scene().fallbackRing;
const shore={type:'way',id:82889387,geometry:[...ring,ring[0]].map(toGeo)};
const building={type:'way',tags:{building:'yes','building:levels':'3'},
  geometry:[[500,30],[516,42],[510,50],[494,38],[500,30]].map(toGeo)};
const road={type:'way',tags:{highway:'tertiary'},geometry:[[427,0],[427,63]].map(toGeo)};
test('shore, oriented building and two-point road round trip through local metres',()=>{
  const map=geography({elements:[shore,building,road]});
  assert.deepEqual(map.ring[0],[-315,-607]);
  assert.deepEqual(map.houses[0],[505,40,20,10,3,.644]);
  assert.equal(map.roads[0][1][1],63);
  assert.throws(()=>geography({elements:[{...shore,geometry:shore.geometry.slice(1)}]}));
  assert.throws(()=>geography({elements:[{...shore,geometry:Array(12).fill(toGeo([1,0]))}]}));
});
test('big-endian elevation data is sampled west to east and north to south',()=>{
  const n=1201,tile=Buffer.alloc(2*n*n);
  for(let i=0;i<n*n;i++)tile.writeInt16BE(1938+Math.floor(i/n)-737+(i%n)-551,2*i);
  const grid=terrain(gzipSync(tile));
  assert.equal(grid.length,241*241);
  assert.equal(grid[29040],1938);
  assert.ok(grid[0]<grid[240]&&grid[0]<grid[240*241]);
  assert.throws(()=>terrain(gzipSync(Buffer.alloc(128))));
});
test('both offline and mapped landscapes have finite geometry and floating boats',()=>{
  const map=geography({elements:[shore,road,...Array.from({length:64},(_,i)=>({...building,
    geometry:building.geometry.map(n=>({...n,lat:n.lat+.0002*i}))}))]});
  for(const s of [scene(),scene({...map,heights:Array(241*241).fill(1938)})]){
    assert.ok(s.distance(83,79)<0&&s.distance(1000,0)>0);
    for(const {mesh,instances} of s.makeWorld()){
      assert.ok(mesh.length>0&&mesh.length%27===0&&mesh.every(Number.isFinite));
      assert.ok(instances.length>0&&instances.length%11===0&&instances.every(Number.isFinite));
    }
    const fleet=s.boats();
    for(const time of [0,30,120]){
      fleet.update(time);
      for(let i=0;i<fleet.instances.length;i+=11)
        assert.ok(s.distance(fleet.instances[i],fleet.instances[i+2])<0);
    }
  }
});
