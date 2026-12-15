import * as T from 'three';
import {prng} from './architecture.js';
import {site,siteLocal,grove} from './worksite.js';

// Dense, slightly glossy evergreen sprays. Texture is generated once for all five crowns.
function sprayMap(rng){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const c=canvas.getContext('2d');
 const palette=['#386745','#436f38','#638a46','#376239','#69954b','#85a952'];
 for(let i=0;i<235;i++){
   const a=rng()*Math.PI*2,r=99*Math.sqrt(rng());
   const x=128+Math.cos(a)*r,y=128+Math.sin(a)*r*.93;
   const len=10+rng()*15,w=len*(.34+rng()*.19);
   c.save();c.translate(x,y);c.rotate(a+(rng()-.5)*2.3);
   c.fillStyle=palette[(rng()*palette.length)|0];
   c.beginPath();c.moveTo(-len,0);c.quadraticCurveTo(-len*.16,-w*1.72,len,0);
   c.quadraticCurveTo(0,w*1.7,-len,0);c.fill();
   c.strokeStyle='#ddd78669';c.lineWidth=1.12;
   c.beginPath();c.moveTo(-len,0);c.lineTo(len*.82,0);c.stroke();
   c.fillStyle='#fcf6e122';c.beginPath();c.moveTo(-len,0);
   c.quadraticCurveTo(0,-w*1.5,len*.78,0);c.fill();c.restore()
 }
 const t=new T.CanvasTexture(canvas);
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
 return t
}

function groundMap(x0,z0,w,d,rng){
 const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=1024;
 const c=canvas.getContext('2d');
 const m=canvas.width/w,n=canvas.height/d;
 c.scale(m,n);c.translate(-x0,-z0);
 c.fillStyle='#857e73';c.fillRect(x0,z0,w,d);
 for(let j=0;j<d/.45;j++)for(let i=-1;i<w/.9;i++){
   const color=170+Math.floor(11*rng());
   c.fillStyle='rgb('+color+','+(color-5)+','+(color-15)+')';
   c.fillRect(x0+(i+.5*(j%2))*.9,z0+j*.45,.878,.43)
 }
 for(let i=0;i<28500;i++){
   c.fillStyle=i%2?'#f6edda33':'#3e322c26';
   c.fillRect(x0+w*rng(),z0+d*rng(),.015+rng()*.035,.021)
 }
 for(const [x,z,r] of grove.trees){
   const shade=c.createRadialGradient(x,z,.8,x,z,r*1.35);
   shade.addColorStop(0,'#28332487');shade.addColorStop(.5,'#28332642');shade.addColorStop(1,'#18282100');
   c.fillStyle=shade;c.fillRect(x-r*1.4,z-r*1.4,r*2.8,r*2.8);
   c.fillStyle='#68553e';c.fillRect(x-1.06,z-1.06,2.12,2.12);
   for(let i=0;i<450;i++){
     c.fillStyle=i%3?'#392f2579':'#b39a6c93';
     c.fillRect(x-1+rng()*2,z-1+rng()*2,.05,.036)
   }
   for(let i=0;i<115;i++){
     const a=rng()*6.283,k=rng()*r*1.17;
     c.fillStyle=['#9d8253','#69583f','#77733e','#606735'][i%4];
     c.beginPath();c.ellipse(x+Math.sin(a)*k,z+Math.cos(a)*k,.07,.024,a,0,6.283);c.fill()
   }
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return map
}

export function plantOsmanthus(scene,low){
 const parcel=new T.Group(),rng=prng(121515);
 parcel.position.set(site.origin[0],0,-site.origin[1]);parcel.rotation.y=site.az;
 scene.add(parcel);
 const ring=grove.ring.map(siteLocal);
 const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
 const x0=Math.min(...xs),z0=Math.min(...zs),w=Math.max(...xs)-x0,d=Math.max(...zs)-z0;
 const paving=new T.ShapeGeometry(new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z))));
 const {uv,position}=paving.attributes;
 for(let i=0;i<position.count;i++)uv.setXY(i,(position.getX(i)-x0)/w,1-(-position.getY(i)-z0)/d);
 const floor=new T.Mesh(paving,new T.MeshLambertMaterial({map:groundMap(x0,z0,w,d,rng)}));
 floor.rotation.x=-Math.PI/2;floor.position.y=.029;floor.receiveShadow=true;parcel.add(floor);
 const wood=[],leaves=[],curbs=[],o=new T.Object3D(),up=new T.Vector3(0,1,0);
 function branch(a,b,r,col){
   const v=b.clone().sub(a);
   o.position.copy(a).addScaledVector(v,.5);o.scale.set(r,v.length()+r*.43,r);
   o.quaternion.setFromUnitVectors(up,v.normalize());o.updateMatrix();
   wood.push([o.matrix.clone(),new T.Color(col)])
 }
 const V=(...xyz)=>new T.Vector3(...xyz);
 for(const [x,z,r,h] of grove.trees){
   for(const side of [-1,1])for(const along of [0,1]){
     o.rotation.set(0,0,0);o.position.set(x+side*1.085*along,.066,z+side*1.085*(1-along));
     o.scale.set(along?.18:2.35,.094,along?1.99:.18);o.updateMatrix();
     curbs.push([o.matrix.clone(),new T.Color('#999388')])
   }
   const knee=V(x+.1*rng(),.61,z-.09*rng()),fork=V(x+.075,1.44+rng()*.34,z+.04);
   branch(V(x,0,z),knee,.244,'#544633');
   branch(knee,fork,.188,'#67543c');
   const rotation=rng()*6.283;
   for(let i=0;i<10;i++){
     const a=rotation+i*2.4,dx=Math.cos(a),dz=Math.sin(a);
     const spread=r*(.35+rng()*.38),base=fork.y+.17+rng()*.24;
     const mid=V(x+dx*spread*.38,base+.35+rng()*.4,z+dz*spread*.38);
     const top=V(x+dx*spread,h*.58+.46*rng(),z+dz*spread);
     branch(fork,mid,.103,'#65533d');branch(mid,top,.063,'#65543f');
     for(const t of [-1,1]){
       const tip=V(top.x+dz*t*.64,top.y+.58,top.z-dx*t*.64);
       branch(mid.clone().lerp(top,.41),tip,.042,'#69583e')
     }
   }
   const count=low?205:325;
   for(let i=0;i<count;i++){
     const y=rng()*2-1,a=rng()*6.283;
     const rad=Math.sqrt(1-y*y)*(.5+.5*Math.sqrt(rng()))*(.85+.065*Math.sin(5*a+rotation));
     const size=r*(.37+.29*rng())*(low?1.22:1);
     o.position.set(x+Math.cos(a)*r*rad,h*.664+y*(h*.312-.26),z+Math.sin(a)*r*rad);
     o.scale.set(size,size*(.63+.41*rng()),1);
     o.rotation.set((rng()-.5)*2.54,rng()*Math.PI,(rng()-.5)*1.44);
     o.updateMatrix();
     leaves.push([o.matrix.clone(),new T.Color().setScalar((.84+.36*rng())*(1+y*.22))])
   }
 }
 function batch(geometry,material,items){
   const mesh=new T.InstancedMesh(geometry,material,items.length);
   items.forEach(([mt,color],i)=>{mesh.setMatrixAt(i,mt);mesh.setColorAt(i,color)});
   mesh.castShadow=mesh.receiveShadow=true;parcel.add(mesh)
 }
 const solid=new T.MeshLambertMaterial();
 batch(new T.BoxGeometry(),solid,curbs);
 batch(new T.CylinderGeometry(.65,1,1,8),solid,wood);
 const sprays=new T.MeshLambertMaterial({map:sprayMap(rng),alphaTest:.48,side:T.DoubleSide});
 sprays.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',
     '#include <normal_fragment_maps>\nnormal=normalize(.54*normal+mat3(viewMatrix)*vec3(0.,.82,0.));')
 };
 batch(new T.PlaneGeometry(),sprays,leaves)
}
