import {along,hall,hallLocal} from './hall.js';
import {spatialIndex} from './solids.js';
import {basis,data,d2} from './places.js';

// One grid for both walks. +x runs toward the track, +z toward the dorms.
export const {center:streetOrigin,az}=data.edits.streetFrame;
export const at=basis(streetOrigin,az);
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
// Openings lead from the south footpath and east walk onto the courts.
for(const [a,b] of [[38.85,76.32],[81.17,107],[110.6,128.35]])rail(a,-136.23,b,-136.23);
for(const [a,b] of [[-136.23,-106.65],[-102.9,-68.37],[-64.25,-29.95]])rail(38.85,a,38.85,b);
rail(38.85,-29.95,100.95,-29.95);
rail(128.35,-136.23,128.35,-128.9);
for(const [a,b] of [[-135.95,-108.1],[-101.58,-69.81],[-62.48,-30.14]])rail(38.29,a,38.29,b,'hedge');
// High mesh around the four pitches. Leave the near gate and each entrance clear.
rail(136.95,-210.6,136.83,-191.28,'mesh');
rail(136.83,-186.59,136.75,-166.81,'mesh');
rail(136.91,-166.81,217.3,-165.64,'mesh');
for(const [a,b] of [[137.03,145.47],[149.05,165.83],[169.46,186.55],[190.12,206.28],[210.08,218]]){
 rail(a,-210.66+(a-137)*.013,b,-210.66+(b-137)*.013,'mesh')
}
rail(136.12,-210.48,136.03,-192.14,'hedge');
rail(136.03,-185.22,135.93,-167.04,'hedge');
rail(218,-209.6,217.33,-165.64,'mesh');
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
row(129,-219,129,-195.6,4,'evergreen');
row(128.94,-182.61,128.88,-150.6,6,'ginkgo');
row(124,-148.54,39.7,-148.66,14,'evergreen',3.34,11.2);
row(27.27,-136,27.32,-109.5,5,'plane');
row(27.34,-97,27.35,-10.5,13,'plane',4.05,12.87);
row(39.54,-222.82,39.4,-151.37,11,'plane',3.97,12.21);
row(27.12,-218,27.1,-150.3,10,'evergreen');
row(34.97,-150,117.3,-150,10,'evergreen',2.68,9.88);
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
for(const [x,z,yaw] of [[129,-298,1],[130.53,-266,1],[129.85,-248,1],[128.67,-175,1],[112.3,-137.27,0],[66.2,-137.18,0],[27.72,-87,1],[28.12,-51,1],[38.72,-179,1],[44.9,-233.29,0],[114.77,-233.4,0],[38.43,-214.2,1]]){
 const angle=az+yaw*Math.PI*.5;
 const p=at(x,z);
 if(traces.blocked(p,.95))continue;
 fixtures.box(p,angle,1.84,.6);bins.push({p,angle})
}
for(const [x,z,turn] of [[39.3,-199,1],[39.3,-203.9,1],[-113,-76,0],[-118,-76,0],[-21,-77,0],[-27,-77,0]]){
 const p=at(x,z),angle=az+turn*Math.PI*.5;
 if(traces.blocked(p,1.99))continue;
 fixtures.box(p,angle,4.52,.36);boards.push({p,angle})
}
for(const [x,z,u,v,n,turn] of [[130,-315,129.9,-240,5,1],[129,-218,128.8,-152.9,4,1],[114,-147,42,-147,4,0],[38.2,-128,38.23,-38,5,1],[27.93,-139,27.92,-221,5,1],[47,-234.6,120,-234.6,4,0],[-113,-96.5,9,-96.5,6,0],[2,5.98,27,5.98,2,0]]){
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
     cycles.push({p,az:angle,type:(i+turn*2)%5});fixtures.box(p,angle,1.81,.49)
   }
 }
}
for(const [x,z,n,turn] of [[-118,-78.89,13,0],[-101,-79.42,10,0],[-44,-86.7,21,0],[-20,-89.12,14,0],[4,-87.27,14,0],[36.8,-134,15,1],[105,-137.34,14,0],[85,-137.56,11,0],[11,6.19,12,0],[94,-216.24,12,0],[43,-191,12,1],[117,-232.85,9,0]])park(x,z,n,turn);
export const bus=[102,-223.28];
box(...bus,11.38,2.53);
export const corridor=[100.91,-212.73],courtLights=[128.65,85.44,42.62];
box(corridor[0],corridor[1]-.67,36.39,1.64);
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
