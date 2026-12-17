import * as T from 'three';
import {wanyou as w,wanPoint,wanSide} from './activity.js';
import {sunshineStreet} from './sunshine-street.js';

export function mealFronts(scene,kit){
 const {plane,label,hitBox,lobby}=kit;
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
 sunshineStreet(scene,kit);
}
