import * as T from 'three';
import {staticPack} from './campus-visibility.js';
import models from './art/streetscape.json' with {type:'json'};

// Each Blender part is decoded once. It retains face colours and sharp
// edges, with instancing for arrays of panels, readers or rubber blocks.
const cache=new Map();
const finish=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
export function streetGeometry(name){
 if(cache.has(name))return cache.get(name);
 const [xyz,tri,swatches]=models[name],pos=[],rgb=[];
 const palette=swatches.map(hex=>new T.Color('#'+hex));
 const grass=name==='tuft'||name==='sprig';
 for(let i=0;i<tri.length;i+=4){
   const color=palette[tri[i+3]];
   for(let j=0;j<3;j++){
     const n=tri[i+j]*3,y=xyz[n+1]*.0001;
     pos.push(xyz[n]*.0001,y,xyz[n+2]*.0001);
     const gain=grass?Math.max(.29,.36+12.1*y):1;
     rgb.push(color.r*gain,color.g*gain,color.b*gain)
   }
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 if(grass){
   const normal=new Float32Array(pos.length);
   for(let i=1;i<normal.length;i+=3)normal[i]=1;
   geometry.setAttribute('normal',new T.BufferAttribute(normal,3))
 }else geometry.computeVertexNormals();
 cache.set(name,geometry);return geometry
}

export function streetParts(scene,name,parts,cast=true){
 if(!parts.length)return;
 const mesh=new T.InstancedMesh(streetGeometry(name),finish,parts.length);
 mesh.name='Street · '+name;
 mesh.userData.campusStatic=true;
 const t=new T.Object3D(),batch=[];
 for(const [i,{center:[x,y],az,base=.042,width=1,depth=1,tint}] of parts.entries()){
   t.position.set(x,base,-y);t.rotation.y=az;t.scale.set(width,1,depth);
   t.updateMatrix();mesh.setMatrixAt(i,t.matrix);
   if(parts.length>=119)batch.push([t.matrix.clone(),new T.Color(tint??'#ffffff')]);
   if(tint)mesh.setColorAt(i,new T.Color(tint))
 }
 if(batch.length)staticPack(mesh,batch);
 mesh.castShadow=cast;mesh.receiveShadow=true;scene.add(mesh);
 return mesh
}
