import * as T from 'three';
import {groundY} from './ground-contact.js';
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
     // Fold valleys lose sky light, even on an elevation in full shade.
     const gain=grass?Math.max(.29,.36+12.1*y):name==='linen'?.49+xyz[n+2]*.00057:1;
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

// Stone aggregate is sampled in local metres. Mipmaps retain a stable
// tone on the far side of a road instead of crawling speckles.
let polished;
function granite(){
 if(polished)return polished;
 const n=256,a=new Uint8Array(n*n*4);
 let seed=9936;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 for(let i=0;i<a.length;i+=4){
   const fleck=random(),fine=fleck<.071?32:fleck>.95?247:92+random()*79;
   a[i]=fine;a[i+1]=random()*248;a[i+2]=random()*244;a[i+3]=255
 }
 const grains=new T.DataTexture(a,n,n);
 grains.wrapS=grains.wrapT=T.RepeatWrapping;
 grains.generateMipmaps=true;grains.anisotropy=4;
 grains.minFilter=T.LinearMipmapLinearFilter;grains.magFilter=T.LinearFilter;grains.needsUpdate=true;
 const m=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:'#39362f',shininess:22});
 m.onBeforeCompile=shader=>{
   shader.uniforms.grains={value:grains};
   shader.vertexShader='varying vec2 quarry;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     quarry=position.xy+vec2(.52,.71)*position.z;
   `);
   shader.fragmentShader='varying vec2 quarry;uniform sampler2D grains;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 grain=texture2D(grains,quarry*1.28).rgb;
     vec2 rough=texture2D(grains,quarry*.172).gb;
     vec2 clouds=texture2D(grains,quarry*.032).rg;
     float g=.98+(grain.r-.5)*.91+(rough.r-.47)*.235+(rough.g-.47)*.157;
     g+=(clouds.g-.47)*.087;
     diffuseColor.rgb*=max(.36,g)*vec3(1.+(clouds.r-.5)*.066,1.,1.-(clouds.r-.5)*.07);
   `)
 };
 polished=m;return m
}

export function streetParts(scene,name,parts,cast=true){
 if(!parts.length)return;
 const material=name==='memorial'||name==='granitePost'?granite():finish;
 const mesh=new T.InstancedMesh(streetGeometry(name),material,parts.length);
 mesh.name='Street · '+name;
 mesh.userData.campusStatic=true;
 const t=new T.Object3D(),batch=[];
 for(const [i,{center:[x,y],az,base=.042,width=1,depth=1,scaleY=1,tint}] of parts.entries()){
   t.position.set(x,base,-y);t.rotation.y=az;t.scale.set(width,scaleY,depth);
   t.updateMatrix();mesh.setMatrixAt(i,t.matrix);
   if(parts.length>=119)batch.push([t.matrix.clone(),new T.Color(tint??'#ffffff')]);
   if(tint)mesh.setColorAt(i,new T.Color(tint))
 }
 if(batch.length)staticPack(mesh,batch);
 mesh.castShadow=cast;mesh.receiveShadow=true;scene.add(mesh);
 return mesh
}

export function graniteStones(scene,balls){
 const units=balls.map(({p,r})=>{
   const scale=r/.30;
   return {center:p,az:p[1]*2.35,base:Math.max(.036,groundY(p[0],p[1])),
     width:scale,depth:scale,scaleY:scale}
 });
 return streetParts(scene,'granitePost',units)
}
