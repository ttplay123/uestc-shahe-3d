import * as T from 'three';
import {prng} from './architecture.js';
import {site,grove,groveHalf,groveLip,groveSoil,gateTree} from './worksite.js';
import {lawnFinish} from './lawn-surface.js';
import {streetGeometry} from './street-mesh.js';
import {barkFinish} from './bark.js';

// Dense, slightly glossy evergreen sprays. Texture is generated once for all crowns.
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

export function plantOsmanthus(scene,low){
 const parcel=new T.Group(),rng=prng(121515);
 parcel.position.set(site.origin[0],0,-site.origin[1]);parcel.rotation.y=site.az;
 scene.add(parcel);
 const turf=lawnFinish(scene,new T.MeshLambertMaterial({color:'#c2cbab'}));
 for(const [x,z,u,v] of grove.beds){
   const bed=new T.Mesh(new T.PlaneGeometry(u-x,v-z),turf);
   bed.rotation.x=-Math.PI/2;bed.position.set((x+u)/2,groveSoil,(z+v)/2);
   bed.receiveShadow=true;parcel.add(bed)
 }
 const wood=[],roots=[],leaves=[],curbs=[],o=new T.Object3D(),up=new T.Vector3(0,1,0);
 function branch(a,b,r,col){
   const v=b.clone().sub(a);
   o.position.copy(a).addScaledVector(v,.5);o.scale.set(r,v.length()+r*.43,r);
   o.quaternion.setFromUnitVectors(up,v.normalize());o.updateMatrix();
   wood.push([o.matrix.clone(),new T.Color(col)])
 }
 const V=(...xyz)=>new T.Vector3(...xyz);
 for(const [x,z,u,v] of grove.beds){
   for(const j of [0,1])for(const axis of [0,1]){
     o.position.set(axis?(j?u:x):(x+u)/2,.086,axis?(v+z)/2:(j?v:z));
     o.scale.set(axis?groveHalf*2:u-x,2*(groveLip-.086),axis?v-z:groveHalf*2);o.updateMatrix();
     curbs.push([o.matrix.clone(),new T.Color('#989689')])
   }
 }
 for(const [x,z,r,h] of grove.trees){
   const knee=V(x+.05*rng(),1.22,z-.06*rng()),fork=V(x+.075,1.65+rng()*.34,z+.04);
   const collar=new T.Matrix4().makeRotationY(x);
   collar.scale(V(.214,1,.214));collar.elements[4]=(knee.x-x)/1.22;
   collar.elements[6]=(knee.z-z)/1.22;collar.setPosition(x,0,z);
   roots.push([collar,new T.Color('#deddd2')]);
   branch(knee,fork,.175,'#615346');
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
 // The small forked tree by the library gate shares these leaf sprays.
 // Its full trunk, hedge and painted branches belong to the yard model.
 const [tx,tz]=gateTree,tip=prng(899);
 for(let i=0;i<(low?147:223);i++){
   const y=tip()*2-1,a=tip()*Math.PI*2;
   const rad=Math.sqrt(1-y*y)*(.31+.71*Math.sqrt(tip()));
   const size=(.457+.379*tip())*(low?1.19:1);
   o.position.set(tx+1.06*Math.cos(a)*rad,2.944+y*1.356,tz+.942*Math.sin(a)*rad);
   o.scale.set(size,size*(.741+.342*tip()),1);
   o.rotation.set((tip()-.5)*2.12,a,(tip()-.5)*1.871);
   o.updateMatrix();
   leaves.push([o.matrix.clone(),new T.Color().setScalar((.741+.249*tip())*(1+y*.25))])
 }
 function batch(geometry,material,items){
   const mesh=new T.InstancedMesh(geometry,material,items.length);
   items.forEach(([mt,color],i)=>{mesh.setMatrixAt(i,mt);mesh.setColorAt(i,color)});
   mesh.castShadow=mesh.receiveShadow=true;parcel.add(mesh)
 }
 const solid=new T.MeshLambertMaterial();
 batch(new T.BoxGeometry(),solid,curbs);
 batch(streetGeometry('treeFoot'),barkFinish(true),roots);
 batch(new T.CylinderGeometry(.65,1,1,8),barkFinish(false),wood);
 const sprays=new T.MeshLambertMaterial({map:sprayMap(rng),alphaTest:.48,side:T.DoubleSide});
 sprays.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',
     '#include <normal_fragment_maps>\nnormal=normalize(.54*normal+mat3(viewMatrix)*vec3(0.,.82,0.));')
 };
 batch(new T.PlaneGeometry(),sprays,leaves)
}
