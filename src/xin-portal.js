import * as T from 'three';
import {xin} from './places.js';
import {tunnel,portals,levelAt,tunnelFlights,portal} from './passage.js';

export function xinPortal(kit,scene){
 portalShell(kit);
 tiledFloor(scene)
}
export function portalShell({draw,posts,subway,glowing,hitBox,pitch}){
 const f=xin.frame(...portals[1]),q=draw(f),pale='#c6c3b8',steel='#7c8280',ink='#3b4343';
 const wall=(x,v,z,w,h,d,c)=>q(x,v,z,w,h,d,c,subway);
 q(0,-4.77,3.437,5.78,.286,10.42,'#a79e87');
 q(0,.301,3.434,5.84,.666,.293,'#9f856e');
 q(0,.343,3.814,6.04,.101,.493,'#92867b');
 for(let i=0;i<32;i++)for(let j=0;j<4;j++){
   q(-2.819+i*.182,.469,3.191+.156*j,.171,.145,.023,(i+j)%4?'#d6b899':'#cdae8e')
 }
 wall(0,-4.89,3.267,5.32,.096,10.21,'#bbbcb0');
 q(0,.157,2.923,5.12,.42,.334,steel);
 for(let x=-2.21;x<=2.26;x+=.739)q(x,.339,2.93,.72,.418,.033,pale);
 q(0,.416,2.987,.257,.137,.163,'#ebffd6',glowing);
 for(const s of [-1,1]){
   q(s*2.422,-.403,1.491,.452,2.99,1.273,steel);
   for(let j=0;j<5;j++)q(s*2.429,.253,.296+j*.575,.445,.561,.062,pale);
   q(s*2.474,-5.452,1.134,.289,2.414,8.948,'#b0b2a9');
   wall(s*2.427,-12.765,.17,.192,5.68,6.39,'#9fa39e');
   wall(s*2.427,-18.105,-.82,.192,4.992,4.29,'#939799');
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
 const stair=xin.frame(tunnel.to,tunnel.az+Math.PI);
 const {run,gap}=tunnelFlights[1],d0=portal.setback,d1=d0+run,d2=d1+gap,d3=tunnel.right;
 // Each band follows exactly the same broken line in elevation. Shearing
 // instead of rotating a box gives vertical ends that meet on each landing.
 // Recess the tile, then mount the skirting and joints on its inner face.
 function lining(a,b,x,h,height,thick,color){
   const za=levelAt(tunnel.len-a),zb=levelAt(tunnel.len-b);
   const [px,py]=stair.at((a+b)/2,x);
   const m=new T.Matrix4().makeRotationY(stair.az);
   m.multiply(new T.Matrix4().set(b-a,0,0,0,zb-za,height,0,0,0,0,thick,0,0,0,0,1));
   m.setPosition(px,(za+zb)/2+h,-py);
   subway.push([m,new T.Color(color)])
 }
 for(const [a,b] of [[d0,d1],[d1,d2],[d2,d3]]){
   for(const side of [-1,1]){
     for(const [x,h,w,thick,c] of [
       [2.302,.853,1.81,.119,'#c8bca0'],[2.232,.065,.305,.042,'#444444'],
       [2.288,2.067,.68,.125,'#a5aaa8'],[2.217,1.73,.088,.046,'#313234']
     ])lining(a,b,x*side,h,w,thick,c);
     const count=Math.round((b-a)/1.09);
     for(let j=0;j<count;j++){
       const d=a+j*(b-a)/count;
       lining(d,d+.018,side*2.213,2.086,.626,.032,'#4c504d')
     }
     if(a!==d0)lining(a,b,side*2.314,2.69,.64,.137,'#747a78')
   }
 }
 const cover=(a,b,start,end)=>{
   pitch(stair,(a+b)/2,0,(start+end)/2,Math.hypot(b-a,end-start)+.015,.207,5.1,Math.atan2(end-start,b-a),'#8c8e89')
 };
 cover(9.74,13.09,3.388,1.59);cover(13.09,d3,1.59,-1.219);
 wall(0,-9.869,3.068,5.29,.849,.158,'#b2b2a8');
 wall(0,-15.34,1.965,5.33,1.867,.129,'#b2b2a8');
 hitBox('T01',f.at(0,-4.43),f.az,5.73,3.65,9.44,1.841)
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
