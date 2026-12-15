import * as T from 'three';
import {data,basis} from './places.js';

// One shared surface for the ten 28 × 15 m courts. The blue run-off is part of the terrain.
export function basketball(scene,{createTexture,pick,grain}){
 const canvas=document.createElement('canvas');
 canvas.width=1440;canvas.height=790;
 const ctx=canvas.getContext('2d');
 ctx.translate(720,395);ctx.scale(50,50);
 ctx.fillStyle='#307fb7';ctx.fillRect(-14.4,-7.9,28.8,15.8);
 ctx.fillStyle='#58a6d2';ctx.strokeStyle='#fbfcf6';ctx.lineWidth=.087;
 const curve=(x,y,r,a=0,b=2*Math.PI)=>{ctx.beginPath();ctx.arc(x,y,r,a,b);ctx.stroke()};
 const line=(a,b,c,d)=>{ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke()};
 for(const sign of [1,-1]){
   ctx.save();ctx.scale(sign,1);
   ctx.fillRect(8.2,-2.45,5.8,4.9);
   ctx.strokeRect(8.2,-2.45,5.8,4.9);
   curve(8.2,0,1.8,Math.PI/2,1.5*Math.PI);
   ctx.setLineDash([.23,.19]);curve(8.2,0,1.8,-Math.PI/2,Math.PI/2);ctx.setLineDash([]);
   const a=Math.asin(6.6/6.75),x=12.425-6.75*Math.cos(a);
   curve(12.425,0,6.75,Math.PI-a,Math.PI+a);
   curve(12.425,0,1.25,Math.PI/2,1.5*Math.PI);
   for(const edge of [-1,1]){
     line(x,6.6*edge,14,6.6*edge);
     line(12.425,1.25*edge,12.8,1.25*edge);
     for(const d of [1.75,2.7,3.65,4.6])line(14-d,2.45*edge,14-d,2.64*edge)
   }
   ctx.restore()
 }
 ctx.strokeRect(-14,-7.5,28,15);line(0,-7.7,0,7.7);curve(0,0,1.8);
 grain(ctx,6248,12);
 const mat=new T.MeshLambertMaterial({map:createTexture(ctx,false)});
 const surface=new T.InstancedMesh(new T.PlaneGeometry(28.8,15.8).rotateX(-Math.PI/2),mat,
   data.grounds.filter(([k])=>k==='basketball').length);
 surface.receiveShadow=true;surface.userData.key='S02';pick.push(surface);scene.add(surface);
 const hoopNet=[];
 let idx=0;
 return {
   court([x,y],az){
     surface.setMatrixAt(idx++,new T.Matrix4().makeRotationY(az).setPosition(x,.024,-y))
   },
   net([x,y]){
     const point=(i,j)=>[x+(.229-.019*j)*Math.cos(Math.PI*i/12),3.035-j*.067,-y+(.229-.019*j)*Math.sin(Math.PI*i/12)];
     for(let j=0;j<6;j++)for(let i=j%2;i<24;i+=2){
       for(const d of [-1,1])hoopNet.push(...point(i,j),...point(i+d,j+1))
     }
   },
   finish(){
     const geo=new T.BufferGeometry();
     geo.setAttribute('position',new T.Float32BufferAttribute(hoopNet,3));
     scene.add(new T.LineSegments(geo,new T.LineBasicMaterial({color:'#f6f3e9',transparent:true,opacity:.8})))
   }
 }
}

// The four OSM rings follow the touchlines, with about two metres behind each goal.
export function sports(scene,{plane,segment,netFrames,posts,createTexture,pick}){
 const white='#fcfbee',metal='#244f51',turf='#447352';
 const glassSheets=[],wirePanels=[];
 function arc(frame,u,v,r,a,b,num=16,stroke=.115){
   for(let i=0;i<num;i++){
     const point=j=>frame(u+r*Math.cos(a+(b-a)*j/num),v+r*Math.sin(a+(b-a)*j/num));
     segment(point(i),point(i+1),.052,stroke,.027,white)
   }
 }
 for(const {center,az,westIndex} of data.edits.pitches){
   const f=basis(center,az),q=plane(center,az);
   const x=19.2,y=westIndex===1?8.5:8.85;
   const stripe=(u,v,w,d)=>q(u,v,.049,w,.03,d,white);
   stripe(0,0,.124,2*y);
   arc(f,0,0,3,0,2*Math.PI,42);
   q(0,0,.058,.29,.02,.29,white,posts);
   for(const s of [-1,1]){
     stripe(s*x,0,.123,2*y+.12);stripe(0,s*y,2*x,.123);
     stripe(s*(x-6),0,.12,3.12);
     for(const v of [-1,1]){
       const a=s>0?Math.PI:0;
       arc(f,s*x,v*1.5,6,a,a-s*v*Math.PI/2,17);
       arc(f,s*x,v*y,.38,a,a+s*v*Math.PI/2,6);

       q(s*x,v*1.5,1.04,.11,2.08,.11,white);
       q(s*(x+.53),v*1.5,.1,1.06,.13,.09,white);
       q(s*(x+1.04),v*1.5,.99,.067,1.98,.07,white);
       q(s*(x+.53),v*1.5,2.015,1.07,.069,.069,white);
       netFrames.push([f(s*(x+.53),v*1.5),az,1.04,1.98,1.05])
     }
     for(const metres of [6,10])q(s*(x-metres),0,.061,.24,.02,.24,white,posts);
     q(s*x,0,2.045,.12,.13,3.13,white);
     q(s*(x+1.04),0,2.016,.08,.08,3.1,white);
     netFrames.push([f(s*(x+1.06),0),az+Math.PI/2,3,1.97,1.05]);
     for(let j=-2;j<=2;j++)q(s*21.6,j*4.52,2.27,.093,4.54,.09,turf,posts);
     q(s*21.6,0,4.51,.078,.078,18.15,turf);
     wirePanels.push([f(s*21.6,0),az+Math.PI/2,18.12,4.41,2.32])
   }
 }
 for(const {center,az} of data.edits.courts){
   const f=basis(center,az),q=plane(center,az);
   q(0,0,.026,20.12,.052,10.12,'#2a79ac');
   const stripe=(u,v,l,w)=>q(u,v,.069,l,.021,w,white);
   stripe(0,0,14,.074);
   for(const s of [-1,1]){
     stripe(s*6.95,0,.082,10);
     stripe(0,s*4.97,20,.078);
     stripe(9.97*s,0,.078,10);
     q(0,s*5,.515,.09,1.02,.09,metal);
     q(s*10,0,4,.095,.1,10.12,metal);
     q(s*10,0,3,.086,.1,10.12,metal);
     for(let j=-5;j<=5;j+=2)q(s*10,j,2,.095,4,.095,metal);
     glassSheets.push([f(10*s,0),az+Math.PI/2,10,3,1.55]);
     wirePanels.push([f(10*s,0),az+Math.PI/2,10,1,3.5]);
     for(const v of [-1,1]){
       for(let k=2;k<=8;k+=2)q(k*s,5*v,k>=8?2:1.5,.092,k>=8?4:3,.094,metal);
       q(s*.89,v*5,1.5,.096,3,.095,metal);
       q(s*5,v*5,3,10,.083,.09,metal);
       q(s*9,v*5,4,2.07,.082,.09,metal);
       glassSheets.push([f(8*s,5*v),az,4,3,1.55]);
       wirePanels.push([f(9*s,5*v),az,2,1,3.5],[f(3.47*s,5*v),az,5.12,3,1.54])
     }
   }
   q(0,0,.995,.05,.063,10.04,white);
   netFrames.push([f(0,0),az+Math.PI/2,9.99,.925,.532])
 }
 function sheets(panels,mat,key){
   const mesh=new T.InstancedMesh(new T.PlaneGeometry(),mat,panels.length);
   const transform=new T.Object3D();
   panels.forEach(([[x,y],az,w,h,z],i)=>{
     transform.position.set(x,z,-y);transform.scale.set(w,h,1);transform.rotation.set(0,az,0);transform.updateMatrix();
     mesh.setMatrixAt(i,transform.matrix)
   });
   if(key){mesh.userData.key=key;pick.push(mesh)}
   scene.add(mesh)
 }
 sheets(glassSheets,new T.MeshPhongMaterial({color:'#84bdcc',specular:'#fafafa',shininess:44,side:T.DoubleSide,transparent:true,opacity:.26,depthWrite:false}),'S06');
 const c=document.createElement('canvas');c.width=c.height=128;
 const ctx=c.getContext('2d');ctx.fillStyle='#183e3e';ctx.fillRect(0,0,5,128);ctx.fillRect(0,0,128,5);
 const meshTexture=createTexture(ctx);meshTexture.repeat.set(36,16);
 sheets(wirePanels,new T.MeshLambertMaterial({map:meshTexture,transparent:true,depthWrite:false,opacity:.68,side:T.DoubleSide}),null)
}
