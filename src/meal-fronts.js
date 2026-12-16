import * as T from 'three';
import {wanyou as w,wanPoint,wanSide} from './activity.js';
import {shops} from './loop-layout.js';
import {basis} from './places.js';

export function mealFronts(scene,kit){
 const {plane,posts,label,hitBox,boxes,glowing,lobby}=kit;
 const stair=plane(w.origin,w.az),cream='#e5bb6c',limestone='#e7dbba';
 const steel='#abb4b6',glass='#374d56';
 stair(0,w.top/2,w.rise/2,w.width,w.rise,w.top,cream);
 const step=w.run/w.steps;
 for(let j=0;j<w.steps;j++){
   const v=w.foot-step*(j+.5),y=(j+1)*w.rise/w.steps;
   const width=wanSide(v)*2;
   stair(0,v,y/2,width,y,step+.006,'#b29b70');
   stair(0,v,y-.045,width+.12,.098,step+.02,'#b5aca1');
   stair(0,v+step*.42,y+.004,width-.06,.01,.052,'#81786c')
 }
 for(const s of [-1,1]){
   // The balustrade widens at the last few treads.
   const outline=[],faces=[];
   for(let i=0;i<=64;i++){
     const t=i/64,v=w.foot*t,run=Math.min(1,(w.foot-v)/w.run);
     const y=run*w.rise,x=s*wanSide(v);
     for(const h of [Math.max(.05,y-.94),y+.92])for(const dx of [-.112,.112])outline.push(x+dx,h,v);
     if(i>0){
       const a=4*i;
       for(const [l,r] of [[0,1],[1,3],[3,2],[2,0]])faces.push(a+l-4,a+r-4,a+l,a+l,a+r-4,a+r)
     }
   }
   faces.push(0,1,2,1,3,2,256,258,257,257,258,259);
   const guard=new T.BufferGeometry();
   guard.setAttribute('position',new T.Float32BufferAttribute(outline,3));guard.setIndex(faces);guard.computeVertexNormals();
   const mesh=new T.Mesh(guard,new T.MeshLambertMaterial({color:cream,side:T.DoubleSide}));
   mesh.position.set(w.origin[0],0,-w.origin[1]);mesh.rotation.y=w.az;mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);
   const cap=[];
   for(let i=0;i<=48;i++){
     const v=w.foot*i/48;
     cap.push(new T.Vector3(s*wanSide(v),Math.min(1,(w.foot-v)/w.run)*w.rise+.98,v))
   }
   const hand=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(cap),48,.071,7,false),new T.MeshPhongMaterial({color:limestone}));
   hand.position.copy(mesh.position);hand.rotation.y=w.az;scene.add(hand);
   stair(s*1.74,.24,w.rise+1.5,.49,3.03,.47,cream);
   stair(s*.725,.26,w.rise+1.32,1.43,2.65,.15,glass,lobby);
   for(const i of [0,1])stair(s*(.044+1.38*i),.39,w.rise+1.32,.08,2.67,.08,steel);
   stair(s*.189,.44,w.rise+1.24,.048,.64,.07,limestone);
   stair(s*wanSide(w.foot),w.foot,.53,.27,1.05,.24,cream)
 }
 stair(0,.306,w.rise+2.98,3.2,.677,.37,'#6f4432');
 label('万友餐厅',wanPoint(0,.52),w.az,2.61,.529,w.rise+2.98,'#f4d496',null,'kai','L13');
 stair(0,.41,w.rise+3.42,4.52,.19,1.31,limestone);
 hitBox('L13',wanPoint(0,w.foot/2),w.az,w.width+.39,w.rise+.98,w.foot,w.rise/2+.49);
 for(const shop of shops){
   const {width,az,p,ink,name,panel,shutter}=shop,q=plane(p,az),point=basis(p,az);
   q(0,-.42,1.99,width,3.97,1.84,'#e6ded0');
   q(0,.56,1.46,width-.14,2.92,.35,shutter?'#9f9788':glass,lobby);
   q(0,.62,3.41,width,1.05,.61,panel);
   q(0,.54,4.04,width+.04,.24,.88,'#d6d1c3');
   q(0,.78,2.91,width-.16,.069,.11,'#fff1d7',glowing);
   for(const s of [-1,1])q(s*(width/2-.077),.59,1.42,.15,2.85,.31,limestone);
   if(shutter){
     for(let i=0;i<21;i++)q(0,.75,.26+i*.123,width-.34,.025,.034,'#807e71')
   }else{
     for(let i=-1;i<=1;i++)q(i*width*.26,.77,1.44,.057,2.68,.068,steel);
     q(0,.78,2.41,width-.21,.061,.072,steel);
     q(0,.803,1.15,width-.24,.084,.059,panel);
     for(const side of [-1,1])q(.131*side,.84,1.2,.04,.42,.07,steel);
     if(name.includes('ATM')){
       q(-1.54,.8,1.47,.72,1.89,.28,'#dedfd7');
       q(-1.54,.97,1.62,.53,.45,.07,'#296493',glowing)
     }
   }
   if(name)label(name,point(0,.947),az,width-.13,.65,3.41,ink,null,'sans','A15');
   for(let i=0;i<3;i++)q(0,.88-i*.31,.055+i*.082,width,.107,.56,'#aea89a')
 }
}
