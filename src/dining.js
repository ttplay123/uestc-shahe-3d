import * as T from 'three';
import {basis,d2} from './places.js';
import {stair} from './activity.js';
import {bakery,exitPassage,galleryPanel} from './dining-details.js';
import {atRear as f,rear,hall,tables,pillars,counters,doorFraction,entranceDoors,dividers,screens,link,diningWindows,floors,X,T as depth,bevel} from './hall.js';

export function diningRoom(scene,{plane,label,selectable,glowing,indoor,posts,lobby}){
 const {length:l,frontX,exit,sideX}=hall;
 bakery(scene,{plane,label,indoor,glowing});
 exitPassage({plane,label,indoor,glowing});
 const {center,az}=rear,q=plane(center,az),front=plane(stair.facade,stair.az);
 const black='#303636',silver='#c3c8c5',ivory='#f3ede1',base='#b7b1a4';
 const room=(x,v,y,a,h,d,col)=>q(x,v,y,a,h,d,col,indoor);
 const sign=(text,x,v,width,h,z,ink,dir=az)=>label(text,f(x,v),dir,width,h,z,ink,null,'sans','L08');

 // A dark display over the main entrance. The activity-centre entrance is separate.
 front(0,3.3,.032,18.65,.066,8.1,'#bab8af');
 front(0,2.1,4.14,18.552,.93,.46,'#eee9d6');
 front(0,2.17,3.89,7.86,2.33,.26,'#23262b');
 front(0,2.32,3.89,7.61,2.13,.055,'#15191a');
 front(0,2.2,2.725,4.94,.14,.34,black);
 front(0,.82,3.15,4.9,.2,2.88,ivory,indoor);
 front(0,2.39,2.625,4.61,.044,.062,'#fff9df',glowing);
 for(const s of [-1,1]){
   front(s*2.365,.825,1.53,.168,3.06,2.84,'#dfdbcd');
   front(s*1.91,2.11,1.36,.74,2.71,.085,'#526971',lobby);
   front(s*2.24,2.19,1.35,.075,2.72,.13,silver);
   front(s*8.95,.78,1.81,.57,3.64,2.83,'#ece6d1');
   for(let j=0;j<5;j++){
     const x=s*(2.97+j*1.253);
     front(x,2.09,1.89,1.27,3.7,.14,'#788e8b',lobby);
     front(x+s*.602,2.23,1.86,.075,3.72,.099,silver);
     front(x,2.23,2.62,1.27,.077,.079,silver);
     front(x,2.22,.14,1.27,.28,.09,'#6d7169')
   }
 }
 for(const x of [-4.25,4.25])front(x,2.41,2.07,.59,4.13,.59,'#f0ecd9',posts);
 // The rear door opens onto a short tiled passage. Its flexible slats separate as the walker approaches.
 q(0,.06,3.54,5.09,1.04,.43,'#d8cbb6');
 q(0,0,3.04,3.48,.21,.5,silver);
 q(0,1.32,.025,5.31,.05,3.75,'#bdbab3');
 for(const s of [-1,1]){
   q(s*1.99,.06,1.54,.91,3.08,.41,'#d6c9b9');
   q(s*1.548,.22,1.49,.09,2.98,.096,'#877e6c');
   room(s*1.99,-.16,1.5,.92,3,.12,ivory)
 }
 selectable('L08',f(0,.3),az,1.83,4.84,3.69,.54);
 const motor=new T.MeshLambertMaterial({color:silver}),safety=new T.MeshBasicMaterial({color:'#ddb57f'});
 const clear=new T.MeshPhongMaterial({color:'#a5c5cb',opacity:.23,transparent:true,depthWrite:false,shininess:85});
 const pvc=new T.MeshPhongMaterial({color:'#dee6db',opacity:.25,transparent:true,depthWrite:false,shininess:96,side:T.DoubleSide});
 const side=entranceDoors[1],gate=plane(side.pt,side.az);
 gate(0,.72,.033,5.34,.07,2.9,'#aba598');
 gate(0,.27,3.42,5.07,.67,.65,'#e5dcc5');
 gate(0,1.02,3.78,5.33,.12,2.37,'#a0b1ad');
 gate(0,2.2,3.78,5.34,.14,.094,silver);
 gate(0,.13,2.89,4.08,.4,.35,black);
 gate(0,.41,2.79,3.62,.066,.13,'#fff6e3',glowing);
 for(const s of [-1,1]){
   gate(s*1.696,0,1.38,.699,2.76,.123,'#42616a',lobby);
   gate(s*2.05,.13,1.53,.21,3.06,.56,ivory);
   gate(s*1.365,.17,1.39,.075,2.78,.11,silver);
   gate(s*1.71,.12,1.08,.67,.08,.091,silver)
 }
 selectable('L14',side.pt,side.az,1.91,4.58,3.82,.63);
 const sliders=[];
 for(const door of entranceDoors)for(const s of [-1,1]){
   const {opening}=door;
   const leaf=new T.Group();leaf.rotation.y=door.az;scene.add(leaf);
   const part=(x,y,z,a,h,d,m)=>{
     const obj=new T.Mesh(new T.BoxGeometry(a,h,d),m);
     obj.position.set(x,y,z);leaf.add(obj)
   };
   part(0,1.355,0,opening*.5,2.66,.031,clear);
   for(const edge of [-1,1])part(edge*(opening*.25-.027),1.35,0,.055,2.68,.088,motor);
   for(const z of [.105,2.623])part(0,z,0,opening*.5,.117,.078,motor);
   part(0,1.025,0,opening*.5,.069,.04,safety);
   part(-s*.55,1.24,.09,.031,.41,.077,motor);
   sliders.push({leaf,s,door,point:basis(door.pt,door.az)})
 }
 const curtains=new T.InstancedMesh(new T.BoxGeometry(1,1,1),pvc,14);
 curtains.frustumCulled=false;scene.add(curtains);
 const pivot=new T.Object3D(),curtain=f(0,-link.curtain);
 let last=-1;
 function doorway(point,eye){
   for(const {leaf,s,point:at,door} of sliders){
     const open=Math.max(doorFraction(point,door.pt),doorFraction(eye,door.pt));
     const [x,y]=at(s*door.opening*(.25+.5*open),door.id==='A15'?.32:.18);
     leaf.position.set(x,0,-y)
   }
   const lift=Math.max(doorFraction(point,curtain),doorFraction(eye,curtain));
   if(lift===last)return;
   last=lift;
   for(let i=0;i<14;i++){
     const u=(i-6.5)*.34,dir=Math.sign(u),bend=dir*lift*(1-Math.abs(u)/2.55);
     const [x,y]=f(u+bend*1.19,-link.curtain+i%2*.038);
     pivot.position.set(x,1.55+.24*Math.abs(bend),-y);
     pivot.rotation.order='YXZ';pivot.rotation.set(.03*Math.cos(i),az,bend*.47);
     pivot.scale.set(.346,2.78-.33*Math.abs(bend),.016);
     pivot.updateMatrix();curtains.setMatrixAt(i,pivot.matrix)
   }
   curtains.instanceMatrix.needsUpdate=true
 }
 doorway(null);

 for(const {x,t,w,d} of floors){
   room(x,-t,.049,w,.058,d,'#bfbdb4');
   // Recess the front edge of the ceiling behind the facade crown.
   const reveal=t-d/2<.01?.087:0;
   room(x,-t-reveal/2,4.103,w,.17,d-reveal,'#acaaa2');
   for(let a=Math.ceil((x-w/2+1)/4.2);a*4.2<x+w/2-1;a++){
     for(let b=Math.ceil((t-d/2+.56)/3.54);b*3.54<t+d/2-.44;b++){
       room(a*4.2,-b*3.54,3.97,1.83,.089,.61,'#8f9090');
       q(a*4.2,-b*3.54,3.916,1.74,.038,.54,'#fffffa',glowing)
     }
   }
 }
 room(frontX,-(l+exit)/2,.049,4.76,.058,exit-l,'#d5cbb8');
 // Two glazed wall sections meet at the change of facade direction.
 const pane=new T.MeshPhongMaterial({color:'#8eafc9',transparent:true,opacity:.32,depthWrite:false,shininess:78});
 for(const {a,b} of diningWindows){
   const dir=Math.atan2(b[1]-a[1],b[0]-a[0]),len=d2(a,b),draw=plane(a,dir);
   const frame=(x,y,w,h,d,col)=>draw(x,0,y,w,h,d,col,indoor);
   frame(len/2,.435,len,.87,.65,ivory);frame(len/2,.889,len,.061,.79,silver);
   const glass=new T.Mesh(new T.BoxGeometry(len,2.93,.041),pane);
   glass.rotation.y=dir;glass.position.set((a[0]+b[0])/2,2.35,-(a[1]+b[1])/2);scene.add(glass);
   const count=Math.round(len/1.16);
   for(let j=0;j<=count;j++){
     frame(j*len/count,2.36,j%3?.068:.13,2.96,.16,j%3?'#afb6b4':'#647277')
   }
   for(const y of [.96,2.27,3.77])frame(len/2,y,len,.083,.187,'#96a5a6')
 }
 for(const {x,t,w,d,kind} of dividers){
   if(kind==='returns'){
     const width=Math.min(w,2.04),length=Math.min(d,5.66);
     room(x,-t,.56,w,.97,d,'#dfc481');
     room(x,-t,1.09,w+.08,.115,d+.09,silver);
     const n=Math.max(2,Math.floor(length/1.05));
     for(let i=0;i<n;i++){
       const z=-t+((i+.5)/n-.5)*length;
       room(x,z,1.236,width*.77,.217,length/n-.08,i%2?'#245693':'#62675e');
       room(x,z,1.342,width*.77-.13,.032,length/n-.17,i%2?'#173763':'#444642')
     }
     const side=t<10?-1:1;
     sign('餐具回收',x+side*(w/2+.012),-t,3.12,.46,.628,'#223d65',az+side*Math.PI/2);
     sign('餐具回收',x,-t-d/2-.02,Math.min(w*.88,2.9),.4,.63,'#213c66',az+Math.PI);
     continue
   }
   room(x,-t,2.04,w,4.08,d,ivory);
   room(x,-t,.6,w+.014,1.14,d+.014,'#dbd5cd');
   room(x,-t,.156,w+.04,.16,d+.045,'#8b887e');
   room(x,-t,1.19,w+.03,.046,d+.036,'#b1aea7')
 }

 // Front and rear reveals. The floor stops at the separate stairwell.
 const curb=(a,b,t)=>room((a+b)/2,-t,2.04,b-a,4.08,.22,ivory);
 curb(hall.left,sideX-2.02,l-.16);curb(sideX+2.02,frontX-2.29,l-.16);
 curb(frontX+2.29,X(324),l-.16);
 room(frontX,-l+.16,3.52,4.62,1.03,.22,ivory);
 room(sideX,-l+.16,3.52,4.08,1.03,.22,ivory);
 for(const x of [frontX,sideX]){
   room(x,-l+.314,3.15,1.34,.36,.095,'#09875a');
   sign('安全出口',x,-l+.371,1.1,.265,3.15,'#f4fff1')
 }
 room(0,-link.curtain,3.53,4.86,1.1,.39,ivory);
 room(0,-link.curtain,2.99,4.66,.24,.45,silver);
 for(let i=0;i<4;i++)room(0,-link.curtain-.24,2.91+i*.049,3.31,.022,.065,black);
 room(0,-link.curtain-.232,3.39,1.31,.36,.097,'#008750');
 sign('安全出口',0,-link.curtain-.29,1.13,.258,3.39,'#f2fff2',az+Math.PI);
 const linkWidth=X(685)-X(799),cx=(X(685)+X(799))/2;
 const mid=(link.south+link.north)/2,len=link.south-link.north;
 room(cx,-mid,3.56,linkWidth,.25,len,'#b4bccc');
 for(let j=0;j<5;j++){
   const t=link.north+(j+.5)*len/5;
   room(cx,-t,3.406,linkWidth-.06,.063,len/5-.04,j<3?'#e8e3d8':'#d8e3ef');
   q(cx,-t,3.364,1.04,.04,.38,'#fffee6',glowing)
 }
 room(X(685)-.16,-mid,1.84,.083,1.71,len-.76,'#087051');
 sign('光盘行动  杜绝浪费',X(685)-.209,-mid,6.55,.55,1.88,'#fff4d5',az-Math.PI/2);
 for(const t of [link.north,link.south])room(cx,-t,3.41,linkWidth+.13,1.26,.405,ivory);
 galleryPanel(scene,{plane,indoor,glowing},cx,linkWidth);
 for(const dir of [-1,1]){
   room(cx,-link.north+.223*dir,3.133,linkWidth,.87,.13,'#cd2229');
   sign('美食休闲广场',cx,-link.north+.298*dir,4.45,.71,3.14,'#ffdb79',dir<0?az+Math.PI:az)
 }
 // Sky lightbox over the aisle at windows 16 and 13.
 const sky=document.createElement('canvas');sky.width=768;sky.height=384;
 const ctx=sky.getContext('2d'),gradient=ctx.createLinearGradient(0,0,140,384);
 gradient.addColorStop(0,'#3768bf');gradient.addColorStop(.58,'#81baf8');gradient.addColorStop(1,'#bbdfff');
 ctx.fillStyle=gradient;ctx.fillRect(0,0,768,384);
 for(let k=0;k<23;k++){
   const x=k*187%768,y=k*53%92+(k%2?298:-14);
   const cloud=ctx.createRadialGradient(x,y,0,x,y,98);
   cloud.addColorStop(0,'#ffffff68');cloud.addColorStop(1,'#ffffff00');
   ctx.fillStyle=cloud;ctx.fillRect(x-98,y-98,196,196)
 }
 for(const [x,y,r] of [[276,143,1.04],[344,125,.85],[422,158,1.26],[489,182,.82],[224,202,.77]]){
   ctx.save();ctx.translate(x,y);ctx.scale(r,r);ctx.fillStyle='#294061';
   ctx.beginPath();ctx.moveTo(-25,-5);ctx.quadraticCurveTo(-7,-4,0,3);
   ctx.quadraticCurveTo(6,-6,23,-7);ctx.quadraticCurveTo(7,-2,1,8);
   ctx.lineTo(-2,8);ctx.quadraticCurveTo(-7,0,-25,-5);ctx.fill();ctx.restore()
 }
 const map=new T.CanvasTexture(sky);map.colorSpace=T.SRGBColorSpace;
 const tile=new T.Mesh(new T.PlaneGeometry(10.9,4.48),new T.MeshBasicMaterial({map}));
 const tx=X(862),tz=-depth(696),at=f(tx,tz);
 tile.position.set(at[0],3.66,-at[1]);tile.rotation.order='YXZ';tile.rotation.set(Math.PI/2,az,0);
 scene.add(tile);
 room(tx,tz,3.77,11.44,.21,4.94,ivory);
 for(const side of [-1,1]){
   q(tx,tz+side*2.25,3.66,10.86,.048,.055,'#eef3ff',glowing);
   room(tx+side*5.57,tz,3.67,.22,.2,4.87,'#e7edf0')
 }
 // Dark tile bands continue through the thresholds.
 for(const x of [X(452),X(535)])room(x,-(l+link.turn)/2,.081,.091,.006,l-link.turn,'#514e4b');
 for(const x of [X(702),X(769)])room(x,-link.turn/2,.081,.09,.006,link.turn-.2,'#514e4b');
 for(const y of [810,860])room((frontX+sideX)/2,-depth(y),.081,frontX-sideX,.006,.094,'#514e4b');
 for(const t of [link.north,link.south])room(cx,-t,.082,linkWidth,.007,.11,black);
 for(const [x,v] of pillars){
   const rearSide=-v<link.north,coat=rearSide?'#bd5239':'#eee7da';
   room(x,v,2.04,.705,4.08,.705,coat);
   room(x,v,.146,.81,.128,.81,'#534f46');
   if(rearSide)for(const y of [.94,1.93,2.92])room(x,v,y,.714,.022,.717,'#853d2d');
   room(x,v,.18,.75,.36,.75,base);
   room(x,v,3.83,rearSide?2.16:.96,.34,rearSide?1.37:.98,'#f2ebd4');
   for(const s of [-1,1]){
     room(x+s*.345,v,2,.025,3.53,.713,coat);
     if(!rearSide)room(x,v+s*.36,1.7,.52,.43,.029,'#26739c')
   }
 }
 for(const [x,t,width] of screens){
   room(x,-t,.68,width,1.26,.18,'#dfdecc');
   room(x,-t,1.29,width+.021,.058,.214,base)
 }
 // Individual seats are linked to each table with a black steel underframe.
 for(const [x,v,seat,count] of tables){
   const draw=plane(f(x,v),az+Math.PI/2);
   const piece=(u,z,y,w,h,d,color)=>draw(u,z,y,w,h,d,color,indoor);
   const small=count===2,span=small?1.02:1.83,leg=small?.338:.647;
   piece(0,0,.804,span,.038,.84,'#f5f6ed');
   piece(0,0,.768,span-.006,.034,.837,black);
   piece(0,0,.103,leg*2+.13,.074,.14,black);
   for(const s of [-1,1]){
     for(const z of [-.245,.245])piece(s*leg,z,.441,.066,.68,.063,black);
     piece(s*leg,0,.715,.071,.06,.68,black);
     piece(s*leg,0,.113,.073,.078,1.67,black);
     if(small&&s<0)continue;
     for(const edge of [-1,1]){
       const a=small?0:s*.48,b=edge*.723;
       piece(a,b,.483,.656,.06,.389,seat);
       piece(a,b+edge*.202,.752,.636,.34,.053,seat);
       piece(a,b+edge*.205,.903,.61,.032,.064,seat);
       piece(a,b,.301,.071,.405,.072,black);
       piece(a+s*.083,b,.134,.19,.066,.155,black);
       piece(a+s*.17,b-edge*.33,.134,.069,.066,.64,black);
       for(const dx of [-.226,.226])piece(a+dx,b+edge*.201,.584,.041,.33,.037,silver)
     }
   }
 }

 for(const {x,t,len,depth:d,name,color,kind,angle:a} of counters){
   if(kind==='island')continue;
   const point=basis(f(x,-t),a),bar=plane(point(0,d/2),a);
   const slab=(u,v,y,w,h,b,col)=>bar(u,v,y,w,h,b,col,indoor);
   const milk=kind==='drink',whiteTile=kind==='16'||kind==='13';
   const bays=Math.max(1,Math.round(len/3.27)),pitch=len/bays;
   slab(0,-d/2,.562,len,.977,d,whiteTile?'#f2f3ed':milk?'#ab473c':'#c8bb9e');
   slab(0,.004,.16,len,.17,.06,'#5a5650');
   slab(0,-d/2+.04,1.07,len+.035,.117,d+.07,'#e2ddd1');
   slab(0,.098,1.064,len,.059,.078,silver);
   {
     slab(0,.17-d,2.025,len-.225,4.05,.21,'#737975');
     for(const s of [-1,1])slab(s*(len/2-.067),-d/2,2.01,.13,4.02,d+.047,ivory);
     for(const y of [1.85,2.59])slab(0,.5-d,y,len-.1,.077,.64,silver);
     slab(0,-d*.5,3.457,len,1.15,d,ivory);
     slab(0,.052,3.426,len-.078,.9,.151,color);
     const dark=['#f4eddd','#f1e7cf','#ede3be','#e9dfbf'].includes(color);
     label(name,point(0,d/2+.138),a,Math.min(len*.69,name.length*.72),.715,3.4,dark?'#942d22':'#fff8df',null,'sans','L08');
     if(whiteTile){
       for(let i=1;i*0.24<len;i++)slab(i*.24-len/2,.006,.615,.011,.807,.012,'#63717c');
       for(let n=0;n<4;n++)slab(0,.006,.31+n*.235,len,.014,.013,'#63717c');
       slab(0,.1,2.39,.56,.75,.35,'#f3f3eb');
       label(kind,point(0,d/2+.28),a,.443,.394,2.39,'#fff','#224873','sans','L08')
     }
     if(milk)for(let k=0;k<14;k++)for(let n=0;n<1+(k%3);n++){
       slab(k*.367-2.42,-1.65,1.237+n*.228,.18,.21,.18,n%2?'#f3d0a5':'#eadbce')
     }
   }
   for(let j=0;j<bays;j++){
     const u=(j+.5-bays/2)*pitch;
     slab(u,-.77,1.14,pitch-.096,.106,1.038,'#475052');
     for(let k=0;k<4;k++){
       const c=u+(k-1.5)*pitch*.216;
       slab(c,-.746,1.214,pitch*.2,.097,.664,'#dfe2df');
       slab(c,-.746,1.269,pitch*.181,.026,.594,['#935c38','#728445','#cc7b3e','#d4b172'][(j+k)%4])
     }
     const high=2.8;
     slab(u+pitch/2-.065,-.451,(high+1.11)/2,.077,high-1.1,.104,silver);
     slab(u,-.47,high,pitch,.069,.65,'#a3adae');
     bar(u,-.277,high-.066,pitch-.092,.044,.073,'#ffefcc',glowing);
     {
       slab(u,-1.1,2.154,pitch-.1,.092,.8,'#b7c1bd');
       slab(u-pitch*.33,-.1,1.295,.451,.333,.231,black);
       slab(u-pitch*.33,.025,1.327,.38,.23,.042,'#5486a2')
     }
   }
 }
 const trim=plane(bevel.center,bevel.angle),width=bevel.width;
 trim(0,-.62,.57,width,1.02,1.24,'#e9ebea',indoor);
 trim(0,-.54,1.08,width+.05,.116,1.32,'#e1ddd0',indoor);
 trim(0,.013,.15,width,.15,.039,'#494742',indoor);
 for(let k=0;k<4;k++)trim(0,.007,.31+k*.235,width,.014,.016,'#63717c',indoor);
 for(let k=1;k*0.24<width;k++)trim(k*.24-width/2,.007,.615,.011,.807,.016,'#63717c',indoor);
 trim(0,-.54,3.45,width,1.16,1.25,ivory,indoor);
 trim(0,-.26,2.83,width-.08,.062,.16,'#fff9de',glowing);
 for(const side of [-1,1])trim(side*(width/2-.075),-.35,2,.09,1.8,.09,silver,indoor);
 return doorway
}
