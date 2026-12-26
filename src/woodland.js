import {barkFinish} from './bark.js';
import {streetGeometry} from './street-mesh.js';
import * as T from 'three';
import {foliage} from './xin-leaves.js';
import {trunkRadius} from './trees.js';
import {prng} from './architecture.js';
import {xin} from './places.js';
import {home,plan as P} from './xin3-plan.js';

// Every LOD takes a subset of the SAME specimen. Draw calls may drop
// detail only after it has folded away in the colour and shadow passes.
export function specimen(seed,level){
 const rand=prng(seed),pos=[],norm=[],rgb=[],uv=[],rest=[];
 const vec=(...a)=>new T.Vector3(...a),up=vec(0,1,0),obj=new T.Object3D();
 const center=vec(.01,.675,0);
 const add=(geo,col,tier,anchor=center)=>{
   if(tier>level)return;
   obj.updateMatrix();
   const g=geo.clone().applyMatrix4(obj.matrix),n=g.attributes.normal,p=g.attributes.position;
   for(let i=0;i<(g.index?.count||p.count);i++){
     const j=g.index?g.index.getX(i):i;
     pos.push(p.getX(j),p.getY(j),p.getZ(j));
     norm.push(n.getX(j),n.getY(j),n.getZ(j));
     rest.push(anchor.x,anchor.y,anchor.z,tier);
     rgb.push(col.r,col.g,col.b);uv.push(g.attributes.uv.getX(j),g.attributes.uv.getY(j))
   }
 };
 const stick=new T.CylinderGeometry(.62,1,1,4,1,true);
 function limb(a,b,r,tier=1){
   const d=b.clone().sub(a);
   obj.position.copy(a).lerp(b,.5);obj.scale.set(r,d.length()+.016,r);
   obj.quaternion.setFromUnitVectors(up,d.normalize());
   add(stick,new T.Color('#594638').multiplyScalar(.8+rand()*.37),tier,a)
 }
 const points=[];
 if(level){
   for(let i=0;i<15;i++){
     const a=i*2.4+rand()*.68,t=i/15,y=.23+.5*t;
     const r=(.64+.27*rand())*(1-.48*t);
     const end=vec(r*Math.cos(a),y+.185+rand()*.11,r*Math.sin(a));
     const mid=vec(end.x*.48,y+.048+rand()*.063,end.z*.48);
     limb(vec(0,y,0),mid,.027-.01*t);limb(mid,end,.016-.007*t);
     points.push([end,1]);
     for(const sign of [-1,1]){
       const tip=mid.clone().lerp(end,.65).add(vec(-sign*Math.sin(a)*.28,.076,sign*Math.cos(a)*.28));
       limb(mid,tip,.009,2);points.push([tip,2])
     }
   }
   points.push([vec(0,.88,0),1])
 }
 const build=()=>{
   const g=new T.BufferGeometry();
   for(const [name,v,n] of [['position',pos,3],['normal',norm,3],['color',rgb,3],['uv',uv,2],['woodLod',rest,4]]){
     g.setAttribute(name,new T.Float32BufferAttribute(v,n));v.length=0
   }
   return g
 };
 const branches=level?build():null;
 const core=new T.IcosahedronGeometry(1,0);
 obj.rotation.set(0,0,0);obj.position.copy(center);obj.scale.set(1,.347,1);
 add(core,new T.Color(.74,.74,.74),0);
 if(level){
   const shell=core;
   for(const [p,tier] of points){
     const k=.21+.18*rand(),shade=.49+.6*p.y+.18*rand();
     obj.position.copy(p);obj.scale.set(k,.087+rand()*.078,k);obj.rotation.set(0,rand()*6.28,0);
     add(shell,new T.Color(shade,shade,shade),tier,p)
   }
 }
 const crown=build();
 if(level===2){
   const sprig=new T.PlaneGeometry(1,1);
   for(const [p] of points)for(let i=0;i<7;i++){
     const a=rand()*6.28,t=rand()*.30;
     obj.position.copy(p).add(vec(Math.cos(a)*t,(rand()-.46)*.29,Math.sin(a)*t));
     obj.rotation.set(rand()*2.8-1.4,a,(rand()-.5)*2.17);
     obj.scale.set(.33+.34*rand(),.13+.12*rand(),1);
     const k=.72+.44*rand();add(sprig,new T.Color(k,k,k),2,p)
   }
 }
 return {branches,crown,sprays:level===2?build():null}
}
// All passes (including cube/solar cameras) use the viewer's eye. Finish
// the blend before the 1.9 m CPU resampling interval can remove a tier.
function transition(mat,eye,fade){
 const compile=mat.onBeforeCompile,key=mat.customProgramCacheKey();
 mat.customProgramCacheKey=()=>key+'-wood-transition';
 mat.onBeforeCompile=(shader,renderer)=>{
   compile.call(mat,shader,renderer);
   shader.uniforms.woodEye={value:eye};
   shader.uniforms.woodFade={value:fade};
   shader.vertexShader=`
     attribute vec4 woodLod;
     uniform vec3 woodEye;
     uniform vec4 woodFade;
   `+shader.vertexShader.replace('#include <project_vertex>',`
     float rangeTree=distance(woodEye,vec3(instanceMatrix[3].x,0.,instanceMatrix[3].z));
     float midTree=smoothstep(woodFade.z,woodFade.w,rangeTree);
     if(woodLod.w<.5){
       transformed.xz=mix(woodLod.xz,transformed.xz,.76+.24*midTree);
     }else{
       float fold=woodLod.w<1.5?midTree:smoothstep(woodFade.x,woodFade.y,rangeTree);
       transformed=mix(transformed,woodLod.xyz,fold);
     }
     #include <project_vertex>
   `)
 }
}
function leaves(autumn,msaa){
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
 const mat=new T.MeshLambertMaterial({map:tex,side:T.DoubleSide,alphaTest:msaa?.30:.39,alphaToCoverage:msaa,vertexColors:true});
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
 // Bend the rest shape as well, so interpolation stays outside the wall.
 for(const attr of [p,g.attributes.woodLod].filter(Boolean))for(let i=0;i<attr.count;i++){
   q.fromBufferAttribute(attr,i).applyMatrix4(matrix);
   const [x,v]=frame.local([q.x,-q.z]);
   const [a,b]=side==='dorm'?frame.at(bend(x,P.windows+.31),bend(v,1.103)):
     side==='storefront'?frame.at(x,bend(v,.39)):frame.at(-bend(-x,12.52),v);
   q.set(a,q.y,-b).applyMatrix4(inverse);
   attr.setXYZ(i,q.x,q.y,q.z)
 }
 g.computeVertexNormals();g.computeBoundingSphere();return g
}
// Above the far threshold the root flare and the rim each span a
// fraction of a pixel. Keep the full limewash height and a continuous
// joint with the trunk, sharing its texture, tint and lighting.
function distantFoot(){
 const geo=new T.CylinderGeometry(.947,1.094,1.385,11,1,true);
 geo.rotateY(Math.PI*.5).translate(0,.5725,0);
 const p=geo.attributes.position,colors=[],top=new T.Color('#fffefa'),soil=new T.Color('#d9d5ca');
 for(let i=0;i<p.count;i++)colors.push(...(p.getY(i)>1?top:soil).toArray());
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 return geo
}
export function woodland(scene,trees,autumn,low,leaf,msaa=false){
 const rng=prng(autumn?457:981),o=new T.Object3D();
 const total=trees.length,stem=new T.InstancedMesh(new T.CylinderGeometry(.411,.907,1,low?7:10,1,true),barkFinish(false),total);
 const wash=new T.InstancedMesh(streetGeometry('treeFoot'),barkFinish(true),total);
 const farWash=new T.InstancedMesh(distantFoot(),wash.material,total);
 farWash.frustumCulled=false;farWash.receiveShadow=true;
 if(total)farWash.setColorAt(0,new T.Color(0xffffff));
 const closeRange=low?27:40,midRange=low?78:121;
 const eye=new T.Vector3(),fade=new T.Vector4(closeRange*.57,closeRange-2.1,midRange*.67,midRange-2.1);
 const bark=new T.MeshLambertMaterial({vertexColors:true}),spray=leaves(autumn,msaa);
 // On phones the last textured tier ends at 78 m. Let its colour
 // reach the untextured value before a change in the selected batch.
 const canopy=leaf?foliage(leaf,true,low?68:86):bark;
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
 for(const m of new Set([bark,canopy,spray,depth]))transition(m,eye,fade);
 const batches=[0,1,2].map(level=>{
   const parts=specimen(autumn?31:23,level),list=[];
   for(const [name,geo] of Object.entries(parts)){
     if(!geo)continue;
     const material=name==='sprays'?spray:name==='crown'&&level?canopy:bark;
     const m=new T.InstancedMesh(geo,material,total);
     m.name='grove-'+name+'-'+level;m.castShadow=name==='crown';m.receiveShadow=true;
     if(m.castShadow)m.customDepthMaterial=depth;
     m.frustumCulled=false;m.userData.wood=name==='branches';
     // Bind the colour buffer before Three compiles even a zero-count LOD.
     if(!m.userData.wood&&total)m.setColorAt(0,new T.Color(0xffffff));
     m.count=0;scene.add(m);list.push(m)
   }
   return list
 });
 const records=trees.map((tree,i)=>{
   const [x,y,r,h]=tree,rot=rng()*6.28,radius=trunkRadius(tree);
   const length=Math.max(.42,h*.768-1.16);
   o.position.set(x,1.16+length*.5,-y);o.rotation.set(0,rot,0);o.scale.set(radius,length,radius);
   o.updateMatrix();stem.setMatrixAt(i,o.matrix);stem.setColorAt(i,new T.Color('#574334').multiplyScalar(.79+rng()*.42));
   o.position.y=0;o.scale.set(radius,1,radius);o.updateMatrix();wash.setMatrixAt(i,o.matrix);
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
         if(obj.castShadow)obj.customDepthMaterial=depth;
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
 stem.castShadow=stem.receiveShadow=wash.receiveShadow=true;scene.add(stem,wash,farWash);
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
   eye.set(p.x,p.y-6,p.z);
   if(move)prev.copy(p);
   let count=0,dirty=false;
   for(const t of records){
     if(move||t.level===undefined||t.level<0){
       const d=(t.x-p.x)**2+(t.y+p.z)**2+(p.y-6)**2;
       const close=closeRange+(t.level===2?2:0),mid=midRange+(t.level===1?4:0);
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
   stem.count=wash.count=farWash.count=0;
   for(let j=0;j<count;j++){
     const i=selected[j],t=records[i];
     for(const {mesh,matrix,colors} of bases){
       const dst=mesh===wash&&t.level===0?farWash:mesh,n=dst.count++;
       const mat=dst.instanceMatrix.array,col=dst.instanceColor.array;
       for(let k=0;k<16;k++)mat[n*16+k]=matrix[i*16+k];
       for(let k=0;k<3;k++)col[n*3+k]=colors[i*3+k]
     }
     if(t.trimmed)continue;
     for(const m of batches[t.level]){
       m.setMatrixAt(m.count,t.m);
       if(!m.userData.wood)m.setColorAt(m.count,t.color);
       m.count++
     }
   }
   mark(stem);mark(wash);mark(farWash);
   for(const list of batches)for(const m of list)mark(m)
 }
}
