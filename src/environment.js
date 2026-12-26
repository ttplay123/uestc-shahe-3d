import platesURL from './art/teaching-print.webp';
import {teachingLayer,teachingVisibility} from './teaching-view.js';
import {viewMaterial} from './view-material.js';
import shadeURL from './art/teaching-shade.webp';
import fieldURL from './art/teaching-light.webp';
import {reflectionMaps} from './reflections.js';
import {shortGrass} from './lawn-blades.js';
import {groundLawn} from './lawn-surface.js';
import {unpackLawn} from './lawn-grid.js';
import {campusVisibility,viewTest} from './campus-visibility.js';
import {fieldHeight,sportAt} from './field-plan.js';
import {garageCutaway} from './garage-layout.js';
import * as T from 'three';
import {Line2} from 'three/examples/jsm/lines/Line2.js';
import {LineGeometry} from 'three/examples/jsm/lines/LineGeometry.js';
import {LineMaterial} from 'three/examples/jsm/lines/LineMaterial.js';
import {v3,architecture,prng} from './architecture.js';
import {northSurfaces} from './north-surface-plan.js';
import {southSurfaces} from './south-surface-plan.js';
import {westSurfaces} from './west-surface-plan.js';
import {xinSurfaces} from './xin-surface-plan.js';
import {markEdges} from './road-markings.js';
import {prepareGround,landscapeFloor} from './landform.js';
import {places,topOf,height,data,xin,main} from './places.js';
import streetURL from './art/xin-signs.webp';
import diningURL from './art/gui-signs.webp';
import {xinyuanOcclusion} from './xin-occlusion.js';
import {westScreens} from './west-sight.js';
import {marketVisibility,shopLayer} from './market-view.js';
import {dormRenderLayer} from './xin3-kit.js';
import {dormVisibility} from './xin3-view.js';
import dormURL from './art/dorm-signs.webp';
import marketURL from './art/market.webp';
import medicineURL from './art/medicine.webp';
import leafURL from './art/xin-leaves.webp';
import {cutawayShader} from './passage.js';
import {pitShader} from './construction.js';
import {plantOsmanthus} from './osmanthus.js';
import {site,barrierHeight} from './worksite.js';
import {walkHeight} from './activity.js';
import {contains} from './routes.js';
import {west,gateTrees} from './west-layout.js';
import {trees} from './trees.js';
import {southSight} from './south-sight.js';
import {trees as southTrees} from './south-layout.js';
import {woodland} from './woodland.js';
import {libraryPoint} from './library-layout.js';
import terrainURL from './art/terrain-outside.webp';
import campusURL from './art/terrain-campus.webp';
import dayURL from './art/day.webp';
import duskURL from './art/dusk.webp';
const extent=1536;
// Share the decoded images with the plan. The detailed centre is sampled at
// the original 0.375 m/texel without keeping a 4096² texture on the graphics card.
export const terrain=[{url:terrainURL,w:extent,h:extent},{url:campusURL,w:960,h:792}];
const golden=[],streetTrees=[];
const winterTrees=new Set(southTrees.filter(t=>t[4]!=='evergreen'));
for(const tree of trees){
 if(gateTrees.includes(tree)||winterTrees.has(tree))continue;
 const inside=data.campus.some(r=>contains(tree,r[0])&&!r.slice(1).some(h=>contains(tree,h)));
 (inside&&!['plane','evergreen'].includes(tree[4])?golden:streetTrees).push(tree)
}
const skyVertex='varying vec3 vDir; void main(){vDir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const skyFragment=[
'varying vec3 vDir; uniform sampler2D dayTex;uniform sampler2D duskTex;uniform float amber;uniform float night;uniform vec3 haze;',
'float rand(vec2 c){return fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453);}',
// Longitude repeats. A screen quad straddling the seam must sample the same
// mip level as its neighbours, including at atan's own ±pi discontinuity.
'void main(){vec3 d=normalize(vDir);float u=atan(d.x,-d.z)/6.2831853+.638;float v=clamp(.068+asin(clamp(d.y,-1.,1.))*.591,.002,.997);',
'vec2 uv=vec2(u,v),dx=dFdx(uv),dy=dFdy(uv);dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);',
'vec3 sky=mix(textureGrad(dayTex,uv,dx,dy).rgb,textureGrad(duskTex,uv-vec2(.069,0.),dx,dy).rgb,amber);u=fract(u);',
'vec3 dark=mix(vec3(.026,.049,.086),vec3(.002,.006,.021),pow(max(d.y,0.),.55));',
'float stars=smoothstep(.9988,1.,rand(floor(vec2(u*1900.,v*590.))))*smoothstep(.06,.35,d.y);dark+=stars*.53;',
'sky=mix(sky,dark,night);sky=mix(haze,sky,smoothstep(-.03,.157,d.y));gl_FragColor=vec4(sky,1.);',
'#include <colorspace_fragment>',
'}'].join('\n');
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
 const fringe=southTrees.filter(t=>t[4]==='ginkgo');
 const litter=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,golden.length+fringe.length*3);
 const o=new T.Object3D();
 golden.forEach(([x,y,r],i)=>{
   o.position.set(x+random()*.76,.022,-y-random()*.92);
   o.rotation.set(-Math.PI/2,0,random()*6.28);o.scale.set(r*2.59,r*2.16,1);o.updateMatrix();
   litter.setMatrixAt(i,o.matrix)
 });
 for(const [j,[x,y,r]] of fringe.entries())for(let i=0;i<3;i++){
   o.position.set(x+(random()-.5)*1.74,.045,-y+(random()-.5)*1.918);
   o.rotation.set(-Math.PI/2,0,random()*6.28);
   o.scale.set(r*2.61,r*2.22,1);o.updateMatrix();
   litter.setMatrixAt(golden.length+j*3+i,o.matrix)
 }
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
export async function world(canvas,low,images,camera,loading,redraw){
 // A depth-only mobile swapchain may provide only 16 bits. Prefer the
 // packed depth/stencil format there, with a plain-context fallback for
 // devices that cannot allocate it. Keep MSAA for thin rails and books.
 const options={alpha:false,depth:true,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false};
 const gl=(low&&canvas.getContext('webgl2',{...options,stencil:true}))||canvas.getContext('webgl2',options);
 if(!gl)throw Error('WebGL2 unavailable');
 const renderer=new T.WebGLRenderer({...options,canvas,context:gl,logarithmicDepthBuffer:true,stencil:!!gl.getContextAttributes()?.stencil});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 const scene=new T.Scene();scene.fog=new T.FogExp2('#d7e1e5',.00115);scene.background=new T.Color('#d7e1e5');
 const hemi=new T.HemisphereLight(0xffffff,0xbbbbc1,1.68),sun=new T.DirectionalLight(0xfff0d5,2.45);
 sun.castShadow=true;sun.shadow.mapSize.setScalar(low?1280:2560);
 Object.assign(sun.shadow.camera,{left:-455,right:455,top:452,bottom:-452,near:5,far:1690});
 sun.shadow.normalBias=.156;sun.shadow.bias=-.00007;sun.target.position.set(0,0,-13);scene.add(sun,hemi,sun.target);
 const load=async url=>{const t=await new T.TextureLoader().loadAsync(url);t.colorSpace=T.SRGBColorSpace;return t};
 const mapTexture=async image=>{
   await image.decode();
   const t=new T.Texture(image);t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;
   return t
 };
 const [[ground,detail],day,dusk,signs,leaf,limestone]=await Promise.all([
   Promise.all(images.map(mapTexture)),load(dayURL),load(duskURL),
   Promise.all([streetURL,diningURL,marketURL,dormURL].map(load)),load(leafURL),load(medicineURL)
 ]);
 leaf.colorSpace=T.NoColorSpace;leaf.wrapS=leaf.wrapT=T.RepeatWrapping;leaf.anisotropy=2;
 ground.anisotropy=low?2:4;detail.anisotropy=low?4:8;
 day.wrapS=dusk.wrapS=T.RepeatWrapping;
 const uni={dayTex:{value:day},duskTex:{value:dusk},amber:{value:0},night:{value:0},haze:{value:scene.fog.color}};
 const sky=new T.Mesh(new T.SphereGeometry(1970,52,28),viewMaterial({side:T.BackSide,depthWrite:false,uniforms:uni,vertexShader:skyVertex,fragmentShader:skyFragment}));
 sky.renderOrder=-2;sky.frustumCulled=false;scene.add(sky);
 const atlas=unpackLawn(__LAWN_ATLAS__),paintLawn=groundLawn(scene,atlas);
 const litGround={value:0},noise=roadNoise();
 const groundMat=new T.MeshLambertMaterial({map:ground});
 groundMat.onBeforeCompile=shader=>{
   shader.uniforms.grainMap={value:noise};shader.uniforms.lampPower=litGround;
   shader.uniforms.detailMap={value:detail};
   shader.uniforms.detailSpan={value:new T.Vector2(terrain[1].w,terrain[1].h)};
   shader.fragmentShader='uniform sampler2D grainMap,detailMap;\nuniform vec2 detailSpan;\nuniform float lampPower;\n'+shader.fragmentShader.replace('#include <map_fragment>',[
    'vec2 m=(vMapUv-vec2(.5))*1536.;',
    // A soft transition outside the surveyed area prevents seams at all zooms.
    'vec2 margin=detailSpan*.5-abs(m);',
    'float core=smoothstep(0.,18.,min(margin.x,margin.y));',
    'diffuseColor*=mix(texture2D(map,vMapUv),texture2D(detailMap,m/detailSpan+.5),core);',
    '/* mapped lawns */',
    cutawayShader(),
    pitShader(),
    garageCutaway(),
    'float tile=texture2D(grainMap,m*.11).r;',
    'float roughnessScale=1.-smoothstep(20.,170.,-vViewPosition.z);',
    'diffuseColor.rgb*=mix(1.,tile*1.05,roughnessScale);',
    'vec2 q=m-vec2(120.18,-179.4);q=vec2(q.x*.94556+q.y*.32550,q.x*.3255-q.y*.94556);',
    'if(abs(q.x)<24.3&&q.y>0.&&q.y<88.){vec2 z=abs(fract(q*vec2(.66667,1.))-.5);vec2 fw=max(fwidth(q),vec2(.001));vec2 gap=1.-smoothstep(vec2(.003),fw+vec2(.004),vec2(.5)-z);diffuseColor.rgb*=1.-.20*max(gap.x,gap.y)*(1.-smoothstep(.12,.58,max(fw.x,fw.y)));}',
   ].join('\n').replaceAll('-vViewPosition.z','vViewPosition.z'));
   paintLawn(shader)
 };
 const groundState=prepareGround(scene,{north:northSurfaces,south:southSurfaces,west:westSurfaces,xin:xinSurfaces},atlas);
 markEdges(scene,groundState);
 const floor=new T.Mesh(landscapeFloor(extent,atlas,groundState.faces),groundMat);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
 const far=new T.Mesh(new T.PlaneGeometry(6400,6400),new T.MeshLambertMaterial({color:'#9ca995'}));far.position.y=-8;far.rotation.x=-Math.PI/2;scene.add(far);
 const reflection=reflectionMaps(low,redraw);
 const libraryFocus=v3(libraryPoint(0,-5),0);
 const westFocus=v3(west.at(5,2),4);
 const southFocus=v3(main(17,27),6),teachingFocus=v3(main(150,17),6);
 let light=0,focused=null;
 // Queue shader work while the next area is being built, so the driver
 // need not link its programs one by one during the first draw. A
 // temporary traversal list references the originals without reparenting.
 let warmed=0;
 const work=[],programs=new Set(),maps=new Set();
 // Three's parallel linker does not resolve the active attributes and
 // uniforms until first use. A synchronous query immediately after a
 // large campus draw can wait on that entire draw. Initialise them as
 // soon as the driver reports completion, while the GPU queue is short.
 function prime(group){
   group.traverse(o=>{
     if(!o.material)return;
     for(const m of Array.isArray(o.material)?o.material:[o.material]){
       const prop=renderer.properties.get(m);
       prop.programs?.forEach(p=>{
         if(programs.has(p)||!p.isReady?.())return;
         p.getAttributes?.();p.getUniforms?.();
         programs.add(p)
       });
       if(m.map?.isCanvasTexture&&m.map.image.width*m.map.image.height>110000)maps.add(m.map)
     }
   })
 }
 async function batch(label){
   const group=new T.Group();
   group.children=scene.children.slice(warmed).filter(m=>!m.isLight);
   warmed=scene.children.length;
   if(group.children.length)work.push(renderer.compileAsync(group,camera,scene).then(()=>prime(group)));
   if(label)await loading?.(label)
 }
 const built=await architecture(scene,low,reflection.texture,signs,leaf,batch,limestone,[platesURL,fieldURL,shadeURL]);
 plantOsmanthus(scene,low);
 let slice=performance.now();
 work.push(built.prepareMirror(renderer,prime));
 const preparation=built.prepare(()=>{
   const now=performance.now();
   if(now-slice<8.5)return false;
   slice=now;return true
 });
 const msaa=!!gl.getContextAttributes()?.antialias;
 const urban=woodland(scene,streetTrees,false,low,leaf,msaa),ginkgo=woodland(scene,golden,true,low,null,msaa);
 const litter=fallenLeaves(scene),grass=shortGrass(scene,atlas,low);
 // An emissive pool at the base of each symbolic street light.
 const poolGeom=new T.PlaneGeometry(13,13);
 const glows=new T.InstancedMesh(poolGeom,viewMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{power:litGround},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 v;uniform float power;void main(){float a=pow(max(0.,1.-length(v-.5)*2.),2.);gl_FragColor=vec4(1.,.64,.23,a*power*.51);}'
 }),built.lights.length);
 const d=new T.Object3D();d.rotation.x=-Math.PI/2;
 built.lights.forEach(([x,y],i)=>{d.position.set(x,.083,-y);d.updateMatrix();glows.setMatrixAt(i,d.matrix)});scene.add(glows);
 const ray=new T.Raycaster();
 const sight=new T.Raycaster();
 let baseDensity=daylight[0].density;
 function visible(camera,point,h,key){
   const dir=v3(point,h).sub(camera.position),dist=dir.length();
   sight.set(camera.position,dir.normalize());sight.far=Math.max(0,dist-1.75);
   return !sight.intersectObjects(built.pick,false).some(hit=>hit.object.userData.key!==key)
 }
 function setTime(index){
   light=index;
   const s=daylight[index];hemi.color.set(s.sky);hemi.groundColor.set(s.earth);hemi.intensity=s.skyPower;
   sun.position.fromArray(s.pos);if(focused)sun.position.add(focused);
   sun.color.set(s.sun);sun.intensity=s.power;
   scene.fog.color.set(s.haze);scene.background.set(s.haze);baseDensity=s.density;
   uni.amber.value=index===1?1:0;uni.night.value=index===2?1:0;built.apply(s.emissive);
   litGround.value=s.emissive;glows.visible=!!s.emissive;renderer.shadowMap.needsUpdate=true
 }
 setTime(0);
 const school=teachingVisibility();
 const isolated=marketVisibility(),enclosed=dormVisibility(),housing=xinyuanOcclusion(scene,eye=>westScreens(eye)??southSight(eye));
 for(const light of [hemi,sun]){light.layers.enable(shopLayer);light.layers.enable(dormRenderLayer);light.layers.enable(teachingLayer)}
 const campusView=campusVisibility(scene);
 let shadowFlush=false;
 function render(camera,flying=false){
   camera.layers.enable(1);
   built.update?.(camera,renderer,flying);
   // Cross the campus using the existing lighting. Reposition the shadow
   // frustum only on arrival, including after cancelling a flight.
   const distance=camera.position.distanceToSquared(westFocus);
   const close=distance<(focused===westFocus?107:86)**2?westFocus:
    camera.position.distanceToSquared(libraryFocus)<(focused===libraryFocus?136:115)**2?libraryFocus:
    camera.position.distanceToSquared(teachingFocus)<(focused===teachingFocus?92:74)**2?teachingFocus:
    camera.position.distanceToSquared(southFocus)<(focused===southFocus?119:105)**2?southFocus:null;
   if(!flying&&close!==focused){
     if(focused)sun.position.sub(focused);
     focused=close;
     const range=focused?149:455,cam=sun.shadow.camera;
     Object.assign(cam,{left:-range,right:range,top:range,bottom:-range});
     cam.updateProjectionMatrix();
     sun.shadow.normalBias=focused?.046:.156;
     sun.shadow.bias=focused?-.000027:-.00007;
     if(focused){sun.position.add(focused);sun.target.position.copy(focused)}
     else sun.target.position.set(0,0,-13);
     renderer.shadowMap.needsUpdate=true
   }
   reflection.select(focused===westFocus?3:focused===teachingFocus?2:focused===southFocus?1:0,light);
   litter.visible=camera.position.y<95;
   scene.fog.density=baseDensity/Math.max(1,camera.position.y/240);
   const size=2*Math.tan(camera.fov*Math.PI/360)*Math.max(36,camera.position.y)/Math.max(1,canvas.clientHeight);
   for(const line of pathway.children)if(line.material.dashed){
     line.material.dashSize=size*8;line.material.gapSize=size*4;
   }
   // WebGLRenderer advances its frame counter between projection and
   // WebGLShadowMap. The next projection can therefore see an instance
   // buffer marked as already uploaded by the previous shadow pass.
   // Preserve both count and order for that one draw.
   const refresh=renderer.shadowMap.needsUpdate;
   const full=refresh||shadowFlush;
   const indoors=!full&&!flying&&school(camera);
   const test=full||indoors?null:viewTest(camera);
   if(!indoors&&(refresh||!shadowFlush)){urban(camera,test);ginkgo(camera,test)}
   shadowFlush=refresh;
   if(full)campusView.apply(null);
   if(!indoors)grass(camera,test??viewTest(camera),glows.visible);
   sky.position.copy(camera.position);
   // A changed time of day must still repopulate the outdoor shadow map.
   const normal=camera.layers.mask;
   try{
     if(!renderer.shadowMap.needsUpdate){
       if(indoors)camera.layers.set(teachingLayer);
       else if(isolated(camera))camera.layers.set(shopLayer);
       else if(enclosed(camera))camera.layers.set(dormRenderLayer);
       else housing.conceal(camera.position);
       if(test)campusView.apply(test)
     }
     renderer.render(scene,camera)
   }finally{
     camera.layers.mask=normal;
     campusView.restore();housing.restore()
   }
 }
 function pick(camera,x,y){
   ray.setFromCamera({x,y},camera);for(const hit of ray.intersectObjects(built.pick,false)){
     const key=hit.object.userData.key;if(key&&places[key])return key;
     if(key==='A49'||key==='A50')return null;
   }
   const v=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3());
   if(!v)return null;
   const q=[v.x,-v.z];
   if(contains(q,xin.clubRing))return 'L20';
   if(contains(q,data.edits.gui.side.ring))return 'L21';
   if(contains(q,site.ring))return site.id;
   if(contains(q,data.edits.station.ring))return 'L01';
   if(contains(q,data.edits.rear.ring))return 'L08';
   const shop=data.edits.shops.find(a=>contains(q,a.ring));
   if(shop)return shop.id;
   if(data.grounds.some(([k,poly])=>k==='basketball'&&contains(q,poly[0])))return 'S02';
   const pitch=data.edits.pitches.find(p=>contains(q,p.ring));
   if(pitch)return pitch.id;
   const sport=sportAt(q);if(sport)return sport;
   return Object.values(places).filter(p=>!p.b).map(p=>[p.id,Math.hypot(v.x-p.xy[0],v.z+p.xy[1])]).sort((a,b)=>a[1]-b[1]).find(([id,l])=>l<({S01:49,S02:29,Y00:16,G00:12,Y01:21,B00:35}[id]||10))?.[0]||null;
 }
 const highlight=new T.Group(),pathway=new T.Group();scene.add(highlight,pathway);
 function clear(group){
   for(const object of [...group.children]){object.geometry?.dispose();object.material?.dispose();group.remove(object)}
 }
 function highlightPlace(place){
   clear(highlight);if(!place)return;
   const rings=place.id==='L20'?[xin.clubRing]:place.id==='L21'?[data.edits.gui.side.ring]:place.id===site.id?[site.ring]:place.id==='L01'?[data.edits.station.ring]:place.id==='S06'?data.edits.courts.map(c=>c.ring):
     data.edits.pitches.filter(p=>place.id==='S05'||p.id===place.id).map(p=>p.ring);
   for(const ring of rings){
     const geom=new T.BufferGeometry().setFromPoints(ring.map(p=>v3(p,place.id==='L20'?3.84:place.id==='L21'?3.77:place.id===site.id?barrierHeight+.1:place.id==='L01'?3.75:.18)));
     highlight.add(new T.Line(geom,new T.LineBasicMaterial({color:'#ffefa9'})))
   }
   // Roof outlines float above stepped and curved facades. The selected
   // label, entrance marker and active route still identify each building.
   if(place.b&&!['A47','A51','A54','A62','A66','A12','A15','A21','A23','A27','A33','A38','A44'].includes(place.id)){
     const parts=place.id==='B16'?xin.staffParts:place.b.rings.map(([ring])=>({ring}));
     for(const {ring,levels} of parts){
       const h=levels?height(place.b,levels)+.22:topOf(place.b)+1;
       const pts=ring.map(p=>v3(p,h));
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
     if(strips.at(-1)?.key!==key)strips.push({key,points:[s.lane?.[0]??s.from]});
     if(s.lane)strips.at(-1).points.push(...s.lane.slice(1));
     else strips.at(-1).points.push(s.to)
   }
   for(const {key,points}of strips)for(const edge of [true,false]){
     const geom=new LineGeometry().setPositions(points.flatMap(([x,y])=>[x,.4+Math.max(fieldHeight([x,y]),walkHeight([x,y])),-y]));
     const color=edge?'#ffffff':key==='bridge'?'#087c88':key==='tunnel'?'#c56d1b':key==='gap'?'#009677':'#076fe7';
     const mat=new LineMaterial({color,linewidth:edge?7.7:4.7,dashed:!edge&&key!=='normal'&&key!=='bridge',transparent:true,depthTest:false,depthWrite:false,fog:false});
     const line=new Line2(geom,mat);line.computeLineDistances();line.renderOrder=edge?4:5;pathway.add(line)
   }
 }
 await batch();
 const shaders=(async()=>{
   await preparation;
   // Newly created reading desks, book backs and signs now share the
   // same programs and textures across all five library views.
   await renderer.compileAsync(scene,camera);
   prime(scene);
   await Promise.all([...work,reflection.ready]);
   prime(scene);
   for(const map of maps){
     renderer.initTexture(map);
     if(performance.now()-slice>10){
       await new Promise(resolve=>setTimeout(resolve,0));slice=performance.now()
     }
   }
   programs.clear();maps.clear()
 })();
 const textures={ground:[ground,detail],signs:[signs[0],signs[1],signs[3]],shop:signs[2],
   upload:map=>{if(!gl.isContextLost())renderer.initTexture(map)}};
 return{renderer,scene,shaders,textures,setTime,render,pick,visible,highlightPlace,setRoute,doorway:built.doorway,overlay:on=>{pathway.visible=highlight.visible=on},refresh:()=>renderer.shadowMap.needsUpdate=true}
}
