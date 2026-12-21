import * as T from 'three';
import exterior from './art/xin-signs.json' with {type:'json'};
import dining from './art/gui-signs.json' with {type:'json'};

import dorm from './art/dorm-signs.json' with {type:'json'};

// Only perspective-corrected shop faces and isolated letters are embedded.
// No original photos, remote fonts or per-label network requests.
export function signage(scene,maps){
 const batches=new Map();
 function sign(f,u,v,y,w,h,key,lit=false){
   const sheet=Object.hasOwn(dorm,key)?3:Object.hasOwn(dining,key)?1:0;
   const [x,z,width,height]=(sheet===3?dorm:sheet===1?dining:exterior)[key];
   // Atlas coordinates refer to the original sheets at both detail levels.
   const map=maps[sheet],tw=sheet===3?768:2048,th=sheet===3?544:1024;
   const id=sheet*2+Number(lit);
   if(!batches.has(id))batches.set(id,{position:[],uv:[],index:[],map,lit});
   const {position,uv,index}=batches.get(id),offset=position.length/3;
   for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
     const dy=h*(j-.5),flat=key==='sky';
     const [px,pz]=f.at(u+w*(i-.5),flat?v+dy:v);
     position.push(px,flat?y:y+dy,-pz);
     uv.push((x+1+i*(width-2))/tw,1-(z+1+(1-j)*(height-2))/th)
   }
   index.push(offset,offset+1,offset+2,offset,offset+2,offset+3)
 }
 function finish(){
   for(const {position,uv,index,map,lit} of batches.values()){
     map.anisotropy=4;
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.Float32BufferAttribute(position,3));
     g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
     g.setIndex(index);g.computeVertexNormals();
     const material=lit?new T.MeshBasicMaterial({map,alphaTest:.43}):
       new T.MeshLambertMaterial({map,alphaTest:.41,emissive:0x444444,emissiveMap:map});
     const mesh=new T.Mesh(g,material);
     mesh.receiveShadow=!lit;scene.add(mesh)
   }
 }
 return {sign,finish}
}
