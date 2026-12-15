import * as T from 'three';
import {Line2} from 'three/examples/jsm/lines/Line2.js';
import {LineGeometry} from 'three/examples/jsm/lines/LineGeometry.js';
import {LineMaterial} from 'three/examples/jsm/lines/LineMaterial.js';
import {v3,architecture,prng} from './architecture.js';
import {places,topOf,data} from './places.js';
import {cutawayShader} from './passage.js';
import {pitShader} from './construction.js';
import {plantOsmanthus} from './osmanthus.js';
import {site,barrierHeight} from './worksite.js';
import {walkHeight} from './activity.js';
import {contains} from './routes.js';
import {scenicTree} from './entrances.js';
import candidates from './grove.json' with {type:'json'};
import terrainURL from './art/terrain.webp';
import crownsURL from './art/crowns.webp';
import ginkgoURL from './art/ginkgo.webp';
import dayURL from './art/day.webp';
import duskURL from './art/dusk.webp';
export const groundImage=terrainURL;
const extent=1536;
const golden=[],streetTrees=[];
for(const tree of candidates.filter(scenicTree)){
 const inside=data.campus.some(r=>contains(tree,r[0])&&!r.slice(1).some(h=>contains(tree,h)));
 (inside?golden:streetTrees).push(tree)
}
const skyVertex='varying vec3 vDir; void main(){vDir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const skyFragment=[
'varying vec3 vDir; uniform sampler2D dayTex;uniform sampler2D duskTex;uniform float amber;uniform float night;uniform vec3 haze;',
'float rand(vec2 c){return fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453);}',
'void main(){vec3 d=normalize(vDir);float u=fract(atan(d.x,-d.z)/6.2831853+.638);float v=clamp(.068+asin(clamp(d.y,-1.,1.))*.591,.002,.997);',
'vec3 sky=mix(texture2D(dayTex,vec2(u,v)).rgb,texture2D(duskTex,vec2(fract(u-.069),v)).rgb,amber);',
'vec3 dark=mix(vec3(.026,.049,.086),vec3(.002,.006,.021),pow(max(d.y,0.),.55));',
'float stars=smoothstep(.9988,1.,rand(floor(vec2(u*1900.,v*590.))))*smoothstep(.06,.35,d.y);dark+=stars*.53;',
'sky=mix(sky,dark,night);sky=mix(haze,sky,smoothstep(-.03,.157,d.y));gl_FragColor=vec4(sky,1.);',
'#include <colorspace_fragment>',
'}'].join('\n');
function buildGrove(scene,atlas,trees,autumn=false){
 const rng=prng(419);
 const plane=new T.PlaneGeometry(1,1);
 const temp=new T.Object3D();
 const caps=[];
 for(let type=0;type<8;type++){
   const matAtlas=atlas.clone();matAtlas.repeat.set(.248,.496);matAtlas.offset.set(type%4*.25+.001,type<4?.502:.002);matAtlas.needsUpdate=true;
   const cap=type>=6;
   const set=trees.filter(([, , , ,t])=>cap?6+t%2===type:t===type);
   const count=cap?set.length:set.length*2;
   const mat=new T.MeshLambertMaterial({map:matAtlas,side:T.DoubleSide,alphaTest:.45,color:autumn?(cap?'#f6e6c9':'#fffeed'):(cap?'#b1ba96':'#f8f7eb')});
   if(autumn)mat.onBeforeCompile=shader=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',
       '#include <normal_fragment_maps>\n normal = normalize(normal * .74 + mat3(viewMatrix) * vec3(0.,.58,0.));')
   };
   mat.forceSinglePass=true;mat.shadowSide=T.DoubleSide;
   const mesh=new T.InstancedMesh(plane,mat,count);
   for(let i=0;i<set.length;i++){
     const [x,y,r,h]=set[i],a=rng()*Math.PI;
     if(!cap){
       temp.position.set(x,h*.5,-y);temp.scale.set(r*(autumn?2.29:2.47),h,1);
       for(let k=0;k<2;k++){
        temp.rotation.set(0,a+k*Math.PI*.5,0);temp.updateMatrix();mesh.setMatrixAt(i*2+k,temp.matrix);
        mesh.setColorAt(i*2+k,new T.Color().setScalar(autumn?.84+rng()*.27:.87+rng()*.34));
       }
     }else{
       temp.position.set(x,h*(autumn?.665:.709),-y);temp.scale.set(r*(autumn?1.89:2.25),r*(autumn?1.98:2.36),1);
       temp.rotation.set(-Math.PI/2+a*.08,0,a);temp.updateMatrix();mesh.setMatrixAt(i,temp.matrix);
       mesh.setColorAt(i,new T.Color().setScalar(.9+rng()*.26));
     }
   }
   mesh.receiveShadow=true;mesh.castShadow=!cap;scene.add(mesh);if(cap)caps.push(mesh)
 }
 return caps
}
function fallenLeaves(scene){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=432;
 const c=canvas.getContext('2d'),random=prng(121511);
 for(let n=0;n<540;n++){
   const a=random()*Math.PI*2,d=Math.sqrt(random())*201;
   if(random()<d/285)continue;
   c.save();c.translate(216+Math.cos(a)*d,216+Math.sin(a)*d);
   c.rotate(6.283*random());c.scale(1,.45+.6*random());
   c.fillStyle=['#eab536','#d4a329','#ffd763','#bb811b','#fece47'][n%5];
   c.beginPath();c.moveTo(0,0);c.arc(0,0,2.5+random()*4.9,-1.12,1.12);c.closePath();c.fill();
   c.restore()
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const mat=new T.MeshLambertMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const litter=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,golden.length);
 const o=new T.Object3D();
 golden.forEach(([x,y,r],i)=>{
   o.position.set(x+random()*.76,.022,-y-random()*.92);
   o.rotation.set(-Math.PI/2,0,random()*6.28);o.scale.set(r*2.59,r*2.16,1);o.updateMatrix();
   litter.setMatrixAt(i,o.matrix)
 });
 litter.receiveShadow=true;litter.renderOrder=1;scene.add(litter);return litter
}
function roadNoise(){
 const s=384,rand=prng(158),d=new Uint8Array(s*s*4);
 for(let j=0;j<s;j++)for(let i=0;i<s;i++){
   const k=(j*s+i)*4,c=232+Math.floor(rand()*24);
   d[k]=c;d[k+1]=c;d[k+2]=c;d[k+3]=255
 }
 const tex=new T.DataTexture(d,s,s);tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.generateMipmaps=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter;tex.needsUpdate=true;
 return tex
}
const daylight=[
 {sky:'#f7fbff',earth:'#cfc9bf',skyPower:1.74,sun:'#fff2db',power:2.27,pos:[-380,640,331],haze:'#d7e1e5',density:.00113,emissive:0},
 {sky:'#edcbcd',earth:'#998484',skyPower:1.53,sun:'#ffc275',power:2.70,pos:[-705,316,140],haze:'#dfb6a0',density:.00124,emissive:.41},
 {sky:'#b3d3ff',earth:'#677fa9',skyPower:.58,sun:'#93afe6',power:.49,pos:[362,520,-310],haze:'#23385a',density:.00176,emissive:1}
];
export async function world(canvas,low){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false});
 if(!gl)throw Error('WebGL2 unavailable');
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 const scene=new T.Scene();scene.fog=new T.FogExp2('#d7e1e5',.00115);scene.background=new T.Color('#d7e1e5');
 const hemi=new T.HemisphereLight(0xffffff,0xbbbbc1,1.68),sun=new T.DirectionalLight(0xfff0d5,2.45);
 sun.castShadow=true;sun.shadow.mapSize.setScalar(low?1536:3072);
 Object.assign(sun.shadow.camera,{left:-455,right:455,top:452,bottom:-452,near:5,far:1690});
 sun.shadow.normalBias=.156;sun.shadow.bias=-.00007;sun.target.position.set(0,0,-13);scene.add(sun,hemi,sun.target);
 const load=async url=>{const t=await new T.TextureLoader().loadAsync(url);t.colorSpace=T.SRGBColorSpace;return t};
 const ground=await load(terrainURL);ground.anisotropy=low?4:8;
 const day=await load(dayURL),dusk=await load(duskURL);
 day.wrapS=dusk.wrapS=T.RepeatWrapping;
 const uni={dayTex:{value:day},duskTex:{value:dusk},amber:{value:0},night:{value:0},haze:{value:scene.fog.color}};
 const sky=new T.Mesh(new T.SphereGeometry(1970,52,28),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:uni,vertexShader:skyVertex,fragmentShader:skyFragment}));
 sky.renderOrder=-2;sky.frustumCulled=false;scene.add(sky);
 const litGround={value:0},noise=roadNoise();
 const groundMat=new T.MeshLambertMaterial({map:ground});
 groundMat.onBeforeCompile=shader=>{
   shader.uniforms.grainMap={value:noise};shader.uniforms.lampPower=litGround;
   shader.fragmentShader='uniform sampler2D grainMap;\nuniform float lampPower;\n'+shader.fragmentShader.replace('#include <map_fragment>',[
    '#include <map_fragment>',
    'vec2 m=(vMapUv-vec2(.5))*1536.;',
    cutawayShader(),
    pitShader(),
    'float tile=texture2D(grainMap,m*.11).r;',
    'float roughnessScale=1.-smoothstep(20.,170.,-vViewPosition.z);',
    'diffuseColor.rgb*=mix(1.,tile*1.05,roughnessScale);',
    'vec2 q=m-vec2(120.18,-179.4);q=vec2(q.x*.94556+q.y*.32550,q.x*.3255-q.y*.94556);',
    'if(abs(q.x)<24.3&&q.y>0.&&q.y<88.){vec2 z=abs(fract(q*vec2(.66667,1.))-.5);vec2 fw=max(fwidth(q),vec2(.001));vec2 gap=1.-smoothstep(vec2(.003),fw+vec2(.004),vec2(.5)-z);diffuseColor.rgb*=1.-.20*max(gap.x,gap.y)*(1.-smoothstep(.12,.58,max(fw.x,fw.y)));}',
   ].join('\n').replaceAll('-vViewPosition.z','vViewPosition.z'));
 };
 const floor=new T.Mesh(new T.PlaneGeometry(extent,extent),groundMat);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
 const far=new T.Mesh(new T.PlaneGeometry(6400,6400),new T.MeshLambertMaterial({color:'#9ca995'}));far.position.y=-8;far.rotation.x=-Math.PI/2;scene.add(far);
 const built=architecture(scene,low);
 plantOsmanthus(scene,low);
 const crowns=await load(crownsURL);crowns.anisotropy=low?2:4;
 const ginkgo=await load(ginkgoURL);ginkgo.anisotropy=low?2:4;
 const caps=[...buildGrove(scene,crowns,streetTrees),...buildGrove(scene,ginkgo,golden,true)];
 const litter=fallenLeaves(scene);
 // An emissive pool at the base of each symbolic street light.
 const poolGeom=new T.PlaneGeometry(13,13);
 const glows=new T.InstancedMesh(poolGeom,new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{power:litGround},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 v;uniform float power;void main(){float a=pow(max(0.,1.-length(v-.5)*2.),2.);gl_FragColor=vec4(1.,.64,.23,a*power*.51);}'
 }),built.lights.length);
 const d=new T.Object3D();d.rotation.x=-Math.PI/2;
 built.lights.forEach(([x,y],i)=>{d.position.set(x,.056,-y);d.updateMatrix();glows.setMatrixAt(i,d.matrix)});scene.add(glows);
 const ray=new T.Raycaster();
 const sight=new T.Raycaster();
 let baseDensity=daylight[0].density;
 function visible(camera,point,h,key){
   const dir=v3(point,h).sub(camera.position),dist=dir.length();
   sight.set(camera.position,dir.normalize());sight.far=Math.max(0,dist-1.75);
   return !sight.intersectObjects(built.pick,false).some(hit=>hit.object.userData.key!==key)
 }
 function setTime(index){
   const s=daylight[index];hemi.color.set(s.sky);hemi.groundColor.set(s.earth);hemi.intensity=s.skyPower;
   sun.position.fromArray(s.pos);sun.color.set(s.sun);sun.intensity=s.power;
   scene.fog.color.set(s.haze);scene.background.set(s.haze);baseDensity=s.density;
   uni.amber.value=index===1?1:0;uni.night.value=index===2?1:0;built.apply(s.emissive);
   litGround.value=s.emissive;glows.visible=!!s.emissive;renderer.shadowMap.needsUpdate=true
 }
 setTime(0);
 function render(camera){
   for(const cap of caps)cap.visible=camera.position.y>28;
   litter.visible=camera.position.y<95;
   scene.fog.density=baseDensity/Math.max(1,camera.position.y/240);
   const size=2*Math.tan(camera.fov*Math.PI/360)*Math.max(36,camera.position.y)/Math.max(1,canvas.clientHeight);
   for(const line of pathway.children)if(line.material.dashed){
     line.material.dashSize=size*8;line.material.gapSize=size*4;
   }
   sky.position.copy(camera.position);renderer.render(scene,camera)
 }
 function pick(camera,x,y){
   ray.setFromCamera({x,y},camera);for(const hit of ray.intersectObjects(built.pick,false)){
     const key=hit.object.userData.key;if(key&&places[key])return key;
     if(key==='A49'||key==='A50')return null;
   }
   const v=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3());
   if(!v)return null;
   const q=[v.x,-v.z];
   if(contains(q,site.ring))return site.id;
   if(contains(q,data.edits.station.ring))return 'L01';
   if(contains(q,data.edits.rear.ring))return 'L08';
   const shop=data.edits.shops.find(a=>contains(q,a.ring));
   if(shop)return shop.id;
   if(data.grounds.some(([k,poly])=>k==='basketball'&&contains(q,poly[0])))return 'S02';
   const pitch=data.edits.pitches.find(p=>contains(q,p.ring));
   if(pitch)return pitch.id;
   if(data.grounds.some(([k,poly])=>k==='padel'&&contains(q,poly[0])))return 'S06';
   return Object.values(places).filter(p=>!p.b).map(p=>[p.id,Math.hypot(v.x-p.xy[0],v.z+p.xy[1])]).sort((a,b)=>a[1]-b[1]).find(([id,l])=>l<({S01:49,S02:29,Y00:16,G00:12,Y01:21,B00:35}[id]||10))?.[0]||null;
 }
 const highlight=new T.Group(),pathway=new T.Group();scene.add(highlight,pathway);
 function clear(group){
   for(const object of [...group.children]){object.geometry?.dispose();object.material?.dispose();group.remove(object)}
 }
 function highlightPlace(place){
   clear(highlight);if(!place)return;
   const rings=place.id===site.id?[site.ring]:place.id==='L01'?[data.edits.station.ring]:place.id==='S06'?data.edits.courts.map(c=>c.ring):
     data.edits.pitches.filter(p=>place.id==='S05'||p.id===place.id).map(p=>p.ring);
   for(const ring of rings){
     const geom=new T.BufferGeometry().setFromPoints(ring.map(p=>v3(p,place.id===site.id?barrierHeight+.1:place.id==='L01'?3.75:.18)));
     highlight.add(new T.Line(geom,new T.LineBasicMaterial({color:'#ffefa9'})))
   }
   if(place.b){
     for(const poly of place.b.rings){
       const h=topOf(place.b)+1;
       const pts=poly[0].map(p=>v3(p,h));
       const line=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({transparent:true,color:'#ffe6a1',opacity:.93}));
       highlight.add(line)
     }
   }
 }
 function setRoute(route){
   clear(pathway);if(!route)return;
   const strips=[];
   for(const s of route.segments){
     const key=s.kind.startsWith('bridge')?'bridge':s.tunnel?'tunnel':s.infer?'gap':'normal';
     if(strips.at(-1)?.key!==key)strips.push({key,points:[s.from]});
     strips.at(-1).points.push(s.to)
   }
   for(const {key,points}of strips)for(const edge of [true,false]){
     const geom=new LineGeometry().setPositions(points.flatMap(([x,y])=>[x,.4+Math.max(0,walkHeight([x,y])),-y]));
     const color=edge?'#ffffff':key==='bridge'?'#087c88':key==='tunnel'?'#c56d1b':key==='gap'?'#009677':'#076fe7';
     const mat=new LineMaterial({color,linewidth:edge?7.7:4.7,dashed:!edge&&key!=='normal'&&key!=='bridge',transparent:true,depthTest:false,depthWrite:false,fog:false});
     const line=new Line2(geom,mat);line.computeLineDistances();line.renderOrder=edge?4:5;pathway.add(line)
   }
 }
 return{renderer,scene,setTime,render,pick,visible,highlightPlace,setRoute,doorway:built.doorway,overlay:on=>{pathway.visible=highlight.visible=on},refresh:()=>renderer.shadowMap.needsUpdate=true}
}
