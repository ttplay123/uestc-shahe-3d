import * as T from 'three';
import {data,basis} from './places.js';
import {dining,stair,stairHeight} from './activity.js';
import {diningRoom} from './dining.js';
import {drinks} from './drinks.js';

export function services(scene,{plane,label,pick,boxes,lobby,glowing,posts,indoor}){
 const {origin,az,u,width:w,run,rise,top,steps,foot,landing}=stair;
 const q=plane(origin,az),f=dining;
 const wall='#e4b35d',frame='#f1e5cc',steel='#6c838a',glass='#274658';
 const selectable=(key,xy,a,y,width,h,d)=>{
   const mesh=new T.Mesh(new T.BoxGeometry(width,h,d),new T.MeshBasicMaterial({visible:false}));
   mesh.position.set(xy[0],y,-xy[1]);mesh.rotation.y=a;mesh.userData.key=key;pick.push(mesh);
   mesh.updateMatrixWorld()
 };
 // Stair tower, recessed landing and the two signs visible in the campus panorama.
 q(u,.02,5.28,4.59,10.56,.92,wall);
 for(const side of [-1,1]){
   q(u+side*2.15,1.55,5.23,.38,10.46,2.85,'#d5a35c');
   q(u+side*1.87,1.14,5.04,.19,10.08,1.64,'#e7b666');
   q(u+side*.65,.574,rise+1.14,1.265,2.24,.095,'#375363',lobby);
   q(u+side*.115,.672,rise+.96,.042,.41,.08,frame)
 }
 q(u,1.34,10.55,4.62,.19,3.25,'#e9c28c');
 q(u,1.32,8.97,4.11,2.97,2.81,wall);
 q(u,2.76,8.91,2.31,2.78,.13,glass);
 for(const j of [-1,0,1])q(u+j*1.1,2.84,8.91,.06,2.78,.06,steel);
 for(const z of [7.59,8.47,9.35,10.24])q(u,2.85,z,2.33,.047,.04,frame);
 q(u,2.04,7.48,4.59,.17,2.12,frame);
 q(u,.51,rise+1.34,3.55,2.75,.1,'#d7caa7');
 for(const s of [-1,0,1])q(u+s*1.31,.648,rise+1.14,.048,2.27,.055,frame);
 q(u,.654,rise+2.24,2.66,.066,.06,frame);
 q(u,.57,rise+2.54,2.57,.49,.1,'#365451');
 label('学生活动中心',f(u,.633),az,1.99,.345,rise+2.53,'#fff5dc',null,'sans','L05');
 q(u,1.86,7.36,1.57,.097,.28,'#fff2cd',glowing);
 q(u,1.39,rise+.018,2.22,.029,.99,'#475f58');
 for(const side of [-1,1]){
   q(u+side*.678,.671,rise+.88,1.231,.117,.032,'#c3c5b7');
   q(u+side*1.551,.635,rise+1.65,.382,.53,.076,'#39534b');
   label('2F',f(u+side*1.551,.682),az,.337,.246,rise+1.65,'#fff4d6',null,'sans','L05');
   q(u+side*1.732,1.66,rise+1.44,.117,1.09,1.073,'#416258');
   for(let i=0;i<3;i++){
     const v=1.339+i*.31;
     q(u+side*1.663,v,rise+1.45,.026,.73,.266,['#efe3bd','#f2f1db','#d8e6e6'][i]);
     for(let j=0;j<5;j++)q(u+side*1.645,v,rise+1.71-.074*j,.014,j===0?.047:.015,.189,j===0?'#ae5031':steel)
   }
   for(const v of [top,top+run+.7,foot-.3]){
     q(u+side*(w/2-.06),v,stairHeight(v)+.83,.083,.111,.099,'#ffe9af',glowing)
   }
 }
 q(0,1.23,8.62,19.43,1.56,1.87,'#e6c16e');
 for(let i=0;i<6;i++){
   const x=(i-2.5)*1.73;
   q(x,2.198,8.62,1.64,1.42,.098,'#edc971');
   label('学生活动中心'[i],f(x,2.263),az,1.16,1.25,8.62,'#972b22',null,'kai','L05')
 }
 q(0,6.43,4.88,14.68,1.43,.35,'#faf4df');
 q(0,6.46,5.62,14.95,.084,.46,'#e5d6b8');
 label('阳光餐厅',f(0,6.633),az,7.44,1.29,4.88,'#a22622',null,'kai','A15');
 selectable('A15',f(0,2.4),az,2.23,17.52,4.41,.2);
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
   const x=u+side*(w/2-.06),points=[.6,top,top+run,top+run+landing,foot];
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
 for(const shop of data.edits.shops)shopFront(shop);
 return diningRoom(scene,{plane,label,selectable,glowing,indoor});
 function shopFront(shop){
   const {id,center,az:a,width,depth}=shop;
   const pos=basis(center,a),draw=plane(center,a),v=depth/2;
   const length={L02:6.16,L03:4.26,L04:7.2,L06:1.94,L07:4.33}[id];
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
   if(id==='L03'||id==='L07')return drinks(shop,{pos,draw,selectable,label,glowing,posts,lobby});
   const kiosk=id==='L02';
   const red=kiosk?'#006856':'#135a84';
   const detail=kiosk?'#ffe3a4':'#f0c45d';
   const title=kiosk?'欣苑小卖部':'校园超市';
   selectable(id,center,a,1.94,width,3.88,depth+.15);
   draw(0,-.045,1.89,width,3.78,depth,'#d1c7b0');
   draw(0,v,1.46,width-.18,2.85,.12,'#243e48');
   draw(0,v+.23,.095,width+.32,.19,1.16,'#ada89f');
   draw(0,v+.28,3.24,width+.09,.97,.46,red);
   draw(0,v+.54,2.77,width+.23,.083,.29,detail);
   draw(0,v+.21,3.79,width+.34,.16,.85,frame);
   label(title,pos(0,v+.538),a,kiosk?4.22:5.16,.84,3.24,'#ffffff',null,'sans',id);
   const count=kiosk?5:9,period=(width-.22)/count;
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
   if(kiosk){
     draw(0,.32,3.91,width+.65,.19,depth+1.36,'#405e5a');
     draw(0,.24,4.03,width+.4,.094,depth+1.1,'#6e8785');
     for(let j=-10;j<=10;j++)draw(j*.38,.2,4.1,.045,.06,depth+1.14,'#b4c4b9')
   }
   {
     draw(0,v+.76,2.68,width+.12,.123,1.18,frame);
     for(let i=0;i<19;i++){
       const x=(i-9)*width/19;
       draw(x,v+1.36,2.57,width/19,.226,.082,i%2?red:'#f9f3dc')
     }
   }
 }
}
