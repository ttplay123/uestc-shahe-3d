import {along,hall,hallLocal} from './hall.js';
import {spatialIndex} from './solids.js';
import {basis,data,d2} from './places.js';

// One grid for both walks. +x runs toward the track, +z toward the dorms.
export const {center:streetOrigin,az}=data.edits.streetFrame;
export const at=basis(streetOrigin,az);
// [x, z, travel direction] on the two inbound halves of the cross street.
export const bumpLanes=[[124.96,-226.09,1],[144.49,-230.85,-1]];
export const rearOffset=-hallLocal(streetOrigin)[0];
const fixtures=spatialIndex(),traces=spatialIndex();
// The free-walk spawn looks down the aisle from across the plaza.
traces.box(along(hall.exit+11),az,3.4,23);
export const loopBlocked=fixtures.blocked;
const {nodes,edges}=data.network;
for(const [a,b] of edges){
 const p=nodes[a],q=nodes[b];
 traces.box([(p[0]+q[0])/2,(p[1]+q[1])/2],Math.atan2(q[1]-p[1],q[0]-p[0]),d2(p,q)+1.5,1.18)
}
export const rails=[],cycles=[],lamps=[],avenue=[],boards=[],bins=[],hoops=[],bollards=[],mirrors=[];
export const shops=data.edits.sunshineShops.map(b=>{
 const p=data.landmarks[b.id][1],angle=az+Math.PI*.5*b.side,point=basis(p,angle),w=b.width/2;
 const ring=[point(-w,-.895),point(w,-.895),point(w,.895),point(-w,.895),point(-w,-.895)];
 return {...b,name:data.landmarks[b.id][0],p,center:p,az:angle,ring}
});
for(const b of shops)fixtures.box(b.p,b.az,b.width,1.79);
const box=(x,z,w,d)=>fixtures.box(at(x,z),az,w,d);
box(-14.82,.35,16.7,.82);
box(16.11,-17.53,1.19,3.15);
box(17.04,-18.052,.815,2.038);
function rail(x,z,u,v,kind='court'){
 const a=at(x,z),b=at(u,v),length=d2(a,b),center=at((x+u)/2,(z+v)/2),angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
 rails.push({a,b,center,angle,length,kind,x,z,u,v});
 fixtures.box(center,angle,length+.08,kind==='hedge'?.74:.13)
}
// The perimeter is shared with the athletics track (field-plan.js).
// Hedges belong to the street, outside the continuous white railing.
rail(38.29,-135.95,38.29,-30.14,'hedge');
rail(136.12,-210.48,135.93,-167.04,'hedge');
export const garage={x:137.52,z:-139.54,angle:az+Math.PI*1.5};
export const garageAt=basis(at(garage.x,garage.z),garage.angle);
fixtures.box(garageAt(0,-4.29),garage.angle,9.66,9.46);
for(const u of [-4.48,3.19]){
 const p=garageAt(u,1.32);fixtures.disc(p,.32);bollards.push(p)
}
// Midday shade and winter leaf loss differ along the two approaches.
const plant=(x,z,r,h,type)=>{
 const p=at(x,z);
 if(type==='plane'&&x>27&&x<28&&z< -20&&z> -35)return; // keep the market frontage visible
 if(!traces.blocked(p,.53)&&!fixtures.blocked(p,.54))avenue.push([...p,r,h,type])
};
function row(x,z,u,v,n,type,r=3.42,h=11.47){
 for(let i=0;i<n;i++){
   const t=i/(n-1);
   plant(x+(u-x)*t,z+(v-z)*t,r+.24*Math.sin(i*4.1),h+1.29*Math.cos(i*1.39),type)
 }
}
row(130.6,-318,130.65,-300.45,4,'plane');
row(130.37,-288.58,130.34,-241.8,8,'evergreen',3.84,12.85);
row(127.33,-219,127.34,-195.6,4,'evergreen');
row(127.29,-182.61,127.29,-150.6,6,'ginkgo');
row(124,-148.54,39.7,-148.66,14,'evergreen',3.34,11.2);
row(27.27,-136,27.32,-109.5,5,'plane');
row(27.34,-97,27.35,-10.5,13,'plane',4.05,12.87);
row(39.54,-222.82,39.4,-174.25,8,'evergreen',3.97,12.21);
row(39.45,-156.08,39.4,-151.37,2,'plane',2.98,10.76);
row(27.12,-218,27.1,-150.3,10,'evergreen');
row(43.81,-150,117.3,-150,10,'evergreen',2.68,9.88);
row(37.7,-234.25,124,-234.24,13,'evergreen',4.6,13.4);
row(65,-221.13,121,-220.67,8,'evergreen',3.83,12.6);
for(const x of [-31.6,-21.8,-15.1,-8.8,26.4])plant(x,5.96,1.91,8.51,'evergreen');
for(let i=0;i<4;i++)for(let j=0;j<3;j++)plant(109+i*5.74,-302.7-j*6.54,3.39,14.54,'plane');
for(const x of [-111,-100,-90,-79,-57,-42,-27,-5,5.38,15.91,24.34])plant(x,-94.5,4.6,13.16,'plane');
function furnishing(x,z,kind,r=.22){
 const p=at(x,z);
 if(traces.blocked(p,r+.19))return;
 fixtures.disc(p,r);kind.push(p)
}
furnishing(134.09,-320.78,bollards,.37);
furnishing(130.46,-321.52,mirrors,.11);
furnishing(126.81,-222.91,mirrors,.11);
for(const [x,z,yaw] of [[129.17,-301.28,1],[130.53,-266,1],[129.85,-248,1],[128.67,-175,1],[112.3,-137.27,0],[66.2,-137.18,0],[27.72,-87,1],[28.12,-51,1],[38.72,-179,1],[44.9,-233.29,0],[114.77,-233.4,0],[38.43,-214.2,1]]){
 const angle=az+yaw*Math.PI*.5;
 const p=at(x,z);
 if(traces.blocked(p,.95))continue;
 fixtures.box(p,angle,1.84,.6);bins.push({p,angle})
}
for(const [x,z,turn] of [[-21,-77,0],[-27,-77,0]]){
 const p=at(x,z),angle=az+turn*Math.PI*.5;
 if(traces.blocked(p,1.99))continue;
 fixtures.box(p,angle,4.52,.36);boards.push({p,angle})
}
for(const [x,z,u,v,n,turn] of [[130,-315,129.9,-251,4,1],[126.87,-218,126.84,-152.9,4,1],[114,-147,42,-147,4,0],[38.2,-128,38.23,-38,5,1],[27.93,-139,27.92,-221,5,1],[47,-234.6,120,-234.6,4,0],[-113,-96.5,-74,-96.5,3,0],[-56,-96.5,9,-96.5,4,0],[2,5.98,27,5.98,2,0]]){
 for(let i=0;i<n;i++){
   const t=i/(n-1),p=at(x+(u-x)*t,z+(v-z)*t);
   if(traces.blocked(p,.46)||fixtures.blocked(p,.51)||avenue.some(tree=>d2(p,tree)<1.45))continue;
   lamps.push({p,angle:az+turn*Math.PI/2,flag:i%2===0});fixtures.disc(p,.116)
 }
}
function park(x,z,n,turn){
 for(let i=0;i<n;i++){
   const p=at(x+(turn?0:i*.99),z+(turn?i*.99:0)),angle=az+Math.PI/2*(1-turn)+.103*Math.sin(i*3.71);
   if(!traces.blocked(p,1.46)&&!fixtures.blocked(p,1.06)&&!avenue.some(tree=>d2(tree,p)<1.52)){
     const bike={p,az:angle,type:(i+turn*2)%5};cycles.push(bike);fixtures.box(p,angle,1.81,.49,bike)
   }
 }
}
for(const [x,z,n,turn] of [[-44,-86.7,21,0],[-20,-89.12,14,0],[4,-87.27,14,0],[40.84,-134,15,1],[105,-136.955,14,0],[85,-136.955,11,0],[94,-218.55,12,0],[43.49,-187.66,6,1],[117,-234.95,9,0]])park(x,z,n,turn);
export const bus=[102,-231.53];
box(...bus,11.38,2.53);
export const courtLights=[128.65,85.44,42.62];
for(const x of courtLights)fixtures.disc(at(x,-135.35),.092);
export function inLoop(p){
 const [u,z]=hallLocal(p),x=u+rearOffset;
 return x>119&&x<141&&z>-324.8&&z< -136||
   x>19&&x<134&&z>-152&&z< -133||
   x>19&&x<42&&z>-238&&z<10||
   x>30&&x<133&&z>-237&&z< -214||
   x>-139&&x<29&&z>-104.9&&z< -66||
   x>rearOffset-6&&x<27&&z>0&&z<10||
   x>39&&x<120&&z>-136.25&&z< -29.8||
   x>136.4&&x<218.6&&z>-211.6&&z< -165.65||
   x>101&&x<133&&z>-324&&z< -295
}
for(const [sport,[ring]] of data.grounds){
 if(sport!=='basketball')continue;
 const points=ring.slice(1).map((b,i)=>[d2(b,ring[i]),Math.atan2(b[1]-ring[i][1],b[0]-ring[i][0])]);
 const angle=points.sort((a,b)=>b[0]-a[0])[0][1];
 const frame=basis([0,0],angle),coords=ring.map(p=>frame(...p));
 const mid=[0,1].map(i=>(Math.min(...coords.map(a=>a[i]))+Math.max(...coords.map(a=>a[i])))/2);
 for(const s of [-1,1]){
   const p=frame(mid[0]+s*14.84,mid[1]);
   fixtures.box(p,angle,.62,.82);hoops.push(p)
 }
}
