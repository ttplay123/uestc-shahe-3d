import * as T from 'three';
import {xin} from './places.js';
import {tunnel,portals,levelAt,tunnelFlights,portal} from './passage.js';

export function xinPortal({draw,rod,posts,subway,glowing,hitBox,pitch},scene){
 const f=xin.frame(...portals[1]),q=draw(f),pale='#c6c3b8',steel='#7c8280',ink='#3b4343';
 const wall=(x,v,z,w,h,d,c)=>q(x,v,z,w,h,d,c,subway);
 q(0,-4.77,3.437,5.78,.286,10.42,'#a79e87');
 q(0,.301,3.434,5.84,.666,.293,'#9f856e');
 q(0,.343,3.814,6.04,.101,.493,'#92867b');
 for(let i=0;i<32;i++)for(let j=0;j<4;j++){
   q(-2.819+i*.182,.469,3.191+.156*j,.171,.145,.023,(i+j)%4?'#d6b899':'#cdae8e')
 }
 wall(0,-4.77,3.267,5.32,.096,10.45,'#bbbcb0');
 q(0,.157,2.923,5.12,.42,.334,steel);
 for(let x=-2.21;x<=2.26;x+=.739)q(x,.339,2.93,.72,.418,.033,pale);
 q(0,.416,2.987,.257,.137,.163,'#ebffd6',glowing);
 for(const s of [-1,1]){
   q(s*2.422,-.403,1.491,.452,2.99,1.273,steel);
   for(let j=0;j<5;j++)q(s*2.429,.253,.296+j*.575,.445,.561,.062,pale);
   q(s*2.474,-5.452,1.134,.289,2.414,8.948,'#b0b2a9');
   wall(s*2.427,-12.93,.17,.192,5.68,6.73,'#9fa39e');
   wall(s*2.427,-18.106,-.82,.192,4.992,4.43,'#939799');
   q(s*2.439,-5.42,2.969,.201,.609,9.249,steel);
   for(let k=0;k<9;k++){
     q(s*2.424,-1.095-k*1.081,2.53,.132,1.529,.127,steel);
     q(s*2.374,-1.642-k*1.081,2.487,.036,.547,.96,'#adbfc1')
   }
   q(s*2.49,-14.93,.82,.226,1.673,10.225,'#9f9886')
 }
 for(const d of [1.11,5.08,8.86,13.81,17.1]){
   const h=d<10?3.11:d<15?1.17:-.18;
   wall(0,-d,h,4.86,.151,.283,'#8e918a');
   q(0,-d,h-.282,.037,.616,.037,ink,posts);
   q(0,-d,h-.598,.401,.137,.401,'#4e5451',posts);
   q(0,-d,h-.68,.35,.052,.35,'#fff2cb',glowing)
 }
 const stair=xin.frame(tunnel.to,tunnel.az+Math.PI),along=draw(stair);
 const {run,gap}=tunnelFlights[1],d0=portal.setback,d1=d0+run,d2=d1+gap,d3=tunnel.right;
 for(const [a,b] of [[d0,d1],[d1,d2],[d2,d3]]){
   const za=levelAt(tunnel.len-a),zb=levelAt(tunnel.len-b);
   const mid=(a+b)*.5,z=(za+zb)*.5,theta=Math.atan2(zb-za,b-a),l=Math.hypot(b-a,zb-za);
   for(const side of [-1,1]){
     const x=side*2.289;
     // Parallel sloping skirting and metal panels follow the landings exactly.
     for(const [h,w,c] of [[.105,.243,'#444444'],[.953,1.53,'#c8bca0'],[1.733,.085,'#313234'],[2.094,.641,'#9fa6a5']]){
       const m=new T.Object3D(),[px,py]=stair.at(mid,x);
       m.position.set(px,z+h,-py);m.rotation.set(0,stair.az,theta,'YXZ');
       m.scale.set(l+.024,w,.114);m.updateMatrix();
       subway.push([m.matrix.clone(),new T.Color(c)])
     }
     for(let j=0;j<b-a;j+=1.09){
       const d=a+j;
       along(d,x-side*.064,levelAt(tunnel.len-d)+2.094,.017,.623,.029,'#4c504d',subway)
     }
   }
 }
 const cover=(a,b,start,end)=>{
   pitch(stair,(a+b)/2,0,(start+end)/2,Math.hypot(b-a,end-start)+.109,.207,5.1,Math.atan2(end-start,b-a),'#8c8e89');
   for(const sign of [-1,1])along((a+b)/2,sign*2.47,.594,b-a,3.53,.24,'#adaea0',subway)
 };
 cover(9.74,13.09,3.388,1.59);cover(13.09,d3,1.59,-1.219);
 wall(0,-9.869,3.068,5.29,.849,.158,'#b2b2a8');
 wall(0,-15.34,1.965,5.33,1.867,.129,'#b2b2a8');
 hitBox('T01',f.at(0,-4.43),f.az,5.73,3.65,9.44,1.841);
 tiledFloor(scene)
}

function tiledFloor(scene){
 const c=document.createElement('canvas').getContext('2d');
 c.canvas.width=c.canvas.height=512;
 c.fillStyle='#625e54';c.fillRect(0,0,512,512);
 for(let i=0;i<16;i++)for(let j=0;j<16;j++){
   const k=Math.floor(151+Math.sin(77*i+47*j)*11)+((i===5||j===7)?16:0);
   c.fillStyle='rgb('+k+','+(k-3)+','+(k-16)+')';
   c.fillRect(i*32+1,j*32+1,30,30);
   c.fillStyle='#ffffff34';c.fillRect(i*32+1,j*32+1,30,1)
 }
 const tex=new T.CanvasTexture(c.canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 tex.wrapS=tex.wrapT=T.RepeatWrapping;
 const length=tunnel.len-tunnel.right-tunnel.left;
 tex.repeat.set(length/2.41,1.58);
 const mesh=new T.Mesh(new T.PlaneGeometry(length,3.849),new T.MeshBasicMaterial({map:tex}));
 const p=xin.frame(tunnel.from,tunnel.az).at(tunnel.left+length/2,0);
 mesh.position.set(p[0],-tunnel.height+.009,-p[1]);
 mesh.rotation.set(-Math.PI/2,tunnel.az,0,'YXZ');scene.add(mesh)
}
