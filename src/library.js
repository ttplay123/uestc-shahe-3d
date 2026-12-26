import * as T from 'three';
import {libraryFront} from './library-front.js';
import {sitePoint,site} from './worksite.js';
import {library,libraryPoint,entrance,ramp,sideDoor,rails} from './library-layout.js';
import {contours,lettering} from './west-gym.js';
import inscription from './art/library-letters.json' with {type:'json'};
import {buildPlaza} from './plaza.js';

export function buildLibrary(scene,kit){
 const {plane,label,posts,boxes,glowing,hitBox,finishBatch,low}=kit;
 const {origin,az,post,row}=library,f=libraryPoint,q=plane(origin,az);
 const shell='#d2d5d4',silver='#b5bdc2',gap='#606e74',glass=[],lit=[],foyer=[];
 const {half,rise,run,front,steps}=entrance,base=.054;
 const bottom=rise+base;
 q(0,2.2,(bottom-.012)/2,half*2,bottom-.012,3.52,'#54534d');
 for(let i=0;i<steps;i++){
   const depth=front+(i+.5)*run,top=bottom-i*rise/steps;
   q(0,depth,(top-.027)/2,half*2-.016,top-.027,run,'#5d5e5a');
   // A flush anti-slip inlay, not a second long thin box resting on
   // the polished tread. Keep joints on the landward stone only.
   const edge=run/2+.013;
   for(const [a,b,paint] of [[-edge,.121,'#99958b'],[.121,.155,'#cbc6b6'],[.155,edge,'#99958b']])
     q(0,depth+(a+b)/2,top-.014,half*2,.028,b-a,paint);
   for(let j=-13;j<=13;j++)q(j*1.14,depth-.032,top-.002,.01,.01,run-.076,'#545552')
 }
 const canopyH=5.62;
 q(0,1.91,canopyH,33.15,1.38,3.88,gap);
 for(const s of [-1,1])q(s*17.576,2.897,canopyH,2.04,1.38,1.901,gap);
 for(let i=-15;i<=15;i++)q(i*1.2,3.893,canopyH,1.187,1.363,.142,shell);
 q(0,3.918,6.331,37.46,.095,.28,'#e5eaeb');
 q(0,1.938,4.913,33.163,.059,3.876,'#44494a');
 for(let i=-15;i<=15;i++){
   q(i*1.17,3.41,4.865,.206,.063,.206,'#e8f9ff',glowing);
   q(i*1.17,1.71,4.877,.19,.053,.19,'#f5fcff',glowing)
 }
 for(const u of [-post,post])q(u,row,2.86,.53,3.97,.53,silver);
 const entryTime=libraryFront(scene,kit,q,bottom,lit,foyer);
 // 图书馆 — traced from the front of the three connected-script metal
 // characters. The thin supports remain visible against the glazing.
 const script=contours(inscription,3.12,1.869,0);
 lettering(scene,{at:f,az},-3.23,3.562,7.393,script,.134,'#dfbc67','#60462b');
 for(let j=-1;j<=1;j++){
   for(const s of [-1,1])q(-3.23+j*3.12+s*.408,3.49,6.693,.042,.707,.064,'#42484b')
 }
 label('LIBRARY',f(5.04,3.651),az,6.67,.94,6.97,'#e6be61',null,'latin','A58');
 for(let i=-1;i<=1;i++)q(5.04+i*2.07,3.49,6.55,.036,.46,.046,'#444b48');
 hitBox('A58',f(0,1.51),az,32,1.32,4.77,5.61);
 buildRamp(q,kit);buildSide(kit,glass);
 const shade=new T.MeshPhongMaterial({transparent:true,opacity:.58,depthWrite:false,specular:0x879cb5,shininess:83,
   envMap:kit.reflection,combine:T.MixOperation,reflectivity:.52});
 const desk=new T.MeshLambertMaterial({emissive:'#fff8df',emissiveIntensity:0});
 for(const m of [desk]){
   m.onBeforeCompile=s=>{
     s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',
       '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vColor.rgb;')
   }
 }
 const lights=new T.MeshLambertMaterial({emissive:'#f8ffff',emissiveIntensity:0});
 const unit=new T.BoxGeometry();
 finishBatch(foyer,unit,desk,false);
 finishBatch(lit,unit,lights,false);
 const panes=finishBatch(glass,unit,shade,false);
 // The camera can see the glass, the reflection probe cannot see itself.
 panes.layers.set(1);
 buildPlaza(scene,kit);
 return value=>{
   desk.emissiveIntensity=.026+.95*value;
   shade.opacity=.75-.58*value;lights.emissiveIntensity=.31+value*1.81;
   shade.reflectivity=.25-.15*value;entryTime(value);
 }
}

function buildRamp(q,{boxes}){
 const {x,width,foot,top}=ramp,d=foot-top,base=.054,bottom=base+entrance.rise;
 const obj=new T.Object3D(),r=library.az;
 function incline(u,y,w,h,col){
   const [a,b]=libraryPoint(u,(foot+top)/2);
   obj.position.set(a,y+entrance.rise*.5,-b);
   obj.rotation.set(Math.atan(entrance.rise/d),r,0,'YXZ');
   obj.scale.set(w,h,Math.hypot(entrance.rise,d));obj.updateMatrix();
   boxes.push([obj.matrix.clone(),new T.Color(col)])
 }
 q(x,(top+1)/2,bottom/2,width+.12,bottom,top-1,'#98968e');
 incline(x,base-.043,width,.085,'#a5a39b');
 for(const [u,a] of rails){
   for(const h of [.19,.68,.96]){
     incline(u,base+h,.058,.068,'#383d40');
     if(a<top)q(u,(a+top)/2,bottom+h,.058,.068,top-a,'#383d40')
   }
   for(let i=0;i<=14;i++){
     const v=a+i*(foot-a)/14,level=base+entrance.rise*Math.min(1,(foot-v)/d);
     q(u,v,level+.48,.056,.956,.056,'#43494b')
   }
 }
}
function buildSide({plane,posts,fittings},glass){
 const q=plane(site.origin,site.az),s=sideDoor;
 const top=s.rise+.04;
 q((s.x+s.top)/2,s.z,top/2,s.top-s.x,top,s.width,'#8a8a81');
 for(let i=0;i<s.steps;i++){
   const y=top-s.rise*i/s.steps,x=s.top+s.run*(i+.5);
   q(x,s.z,(y-.042)/2,s.run,y-.042,s.width-.016,'#787771');
   q(x,s.z,y-.023,s.run+.028,.046,s.width,'#aeaead')
 }
 for(const d of [-1,1])q(48.2,s.z+d*2.84,2.1,.23,4.2,.84,'#d2d5d2');
 q(48.28,s.z,2.33,.085,2.89,s.width-.54,'#254259');
 for(let i=-2;i<=2;i++){
   q(48.36,s.z+i*1.01,2.33,.092,2.92,.063,'#c9c9c9');
   if(i===2)continue;
   q(48.34,s.z+(i+.5)*1.01,2.33,.04,2.79,.98,'#648ca8',glass)
 }
 for(const y of [.98,2.96,3.74])q(48.34,s.z,y,.11,.072,4.13,'#bec4c6');
 const az=site.az+Math.PI/2;
 for(const d of [-1,1]){
   fittings.pull.push({center:sitePoint(48.385,s.z+.14*d),az,base:2.08});
   fittings.closer.push({center:sitePoint(48.393,s.z+.82*d),az,base:2.857})
 }
 fittings.threshold.push({center:sitePoint(48.396,s.z),az,base:top,width:4.16});
 q(48.27,s.z,4.03,.39,.41,6.7,'#bdc1c2');
 q(52.34,41.79,.56,2.3,1.06,2.31,'#d0ccc1');
 q(52.34,41.79,1.08,2.23,.028,2.22,'#52503b');
 q(52.4,41.8,1.49,.32,1.02,.32,'#725a42',posts);
 for(let i=0;i<23;i++){
   const a=i*2.4,d=.86+.17*Math.sin(2*i);
   const f=plane(sitePoint(52.4,41.8),site.az+a);
   for(let j=0;j<6;j++){
     const r=(j+.5)*d/5;
     f(r,0,1.93+.42*Math.sin(2.98*r)+.067*Math.sin(a),.23,.089,.21-j*.026,i%2?'#374b27':'#596234')
   }
 }
 for(let i=0;i<2;i++){
   const x=55.35+i*1.49;
   q(x,42.63,.82,1.36,.78,.71,'#dad8ca');
   for(let j=0;j<10;j++)q(x,42.249,.535+.064*j,1.02,.03,.032,'#6a7273')
 }
}
