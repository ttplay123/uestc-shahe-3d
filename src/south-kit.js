import * as T from 'three';
import {basis,d2} from './places.js';
import {kitForWest} from './west-kit.js';
import {lettering,contours} from './west-gym.js';
import letters from './art/south-letters.json' with {type:'json'};

export function facadeLine(p,q){
 const az=Math.atan2(q[1]-p[1],q[0]-p[0]);
 return {az,center:p,at:basis(p,az),length:d2(p,q)}
}

// Only the two photographed signs use their traced outlines. No image
// planes, downloaded font or original camera images are used by the scene.
export function inscription(which,spacing,h){
 return contours(which==='door'?letters.slice(0,5):which==='left'?letters.slice(5,9):letters.slice(9),spacing,h,0)
}

// A few custom sections share one buffer: glazing clips, fanlights,
// pediments, the curved canopy, street bollards and the sloped gate stone.
function sections(scene){
 const xyz=[],col=[],rgb=new T.Color();
 function add(f,p,tint){
   const a=f.at(p[0],p[1]);xyz.push(a[0],p[2],-a[1]);
   rgb.set(tint);col.push(rgb.r,rgb.g,rgb.b)
 }
 function quad(f,a,b,c,d,tint){
   add(f,a,tint);add(f,b,tint);add(f,c,tint);
   if(d){add(f,c,tint);add(f,d,tint);add(f,a,tint)}
 }
 // Vertical section extruded in the outward direction.
 function relief(f,points,v,t,tint,side=tint){
   const path=points.map(([x,h])=>new T.Vector2(x,h));
   const pt=(i,depth)=>[points[i][0],depth,points[i][1]];
   for(const [i,j,k] of T.ShapeUtils.triangulateShape(path,[]))
     quad(f,pt(i,v+t),pt(j,v+t),pt(k,v+t),null,tint);
   if(t)for(let i=0;i<points.length;i++){
     const j=(i+1)%points.length;
     quad(f,pt(i,v+t),pt(i,v),pt(j,v),pt(j,v+t),side)
   }
 }
 function arch(f,x,z,h,r,ry,rim,stone,pane){
   const steps=16;
   const point=(i,depth,lip=0)=>[x+(r+lip)*Math.cos(i*Math.PI/steps),depth,h+(ry+lip)*Math.sin(i*Math.PI/steps)];
   for(let i=0;i<steps;i++){
     const a=point(i,z+.096),b=point(i+1,z+.096);
     quad(f,[x,z,h],point(i,z),point(i+1,z),null,pane);
     quad(f,a,point(i,z+.096,rim),point(i+1,z+.096,rim),b,stone);
     quad(f,a,b,point(i+1,z),point(i,z),'#8b8476');
     quad(f,point(i,z+.096,rim),point(i,z-.062,rim),point(i+1,z-.062,rim),point(i+1,z+.096,rim),stone)
   }
 }
 function finish(){
   if(!xyz.length)return;
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));
   g.computeVertexNormals();
   const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
   mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
 }
 return {quad,arch,relief,finish}
}

function cladding(dark,brick=false){
 const material=new T.MeshLambertMaterial();
 material.customProgramCacheKey=()=>brick?'red-brick':dark?'south-sandstone':'south-ceramic';
 material.onBeforeCompile=s=>{
   const vary='varying vec2 panelUv;\n';
   s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vec3 dims=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
     vec2 span=abs(normal.y)>.5?dims.xz:(abs(normal.x)>.5?dims.zy:dims.xy);
     vec2 pitch=${brick?'vec2(.265,.081)':dark?'vec2(1.61,.69)':'vec2(.84,1.39)'};
     panelUv=uv*max(vec2(1.),floor(span/pitch+.5));
   `);
   if(brick){
     s.fragmentShader=vary+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec2 fw=max(fwidth(panelUv),vec2(.0001));
       vec2 q=panelUv+vec2(.5*mod(floor(panelUv.y),2.),0.);
       vec2 d=abs(fract(q+.5)-.5);
       vec2 gap=vec2(.013,.042);
       vec2 seam=(1.-smoothstep(gap-.5*fw,gap+.5*fw,d))*min(vec2(1.),2.*gap/fw);
       float shade=fract(sin(dot(floor(q),vec2(17.28,43.63)))*4237.34);
       float fade=1.-smoothstep(.31,1.23,fw.y);
       diffuseColor.rgb*=1.+.28*(shade-.5)*fade;
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.349,.285,.235),max(seam.x,seam.y)*.62*fade);
     `);
     return
   }
   s.fragmentShader=vary+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec2 f=fract(panelUv),fw=max(fwidth(panelUv),vec2(.0001));
     vec2 d=min(f,1.-f),halfPixel=fw*.5;
     vec2 seam=1.-smoothstep(vec2(.009)-halfPixel,vec2(.009)+halfPixel,d);
     vec2 weight=seam*min(vec2(1.),.019/fw);
     float facet=fract(sin(dot(floor(panelUv),vec2(43.79,27.1)))*3141.739);
     float grain=fract(sin(dot(floor(panelUv*110.),vec2(21.27,32.67)))*4375.98);
     diffuseColor.rgb*=.977+.046*facet + (grain-.5)*${dark?'.14':'.037'}*(1.-smoothstep(.006,.02,fw.y));
     diffuseColor.rgb*=1.-${dark?'.27':'.61'}*max(weight.x,weight.y);
   `)
 };
 return material
}

export function southKit(input){
 const kit=kitForWest(input),{scene,localBatches}=input;
 const cut=sections(scene),ceramic=[],block=[],brick=[],tiny=[],panes=[];
 const mat=new T.MeshPhongMaterial({color:'#fcfdff',shininess:53,specular:'#566268',emissive:'#e9c58c',emissiveIntensity:0,
   envMap:input.reflection,reflectivity:.152,combine:T.MixOperation});
 // A small amount of roughness softens the low-resolution cube faces,
 // especially on the auditorium's large uninterrupted panes.
 mat.customProgramCacheKey=()=>'south-glass';
 mat.onBeforeCompile=s=>{
   const reflection=T.ShaderChunk.envmap_fragment.replace(
     'textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) )',
     'textureLod( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ), 1.02 )');
   s.fragmentShader=s.fragmentShader.replace('#include <envmap_fragment>',reflection)
 };
 function sign(f,x,z,h,kind,spacing,size,depth,metal,rim){
   lettering(scene,f,x,z,h,inscription(kind,spacing,size),depth,metal,rim)
 }
 function finish(){
   cut.finish();kit.finish();
   const box=new T.BoxGeometry();
   localBatches(ceramic,box,cladding(false),true,92);
   localBatches(block,box,cladding(true),true,112);
   localBatches(brick,box,cladding(true,true),true,80);
   localBatches(panes,box,mat,false,110);
   kit.detailBatches(tiny,box,new T.MeshLambertMaterial(),input.low?25:43,input.low?53:83)
 }
 return {...kit,...cut,ceramic,block,brick,tiny,panes,sign,finish,apply(night){mat.emissiveIntensity=night*.058}}
}
