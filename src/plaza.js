import * as T from 'three';
import {pavement} from './paving.js';
import {prng} from './architecture.js';
import {library,libraryPoint as f,news,bikes,lamps,trees,decor,cedar} from './library-layout.js';
import {sitePoint,site} from './worksite.js';

export function buildPlaza(scene,kit){
 const {plane,posts,boxes,glowing,finishBatch,lights,low}=kit,{az,origin}=library;
 const group=new T.Group();group.position.set(origin[0],0,-origin[1]);group.rotation.y=az;scene.add(group);
 const q=plane(origin,az),rng=prng(729);
 pavement(group,'plaza',-31.72,5.08,32.68,40.24,.056);
 for(const side of [-1,1])for(const x of [3.25,3.56,14.83,15.08,26.67,26.91]){
   q(side*x,22.61,.059,.145,.006,34.98,'#464c50')
 }
 for(const z of [8.1,8.37,16.86,21.18,25.5,29.82,34.14,38.46])
   q(0,z,.06,62.5,.006,.167,'#474c4a');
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
 for(const [x,z] of decor){
   q(x,z,.258,8.2,.417,1.32,'#ab4533');
   q(x,z,.515,7.96,.104,1.225,'#e37f40');
   // Interchangeable display silhouettes. No guessed lettering.
   for(let i=0;i<11;i++){
     const h=.75+.24*Math.sin(i*.449);
     q(x+(i-5)*.65,z,.574+h*.5,.573,h,.476,x>0?'#9d2e26':'#264b80');
     q(x+(i-5)*.65,z,.574+h,.6,.098,.49,x>0?'#ba4631':'#41649a')
   }
 }
 for(const side of [-1,1]){
   q(23.84*side,38,.274,21.7,.46,2.41,'#3b522e');
   for(let i=0;i<65;i++)q((13.21+i*.33)*side,37.87,.51+rng()*.08,.35,.21,1.83,i%3?'#8e8a39':'#ac9e37');
   q(25.67*side,31.1,.562,3.35,.146,.65,'#a6a193');
   for(const i of [-1,1])q(25.67*side+i*1.23,31.1,.297,.25,.5,.57,'#928f86')
 }
 const stone=new T.Mesh(new T.DodecahedronGeometry(1,0),new T.MeshLambertMaterial({color:'#9d9980'}));
 stone.position.set(-28.8,.634,23.84);stone.scale.set(1.34,1.25,1.12);stone.castShadow=true;group.add(stone);

 const o=new T.Object3D(),wood=[],leaves=[];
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
 for(const [x,v,h,r] of trees){
   branch([x,v,0],[x,v,1.34],.268,'#ebe9df');branch([x,v,1.34],[x,v,h],.173,'#655c53');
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
 const [cx,cz]=cedar,stem=y=>[cx+.196*y,cz+.026*y,y];
 branch(stem(.04),stem(1.48),.384,'#ecece3');branch(stem(1.48),stem(17.6),.292,'#5a4a39');
 for(const [u,v] of [[17.1,10.18],[20.05,9.58],[19,6.98]])branch([u,v,.02],stem(4.18),.085,'#466348');
 for(let i=0;i<53;i++){
   const y=3.81+i*.244,[u,v]=stem(y),a=i*2.399,k=(17.8-y)*(.235+.21*rng());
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
 finishBatch(wood,new T.CylinderGeometry(.49,1,1,7),flat);
 finishBatch(leaves,new T.IcosahedronGeometry(1,0),flat);
 bicycleModels(kit);
 mainWindows(kit);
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
 for(const {p,az} of bikes)add(p,2.43,.95,az);
 for(const [u,v] of news)add(f(u,v),2.5,6.4);
 for(const [u,v] of lamps)add(f(u,v),1.15,1.2);
 for(const [u,v] of decor)add(f(u,v),10,2.9);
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

function bicycleModels({plane,finishBatch,posts,low}){
 const tyres=[],bars=[],o=new T.Object3D(),black='#26292a';
 for(const {p,az,type} of bikes){
   const q=plane(p,az),paint=['#e9b429','#2389c5','#e2b128','#323d43','#39a2c2'][type];
   function rod(x,y,u,v,d,col){
     o.rotation.set(0,az,Math.atan2(v-y,u-x));
     const m=(x+u)/2;
     o.position.set(p[0]+m*Math.cos(az),(y+v)/2,-p[1]-m*Math.sin(az));
     o.scale.set(Math.hypot(u-x,v-y),d,d);o.updateMatrix();
     bars.push([o.matrix.clone(),new T.Color(col)])
   }
   for(const x of [-.529,.529]){
     o.position.set(p[0]+Math.cos(az)*x,.379,-p[1]-Math.sin(az)*x);
     o.rotation.set(0,az,0);o.scale.setScalar(1);o.updateMatrix();
     tyres.push([o.matrix.clone(),new T.Color(black)]);
     const spokes=low?3:6;
     for(let j=0;j<spokes;j++){
       const a=j*Math.PI/spokes,dx=.298*Math.cos(a),dy=.298*Math.sin(a);
       rod(x-dx,.379-dy,x+dx,.379+dy,.009,'#757d7f')
     }
     q(x,0,.38,.09,.09,.16,paint)
   }
   rod(-.529,.379,-.18,.831,.031,paint);rod(-.528,.381,.02,.32,.058,paint);
   rod(.02,.321,-.18,.944,.054,paint);rod(.02,.32,.39,.79,.082,paint);
   rod(.529,.38,.342,1.15,.049,paint);rod(.342,1.15,.237,1.15,.038,black);
   q(.237,0,1.15,.047,.047,.528,black);q(-.184,0,.94,.287,.081,.169,black);
   q(.579,0,.854,.33,.208,.31,'#444a4a');
   q(.579,0,.952,.362,.034,.334,paint);
   q(.018,.02,.322,.145,.119,.283,black)
 }
 const mat=new T.MeshLambertMaterial();
 finishBatch(tyres,new T.TorusGeometry(.303,.026,low?4:6,low?15:21),mat);
 finishBatch(bars,new T.BoxGeometry(),mat)
}

function mainWindows({plane,boxes,litPanes}){
 const {az}=library,q=plane(library.origin,az),o=new T.Object3D();
 const plaster='#b8b4aa',trim='#eeece1';
 for(const [lo,hi,v] of [[-45.99,-33.34,56.84],[-33.29,29.52,66.11],[29.64,43.12,56.27]]){
   const span=hi-lo,mid=(lo+hi)/2,n=Math.round(span/3.15);
   q(mid,v,7.8,span,15.65,.33,plaster);
   q(mid,v-.19,15.63,span+.44,.28,.58,trim);
   q(mid,v-.16,16.44,span+.14,.13,.26,trim);
   for(let i=0;i<=span/.41;i++)q(lo+i*.41,v-.12,16.03,.132,.88,.135,trim);
   for(let j=0;j<4;j++){
     const h=2.226+3.77*j;
     for(let i=0;i<n;i++){
       const u=lo+(i+.5)*span/n,arch=j===3&&v<60;
       q(u,v-.214,h,1.81,2.31,.16,trim);
       q(u,v-.31,h,1.59,2.08,.093,'#43545a',(i+7*j)%11===2?litPanes:boxes);
       for(const s of [-1,1])q(u+s*.263,v-.377,h,.051,2.08,.048,trim);
       q(u,v-.39,h+.447,1.61,.051,.054,trim);
       q(u,v-.36,h-1.125,2.02,.141,.37,trim);
       if(arch){
         for(let k=0;k<13;k++){
           const a=(k+.5)*Math.PI/13,t=u+.837*Math.cos(a),y=h+.98+.837*Math.sin(a);
           const p=f(t,v-.293);
           o.position.set(p[0],y,-p[1]);o.rotation.set(0,az,a+Math.PI/2);
           o.scale.set(.249,.147,.17);o.updateMatrix();boxes.push([o.matrix.clone(),new T.Color(trim)]);
           q(t,v-.289,(h+.98+y)*.5,.187,y-(h+.98),.091,'#43545a')
         }
       }
     }
   }
 }
}
