import * as T from 'three';
import {frontPoint,stair} from './activity.js';
import {atRear as f,rear,hall,tables,pillars,counters,doorFraction,aisle,indoorPortals,dividers,screens,link} from './hall.js';

export function diningRoom(scene,{plane,label,selectable,glowing,indoor,posts,lobby}){
 const {length:l,opening,lintel,left,right,frontX,exit}=hall,w=right-left,mid=(left+right)/2;
 const {center,az}=rear,q=plane(center,az),front=plane(stair.facade,stair.az);
 const black='#303636',silver='#c3c8c5',ivory='#f3ede1',base='#b7b1a4';
 const room=(x,v,y,a,h,d,col)=>q(x,v,y,a,h,d,col,indoor);
 const sign=(text,x,v,width,h,z,ink,dir=az)=>label(text,f(x,v),dir,width,h,z,ink,null,'sans','L08');

 // A dark display over the main entrance. The activity-centre entrance is separate.
 front(0,3.3,.032,18.65,.066,8.1,'#bab8af');
 front(0,2.1,4.14,18.6,.93,.46,'#eee9d6');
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
 const sliders=[];
 for(const s of [-1,1]){
   const leaf=new T.Group();leaf.rotation.y=stair.az;scene.add(leaf);
   const part=(x,y,z,a,h,d,m)=>{
     const obj=new T.Mesh(new T.BoxGeometry(a,h,d),m);
     obj.position.set(x,y,z);leaf.add(obj)
   };
   part(0,1.355,0,opening*.5,2.66,.031,clear);
   for(const edge of [-1,1])part(edge*(opening*.25-.027),1.35,0,.055,2.68,.088,motor);
   for(const z of [.105,2.623])part(0,z,0,opening*.5,.117,.078,motor);
   part(0,1.025,0,opening*.5,.069,.04,safety);
   part(-s*.55,1.24,.09,.031,.41,.077,motor);
   sliders.push({leaf,s})
 }
 const curtains=new T.InstancedMesh(new T.BoxGeometry(1,1,1),pvc,14);
 curtains.frustumCulled=false;scene.add(curtains);
 const pivot=new T.Object3D(),curtain=f(-.42,-5.44);
 let last=-1;
 function doorway(point,eye){
   const open=Math.max(doorFraction(point,indoorPortals.A15),doorFraction(eye,indoorPortals.A15));
   for(const {leaf,s} of sliders){
     const [x,y]=frontPoint(s*opening*(.25+.5*open),2.42);
     leaf.position.set(x,0,-y)
   }
   const lift=Math.max(doorFraction(point,curtain),doorFraction(eye,curtain));
   if(lift===last)return;
   last=lift;
   for(let i=0;i<14;i++){
     const u=(i-6.5)*.34,dir=Math.sign(u),bend=dir*lift*(1-Math.abs(u)/2.55);
     const [x,y]=f(-.42+u+bend*1.02,-5.4+i%2*.038);
     pivot.position.set(x,1.5+.24*Math.abs(bend),-y);
     pivot.rotation.order='YXZ';pivot.rotation.set(.03*Math.cos(i),az,bend*.47);
     pivot.scale.set(.346,2.78-.33*Math.abs(bend),.016);
     pivot.updateMatrix();curtains.setMatrixAt(i,pivot.matrix)
   }
   curtains.instanceMatrix.needsUpdate=true
 }
 doorway(null);
 room(mid,-l/2,.049,w,.058,l+.04,'#c6b99f');
 room(frontX,-(l+exit)/2,.049,4.76,.058,exit-l+.12,'#d5cbb8');
 // The enclosed stairwell occupies a notch in the front hall ceiling.
 const [stairX,stairT]=[-.86,54.55];
 const ceiling=(x,v,a,d)=>room(x,v,4.103,a,.17,d,'#a3a29d');
 ceiling(mid,-stairT/2,w,stairT);
 for(const [a,b] of [[left,stairX-2.04],[stairX+2.04,right]])ceiling((a+b)/2,-(l+stairT)/2,b-a,l-stairT);
 for(const side of [-1,1]){
   room(side===1?right-.1:left+.1,-l/2,2.04,.2,4.08,l,'#ede9dd');
   room(side===1?right-.2:left+.2,-l/2,.56,.05,1.12,l,base)
 }
 for(const door of [0,1]){
   const x=door?frontX:0,z=door?-l+.2:-.2,h=door?lintel:2.96;
   const span=door?4.55:opening;
   const edge=door?stairX-1.96:right;
   room((left+edge)/2,z,(4.07+h)/2,edge-left,4.07-h,.21,ivory);
   for(const [a,b] of [[left,x-span/2],[x+span/2,edge]])room((a+b)/2,z,h/2,b-a,h,.2,ivory);
   if(door)room((stairX+2+right)/2,z,2.04,right-stairX-2,4.08,.22,ivory);
   room(x,z+(door?.15:-.15),h+.22,1.31,.36,.12,'#008750');
   sign('安全出口',x,z+(door?.22:-.22),1.14,.26,h+.22,'#fff',door?az:az+Math.PI)
 }
 // Black stone stripes, inset luminaires and a different ceiling over the connecting passage.
 for(const x of [-18.65,5.84])room(x,-l*.5,.081,.092,.006,l-.3,'#443e39');
 for(const t of [5.61,14.46,32.1,40.9,47.5,61.5])room(mid,-t,.081,w-.4,.006,.091,'#45413d');
 for(let j=0;j<19;j++){
   const t=2.56+j*3.54;
   if(t>link.north&&t<link.south)continue;
   for(let k=0;k<7;k++){
     const x=mid+(k-3)*4.2;
     if(t>=54&&Math.abs(x-stairX)<3||t<5.5&&Math.abs(x)>2)continue;
     room(x,-t,3.95,1.82,.12,.6,'#757772');
     q(x,-t,3.87,1.7,.068,.53,'#fffff7',glowing)
   }
 }
 for(const {x,t,w:a,d,kind} of dividers){
   if(kind==='returns'){
     room(x,-t,.56,a,.98,d,'#e3c988');
     room(x,-t,1.1,a+.15,.125,d+.12,silver);
     for(let j=0;j<5;j++)room(x,-t+(j-2)*.88,1.24,1.2,.21,.76,j%2?'#376298':'#606966');
     sign('餐具回收',x+.77,-t,3.34,.42,.58,'#123b65',az+Math.PI/2);
     continue
   }
   room(x,-t,2.044,a,4.08,d,ivory);
   room(x,-t,.59,a+.02,1.16,d+.02,'#b9b5aa');
   if(kind==='exit'){
     room(x,-t,1.21,a+.026,.064,d+.02,'#d6d7d1');
     room(x,-t,.132,a+.058,.21,d+.08,'#989181')
   }
 }
 room(-.42,-5.49,3.51,5.24,1.14,.46,ivory);
 room(-.42,-5.51,2.94,4.91,.27,.45,silver);
 for(let i=0;i<4;i++)room(-.42,-5.76,2.89+i*.046,3.08,.022,.056,black);
 room(-2.72,-2.28,1.29,.34,2.53,1.16,'#968873');
 room(-2.51,-2.3,1.28,.096,2.25,.94,'#594f47');
 const cx=aisle(36.5);
 room(cx,-36.5,3.49,10.44,.23,8.36,'#6e8094');
 for(let k=0;k<4;k++){
   const z=-33.48-k*2.03;
   room(cx,-33.44-k*2.03,3.324,4.95,.091,1.92,k%2?'#8fb3ef':'#aacbfa');
   q(cx+2.54,z,3.31,.06,.061,2.04,'#fff2df',glowing)
 }
 const green=cx+3.5;
 room(green,-36.5,1.82,.12,1.62,5.98,'#007848');
 sign('光盘行动  杜绝浪费',green-.08,-36.5,5.57,.48,1.81,'#fffacc',az-Math.PI/2);
 for(const t of [link.north,link.south]){
   const x=aisle(t);
   room(x,-t,3.52,5.36,1.02,.38,ivory);
   if(t===link.north){
     room(x,-t-.243,3,5.47,.84,.136,'#c61928');
     sign('美食休闲广场',x,-t-.323,4.49,.66,3.03,'#ffe7a1',az+Math.PI)
   }else{
     room(x,-t+.236,3,5.43,.86,.125,'#8c382d');
     sign('阳光餐厅',x,-t+.313,3.22,.62,3.03,'#ffe7bd')
   }
 }
 for(const [x,v] of pillars){
   const rearSide=-v<link.north,coat=rearSide?'#bd5239':'#eee7da';
   room(x,v,2.04,.705,4.08,.705,coat);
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
 for(const [x,v] of tables){
   const seat=-v<32&&x< -4?'#cdad80':-v>51&&x>1?'#aa98b7':'#a6c3b9';
   room(x,v,.79,1.83,.069,.84,'#f5f6ed');
   room(x,v,.739,1.8,.037,.827,silver);
   room(x,v,.103,1.44,.074,.14,black);
   for(const s of [-1,1]){
     room(x+s*.647,v,.441,.079,.68,.58,black);
     room(x+s*.647,v,.113,.073,.078,1.67,black);
     for(const edge of [-1,1]){
       const a=x+s*.48,b=v+edge*.723;
       room(a,b,.483,.656,.06,.389,seat);
       room(a,b+edge*.202,.752,.636,.34,.053,seat);
     room(a,b,.301,.071,.405,.27,black);
     room(a+s*.083,b,.134,.19,.066,.155,black);
     room(a+s*.17,b-edge*.33,.134,.069,.066,.64,black);
       room(a,b+edge*.201,.597,.053,.36,.066,silver)
     }
   }
 }
 for(const {side,x,t,len,name,color} of counters){
   const a=az-side*Math.PI/2,origin=f(x,-t),bar=plane(origin,a);
   const slab=(u,v,y,width,h,d,col)=>bar(u,v,y,width,h,d,col,indoor);
   slab(0,.14,.59,len,1.18,2.42,'#bcbeb7');
   slab(0,.27,1.155,len+.06,.126,2.4,silver);
   slab(0,-1.24,2.04,len,4.06,.18,'#777d7c');
   slab(0,.11,3.41,len,1.36,2.53,ivory);
   slab(0,1.382,3.133,len-.1,.82,.103,color);
   const title=[origin[0]+1.45*Math.sin(a),origin[1]-1.45*Math.cos(a)];
   label(name,title,a,Math.min(len*.65,name.length*.73),.679,3.129,color.startsWith('#e')||color==='#d5c3a9'?'#622821':'#fff5d9',null,'sans','L08');
   const bays=Math.round(len/3.35),pitch=len/bays;
   for(let j=0;j<bays;j++){
     const u=(j+.5-bays/2)*pitch;
     slab(u,.32,1.32,pitch-.24,.14,1.047,black);
     for(let k=0;k<4;k++){
       const center=u+(k-1.5)*pitch*.21;
       slab(center,.51,1.408,pitch*.19,.088,.49,'#e1ddd3');
       slab(center,.51,1.465,pitch*.17,.035,.44,['#af6639','#789343','#cf8842','#d3b481'][k])
     }
     slab(u+pitch/2,.25,1.95,.08,1.68,1.37,silver);
     slab(u,.75,2.483,pitch-.13,.057,.21,ivory);
     bar(u,1.221,2.68,pitch-.27,.057,.11,'#fff4e4',glowing);
     slab(u-.94,1.14,1.391,.45,.33,.23,black);
     slab(u-.94,1.27,1.41,.39,.24,.052,'#6091a6')
   }
 }
 return doorway
}
