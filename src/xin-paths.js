import * as T from 'three';
import {xin,data,d2,lerpXY} from './places.js';
import {pavement,pavementMaterial} from './paving.js';
import {roadLines,lookout,stoops,xinGrove,promenade} from './xin-layout.js';
import {trunkRadius} from './trees.js';

const {nodes}=data.network;
const {gate,yard,store,home,frame,six,college,platform}=xin;
const ink='#393d39',tile='#c9c4b8',brass='#dfbd6a',cream='#eee9d9';
export function xinPaths(scene,{draw,rod,posts,segment,low}){
 const area=(face,kind,x0,v0,x1,v1,y)=>{
   const g=new T.Group();g.position.set(face.center[0],0,-face.center[1]);g.rotation.y=face.az;
   pavement(g,kind,x0,v0,x1,v1,y);scene.add(g)
 };
 // Give overlapping junctions continuous world-space UVs. Keep the tunnel cutout clear.
 const vertices=[],uv=[];
 function triangle(a,b,c){
   for(const p of [a,b,c]){
     vertices.push(p[0],.038,-p[1]);uv.push(p[0]/4,p[1]/4)
   }
 }
 function island(p,r){
   for(let j=0;j<20;j++){
     const a=j*Math.PI/10,b=a+Math.PI/10;
     triangle(p,[p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r],[p[0]+Math.cos(b)*r,p[1]+Math.sin(b)*r])
   }
 }
 const lanes=[];
 for(const [ids,width] of roadLines){
   const r=width/2;
   for(let j=1;j<ids.length;j++){
     const a=nodes[ids[j-1]],b=nodes[ids[j]],l=d2(a,b);
     const f=frame(a,Math.atan2(b[1]-a[1],b[0]-a[0])),at=f.at;
     triangle(at(0,r),at(l,r),at(0,-r));triangle(at(0,-r),at(l,r),at(l,-r));
     if(ids[j]!==286)island(b,r);
     if(j===1&&ids[0]!==100)island(a,r);
     lanes.push({f,r,l,a,b,marked:width>5.77&&l>6})
   }
 }
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.computeVertexNormals();
 const road=new T.Mesh(geom,pavementMaterial('asphalt'));road.receiveShadow=true;scene.add(road);
 const openings=[
   [home,33,6,2,5],[yard,0,33,2.95,8],[store,0,8.2,2.32,5],
   [gate,0,8,6,7],[gate,0,26,5.3,19.6],[college,0,3.1,5.25,1.61],
   [six,0,3.15,3.98,1.7],[xin.parcel,0,2,3.65,2.3],
   [xin.reform,0,2.7,3.42,1.53],[platform,0,10.6,6.1,4.4],
   [promenade,0,8.18,14.4,5.73]
 ];
 const open=p=>openings.some(([f,x,y,w,d])=>{
   const [u,v]=f.local(p);return Math.abs(u-x)<w&&Math.abs(v-y)<d
 });
 for(const lane of lanes){
   const {f,r,l,marked}=lane,q=draw(f);
   if(marked)for(let u=2.6;u<l-1.56;u+=4.9)q(u,0,.047,1.87,.012,.108,brass);
   for(const s of [-1,1]){
     let from;
     const n=Math.ceil(l/.54);
     for(let i=0;i<=n;i++){
       const u=(i+.5)*l/n,pt=f.at(u,s*r);
       const outside=i<n&&!open(pt)&&!lanes.some(other=>{
         if(other===lane)return false;
         const [x,y]=other.f.local(pt);
         return Math.hypot(Math.max(-x,0,x-other.l),y)<other.r-.08
       });
       if(outside){from??=i*l/n;continue}
       if(from===undefined)continue;
       const last=i*l/n,mid=(last+from)/2;
       q(mid,s*(r+.015),.089,last-from,.128,.155,'#acab9e');
       if(r>2.62)q(mid,s*(r-.19),.046,last-from,.013,.095,'#e6dfc8');
       from=undefined
     }
   }
 }
 const arrow=(face,u,v,back=false,turn=false)=>{
   const f=frame(face.at(u,v),face.az+(back?Math.PI:0)),q=draw(f);
   q(0,.26,.058,.15,.012,2.14,cream);
   for(const s of [-1,1])segment(f.at(0,-1.36),f.at(.34*s,-.65),.058,.168,.012,cream);
   if(turn){
     segment(f.at(0,.62),f.at(-.72,-.13),.058,.15,.012,cream);
     q(-.73,-.15,.058,.57,.012,.143,cream);q(-.94,.09,.058,.14,.012,.54,cream)
   }
 };
 arrow(yard,9,36.48,true,true);arrow(yard,-17,30.98,true,true);
 const h=draw(home);
 area(home,'brick',-30.9,3.1,34,13.44,.055);
 area(home,'slabs',-6.14,0,6.15,4.67,.058);
 area(home,'slabs',-21.3,.05,-5.32,4.54,.06);
 for(const u of [32.46,-28.38]){
   h(u,8.25,.065,.21,.03,10.38,'#423f37');
   for(let i=0;i<95;i++)h(u,3.15+i*.109,.082,.205,.015,.025,'#938b78')
 }
 for(const [v,w,u,len] of [[15.87,4.7,0,59],[1.49,3.03,18.12,23.39],[1.54,2.93,-25.8,9.34]]){
   h(u,v,.069,len,.14,w,'#5a6339');
   h(u,v+(v>6?-1:1)*w/2,.108,len,.173,.12,'#b6ad9c');
   if(!low)for(let i=0;i<len*2;i++)h(u-len*.49+i*.49,v+Math.sin(i*47)*w*.29,.19,.56,.105+(i%4)*.031,.53,i%2?'#446239':'#617441')
 }
 const y=draw(yard);
 area(yard,'slabs',-9.93,-.18,9.51,20.5,.808);
 area(yard,'slabs',-9.85,20.37,9.37,28.42,.057);
 area(yard,'slabs',-2.74,26.82,2.71,36,.061);
 area(store,'slabs',-2.12,5.35,2.12,8.05,.071);
 y(0,10.17,.393,19.15,.786,20.6,'#807866');
 for(const s of [-1,1]){
   for(let i=0;i<5;i++)for(let j=0;j<11;j++){
     const x=3.03+j*.58+(i%2)*.23;
     y(s*x,20.51,.105+i*.15,.565,.136,.24,['#a7977e','#93846e','#b5a58c','#a1927b'][(i+5*j)%4])
   }
   y(s*6.31,20.56,.78,6.68,.094,.41,'#b6ad95');
   const x=5.43*s,v=15.24;
   y(x,v,.91,3.86,.26,3.9,'#62553e');
   for(const a of [-1,1]){
     y(x+1.91*a,v,1.01,.18,.41,3.94,'#b5a991');
     y(x,v+1.89*a,1.01,3.77,.41,.18,'#978f7d')
   }
 }
 area(lookout,'slabs',-2.55,-1.89,2.55,1.75,3.847);
 for(const {face,w,d,n,t,h,foot,back} of stoops){
   const q=draw(face),light=face===home;
   if(face!==yard)q(0,(d+back)/2,h/2,w,h,d-back,light?'#e1dac5':'#a5a39d');
   if(face!==yard&&face!==lookout)area(face,'slabs',-w/2,back,w/2,d,h+.005);
   for(let j=0;j<n;j++){
     const v=foot-(j+.5)*t,z=h*(j+1)/n;
     q(0,v,z/2,w,z,t+.002,light?'#ded3b6':'#aca79b');
     q(0,v+t*.34,z+.004,w,.011,.029,light?'#887350':'#585a54')
   }
   if(face===home)for(const s of [-1,1]){
     q(s*5.07,1.26,.716,.21,1.43,2.54,'#d5d6c5');
     for(let i=0;i<4;i++)q(s*5.07,d+t*(i+.5),.67-i*.063,.21,1.34-.126*i,t,'#d5d6c5');
     rod(face,[s*5.07,d,1.44],[s*5.07,foot,.92],.19,'#d8d4c5')
   }
   if(face===lookout||face===store){
     for(const s of [-1,1]){
       const x=(w/2-.09)*s;
       for(const k of [.56,1.04]){
         q(x,(d+back)/2,h+k,.065,.065,d-back,'#677171');
         rod(face,[x,d,h+k],[x,foot,k],.065,'#7f8988')
       }
       for(let i=0;i<=n;i+=4)q(x,d+t*i,h*(1-i/n)+.51,.069,1.07,.069,'#4d5758',posts);
       for(let v=d-1.25;v>=back;v-=1.25)q(x,v,h+.51,.07,1.07,.07,'#656f70',posts)
     }
   }
 }
 const q=draw(lookout);
 for(const z of [.4,1.09])q(0,-1.82,3.84+z,5.11,.075,.074,ink);
 for(let i=-12;i<=12;i++)q(i*.206,-1.82,4.39,.045,1.12,.044,'#545b5b');
 for(const tree of xinGrove){
   const f=frame(tree,0),r=trunkRadius(tree)*2.14,a=draw(f);
   a(0,0,.712,r,1.44,r,'#e6e2d4',posts);
   if(tree[2]<5)continue;
   for(let i=0;i<7;i++){
     const t=i*Math.PI*2/7;
     rod(f,[0,0,2.35],[Math.cos(t)*.83,Math.sin(t)*.83,1.02],.17,'#736654');
     rod(f,[0,0,2.11],[Math.cos(t)*.69,Math.sin(t)*.69,1.06],.19,'#eee7d9')
   }
 }
 // The parcel counter is on the inside of the boundary, not on the carriageway.
 const wall=frame(xin.parcel.at(0,-1.76),xin.parcel.az),f=draw(wall);
 f(-30,0,1.27,83.8,2.54,.32,'#a9937f');
 f(-30,.02,2.58,84,.14,.52,'#675e53');
 for(let i=-70;i<=11;i+=3.36)f(i,0,1.32,.42,2.65,.48,'#ae9986');
 for(let i=0;i<6;i++)f(-30,.17,.47+i*.32,83.8,.017,.027,'#7b6859')
}
