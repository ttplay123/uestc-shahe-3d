import * as T from 'three';
import {surface} from './xin-ground.js';
import {northSurfaces} from './north-surface-plan.js';
import {trees} from './trees.js';
import {fieldTop,apronC,courtLevel,within as inside,pitchTurf,pitchWalk,frames,exercise,tables,lights} from './field-plan.js';
import {gardenHeight} from './garden-plan.js';
import {carts,laneFootprints,switches} from './lane-plan.js';
import {planters,cycleRow} from './north-land-plan.js';
import {axis,grid,site,span,st,uv} from './north-grid.js';
import {carParks} from './garage-layout.js';
import {gymFace} from './west-layout.js';
import {cycles} from './loop-layout.js';
import {data} from './places.js';

// Use a single shared contact map. It remains stable as the camera
// rounds a corner, even on devices without dynamic shadow maps.
function contact(low){
 const c=document.createElement('canvas').getContext('2d');
 const size=low?1024:1536,span=811,origin=[389,285];
 c.canvas.width=c.canvas.height=size;c.fillStyle='white';c.fillRect(0,0,size,size);
 c.scale(size/span,size/span);c.translate(...origin);
 function mark([x,y],w,d,opacity,az=axis){
   c.save();c.translate(x,y);c.rotate(az);c.scale(w,d);
   const g=c.createRadialGradient(0,0,0,0,0,1);
   g.addColorStop(0,'rgba(0,0,0,'+opacity+')');
   g.addColorStop(.41,'rgba(0,0,0,'+opacity*.67+')');g.addColorStop(1,'#00000000');
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 for(const t of trees){
   const [u,v]=uv(t);if(u< -285||u>350||v< -283||v>395)continue;
   mark(t,t[2]*1.66,t[2]*1.36,.4);mark(t,1.12,1.12,.62)
 }
 for(const {p,az} of [...cycles,...cycleRow])if(p)mark(p,1.24,.47,.68,az);
 for(const f of carts){
   mark(f.at(-.324,0),2.41,1.148,.726,f.az);
   for(const [x,z] of [[-1.578,0],[.473,.521],[.473,-.521]])mark(f.at(x,z),.576,.431,.846,f.az)
 }
 for(const {f,w,d} of [...laneFootprints,...switches])mark(f.center,w*.735+1,d*.736+.86,.661,f.az);
 for(const {f} of lights)mark(f.center,1.4,1.4,.61);
 for(const f of tables)mark(f.center,2.55,1.87,.72);
 for(const {f,w,d} of exercise)mark(f.center,w,d,.57,f.az);
 for(const {f,width,len} of carParks)mark(f.at(0,-len*.39),width,len,.79,f.az);
 for(const f of frames)mark(f.center,23,13,.78,f.az);
 for(const [x,y,w,h] of [[114,165,6.4,17],[129,157,5.71,33],[134,126,13,6],[108,153,10,12],
  [182,126,15,8.24],[58,128,28,5],[91,198,27,5],[21,-82,28,5],[-51,-14,21,3.4]])mark(site(x,y),w,h,.62);
 for(let i=2;i<106;i+=7)mark(st(i,5),8.6,13.7,.81,axis+1.234);
 for(let i=5.5;i<21;i+=4.8)mark(st(i,13.44),6.1,3.95,.51,axis+1.234);
 mark(st(20.6,18.6),3.86,6.38,.38,axis+1.234);
 for(const z of [-54,3.2])mark(gymFace.at(0,z),41,13.8,.71,gymFace.az);
 const tex=new T.CanvasTexture(c.canvas);tex.channel=1;tex.userData={origin,span};return tex
}
const sizes={forecourt:2.4,lawn:1,grass:9.6,slabs:4.8,asphalt:4,garden:2.4,plaza:4.8,concrete:9,brick:3.2};
export function northGround(kit){
 const {scene,low,draw,stone,glowing}=kit,base=grid(0,0),ao=contact(low);
 for(const [kind,parts] of Object.entries(northSurfaces)){
   const k=kind==='inlay'?'slabs':kind==='grass'||kind==='beds'?'lawn':kind==='soil'?'grass':kind;
   const m=surface(scene,parts,k,kind==='forecourt'?grid(128.2,127):base,sizes[k],ao,kind==='garden'||kind==='inlay'?.042+gardenHeight:.042);
   if(kind==='soil')m.material.color.set('#8b7767');
   if(kind==='inlay')m.material.color.set('#d0cfca');
   if(kind==='beds')m.material.color.set('#dbe5c9')
 }
 surface(scene,[[fieldTop],...apronC.map(tri=>[tri])],'concrete',base,9,ao,courtLevel).material.color.set('#c8c6c7');
 // Four pitches share one outer perimeter. The strip behind the
 // benches leads to all four corner gates.
 surface(scene,[[pitchTurf]],'grass',base,9.6,ao,.024).material.color.set('#7cd997');
 surface(scene,[[pitchWalk]],'concrete',base,6,ao,.042,false).material.color.set('#88a5cd');
 const rim=span(pitchWalk.at(-1),pitchWalk[0]);
 draw(rim)(0,0,.025,rim.len,.04,.084,'#dee6ed');
 for(const {center,az} of data.edits.pitches){
   const q=draw({center,az});
   for(let i=-4;i<=4;i++)q(i*4.31,0,.023,4.31,.021,17.71,i%2?'#4d8659':'#548e63')
 }
 for(const p of planters){
   for(let i=0;i<p.length;i++){
     const f=span(p[i],p[(i+1)%p.length]);
     draw(f)(0,0,.092,f.len+.06,.148,.16,'#b0aca3',stone)
   }
 }
 for(const t of trees){
   const [u,v]=uv(t);if(u< -285||u>350||v< -283||v>395)continue;
   if(!northSurfaces.soil.some(([r,...holes])=>inside(t,r)&&holes.every(h=>!inside(t,h))))continue;
   const q=draw({center:t,az:axis});
   for(const s of [-1,1]){
     q(s*.665,0,.066,.076,.048,1.406,'#9b9890',stone);
     q(0,s*.665,.066,1.25,.048,.076,'#9b9890',stone)
   }
   if(u< -47&&v< -98&&u> -73&&v> -123)q(.606,.65,.094,.23,.029,.21,'#f2dbac',glowing)
 }
}
