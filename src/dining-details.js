import * as THREE from 'three';
import {basis} from './places.js';
import {atRear,rear,link,counters,rack,washrooms,washWall,washWidth,stepDepth} from './hall.js';

// A stylised architectural frieze keeps the placement of the photo display
// without distributing the reference photos or the portraits in them.
export function galleryPanel(scene,{plane,indoor,glowing},cx,width){
 const az=rear.az+Math.PI,origin=atRear(cx,-link.south),at=basis(origin,az),q=plane(origin,az);
 q(0,.267,3.318,width,1.04,.153,'#715e46',indoor);
 q(0,.353,3.318,width-.092,.982,.046,'#d7e2e1',indoor);
 q(0,.344,2.78,width-.142,.026,.094,'#e4f5ff',glowing);
 const canvas=document.createElement('canvas');
 canvas.width=1024;canvas.height=156;
 const g=canvas.getContext('2d');
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 rect(0,0,1024,156,'#e4eced');
 for(let i=0;i<4;i++){
   const left=i*256+4;
   rect(left,2,248,152,'#2a455e');
   rect(left+2,4,244,119,'#a3bccd');
   for(let j=0;j<17;j++){
     const x=left+5+j*14,mid=Math.abs(j-8),n=i===1?4:3;
     const top=41-Math.max(0,3-mid)*6+i*2;
     rect(x,top,14,114-top,'#e3e6e1');
     rect(x,top,14,4,'#253f54');
     for(let k=0;k<n;k++)rect(x+3,top+9+k*15,8,10,'#4a5c69');
     if(mid<3)rect(x+1,93,11,21,'#263f56')
   }
   rect(left+2,114,244,7,'#7d93a2');
   for(let j=0;j<23;j++){
     const x=left+6+((j*15+i*13)%56)+(j%2?175:0);
     const y=75+Math.cos(j*26+i)*19;
     rect(x-1,y,2,112-y,'#3a4752');
     g.beginPath();g.arc(x,y,5+3*Math.sin(j),0,2*Math.PI);
     g.fillStyle=j%2?'#486377':'#314958';g.fill()
   }
   rect(left+60,136,128,2,'#a6c3d2')
 }
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
 const panel=new THREE.Mesh(new THREE.PlaneGeometry(width-.15,.903),new THREE.MeshBasicMaterial({map}));
 const [x,y]=at(0,.39);
 panel.position.set(x,3.32,-y);panel.rotation.y=az;scene.add(panel)
}

export function bakery(scene,{plane,label,indoor,glowing}){
 const cases=counters.filter(c=>c.kind==='island');
 const tray='#ca955e',bronze='#805435',metal='#dcba89',dark='#483831';
 const loaves=[],panes=[];
 for(const {x,t,angle,len,depth,name,face} of cases){
   const point=basis(atRear(x,-t),angle),q=plane(point(0,depth/2),angle);
   const box=(u,z,y,w,h,d,color)=>q(u,z,y,w,h,d,color,indoor);
   box(0,-depth/2,.17,len-.06,.19,depth-.08,dark);
   box(0,-depth/2,.508,len,.54,depth,bronze);
   box(0,-depth/2,.786,len,.057,depth+.05,metal);
   box(0,-depth+.033,1.173,len,.866,.067,'#a66b38');
   box(0,-.35,1.618,len,.08,.72,metal);
   box(0,-.07,1.617,len,.046,.096,bronze);
   const bays=Math.round(len/1.34),pitch=len/bays;
   for(let i=0;i<=bays;i++){
     const u=i*pitch-len/2;
     box(u,-.023,1.171,.035,.836,.056,metal);
     box(u,-.45,1.548,.041,.096,.82,metal);
     if(i===bays)continue;
     box(u+pitch/2,.005,.49,pitch-.069,.437,.043,'#f7ebd5');
     const xy=point(u+pitch/2,depth/2-.02);
     panes.push({xy,angle,pitch});
     for(let j=0;j<2;j++){
       const y=.828+j*.389;
       box(u+pitch/2,-.434,y,pitch-.062,.046,.727,tray);
       box(u+pitch/2,-.088,y+.033,pitch-.077,.05,.022,metal);
       box(u+pitch/2,-.055,y+.048,.249,.086,.024,'#fff2d7');
       q(u+pitch/2,-.137,y+.322,pitch-.067,.027,.045,'#ffdfa6',glowing);
       for(let k=0;k<4;k++){
         const a=u+pitch*(k+.5)/4,kind=(i+2*j)%3;
         if(kind===1){
           box(a,-.374,y+.105,.208,.165,.264,'#e7b564');
           box(a,-.374,y+.192,.22,.03,.273,'#fff1d3');
           box(a,-.374,y+.218,.084,.029,.113,'#bd4433')
         }else{
           const p=point(a,depth/2-.355);
           loaves.push({p,y:y+.075,angle,long:kind===2,shade:(k+j)%2?'#e4a04d':'#bb6926'});
           for(const s of [-1,1])box(a,-.355+s*.05,y+.158,.107,.017,.019,'#f3cd87')
         }
       }
     }
   }
   if(face==='down'){
     for(const s of [-1,1])box(s*1.64,-.45,3.407,.03,1.33,.03,dark);
     box(0,-.45,2.729,4.4,.824,.184,'#b73f2a');
     box(0,-.439,2.31,4.46,.046,.216,metal);
     q(0,-.43,2.281,4.26,.021,.135,'#fff2cc',glowing);
     label(name,point(0,depth/2-.34),angle,2.89,.616,2.744,'#fff1da',null,'sans','L08');
     label('面包 · 糕点',point(0,depth/2+.039),angle,1.42,.223,.49,bronze,'#f7ebd5','sans','L08')
   }
 }
 const dummy=new THREE.Object3D();
 function place(mesh,i,[x,y],h,a,w,b,d){
   dummy.position.set(x,h,-y);dummy.rotation.y=a;dummy.scale.set(w,b,d);
   dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)
 }
 const buns=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,6),new THREE.MeshBasicMaterial(),loaves.length);
 loaves.forEach(({p,y,angle,long,shade},i)=>{
   place(buns,i,p,y,angle,.128,.095,long?.25:.142);
   buns.setColorAt(i,new THREE.Color(shade))
 });
 const glass=new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshPhongMaterial({transparent:true,opacity:.145,depthWrite:false,color:'#b4d5db',shininess:85}),panes.length);
 panes.forEach(({xy,angle,pitch},i)=>place(glass,i,xy,1.193,angle,pitch-.035,.75,.015));
 scene.add(glass,buns);
 const r=plane(atRear(rack.x,-rack.t),rear.az);
 for(const s of [-1,1])for(const z of [-1,1])r(.337*s,.736*z,.914,.042,1.67,.042,'#354349',indoor);
 for(let n=0;n<5;n++){
   const y=.21+n*.369;
   r(0,0,y,.734,.043,1.53,'#485057',indoor);
   for(const z of [-.46,.04,.535])for(let i=0;i<5-n%2;i++)
     r(0,z,y+.053+i*.044,.573,.038,.416,n%2?'#772e30':'#8e4136',indoor)
 }
}

export function exitPassage({plane,label,indoor,glowing}){
 const a=rear.az+Math.PI/2,origin=atRear(washWall,0),q=plane(origin,a),point=basis(origin,a);
 const block=(u,z,y,w,h,d,col)=>q(u,z,y,w,h,d,col,indoor);
 const light='#eee6d5',stone='#c5bdb3',brown='#a28b76';
 const end=link.vestibule;
 const wall=(from,to)=>{
   // End the washroom return behind the street cladding.
   const inset=from===0?.048:0;
   const u=(from+to+inset)/2,w=to-from-inset;
   block(u,-.12,2.03,w,4.06,.24,light);
   block(u,.012,.76,w,1.42,.03,stone);
   for(let k=0;k<3;k++)block(u,.033,.58+k*.434,w,.017,.014,'#9b938c');
   for(let v=from+.61;v<to;v+=.61)block(v,.031,.76,.012,1.41,.019,'#9b938c')
 };
 block(end/2,.28,.161,end,.177,stepDepth,'#b7ada0');
 block(end/2,.28,.246,end,.023,stepDepth+.01,'#eee7d9');
 let prev=0;
 for(const {name,t,color} of washrooms){
   const w=washWidth;
   wall(prev,t-w/2);
   prev=t+w/2;
   block(t,-.12,3.285,w,1.49,.24,light);
   block(t,-.236,1.382,w-.02,2.25,.091,'#735948');
   for(const s of [-1,1]){
     block(t+s*w/2,-.157,1.416,.091,2.38,.413,brown);
     block(t+s*.25,-.175,1.363,.434,1.97,.054,'#866f5d')
   }
   block(t,-.108,2.576,w+.086,.114,.284,brown);
   block(t-.417,-.084,1.209,.048,.355,.086,'#e9dcba');
   block(t,.009,1.892,1.01,.36,.087,color);
   label(name,point(t,.06),a,.947,.29,1.897,'#fff',null,'sans','L08');
   block(t,.573,.167,1.22,.155,.025,'#9a2320');
   label('小心台阶',point(t,.594),a,1.08,.139,.172,'#fff',null,'sans','L08')
 }
 wall(prev,end);
 const bx=3.29;
 block(bx,.213,.653,.545,.799,.339,'#c42828');
 block(bx,.397,.736,.493,.042,.035,'#7d151c');
 label('灭火器箱',point(bx,.407),a,.484,.132,.871,'#fff',null,'sans','L08');
 label('119',point(bx,.41),a,.268,.112,.508,'#fff',null,'sans','L08');
 const top=plane(rear.center,rear.az);
 top(0,-end/2,3.385,4.78,.14,end,'#e6ded2',indoor);
 for(const t of [1.4,4.7])top(0,-t,3.298,1.2,.053,.48,'#fffee9',glowing);
 top(0,-.5,3.123,1.22,.34,.116,'#108253',indoor);
 label('安全出口',atRear(0,-.57),rear.az+Math.PI,1.06,.238,3.123,'#f3ffff',null,'sans','L08')
}
