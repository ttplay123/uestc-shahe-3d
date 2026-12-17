import * as T from 'three';
import {data,basis} from './places.js';
import {dining,stair,stairHeight,frontPoint,glassSlide,entranceHalf} from './activity.js';
import {diningRoom} from './dining.js';
import {drinks} from './drinks.js';

export function services(scene,{plane,label,pick,boxes,lobby,glowing,posts,indoor}){
 const {origin,az,u,width:w,run,rise,top,steps,foot,landing}=stair;
 const q=plane(origin,az),f=dining;
 const frame='#e8e4d7',steel='#899092';
 const selectable=(key,xy,a,y,width,h,d)=>{
   const mesh=new T.Mesh(new T.BoxGeometry(width,h,d),new T.MeshBasicMaterial({visible:false}));
   mesh.position.set(xy[0],y,-xy[1]);mesh.rotation.y=a;mesh.userData.key=key;pick.push(mesh);
   mesh.updateMatrixWorld()
 };
 // Glass entrance and indoor stairs behind the pink stucco wall.
 const {glass:g}=stair;
 const jamb='#252d31',plaster='#efe8d4';
 const panelOffset=g-stair.inset-.44;
 const vestibule=plane(frontPoint(0,panelOffset),az);
 const stairBox=(v,z,width,h,d,ink)=>q(u,v,z,width,h,d,ink,indoor);
 stairBox(1.26,4.32,w+.4,8.64,.35,'#ebe5d9');
 stairBox((g+.98)/2,8.53,w+.1,.19,g-1.42,'#e7e2da');
 stairBox((foot+g)/2,.016,w,.047,g-foot,'#c4bfb4');
 for(const side of [-1,1]){
   q(u+side*w/2,(g+.98)/2,4.28,.24,8.56,g-1.42,'#efeae1',indoor);
   const gap=side<0?2.84:2.32;
   q(u+side*(gap+entranceHalf)/2,g-.106,1.655,gap-entranceHalf,3.31,.435,plaster);
   q(u+side*(gap+entranceHalf)/2,g+.122,.209,gap-entranceHalf,.318,.054,'#534f48');
   q(u+side*(entranceHalf+.042),g+.047,1.428,.099,2.796,.175,jamb);
   q(u+side*(w/2+.17),(g+1.05)/2,2.03,.15,4.06,g-1.05,'#dfd8cb',indoor);
 }
 for(const v of [2.2,5.5,9.9,12.8]){
   const y=v>foot?3.11:8.38;
   stairBox(v,y+.11,3.7,.16,.95,frame);
   q(u,v,y,1.32,.075,.41,'#fff8d9',glowing)
 }
 stairBox(1.54,rise+1.18,2.45,2.36,.25,'#3e525a');
 stairBox(1.73,rise+1.18,.064,2.36,.11,frame);
 stairBox(1.6,rise+2.69,3.01,.55,.2,'#294959');
 label('学生活动中心',f(u,1.71),az,2.84,.41,rise+2.7,'#ffffff',null,'sans','L05');
 q(u,g-.106,3.004,2*entranceHalf,.628,.435,plaster);
 q(u,g+.089,2.743,2*entranceHalf+.188,.132,.122,jamb);
 q(u,g+.104,.073,2*entranceHalf+.16,.039,.23,'#66645d');
 q(u,g-.72,3.008,1.55,.039,.32,'#fff4de',glowing);
 q(u,g-.67,3.28,w,.21,1.65,frame);
 const slides=[];
 for(const side of [-1,1]){
   const leaf=new T.Group();leaf.rotation.y=az;scene.add(leaf);
   const add=(x,y,ww,hh,mat,z=0)=>{
     const obj=new T.Mesh(new T.BoxGeometry(ww,hh,.042),mat);
     obj.position.set(x,y,z);leaf.add(obj)
   };
   const trim=new T.MeshPhongMaterial({color:steel});
   const rail=new T.MeshPhongMaterial({color:jamb});
   add(0,1.38,entranceHalf,2.63,new T.MeshPhongMaterial({color:'#203447',opacity:.74,transparent:true,depthWrite:false,shininess:104}));
   for(const s of [-1,1])add(s*(entranceHalf/2-.025),1.38,.054,2.63,rail);
   for(const z of [.103,2.675])add(0,z,entranceHalf,.085,rail);
   add(0,1.013,entranceHalf,.048,new T.MeshLambertMaterial({color:'#aec3bd'}),.025);
   const x=-side*(entranceHalf/2-.14);
   add(x,1.293,.04,.578,trim,.089);
   for(const y of [1.03,1.55])add(x,y,.053,.045,trim,.055);
   slides.push({leaf,side})
 }
 // The pink finish is part of the wall. Only the transparent canopy projects.
 vestibule(u,.29,6.3,4.64,5.99,.49,'#dfc2be');
 const tracery=[];
 for(const [x0,y0,x1,y1] of [
   [-2.3,8.96,-.22,8.59],[-.22,8.59,.75,9.27],[-.22,8.59,-1.25,7.31],
   [-1.25,7.31,-2.3,7.65],[-1.25,7.31,-.89,6.54],[-.89,6.54,.96,7.71],
   [.96,7.71,2.3,6.88],[.96,7.71,1.58,9.27],[-.89,6.54,-2.3,5.62],
   [-.89,6.54,.94,5.58],[.94,5.58,2.3,6.88],[.94,5.58,2.3,4.74],
   [-2.3,5.62,-1.09,4.38],[-1.09,4.38,.94,5.58],[-1.09,4.38,-.8,3.33],
   [-1.09,4.38,-2.3,3.46],[.94,5.58,.65,3.33],[.65,3.33,2.3,4.74]
 ]){
   const A=frontPoint(u+x0,panelOffset+.546),B=frontPoint(u+x1,panelOffset+.546);
   tracery.push(A[0],y0,-A[1],B[0],y1,-B[1])
 }
 const grooves=new T.BufferGeometry();
 grooves.setAttribute('position',new T.Float32BufferAttribute(tracery,3));
 scene.add(new T.LineSegments(grooves,new T.LineBasicMaterial({color:'#382e2d'})));
 Array.from('学生活动中心').forEach((ch,i)=>{
   const h=8.64-i*.906;
   label(ch,frontPoint(u+.038,panelOffset+.565),az,.884,.88,h-.043,'#4f4035',null,'kai','L05');
   label(ch,frontPoint(u,panelOffset+.594),az,.875,.87,h,'#f6d696',null,'kai','L05')
 });
 vestibule(u,1.35,3.36,5.03,.074,2.29,'#93b0af',lobby);
 vestibule(u,2.5,3.33,5.14,.086,.083,steel);
 for(const i of [-1,0,1]){
   vestibule(u+i*2.37,1.36,3.32,.076,.078,2.35,steel);
   if(!i)continue;
   const a=frontPoint(u+i*2.37,panelOffset+.56),b=frontPoint(u+i*2.37,panelOffset+2.48);
   const top=new T.Vector3(a[0],4.84,-a[1]),tip=new T.Vector3(b[0],3.4,-b[1]);
   const tie=new T.Mesh(new T.CylinderGeometry(.027,.027,top.distanceTo(tip),6),new T.MeshLambertMaterial({color:steel}));
   tie.position.lerpVectors(top,tip,.5);
   tie.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),top.sub(tip).normalize());scene.add(tie)
 }
 selectable('A15',frontPoint(0,2.4),az,2.23,17.52,4.41,.2);
 selectable('L05',frontPoint(u,panelOffset+.3),az,4.65,4.58,9.28,.5);
 // Straight two-flight stairs. The sloped rails follow the same rise and run as walking.
 q(u,top/2,rise/2,w,rise,top+.01,'#b1a895');
 q(u,top/2,rise-.048,w,.096,top+.016,'#d2c9bc');
 q(u,top+run+landing/2,rise/4,w,rise/2,landing+.01,'#bbb2a2');
 const railGeo=new T.CylinderGeometry(.047,.047,1,8);
 const rails=new T.InstancedMesh(railGeo,new T.MeshPhongMaterial({color:'#92a2aa',specular:'#fee',shininess:34}),16);
 let n=0;
 function bar(x,v0,v1,z){
   const point=v=>{const [a,b]=f(x,v);return new T.Vector3(a,stairHeight(v)+z,-b)};
   const a=point(v0),b=point(v1),offset=b.clone().sub(a);
   const obj=new T.Object3D();obj.position.copy(a).lerp(b,.5);
   obj.scale.y=offset.length();obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),offset.normalize());
   obj.updateMatrix();rails.setMatrixAt(n++,obj.matrix)
 }
 for(const start of [top,top+run+landing]){
   for(let i=0;i<steps;i++){
     const depth=run/steps,v=start+(i+.5)*depth,h=stairHeight(v-depth/2);
     q(u,v,h/2,w,h,depth+.006,i%2?'#b4ab9c':'#b8ae9f');
     q(u,v+depth*.27,h+.006,w-.04,.014,.054,'#736c62');
     for(const side of [-1,1])q(u+side*(w/2-.2),v,h+.011,.082,.023,depth,'#efb53c')
   }
 }
 for(const side of [-1,1]){
   const x=u+side*(w/2-.23),points=[1.53,top,top+run,top+run+landing,foot];
   for(let i=1;i<points.length;i++){
     for(const z of [.51,1.01])bar(x,points[i-1],points[i],z);
     for(const t of [0,.25,.5,.75]){
       const v=points[i-1]+(points[i]-points[i-1])*t;
       q(x,v,stairHeight(v)+.465,.067,1.1,.067,steel,posts)
     }
   }
   q(x,foot,.525,.088,1.05,.088,steel,posts)
 }
 scene.add(rails);
 selectable('L05',f(u,1.38),az,5.45,w,4.18,1.88);
 for(const start of [top,top+run+landing]){
   for(let i=0;i<4;i++){
     const v=start+(i+.5)*run/4,h=stairHeight(v);
     selectable('L05',f(u,v),az,h*.5,w,h,run/4)
   }
 }
 for(const shop of data.edits.shops)if(shop.id!=='L07'&&shop.id!=='L04')shopFront(shop);
 const room=diningRoom(scene,{plane,label,selectable,glowing,indoor,posts,lobby});
 return (p,eye)=>{
   room(p,eye);
   const open=Math.max(glassSlide(p),glassSlide(eye));
   for(const {leaf,side} of slides){
     const [x,y]=f(u+side*entranceHalf*(.5+open),g);
     leaf.position.set(x,0,-y)
   }
 };
 function shopFront(shop){
   const {id,center,az:a,width,depth}=shop;
   const pos=basis(center,a),draw=plane(center,a),v=depth/2;
   const length={L02:6.16,L03:4.26,L06:1.94}[id];
   const span=width+(id==='L02'?.48:1.06);
   draw(0,v+length/2,.012,span,.024,length,'#bcb6ab');
   const nx=Math.round(span/1.13),ny=Math.ceil(length/.86);
   for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
     const tile=['#ccc6b9','#c7c2b6','#c9c3b9','#c6c1b4'][(i*3+j*7+i*j)%4];
     draw((i+.5-nx/2)*span/nx,v+(j+.5)*length/ny,.026,span/nx-.019,.021,length/ny-.018,tile)
   }
   draw(0,v+.38,.045,width,.024,.74,'#989080');
   draw(0,v+.95,.047,1.7,.026,.81,'#545e5b');
   for(let i=-3;i<=3;i++)draw(0,v+.95+i*.095,.063,1.64,.009,.023,'#717876');
   if(id==='L06'){
     const black='#273337',silver='#d4dad7',accent='#d24535';
     selectable(id,center,a,1.52,width,3.04,depth+.26);
     draw(0,0,1.47,width,2.84,depth,silver);
     for(const edge of [-1,1]){
       for(let j=-6;j<=6;j++)draw(edge*(width/2+.02),j*.176,1.48,.074,2.74,.066,'#b0bebb');
       for(const z of [.17,2.84])draw(0,0,z,width+.14,.12,depth+.16,black);
       for(const g of [-1,1])draw(edge*(width/2-.035),g*v,1.50,.165,2.74,.171,black)
     }
     for(let j=-16;j<=16;j++)draw(j*.174,-v,1.47,.082,2.59,.07,'#b3bfbb');
     draw(0,.11,2.955,width+.24,.13,depth+.38,silver);
     for(let j=-14;j<=14;j++)draw(j*.21,.11,3.057,.08,.078,depth+.25,'#a5b6b9');
     draw(0,v+.1,2.68,width+.1,.64,.23,black);
     draw(0,v+.24,2.37,width+.16,.074,.068,accent);
     label('顺丰速运',pos(0,v+.23),a,2.36,.54,2.70,'#fff',null,'sans',id);
     draw(0,v+.55,2.29,5.87,.092,1.04,'#5d6869');
     draw(0,v+1.06,2.245,5.88,.1,.074,accent);
     draw(0,v+.91,2.206,5.49,.05,.095,'#fff5cc',glowing);
     draw(0,v+.066,1.31,3.52,1.76,.095,'#23333c');
     draw(0,v+.324,.865,3.78,.095,.84,black);
     for(let row=0;row<3;row++){
       const y=.95+row*.41;
       draw(0,v+.145,y,3.52,.049,.142,'#a3acad');
       for(let j=-3;j<=3;j++){
         if((row+j+4)%6===0)continue;
         const h=.182+((row+j+4)%3)*.062;
         draw(j*.472,v+.173,y+h*.5+.03,.401,h,.186,(j+row)%2?'#ddbd8c':'#b79668');
         draw(j*.472,v+.27,y+h*.51+.03,.16,.089,.023,'#e6e7d8')
       }
     }
     draw(-2.32,v+.071,1.169,1.02,2.13,.12,black);
     draw(-2.32,v+.15,1.28,.81,1.8,.05,'#3b565f',lobby);
     draw(-1.96,v+.206,1.07,.036,.29,.055,silver);
     draw(2.29,v+.15,1.46,.92,.74,.095,black);
     label('寄取件',pos(2.29,v+.211),a,.84,.28,1.5,'#fff',null,'sans',id);
     for(const side of [-1,1])draw(side*1.76,v+.15,1.478,.078,1.647,.15,black);
     draw(0,v+.17,.155,width+.36,.25,1.05,'#b5b3a7');
     return
   }
   if(id==='L03')return drinks(shop,{pos,draw,selectable,label,glowing,posts,lobby});
   const red='#006856',detail='#ffe3a4';
   selectable(id,center,a,1.94,width,3.88,depth+.15);
   draw(0,-.045,1.89,width,3.78,depth,'#d1c7b0');
   draw(0,v,1.46,width-.18,2.85,.12,'#243e48');
   draw(0,v+.23,.095,width+.32,.19,1.16,'#ada89f');
   draw(0,v+.28,3.24,width+.09,.97,.46,red);
   draw(0,v+.54,2.77,width+.23,.083,.29,detail);
   draw(0,v+.21,3.79,width+.34,.16,.85,frame);
   label('欣苑小卖部',pos(0,v+.538),a,4.22,.84,3.24,'#ffffff',null,'sans',id);
   const count=5,period=(width-.22)/count;
   for(let i=0;i<count;i++){
     const shift=i-(count-1)/2,x=shift*period;
     draw(x,v+.122,1.425,period-.085,2.46,.067,shift===0?'#183640':'#486771',shift===0?lobby:boxes);
     draw(x-period/2,v+.21,1.416,.065,2.56,.07,frame);
     if(!shift){
       draw(x,v+.25,1.42,.052,2.43,.047,steel);
       for(const side of [-1,1])draw(x+side*.121,v+.292,1.19,.033,.48,.054,'#e9e2ce');
       continue
     }
     draw(x,v+.294,2.41,period-.14,.064,.092,'#fff3ce',glowing);
     draw(x,v+.259,.38,period-.065,.33,.26,red);
     for(let row=0;row<3;row++){
       const y=.64+.48*row;
       draw(x,v+.268,y,period-.11,.053,.234,'#cfc7b5');
       for(let j=0;j<5;j++){
         const height=.18+.038*((i*3+j*7+row)%6);
         const cx=x+(j-2)*period*.163;
         const color=['#c5965e','#71a990','#cf6842','#e5d5a2','#749fbe','#dbb44f','#ad5c4f'][(i*2+row*3+j)%7];
         draw(cx,v+.262,y+height/2+.03,period*.135,height,.14,color);
         draw(cx,v+.336,y+height*.6,period*.092,.053,.016,'#f7eedd')
       }
     }
     draw(x,v+.362,2.18,period-.065,.088,.08,steel)
   }
   draw((width-.22)/2,v+.22,1.44,.076,2.58,.087,frame);
   for(const side of [-1,1]){
     draw(side*(width/2-.26),v+.55,3.22,.085,.55,.056,detail);
     draw(side*(width/2-.105),v+.38,1.41,.218,2.68,.27,frame)
   }
   draw(0,.32,3.91,width+.65,.19,depth+1.36,'#405e5a');
   draw(0,.24,4.03,width+.4,.094,depth+1.1,'#6e8785');
   for(let j=-10;j<=10;j++)draw(j*.38,.2,4.1,.045,.06,depth+1.14,'#b4c4b9');
   draw(0,v+.76,2.68,width+.12,.123,1.18,frame);
   for(let i=0;i<19;i++){
     const x=(i-9)*width/19;
     draw(x,v+1.36,2.57,width/19,.226,.082,i%2?red:'#f9f3dc')
   }
 }
}
