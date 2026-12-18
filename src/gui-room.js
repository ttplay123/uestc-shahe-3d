import * as T from 'three';
import {gui,alongGui,guiDoors,doorLocal,guiPillars,guiSeats} from './gui.js';
import {doorFraction} from './hall.js';
import {apron} from './gui-terrace.js';

export function guiRoom(scene,{plane,label,hitBox,glowing,inside}){
 const {length,axis,opening,half,court}=gui;
 const wood='#b67e51',oak='#daac71',cream='#efe6cf',ink='#334b4b',green='#215953',brass='#d9ad64';
 const q=plane(court.center,axis);
 const room=(...a)=>q(...a,inside);
 function cut(d,x){
   const v=doorLocal(d,alongGui(0,x))[1],dv=doorLocal(d,alongGui(1,x))[1]-v;
   return -v/dv
 }
 const corners=[];
 for(const sign of [-1,1]){
   const x=half*sign,endpoints=guiDoors.map(d=>cut(d,x));
   const [b,a]=endpoints,t=(a+b)*.5;
   corners.push(...(sign<0?endpoints:endpoints.reverse()).map(t=>alongGui(t,x)));
   room(t,x,2.07,b-a,4.14,.23,cream);
   room(t,x-sign*.145,.57,b-a,1.14,.09,wood);
   room(t,x-sign*.15,1.17,b-a,.058,.093,brass);
   const counter=plane(alongGui(length/2,sign*6.8),axis+(sign>0?Math.PI:0));
   const serve=(...a)=>counter(...a,inside);
   serve(0,0,.6,14.92,1.2,1.59,green);
   serve(0,0,1.19,14.96,.15,1.84,oak);
   serve(0,.77,.22,14.84,.19,.19,ink);
   serve(0,.82,3.18,14.92,.9,.14,sign>0?green:'#8c4633');
   serve(0,.82,2.72,15,.09,.3,brass);
   for(let j=-2;j<=2;j++)serve(j*3.71,.67,2,.14,1.48,.11,cream);
   for(let i=0;i<4;i++){
     const u=(i-1.5)*3.71;
     counter(u,.65,2.65,2.41,.054,.11,'#fff0be',glowing);
     const text=(sign>0?['面点','小炒','米饭','汤粉']:['热菜','主食','自选','饮品'])[i];
     label(text,alongGui(length/2-u*sign,sign*5.88),axis+(sign>0?Math.PI:0),1.78,.54,3.21,'#fff3d0',null,'sans','B09');
     for(let j=-1;j<2;j++){
       serve(u+j*.89,.24,1.35,.77,.17,.72,'#a1aeac');
       serve(u+j*.89,.24,1.44,.68,.034,.62,['#987145','#90a459','#d48445'][(j+i+4)%3])
     }
   }
 }
 const shell=new T.Shape(corners.map(([x,y])=>new T.Vector2(x,y)));
 for(const [h,col] of [[.082,'#d2c6b2'],[4.06,'#e6e0d3']]){
   const m=new T.Mesh(new T.ShapeGeometry(shell),new T.MeshBasicMaterial({color:col,side:T.DoubleSide}));
   m.rotation.x=-Math.PI/2;m.position.y=h;scene.add(m)
 }
 for(let j=0;j<=10;j++){
   const x=1.47*j-7.35,a=cut(guiDoors[1],x),b=cut(guiDoors[0],x);
   room((b+a)/2,x,.084,b-a-.03,.004,.019,'#b9ad9c')
 }
 for(let j=0;j<14;j++)room(3.92+j*1.42,0,.085,.016,.005,14.97,'#b9ad9c');
 for(const sign of [-1,1]){
   const x=sign*1.51,a=cut(guiDoors[1],x),b=cut(guiDoors[0],x);
   room((a+b)/2,x,.089,b-a-.07,.007,.105,'#698a79');
   room((a+b)/2,x*.93,.089,b-a-.08,.007,.025,wood)
 }
 for(const [t,x] of guiSeats){
   room(t,x,.86,.96,.11,1.94,wood);
   room(t,x,.923,.97,.052,1.97,'#efc385');
   room(t,x+.52,1.021,.13,.15,.24,'#5e8478');
   for(const sign of [-1,1]){
     const a=t+.79*sign;
     room(t,x+sign*.68,.47,.63,.81,.084,ink);
     room(a,x,.52,.43,.072,1.9,green);
     room(a+sign*.19,x,.83,.076,.32,1.9,'#548e82');
     for(const k of [-1,1]){
       room(a,x+.66*k,.27,.27,.46,.078,ink);
       room(a+sign*.19,x+.66*k,.62,.075,.33,.078,ink)
     }
   }
 }
 for(const [t,x] of guiPillars){
   room(t,x,2.04,.43,4.08,.43,cream);
   room(t,x,.64,.48,1.29,.48,wood);
   room(t,x,1.32,.51,.053,.51,brass)
 }
 for(let i=0;i<6;i++){
   const t=4.2+3.68*i;
   room(t,0,3.971,.24,.15,15.23,'#b5ac9d');
   for(let j=-2;j<=2;j++){
     room(t,j*3.03,3.86,.59,.09,1.87,ink);
     q(t,j*3.03,3.8,.48,.046,1.72,'#fff5d7',glowing)
   }
 }
 for(const t of [length*.29,length*.71]){
   room(t,0,3.32,.18,.54,3.52,green);
   for(const dir of [-1,1]){
     room(t,dir*1.43,3.827,.042,.49,.04,ink);
     label(dir===1?'欣苑公寓 ↑':'一环路 ↑',alongGui(t+dir*.107,0),axis+dir*Math.PI/2,2.5,.38,3.32,'#fcf7dc',null,'sans','B09')
   }
 }
 const slides=[];
 const rise=apron.height-apron.inside;
 const threshold=new T.BoxGeometry(4.266,rise,apron.transition);
 const coords=threshold.attributes.position;
 for(let i=0;i<coords.count;i++){
   const above=coords.getY(i)>0,z=coords.getZ(i)-apron.transition/2;
   coords.setZ(i,z);
   coords.setY(i,above?apron.height+z*rise/apron.transition:.062)
 }
 threshold.computeVertexNormals();
 const apronFloor=new T.Mesh(threshold,new T.MeshBasicMaterial({color:'#c9bcaa'}));
 apronFloor.position.set(court.center[0],0,-court.center[1]);
 apronFloor.rotation.y=court.az;scene.add(apronFloor);
 const glass=new T.MeshPhongMaterial({color:'#6cacae',opacity:.27,transparent:true,depthWrite:false,shininess:78});
 const frame=new T.MeshLambertMaterial({color:ink}),stripe=new T.MeshBasicMaterial({color:brass});
 const unit=new T.BoxGeometry();
 for(const door of guiDoors){
   const {id,center,az,at}=door,street=id==='L11',u0=opening/2;
   const f=plane(center,az),z=2.48,w=street?8.78:5.69,base=street?0:rise;
   const inner=(...a)=>f(...a,inside);
   const halfWall=Math.abs(doorLocal(door,alongGui(cut(door,half),half))[0]);
   if(street){
     f(0,1.18,3.93,w,.29,3.07,'#d2c3a6');
     f(0,1.23,4.123,w+.19,.16,3.19,cream);
     f(0,4.9,.009,11.5,.053,9.9,'#afa898');
     for(let i=-4;i<=4;i++)for(let j=0;j<6;j++)f(i*1.26,j*1.62+.87,.041,1.24,.014,1.59,(i+j)%2?'#c9beac':'#c0b7a9')
     f(0,1.84,.06,w,.038,4.18,'#c9c3b5');
     f(0,1.23,.085,3.86,.02,1.33,green);
     for(let j=-5;j<=5;j++)f(0,1.23+j*.112,.098,3.76,.01,.022,'#517872');
     f(0,z,3.534,w+.04,.931,.21,green);
     f(0,z+.116,3.062,w+.07,.062,.062,brass);
     f(0,z+.116,3.992,w+.08,.066,.062,brass);
     label('桂苑餐厅',at(-.87,z+.126),az,4.12,.832,3.516,'#fff7e7',null,'kai',id);
     f(1.37,z+.127,3.53,.05,.53,.033,brass);
     label('临街门',at(2.39,z+.128),az,1.82,.5,3.533,'#fff3d2',null,'sans',id)
   }
   hitBox(id,at(0,street?z*.54:.18),az,w,3.93,street?z+.39:.62,1.98+base);
   inner(0,-.14,3.425+base/2,halfWall*2,1.26-base,.27,cream);
   inner(0,-.324,3.19+base,3.92,.72,.128,green);
   label(street?'一环路  出口':'欣苑公寓  出口',at(0,-.406),az+Math.PI,3.18,.464,3.18+base,'#fffae5',null,'sans',id);
   f(0,.19,2.886+base,5.62,.37,.39,ink);
   f(0,.421,2.73+base,3.81,.065,.06,'#fff3c1',glowing);
   for(const sign of [-1,1]){
     if(street){
       f(sign*3.81,2.32,1.57,.34,3.14,.35,ink);
       f(sign*3.81,2.32,.32,.43,.64,.43,'#948977')
     }
     const x=sign*(halfWall+u0)/2;
     inner(x,-.14,1.42+base/2,halfWall-u0,2.84+base,.25,cream);
     inner(x,-.298,.612,halfWall-u0,1.22,.09,wood);
     inner(x,-.31,1.25,halfWall-u0,.062,.11,brass);
     for(const k of [3.25,5.96]){
       inner(sign*k,-.316,2.04,2.37,1.36,.09,ink);
       inner(sign*k,-.376,2.04,2.26,1.25,.06,'#8eaba4');
       inner(sign*k,-.43,2.07,.067,1.23,.04,cream)
     }
     const count=street?2:0;
     for(let j=0;j<count;j++){
       const a=sign*(u0+.61+j*1.16);
       f(a,.173,1.387,1.15,2.67,.128,'#375761');
       f(a+sign*.577,.263,1.387,.092,2.7,.1,ink);
       f(a,.27,.97,1.16,.078,.066,brass)
     }
     f(sign*u0,.18,1.42+base,.126,2.8,.44,ink);
     const pivot=new T.Group();pivot.rotation.y=az;scene.add(pivot);
     const leaf=(u,y,v,w,h,d,m)=>{
       const mesh=new T.Mesh(unit,m);mesh.scale.set(w,h,d);mesh.position.set(u,y,v);pivot.add(mesh)
     };
     leaf(0,1.412,0,u0,2.62,.045,glass);
     for(const s of [-1,1])leaf(s*(u0/2-.036),1.421,0,.075,2.631,.082,frame);
     for(const y of [.181,2.641])leaf(0,y,0,u0,.142,.08,frame);
     leaf(0,1.046,0,u0,.075,.063,stripe);
     leaf(-sign*(u0/2-.18),1.27,.068,.04,.51,.08,stripe);
     slides.push({door,pivot,sign})
   }
 }
 function open(point,eye){
   for(const {door,pivot,sign} of slides){
     const ratio=Math.max(doorFraction(point,door.center),doorFraction(eye,door.center));
     const [x,y]=door.at(sign*opening*(.25+.515*ratio),.384);
     pivot.position.set(x,door.id==='B09'?rise:0,-y)
   }
 }
 open(null);return open
}
