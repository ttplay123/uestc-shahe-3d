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
 q(u,top/2,(rise-.082)/2,w-.021,rise-.082,top,'#b1a895');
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
     q(u,v,h/2,w,h,depth,i%2?'#b4ab9c':'#b8ae9f');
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
 for(const shop of data.edits.shops)if(shop.id==='L03'||shop.id==='L06')shopFront(shop);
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
   if(id==='L03'){
     const length=4.26;
     const span=width+1.06;
     draw(0,v+length/2,.012,span,.024,length,'#bcb6ab');
     const nx=Math.round(span/1.13),ny=Math.ceil(length/.86);
     for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
       const tile=['#ccc6b9','#c7c2b6','#c9c3b9','#c6c1b4'][(i*3+j*7+i*j)%4];
       draw((i+.5-nx/2)*span/nx,v+(j+.5)*length/ny,.026,span/nx-.019,.021,length/ny-.018,tile)
     }
     draw(0,v+.38,.045,width,.024,.74,'#989080');
     draw(0,v+.95,.047,1.7,.026,.81,'#545e5b');
     for(let i=-3;i<=3;i++)draw(0,v+.95+i*.095,.063,1.64,.009,.023,'#717876');
   }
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
     // Shallow striped awning and the projecting sign visible from the bays.
     for(let j=-16;j<=16;j++){
       const col=j%2?'#e5dec8':'#667c91';
       draw(j*.173,v+.55,2.29,.173,.092,1.04,col);
       draw(j*.173,v+1.06,2.212,.173,.136+(j%2?.026:0),.074,col)
     }
     const side=plane(pos(-width/2-.024,0),a-Math.PI/2);
     side(0,.028,.388,depth,.664,.118,'#34778d');
     side(-.196,.078,1.537,1.776,1.393,.071,'#6f7675');
     for(let i=-6;i<=6;i++)side(-.196,.118,1.533+.11*i,1.75,.052,.042,'#989b94');
     side(-.318,.364,2.469,1.942,.085,.806,silver);
     for(let i=-6;i<=6;i++){
       const col=i%2?'#dedbc9':'#637a91';
       side(-.318+i*.148,.39,2.532,.149,.063,.811,col);
       side(-.318+i*.148,.804,2.457,.149,.157,.056,col)
     }
     side(.996,.211,2.527,.72,.734,.399,black);
     const [cx,cy]=pos(-width/2-.452,.996);
     const rim=new T.Mesh(new T.RingGeometry(.281,.317,32),new T.MeshLambertMaterial({color:'#f5f4ed'}));
     rim.position.set(cx,2.527,-cy);rim.rotation.y=a-Math.PI/2;scene.add(rim);
     label('SF',pos(-width/2-.458,.996),a-Math.PI/2,.461,.343,2.546,'#fff',null,'latin',id);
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
 }
}
