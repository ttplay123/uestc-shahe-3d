import * as T from 'three';
import {foliage} from './xin-leaves.js';
import {trunkRadius} from './trees.js';
import {prng} from './architecture.js';
import {xin} from './places.js';
import {home,plan as P} from './xin3-plan.js';

// Reuse a complete branch system, with varied aspect, azimuth and leaf colour per tree.
function specimen(seed,level,autumn){
 const rand=prng(seed),pos=[],norm=[],rgb=[],uv=[],wood=[],twigs=[];
 const vec=(...a)=>new T.Vector3(...a),up=vec(0,1,0),obj=new T.Object3D();
 const add=(geo,col,list)=>{
   obj.updateMatrix();
   const g=geo.clone().applyMatrix4(obj.matrix),n=g.attributes.normal,p=g.attributes.position;
   for(let i=0;i<(g.index?.count||p.count);i++){
     const j=g.index?g.index.getX(i):i;
     pos.push(p.getX(j),p.getY(j),p.getZ(j));
     norm.push(n.getX(j),n.getY(j),n.getZ(j));
     rgb.push(col.r,col.g,col.b);uv.push(g.attributes.uv.getX(j),g.attributes.uv.getY(j))
   }
   list.push(pos.length/3)
 };
 const stick=new T.CylinderGeometry(.62,1,1,level===2?6:4,1,true);
 function limb(a,b,r){
   const d=b.clone().sub(a);
   obj.position.copy(a).lerp(b,.5);obj.scale.set(r,d.length()+.016,r);
   obj.quaternion.setFromUnitVectors(up,d.normalize());
   add(stick,new T.Color('#594638').multiplyScalar(.8+rand()*.37),wood)
 }
 const points=[];
 if(level){
   for(let i=0;i<(level===2?15:9);i++){
     const a=i*2.4+rand()*.68,t=i/(level===2?15:9),y=.23+.5*t;
     const r=(.64+.27*rand())*(1-.48*t);
     const end=vec(r*Math.cos(a),y+.185+rand()*.11,r*Math.sin(a));
     const mid=vec(end.x*.48,y+.048+rand()*.063,end.z*.48);
     limb(vec(0,y,0),mid,.027-.01*t);limb(mid,end,.016-.007*t);
     points.push(end);
     if(level===2)for(const sign of [-1,1]){
       const tip=mid.clone().lerp(end,.65).add(vec(-sign*Math.sin(a)*.28,.076,sign*Math.cos(a)*.28));
       limb(mid,tip,.009);points.push(tip)
     }
   }
   points.push(vec(0,.88,0))
 }
 const build=()=>{
   const g=new T.BufferGeometry();
   for(const [name,v,n] of [['position',pos,3],['normal',norm,3],['color',rgb,3],['uv',uv,2]]){
     g.setAttribute(name,new T.Float32BufferAttribute(v,n));v.length=0
   }
   return g
 };
 const branches=level?build():null;
 const core=new T.IcosahedronGeometry(1,level?1:0);
 obj.rotation.set(0,0,0);obj.position.set(.01,.675,0);obj.scale.set(level?.73:1,.347,level?.73:1);
 add(core,new T.Color(level?.52:.83,level?.52:.83,level?.52:.83),twigs);
 if(level){
   const shell=new T.IcosahedronGeometry(1,0);
   for(const p of points){
     const k=.21+.18*rand(),shade=.49+.6*p.y+.18*rand();
     obj.position.copy(p);obj.scale.set(k,.087+rand()*.078,k);obj.rotation.set(0,rand()*6.28,0);
     add(shell,new T.Color(shade,shade,shade),twigs)
   }
 }
 const crown=build();
 if(level===2){
   const sprig=new T.PlaneGeometry(1,1);
   for(const p of points)for(let i=0;i<7;i++){
     const a=rand()*6.28,t=rand()*.30;
     obj.position.copy(p).add(vec(Math.cos(a)*t,(rand()-.46)*.29,Math.sin(a)*t));
     obj.rotation.set(rand()*2.8-1.4,a,(rand()-.5)*2.17);
     obj.scale.set(.33+.34*rand(),.13+.12*rand(),1);
     const k=.72+.44*rand();add(sprig,new T.Color(k,k,k),twigs)
   }
 }
 return {branches,crown,sprays:level===2?build():null}
}
function leaves(autumn){
 const c=document.createElement('canvas').getContext('2d'),rand=prng(467);
 c.canvas.width=c.canvas.height=256;
 for(let i=0;i<190;i++){
   const a=rand()*6.28,r=Math.sqrt(rand())*109;
   c.save();c.translate(128+Math.cos(a)*r,128+Math.sin(a)*r);c.rotate(a+rand()*1.4);
   const l=10+rand()*14;
   c.fillStyle=['#fffdf4','#f8edc9','#fff','#d5c594','#b5ae8d'][i%5];
   c.beginPath();c.moveTo(0,0);
   if(autumn){c.arc(0,0,l,-.94,-.1);c.lineTo(.78*l,0);c.arc(0,0,l,.07,1)}
   else c.ellipse(0,0,l,l*.39,0,0,6.283);
   c.closePath();c.fill();c.restore()
 }
 const tex=new T.CanvasTexture(c.canvas);tex.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshLambertMaterial({map:tex,side:T.DoubleSide,alphaTest:.39,vertexColors:true});
 mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',
   '#include <normal_fragment_maps>\nnormal=normalize(.55*normal+mat3(viewMatrix)*vec3(0.,.82,0.));')};
 return mat
}
// Give branches next to the two Xin 3 walls room to grow outwards. Only
// trim the wall side of each specimen. Keep trunks at their surveyed
// positions and use the same shape in the shadow pass and all three LODs.
export function trimCourtyard(geometry,matrix,side='dorm'){
 const frame=side==='dorm'?home:xin.store;
 const g=geometry.clone(),p=g.attributes.position,q=new T.Vector3();
 const inverse=matrix.clone().invert();
 const bend=(value,limit)=>{
   const gap=value-limit;
   return gap>=.88?value:limit+.88/(2-gap/.88)
 };
 for(let i=0;i<p.count;i++){
   q.fromBufferAttribute(p,i).applyMatrix4(matrix);
   const [x,v]=frame.local([q.x,-q.z]);
   const [a,b]=side==='dorm'?frame.at(bend(x,P.windows+.31),bend(v,1.103)):
     side==='storefront'?frame.at(x,bend(v,.39)):frame.at(-bend(-x,12.52),v);
   q.set(a,q.y,-b).applyMatrix4(inverse);
   p.setXYZ(i,q.x,q.y,q.z)
 }
 g.computeVertexNormals();g.computeBoundingSphere();return g
}
export function woodland(scene,trees,autumn,low,leaf){
 const rng=prng(autumn?457:981),o=new T.Object3D(),wood=new T.MeshLambertMaterial();
 const total=trees.length,stem=new T.InstancedMesh(new T.CylinderGeometry(.41,1,1,7),wood,total);
 const wash=new T.InstancedMesh(new T.CylinderGeometry(.93,1,1,7),wood,total);
 const bark=new T.MeshLambertMaterial({vertexColors:true}),spray=leaves(autumn);
 const canopy=leaf?foliage(leaf,true):bark;
 const batches=[0,1,2].map(level=>{
   const parts=specimen(autumn?31:23,level,autumn),list=[];
   for(const [name,geo] of Object.entries(parts)){
     if(!geo)continue;
     const material=name==='sprays'?spray:name==='crown'&&level?canopy:bark;
     const m=new T.InstancedMesh(geo,material,total);
     m.name='grove-'+name+'-'+level;m.castShadow=name==='crown';m.receiveShadow=true;
     m.frustumCulled=false;m.userData.wood=name==='branches';
     // Bind the colour buffer before Three compiles even a zero-count LOD.
     if(!m.userData.wood&&total)m.setColorAt(0,new T.Color(0xffffff));
     m.count=0;scene.add(m);list.push(m)
   }
   return list
 });
 const records=trees.map((tree,i)=>{
   const [x,y,r,h]=tree,rot=rng()*6.28,radius=trunkRadius(tree);
   o.position.set(x,h*.383,-y);o.rotation.set(0,rot,0);o.scale.set(radius,h*.77,radius);
   o.updateMatrix();stem.setMatrixAt(i,o.matrix);stem.setColorAt(i,new T.Color('#574334').multiplyScalar(.79+rng()*.42));
   o.position.y=.605;o.scale.set(radius*1.033,1.21,radius*1.033);o.updateMatrix();wash.setMatrixAt(i,o.matrix);
   wash.setColorAt(i,new T.Color(autumn||tree[4]?'#e0ded1':'#61513a'));
   const clearStem=tree[5]??0;
   o.position.y=clearStem;o.scale.set(r,h-clearStem,r*(.82+.31*rng()));o.updateMatrix();
   const shades=tree[4]==='plane'?['#995937','#9c6834','#803e25','#b26e43','#866a36']:tree[4]==='evergreen'?['#254b37','#375939','#48613e','#4b6041']:autumn?['#ce9421','#e5a617','#d99b21','#efbe37','#dfb528','#bf9121']:['#617449','#567039','#577341','#67783c'];
   const m=o.matrix.clone(),color=new T.Color(shades[Math.floor(rng()*shades.length)]);
   const [u,v]=home.local(tree);
   const [sx,sv]=xin.store.local(tree);
   const trim=u>P.windows&&u<P.right+6&&v>1.1&&v<6.7?'dorm':
     sx>=-16&&sx<=7.5&&sv>0&&sv<5?'storefront':
     sx< -12.52&&sx> -18&&sv<=0&&sv> -18?'side':null;
   if(trim){
     const trimmed=batches.map(list=>{
       const group=new T.Group();group.visible=false;
       for(const source of list){
         const obj=new T.InstancedMesh(trimCourtyard(source.geometry,m,trim),source.material,1);
         obj.setMatrixAt(0,m);
         if(!source.userData.wood)obj.setColorAt(0,color);
         obj.castShadow=source.castShadow;obj.receiveShadow=true;
         group.add(obj)
       }
       scene.add(group);
       return group
     });
     return {x,y,trimmed,index:i,level:-1}
   }
   const reach=r*1.94;
   const box={x,y:h*.5,z:-y,a:reach,b:h*.69,e:reach};
   return {x,y,m,color,box,level:-1,index:i}
 });
 stem.castShadow=stem.receiveShadow=wash.receiveShadow=true;scene.add(stem,wash);
 const bases=[stem,wash].map(mesh=>{
   mesh.frustumCulled=false;
   return {mesh,matrix:mesh.instanceMatrix.array.slice(),colors:mesh.instanceColor.array.slice()}
 });
 const selected=new Int32Array(total).fill(-1),prev=new T.Vector3(1e5,1e5,1e5);
 let priorCount=-1;
 const mark=m=>{
   m.instanceMatrix.needsUpdate=true;
   if(m.instanceColor)m.instanceColor.needsUpdate=true
 };
 return (camera,test)=>{
   const p=camera.position,move=p.distanceToSquared(prev)>3.6;
   if(move)prev.copy(p);
   let count=0,dirty=false;
   for(const t of records){
     if(move||t.level===undefined||t.level<0){
       const d=(t.x-p.x)**2+(t.y+p.z)**2+(p.y-6)**2;
       const close=(low?27:40)+(t.level===2?2:0),mid=(low?78:121)+(t.level===1?4:0);
       const level=d<close*close?2:d<mid*mid?1:0;
       if(level!==t.level)dirty=true;
       t.level=level
     }
     if(t.trimmed){
       for(let j=0;j<3;j++)t.trimmed[j].visible=j===t.level;
     }else if(test&&!test(t.box))continue;
     const i=t.index;
     if(selected[count]!==i){selected[count]=i;dirty=true}
     count++
   }
   if(count===priorCount&&!dirty)return;
   priorCount=count;
   for(const list of batches)for(const m of list)m.count=0;
   for(let j=0;j<count;j++){
     const i=selected[j],t=records[i];
     for(const {mesh,matrix,colors} of bases){
       const mat=mesh.instanceMatrix.array,col=mesh.instanceColor.array;
       for(let k=0;k<16;k++)mat[j*16+k]=matrix[i*16+k];
       for(let k=0;k<3;k++)col[j*3+k]=colors[i*3+k]
     }
     if(t.trimmed)continue;
     for(const m of batches[t.level]){
       m.setMatrixAt(m.count,t.m);
       if(!m.userData.wood)m.setColorAt(m.count,t.color);
       m.count++
     }
   }
   for(const {mesh} of bases){mesh.count=count;mark(mesh)}
   for(const list of batches)for(const m of list)mark(m)
 }
}
