import {treeWells} from './tree-wells.js';
import {streetGeometry} from './street-mesh.js';
import {barkFinish} from './bark.js';
import {foliage} from './xin-leaves.js';
import {squareDisplays} from './square-type.js';
import * as T from 'three';
import {pavement} from './paving.js';
import {prng} from './architecture.js';
import {library,libraryPoint as f,news,lamps,trees,decor,cedar,cedarRadius,plazaBenches} from './library-layout.js';
import {L,room} from './library-furniture.js';
import {sitePoint,site} from './worksite.js';

export function buildPlaza(scene,kit){
 const {plane,posts,boxes,glowing,finishBatch,lights,low}=kit,{az,origin}=library;
 const group=new T.Group();group.position.set(origin[0],0,-origin[1]);group.rotation.y=az;scene.add(group);
 const q=plane(origin,az),rng=prng(729);
 // Cut both the facing tiles and inlaid bands around the old cedar.
 const [cx,cz]=cedar,r=cedarRadius,x0=cx-r,x1=cx+r,z0=cz-r,z1=cz+r;
 pavement(group,'plaza',-31.72,5.08,32.68,40.24,.056,[[x0,z0,x1,z1]]);
 pavement(group,'grass',x0,z0,x1,z1,.051);
 treeWells(scene,[[[f(x0,z1),f(x1,z1),f(x1,z0),f(x0,z0)]]],[f(...cedar)],az,r,.056);
 for(const side of [-1,1])for(const x of [3.25,3.56,14.83,15.08,26.67,26.91]){
   q(side*x,22.61,.059,.145,.006,34.98,'#464c50')
 }
 for(const z of [8.1,8.37,16.86,21.18,25.5,29.82,34.14,38.46])
   for(const [l,h] of z>z0&&z<z1?[[-31.25,x0],[x1,31.25]]:[[-31.25,31.25]])
     q((l+h)/2,z,.06,h-l,.006,.167,'#474c4a');
 const inox='#adb8ba',steel='#57666b';
 for(const [u,v] of news){
   const n=plane(f(u,v),az+Math.sign(u)*Math.PI/2);
   n(0,0,1.56,4.81,1.52,.184,steel);
   n(0,0,2.43,5.13,.122,.81,inox);n(0,0,2.53,5.09,.14,.65,'#87989a');
   for(const s of [-1,1]){
     n(s*2.33,0,1.21,.122,2.38,.126,inox,posts);
     n(s*2.33,0,.15,.28,.27,.27,steel);
     for(const side of [-1,1]){
       const pos=s*1.14;
       n(pos,.096*side,1.54,2.18,1.32,.041,'#779197');
       n(pos,.124*side,1.53,2.074,1.24,.022,'#d6d8ca');
       for(let j=0;j<4;j++){
         const x=pos+(j-1.5)*.47;
         n(x,side*.143,1.934,.37,.066,.015,j%2?'#676d71':'#8c5351');
         n(x,side*.142,1.626,.397,.455,.017,j%3?'#a8b0ad':'#7f8c89');
         for(let k=0;k<5;k++)n(x,side*.148,1.03+k*.072,.392-rng()*.077,.024,.009,'#8b9490')
       }
       n(pos,side*.178,2.18,2.18,.058,.065,inox);
       n(pos,side*.237,2.351,1.91,.036,.056,'#fcffef',glowing)
     }
     n(s*2.281,0,1.47,.074,1.77,.38,inox)
   }
   n(0,0,1.54,.092,1.68,.38,inox)
 }
 for(const [i,[u,v]] of lamps.entries()){
   q(u,v,2.33,.103,4.61,.103,'#85827d',posts);
   q(u,v,.35,.232,.61,.232,'#535750',posts);
   q(u,v,4.7,.364,.546,.364,i%2?'#e4f7ff':'#ffe1af',glowing);
   q(u,v,5,.437,.067,.437,'#6e7876');lights.push(f(u,v))
 }
 lights.push(f(-9,3),f(0,3),f(9,3));
 squareDisplays(scene,kit);
 const shrubs=[],leafRandom=prng(1021),bush=new T.Object3D();
 for(const side of [-1,1]){
   q(23.84*side,38,.104,21.7,.16,2.41,'#918c78');
   q(23.84*side,38,.185,21.49,.054,2.203,'#513c2c');
   for(let i=0;i<39;i++)for(let j=-1;j<=1;j++){
     const p=f((13.38+i*.551+.074*leafRandom())*side,38+j*.65+.092*(leafRandom()-.5));
     const h=.25+leafRandom()*.07;
     bush.position.set(p[0],.297+h*.29,-p[1]);
     bush.scale.set(.421+leafRandom()*.09,h,.413+.07*leafRandom());
     bush.rotation.y=leafRandom()*6.28;bush.updateMatrix();
     const tone=new T.Color(['#636c30','#627330','#556125','#556532'][(i*3+j+3)%4]);
     shrubs.push([bush.matrix.clone(),tone])
   }
 }
 for(const {x,z,w,d,floor,h} of plazaBenches){
   const slab=.133;
   q(x,z,floor+h-slab/2,w,slab,d,'#a6a193');
   for(const s of [-1,1])q(x+s*1.23,z,floor+(h-slab)/2,.25,h-slab,d-.08,'#928f86')
 }
 finishBatch(shrubs,new T.IcosahedronGeometry(1,low?0:1),kit.leaf?foliage(kit.leaf):new T.MeshLambertMaterial());
 const stone=new T.Mesh(new T.DodecahedronGeometry(1,0),new T.MeshLambertMaterial({color:'#9d9980'}));
 stone.position.set(-28.8,.634,23.84);stone.scale.set(1.34,1.25,1.12);stone.castShadow=true;group.add(stone);

 const o=new T.Object3D(),wood=[],leaves=[],roots=[];
 function branch(a,b,r,color){
   const p=f(a[0],a[1]),e=f(b[0],b[1]);
   const d=new T.Vector3(e[0]-p[0],b[2]-a[2],p[1]-e[1]);
   o.position.set((p[0]+e[0])/2,(a[2]+b[2])/2,-(p[1]+e[1])/2);
   o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());o.scale.set(r,d.length()+.021,r);
   o.updateMatrix();wood.push([o.matrix.clone(),new T.Color(color)])
 }
 function cluster(pt,r,h,c){
   const p=f(pt[0],pt[1]);o.position.set(p[0],pt[2],-p[1]);
   o.rotation.set(0,6.28*rng(),0);o.scale.set(r,h,r*.77);o.updateMatrix();
   leaves.push([o.matrix.clone(),new T.Color(c)])
 }
 function foot(x,v,w,lean=0){
   const p=f(x,v),q=f(x+lean,v+.133*lean),a=new T.Matrix4().makeRotationY(az+x);
   a.scale(new T.Vector3(w,1,w));
   a.elements[4]=q[0]-p[0];a.elements[6]=p[1]-q[1];a.setPosition(p[0],0,-p[1]);
   roots.push([a,new T.Color('#e1e0d6')])
 }
 for(const [x,v,h,r] of trees){
   foot(x,v,.218);branch([x,v,1.15],[x,v,h],.191,'#655c53');
   for(let i=0;i<16;i++){
     const y=3.1+(h-4)*i/16,a=i*2.4,reach=r*(1-.032*i),tip=[x+Math.cos(a)*reach,v+Math.sin(a)*reach,y+1.3+rng()*2.31];
     branch([x,v,y],tip,.054,'#55483e');
     for(const s of [-1,1]){
       const end=[tip[0]+.74*s*Math.sin(a),tip[1]+.68*s*Math.cos(a),tip[2]+.89];
       branch(tip,end,.026,'#55483e');
       if(i%3===0)for(let j=0;j<(low?4:12);j++)cluster([end[0]+rng()*.79-.38,end[1]+rng()*.69-.38,end[2]-rng()*.71],.116,.061,j%2?'#e9ac35':'#ba8829')
     }
   }
 }
 // Prune only growth towards the oblique reading-room window. Leave
 // clearance for the full leaf cluster, including offset secondary tips.
 const slope=(room.cornerD-L.front)/(L.tip-L.corner);
 const margin=1.955*Math.hypot(1,slope);
 const stem=y=>[cx+.196*y,cz+.026*y,y];
 foot(cx,cz,.348,.196);branch(stem(1.16),stem(17.6),.31,'#5a4a39');
 for(const [u,v] of [[17.1,10.18],[20.05,9.58],[19,6.98]])branch([u,v,.02],stem(4.18),.085,'#466348');
 for(let i=0;i<53;i++){
   const y=3.81+i*.244,[u,v]=stem(y),a=i*2.399,reach=(17.8-y)*(.235+.21*rng());
   const toward=slope*Math.cos(a)-Math.sin(a),clear=v+room.cornerD-slope*(u-L.corner)-margin;
   const k=toward>0?Math.min(reach,Math.max(0,clear)/toward):reach;
   const tip=[u+k*Math.cos(a),v+k*Math.sin(a),y-.12*k];
   branch(stem(y),tip,.061,'#4b4035');
   for(let n=0;n<12;n++){
     const t=rng(),d=k*t,w=.32+.64*rng()*(1-t*.52),point=[u+d*Math.cos(a)+(rng()-.5)*w,v+d*Math.sin(a)+(rng()-.5)*w,y-.13*d+.37*rng()];
     cluster(point,w,w*.32,['#293c2c','#344d34','#435a40','#3e533b'][n%4]);
     for(let j=0;j<(low?3:6);j++){
       const dx=(rng()-.5)*w*1.26,dz=(rng()-.5)*w*1.26;
       cluster([point[0]+dx,point[1]+dz,point[2]-.15*w],.066+.062*rng(),.17+.24*rng(),j%2?'#334629':'#354e38')
     }
   }
 }
 const flat=new T.MeshLambertMaterial();
 finishBatch(roots,streetGeometry('treeFoot'),barkFinish(true));
 finishBatch(wood,new T.CylinderGeometry(.49,1,1,8),barkFinish(false));
 finishBatch(leaves,new T.IcosahedronGeometry(1,0),flat);
 contact(scene)
}

function contact(scene){
 const c=document.createElement('canvas').getContext('2d');c.canvas.width=c.canvas.height=128;
 const g=c.createRadialGradient(64,64,0,64,64,64);
 g.addColorStop(0,'#101419a4');g.addColorStop(.42,'#121a2151');g.addColorStop(1,'#11181e00');
 c.fillStyle=g;c.fillRect(0,0,128,128);
 const shadows=[],o=new T.Object3D();
 function add(p,w,d,rot=library.az,y=.071){
   o.position.set(p[0],y,-p[1]);o.rotation.set(-Math.PI/2,rot,0,'YXZ');
   o.scale.set(w,d,1);o.updateMatrix();shadows.push(o.matrix.clone())
 }
 for(const [u,v] of news)add(f(u,v),2.5,6.4);
 for(const [u,v] of lamps)add(f(u,v),1.15,1.2);
 for(const [u,v] of decor)add(f(u,v),10,2.9);
 for(const {x,z,w} of plazaBenches){
   add(f(x,z),w*1.4,1.43);
   for(const s of [-1,1])add(f(x+s*1.23,z),.81,.97)
 }
 for(const [u,v] of trees)add(f(u,v),2.95,2.98);
 add(f(...cedar),6.4,5.13);add(f(0,6.17),49,2.75);
 add(f(0,4.12),49,5.82,library.az,.96);
 add(sitePoint(49.37,39.61),6.74,4.01,site.az,.963);
 for(const [x,z,r] of site.osmanthus.trees)add(sitePoint(x,z),r*2.6,r*2.4,site.az,.14);
 for(let i=0;i<7;i++){
   add(sitePoint(11.27,3.14+4.13*i),1.83,7.85,site.az);
   add(sitePoint(14.28,3.14+4.13*i),1.23,7.85,site.az)
 }
 for(let i=0;i<9;i++)add(sitePoint(19+9*i,29.41),18,1.49,site.az);
 const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(c.canvas),transparent:true,depthWrite:false});
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(),mat,shadows.length);
 shadows.forEach((m,i)=>mesh.setMatrixAt(i,m));scene.add(mesh)
}
