import * as T from 'three';
import {xinSurfaces} from './xin-surface-plan.js';
import {xin,data,d2,lerpXY} from './places.js';
import {groundPack} from './campus-visibility.js';
import {levelFaces} from './landform.js';
import {lawnFinish} from './lawn-surface.js';
import {pavementMaterial} from './paving.js';
import {lookoutRoads,streetSection,streetRibbon,xinGrove,parkedCars} from './xin-layout.js';
import {xinOpenings} from './kerb-schedule.js';
import {arrows,centerDashes} from './xin-markings.js';

const {frame,gate,home,store,yard,parcel,gardenEdge:edge,guiFront:{facade,hall,roadside}}=xin;
const cream='#f4eedc',yellow='#e1b651';
const {nodes}=data.network;
// A small ambient-occlusion atlas for the residence only. This softens
// the contact under cars and the tree line on mobile without extra meshes.
// Direct sun and building shadows still come from the scene lights.
function canopyShade(){
 const ctx=document.createElement('canvas').getContext('2d');
 const n=512;
 ctx.canvas.width=ctx.canvas.height=n;
 ctx.fillStyle='white';ctx.fillRect(0,0,n,n);
 ctx.scale(2,2);ctx.translate(462,264);
 function shade(x,y,w,r,alpha){
   ctx.save();ctx.translate(x,y);ctx.scale(w,r);
   const fade=ctx.createRadialGradient(0,0,.08,0,0,1);
   fade.addColorStop(0,'rgba(0,0,0,'+alpha+')');
   fade.addColorStop(.62,'rgba(0,0,0,'+alpha*.49+')');fade.addColorStop(1,'rgba(0,0,0,0)');
   ctx.fillStyle=fade;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 for(const [x,y,r] of xinGrove){
   shade(x,y,r*1.13,r*1.13,.37);
   shade(x,y,1.35,1.35,.47)
 }
 for(const {face,length} of parkedCars){
   const [x,y]=face.center;
   ctx.save();ctx.translate(x,y);ctx.rotate(face.az);
   shade(0,0,length*.82,1.78,.74);
   for(const s of [-1,1])shade(s*length*.241,0,length*.379,1.147,.93);
   ctx.restore()
 }
 const map=new T.CanvasTexture(ctx.canvas);
 map.channel=1;map.userData.origin=[462,264];return map
}

// Keep the surveyed outlines welded. Refine the actual walkways and
// turf in-place, never overlay a coincident imitation of the pavement.
export function surface(scene,parts,kind,base,size,ao,level=.042,atGrade=true){
 const positions=[],uv=[],aux=[];
 const raised=atGrade&&kind!=='asphalt'&&typeof level==='number'&&level>=.036&&level<=.057;
 const {points,indices,delta}=levelFaces(scene,parts,raised);
 for(let i=0;i<points.length;i++){
   const p=points[i],[x,y]=p;
   const [u,v]=base?base.local(p):[x,-y];
   positions.push(x,typeof level==='function'?level(p):level+delta[i],-y);
   uv.push(u/size,-v/size);
   if(ao){const span=ao.userData.span??256;aux.push((x+ao.userData.origin[0])/span,1-(y+ao.userData.origin[1])/span)}
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(indices);g.computeVertexNormals();
 const turf=kind==='lawn';
 let mat=turf?new T.MeshLambertMaterial():pavementMaterial(kind);
 if(ao){
   g.setAttribute('uv1',new T.Float32BufferAttribute(aux,2));
   if(!turf)mat=mat.clone();
   mat.aoMap=ao;mat.aoMapIntensity=.82
 }
 if(turf)lawnFinish(scene,mat);
 const mesh=new T.Mesh(g,mat);mesh.receiveShadow=true;
 if(raised)groundPack(mesh);
 scene.add(mesh);return mesh
}

export function xinGround(scene,{draw,segment}){
 const {slabs,asphalt,concrete,plaza,threshold,court}=xinSurfaces;
 const shade=canopyShade();
 surface(scene,asphalt,'asphalt',null,4,shade);
 surface(scene,concrete,'concrete',hall,9,shade);
 surface(scene,plaza,'plaza',roadside,4.8);
 surface(scene,[...slabs,...threshold],'slabs',facade,4.8,shade);
 surface(scene,court,'court',home,3.2,shade);
 // Carriageways beyond the viewing deck are separate from the residence.
 const highway=[],walks=[];
 for(const road of lookoutRoads){
   const {face,from,to,radius:r}=road,paint=draw(face);
   highway.push([streetRibbon(road,r,-r)]);
   walks.push([streetRibbon(road,r+2.31,r+.18)]);
   for(const sign of [-1,1]){
     const line=(offset,y,w,h,tone)=>segment(streetSection(road,from,offset*sign),
       streetSection(road,to,offset*sign),y,w,h,tone);
     line(r-.17,.056,.138,.015,cream);
     line(r+.1,.083,.236,.169,'#9e9b90');
     for(let j=from+1.6;j<to-1.6;j+=6)paint(j,r/3*sign,.056,3.1,.014,.129,cream)
   }
 }
 if(highway.length){
   surface(scene,highway,'asphalt',null,4,null,.038);
   surface(scene,walks,'slabs',xin.lookout,4.8,null,.092)
 }
 // Follow the actual edge of the union, including the curved return of
 // the service drive. Never put a kerb across a sidewalk or a parking bay.
 function opening(p){
   return xinOpenings.some(([f,x,z,w,d])=>{
     const [u,v]=f.local(p);return Math.abs(u-x)<w&&Math.abs(v-z)<d
   })
 }
 for(const poly of asphalt)for(const boundary of poly){
   // Filter only the paint guide, leaving every shared pavement vertex in
   // place. Almost-coincident corners should never flip a stripe normal.
   const loop=[];
   for(const p of boundary)if(!loop.length||d2(loop.at(-1),p)>.045)loop.push(p);
   if(loop.length&&d2(loop[0],loop.at(-1))<=.045)loop.pop();
   if(loop.length<3)continue;
   // All exterior boundaries wind anticlockwise in map coordinates.
   // Left normals therefore point into the road on both shells and holes.
   const dirs=loop.map(([x,y],i)=>{
     const [a,b]=loop[(i+1)%loop.length],r=Math.hypot(x-a,y-b);
     return [(y-b)/r,(a-x)/r]
   });
   const line=loop.map(([x,y],i)=>{
     const a=dirs[(i+loop.length-1)%loop.length],b=dirs[i];
     const k=.203/Math.max(.61,1+a[0]*b[0]+a[1]*b[1]);
     return [x+k*(a[0]+b[0]),y+k*(a[1]+b[1])]
   });
   for(const [i,a] of loop.entries()){
     const j=(i+1)%loop.length,b=loop[j],length=d2(a,b);
     const steps=Math.ceil(length/.31);
     let from;
     for(let k=0;k<=steps;k++){
       if(k<steps&&!opening(lerpXY(a,b,(k+.5)/steps))){from??=k;continue}
       if(from===undefined)continue;
       const t=from/steps,s=k/steps;from=undefined;
       segment(lerpXY(line[i],line[j],t),lerpXY(line[i],line[j],s),.052,.091,.008,cream)
     }
   }
 }
 for(const [a,b] of centerDashes)segment(a,b,.052,.121,.009,yellow);
 // A solid tapered head remains readable when viewed along the pavement.
 const paint=[];
 for(const {base,turn} of arrows){
   const path=turn?[[-1.34,-.092],[.29,-.092],[.63,.223],[.63,.694],[.913,.694],
     [.51,1.481],[.109,.694],[.409,.694],[.409,.33],[.178,.104],[-1.34,.104]]:
     [[-1.43,-.105],[.52,-.105],[.52,-.412],[1.52,0],[.52,.412],[.52,.105],[-1.43,.105]];
   const outline=path.map(p=>new T.Vector2(...base.at(...p)));
   for(const tri of T.ShapeUtils.triangulateShape(outline,[]))for(const i of tri)paint.push(outline[i])
 }
 const geometry=new T.BufferGeometry().setFromPoints(paint);
 geometry.rotateX(-Math.PI/2);geometry.computeVertexNormals();
 const mesh=new T.Mesh(geometry,new T.MeshLambertMaterial({color:cream}));
 mesh.position.y=.058;mesh.receiveShadow=true;scene.add(mesh);
 // Recessed drain grates run beside the gutter, clear of every doorway.
 for(const [a,b,t,side] of [[83,82,.57,-1],[82,81,.5,-1],[78,407,.52,1],[132,90,.6,1],[79,417,.41,-1]]){
   const p=nodes[a],q=nodes[b];
   const line=frame(lerpXY(p,q,t),Math.atan2(q[1]-p[1],q[0]-p[0])),box=draw(line);
   box(0,side*2.49,.052,.688,.013,.338,'#373938');
   for(let j=-5;j<=5;j++)box(j*.058,side*2.49,.065,.022,.014,.317,'#828175')
 }
}
