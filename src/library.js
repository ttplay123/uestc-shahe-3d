import * as T from 'three';
import {basis,places,height,d2} from './places.js';
import {sitePoint,siteLocal,site} from './worksite.js';
import {library,libraryPoint,entrance,ramp,sideDoor,rails,cases,localLibrary} from './library-layout.js';
import {contours,lettering} from './west-gym.js';
import inscription from './art/library-letters.json' with {type:'json'};
import {buildPlaza} from './plaza.js';

// A58 keeps the surveyed polygon as the weatherproof inner shell. The facade
// carries a second skin of panel joints, sills, glazing, posts and interior bays.
export function buildLibrary(scene,kit){
 const {plane,label,posts,boxes,glowing,hitBox,finishBatch,low}=kit;
 const {origin,az,post,row}=library,f=libraryPoint,q=plane(origin,az);
 const shell='#d2d5d4',silver='#b5bdc2',gap='#606e74',bar='#82929a',steel='#263541',night=[],glass=[],lit=[],foyer=[];
 const b=places.A58.b,ring=b.rings[0][0],H=height(b);
 let area=0;
 for(let i=1;i<ring.length;i++)area+=ring[i-1][0]*ring[i][1]-ring[i][0]*ring[i-1][1];
 for(let i=1;i<ring.length;i++){
   const a=ring[area>0?i-1:i],end=ring[area>0?i:i-1],len=d2(a,end);
   const at=Math.atan2(end[1]-a[1],end[0]-a[0]),w=plane(a,at),p=basis(a,at)(len/2,0);
   const [x,z]=siteLocal(p),[u,v]=localLibrary(p);
   const tower=x>41.1&&x<48.2&&z<43||x>41.45&&x<48.56&&z>108;
   const center=Math.abs(u)<16.8&&v> -1.5;
   const wing=Math.abs(u)<26&&v> -1.6,door=tower&&x>47.9&&z<43;
   const n=Math.max(1,Math.round(len/1.14)),step=len/n;
   w(len/2,.043,H/2,len,H,.086,tower?'#848981':'#7b8586');
   w(len/2,.16,H+.095,len+.16,.35,.48,'#d4d6d5');
   w(len/2,.16,H-.18,len+.21,.096,.59,'#889297');
   for(let j=0;j<4;j++){
     const y=j*H/4,base=j===0?.99:.72;
     const stop=j===3?H-y-1:H/4-.64;
     if(center&&!j)continue;
     const high=wing&&j>0,opaque=tower&&(!door||j!==0);
     const sill=high?.21:base,head=high?H/4-.18:stop;
     for(let k=0;k<n;k++){
       const s=step*(k+.5);
       if(!door||j){
         if(opaque){
           for(let h=0;h<3;h++)w(s,.13,y+(h+.5)*H/12,step-.018,H/12-.015,.145,shell)
         }else{
           w(s,.13,y+sill*.5,step-.016,sill-.012,.144,j===0?'#b0b1ae':shell);
           w(s,.13,y+(head+H/4)/2,step-.016,H/4-head-.015,.144,shell)
         }
       }
     }
     if(opaque||door)continue;
     const span=head-sill,baseY=y+sill;
     const glazingColour=high?'#396b9b':'#6785a1';
     const dark=(i*3+j*7)%5===1;
     for(let k=0;k<n;k++){
       const room=(((k/4)|0)+j*3+i)%6;
       const tone=dark||room===4?'#112234':['#617d8a','#3c5568','#808f92','#3c5568','#2c4765','#788e99'][room];
       w((k+.5)*step,.103,baseY+span*.5,step,span,.028,tone,night)
     }
     w(len/2,.173,baseY+span*.5,len,span,.016,glazingColour,glass);
     for(const y1 of [baseY,baseY+span*.61,baseY+span])w(len/2,.196,y1,len+.043,.047,.071,high?steel:silver);
     for(let k=0;k<=n;k++){
       w(k*step,.202,baseY+span*.5,high?.049:.061,span,.089,high?steel:silver);
       if(k===n||!wing)continue;
       const s=step*(k+.5),open=(k+3*j+i)%8;
       if(j>0){
         if(high&&(k+5*j+2*i)%11===3){
           // Top-hung vents in the blue curtain wall, with their
           // lower frame projecting beyond the continuous glass.
           const t=baseY+span*.529;
           w(s,.248,t,step-.079,.793,.091,'#1e2f3c');
           w(s,.322,t+.097,step-.113,.547,.043,'#517a9c',glass);
           w(s,.389,t-.291,step-.084,.071,.267,steel);
           for(const side of [-1,1])w(s+side*(step/2-.039),.29,t,.05,.74,.133,steel)
         }else if(open===5||open===4){
           for(let h=-2;h<=2;h++)w(s+step*h*.184,.128,baseY+span*.56,step*.18,span*.86,.011,h%2?'#687585':'#acbabf',foyer);
         }else{
           if(k%3!==2&&!dark)w(s,.128,baseY+span*.81,step*.75,.052,.017,'#e6f9ff',lit);
           w(s,.134,baseY+.66,step*.936,.085,.019,'#9d8d75');
           if(!low){
             for(let h=0;h<4;h++)w(s+(h-1.5)*.135,.139,baseY+.846,.122,.28+(h%3)*.046,.021,['#71776d','#344a5f','#a6885e','#365362'][h])
           }
         }
         if(j===1){
           for(let h=0;h<6;h++)w((k+h/6)*step,.246,baseY+.41,.023,.81,.036,steel);
           w(s,.25,baseY+.82,step+.03,.063,.065,steel)
         }
       }
     }
   }
 }
 for(const x of [-15.5,-5.19,5.19,15.5]){
   q(x,-.63,11.07,.61,13.42,.75,'#abb6bb');q(x,-.18,11.07,.5,13.44,.19,shell)
 }
 const {half,rise,run,front,steps}=entrance,base=.054;
 const bottom=rise+base;
 q(0,1.73,(bottom-.012)/2,half*2,bottom-.012,4.46,'#54534d');
 for(let i=0;i<steps;i++){
   const depth=front+(i+.5)*run,top=bottom-i*rise/steps;
   q(0,depth,(top-.027)/2,half*2-.016,top-.027,run,'#5d5e5a');
   q(0,depth,top-.014,half*2,.028,run+.026,'#99958b');
   q(0,depth+.138,top+.001,half*2,.004,.034,'#cbc6b6');
   for(let j=-13;j<=13;j++)q(j*1.14,depth,top+.001,.01,.004,run-.012,'#545552')
 }
 const canopyH=5.62;
 q(0,1.21,canopyH,37.18,1.38,5.28,gap);
 for(let i=-15;i<=15;i++)q(i*1.2,3.893,canopyH,1.187,1.363,.142,shell);
 q(0,3.918,6.331,37.46,.095,.28,'#e5eaeb');
 q(0,1.43,4.913,37.18,.059,4.89,'#44494a');
 for(let i=-15;i<=15;i++){
   q(i*1.17,3.41,4.865,.206,.063,.206,'#e8f9ff',glowing);
   q(i*1.17,1.71,4.877,.19,.053,.19,'#f5fcff',glowing)
 }
 for(const u of [-post,post])q(u,row,2.86,.53,3.97,.53,silver);
 for(const u of [-12.928,-7.8,-2.64,2.64,7.8,12.928]){
   q(u,.168,2.94,.52,4,.53,shell);
   for(let i=0;i<4;i++)q(u,.168,1.54+i*.87,.528,.025,.536,gap);
   q(u,.168,4.69,.78,.27,.69,'#758287')
 }
 for(const x of [-7.6,0,7.6])q(x,.04,2.93,10.07,4,.24,'#1c252b');
 for(let i=-12;i<=12;i++){
   const x=i*1.22,door=Math.abs(Math.abs(x)-5.2)<2.17;
   q(x,.245,2.84,1.2,3.61,.048,'#889498',foyer);
   q(x,.305,4.11,1.09,.052,.026,'#f0fbfb',lit);
   for(const y of [1.31,1.91])q(x,.311,y,1.06,.06,.039,'#665c4e');
   q(x,.386,2.85,1.21,3.72,.026,'#596f78',glass);
   if(!door)q(x,.344,2.757,1.19,1.46,.029,'#abb2aa',foyer);
   if(door)for(const dx of [-.47,.47])q(x+dx,.46,2.19,.037,.67,.056,'#c9cdcb');
   q(x+.61,.403,2.85,.06,3.82,.07,'#abb4b5');
 }
 for(let i=0;i<3;i++)q(0,.41,1.03+i*1.44,30.7,.064,.065,silver);
 for(const s of [-1,1]){
   const x=s*5.17;
   label(s<0?'出口  EXIT':'入口  ENTRANCE',f(x,.493),az,3.12,.44,4.19,'#ffffff','#334146','sans','A58');
 }
 q(0,.46,4.24,4.59,.82,.09,'#251e21');
 for(let i=-19;i<20;i++){
   const h=.16+.31*(.5+.5*Math.cos(i*.44));
   q(i*.108,.517,4.07+h/2,.078,h,.022,i%3?'#d75956':'#dedcb8',lit)
 }
 for(const [idx,[u,v,w,d]] of cases.entries()){
   const h=idx===0?2.21:1.63;
   q(u,v,bottom+h/2,w,h,d,['#473f40','#436a63','#5c6e92','#903729','#8d9999'][idx]);
   q(u,v+d/2+.014,bottom+.47*h,w*.91,h*.79,.018,idx===0?'#58808f':'#e6ece9',foyer);
   for(let i=0;i<5;i++)q(u,v+d/2+.03,bottom+(.25+.12*i)*h,w*.68,.042,.016,idx?'#627588':'#ccaa69')
 }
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
 const rooms=new T.MeshLambertMaterial({emissive:'#b0d2ed',emissiveIntensity:0});
 const desk=new T.MeshLambertMaterial({emissive:'#fff8df',emissiveIntensity:0});
 for(const m of [rooms,desk]){
   m.onBeforeCompile=s=>{
     s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',
       '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vColor.rgb;')
   }
 }
 const lights=new T.MeshLambertMaterial({emissive:'#f8ffff',emissiveIntensity:0});
 const unit=new T.BoxGeometry();
 finishBatch(night,unit,rooms,false);finishBatch(foyer,unit,desk,false);
 finishBatch(lit,unit,lights,false);
 const panes=finishBatch(glass,unit,shade,false);
 // The camera can see the glass, the reflection probe cannot see itself.
 panes.layers.set(1);
 buildPlaza(scene,kit);
 return value=>{
   rooms.emissiveIntensity=value*1.77;desk.emissiveIntensity=.026+.95*value;
   shade.opacity=.75-.58*value;lights.emissiveIntensity=.31+value*1.81;
   shade.reflectivity=.25-.15*value;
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
function buildSide({plane,posts},glass){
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
 for(const d of [-1,1])q(48.45,s.z+.14*d,2.08,.053,.74,.035,'#a3b1b5');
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
