import * as T from 'three';
import {gui,guiSeats,guiPillars,fixtures,guiLocal,alongGui,bakery,buffetRuns} from './gui.js';
import {xin,indexById} from './places.js';

export function surfaceSheet(scene,points,level,material,uv,down=false,holes=[]){
 const path=ring=>ring.map(([x,y])=>new T.Vector2(x,y));
 const shape=new T.Shape(path(points));
 for(const h of holes)shape.holes.push(new T.Path(path(h)));
 const g=new T.ShapeGeometry(shape);
 const {position:p,uv:tex}=g.attributes;
 for(let i=0;i<p.count;i++){
   const a=[p.getX(i),p.getY(i)];
   if(uv)tex.setXY(i,...uv(a));
   if(typeof level==='function')p.setZ(i,level(a))
 }
 g.rotateX(-Math.PI/2);g.computeVertexNormals();
 if(down)material.side=T.BackSide;
 const m=new T.Mesh(g,material);
 if(typeof level!=='function')m.position.y=level;
 m.receiveShadow=true;scene.add(m);
 return m
}
function texture(w,h,draw,repeat=false){
 const surface=document.createElement('canvas');
 surface.width=w;surface.height=h;draw(surface.getContext('2d',{willReadFrequently:true}));
 const map=new T.CanvasTexture(surface);map.colorSpace=T.SRGBColorSpace;
 if(repeat)map.wrapS=map.wrapT=T.RepeatWrapping;
 map.anisotropy=4;return map
}
const circles=[[0,2.68],[0,11.92],[0,19.4],[-6.38,7.45],[-12.42,7.45],[-8.31,14.23],[-14.1,16.76],[6.96,10.04],[14.67,10.04],[6.91,17.55],[13.68,17.55]];
const lightBars=[];
for(const t of [2.24,6.23,10.96,13.77,17.37,20.71]){
 for(const x of [-14,-8,-2.38,2.23,7.9,13.42,18.32]){
   if(t<4&&x< -2.55||t<8&&x>2.5||t>19&&x< -10)continue;
   lightBars.push([x,t])
 }
}
const {hall:frame}=xin.guiFront;
// Shader coordinates in metres, shared between the floor and the lit furniture.
const localFrame=`
 vec2 hallXY(vec3 p){
   vec2 d=p.xz-vec2(${frame.center[0].toFixed(6)},${(-frame.center[1]).toFixed(6)});
   float c=${Math.cos(frame.az).toFixed(8)},s=${Math.sin(frame.az).toFixed(8)};
   return vec2(dot(d,vec2(s,c)),dot(d,vec2(c,-s)));
 }`;
export function diningMaterial(){
 const m=new T.MeshBasicMaterial();
 m.onBeforeCompile=shader=>{
   const vars='varying vec3 roomPoint,faceNormal;\n';
   shader.vertexShader=vars+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     faceNormal=normalize(mat3(instanceMatrix)*normal);
     roomPoint=(instanceMatrix*vec4(position,1.)).xyz;`);
   shader.fragmentShader=vars+localFrame+'\n'+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec2 q=hallXY(roomPoint);
     float z=roomPoint.y-${gui.level.toFixed(4)};
     float shadow=0.45+0.28*smoothstep(.0,.58,z)+.09*smoothstep(.6,2.,z);
     shadow*=.782+.245*faceNormal.y+.083*faceNormal.x+.061*faceNormal.z;
     // Cooler light in the seating area. The two stairwells are recessed.
     shadow*=1.-.51*smoothstep(2.94,5.86,q.x)*(1.-smoothstep(4.12,4.64,q.y));
     shadow*=1.-.28*(1.-smoothstep(-17.2,-16.44,q.x))*smoothstep(11.36,16.31,q.y);
     shadow*=.99+.051*cos(1.39*q.x)*cos(1.75*q.y);
     float warm=1.-smoothstep(0.,3.1,length(q-vec2(-4.78,${bakery.t.toFixed(2)})));
     vec3 tint=mix(vec3(.925,.98,1.025),vec3(1.18,.97,.83),warm);
     float lit=step(3.447,z)*step(.86,min(diffuseColor.g,diffuseColor.b));
     diffuseColor.rgb*=mix(tint*shadow,vec3(1.17),lit);`)
 };
 return m
}
// Grain follows the panels' own UVs. One small repeating texture and one
// instanced batch cover all wooden chairs and the two faces of the cake case.
export function beechMaterial(){
 const m=diningMaterial();
 m.map=texture(256,256,c=>{
   const a=c.createImageData(256,256);
   let seed=721;
   for(let y=0;y<256;y++)for(let x=0;x<256;x++){
     const i=(y*256+x)*4;
     seed=(Math.imul(seed,1664525)+1013904223)>>>0;
     const g=x+.82*Math.sin(y*.039+x*.14)+1.12*Math.sin(y*.022+x*.088);
     const line=Math.pow(.5+.5*Math.cos(.83*g+Math.sin(.15*g)),9);
     const tone=12+19*line+6*Math.cos(.28*g)+8*Math.sin(.125*g)+11*(seed/4294967296-.5);
     a.data[i]=255-.67*tone;a.data[i+1]=255-tone;a.data[i+2]=255-1.36*tone;a.data[i+3]=255
   }
   c.putImageData(a,0,0)
 });
 return m
}
// A slightly bowed strip of clear PVC with rippled overhead highlights.
// The transparent panels collapse into the jambs with the existing doorway.
export function vinylStrip(){
 const geo=new T.PlaneGeometry(1,1,8,14);
 const p=geo.attributes.position;
 for(let i=0;i<p.count;i++){
   const x=p.getX(i)+.5,y=.5-p.getY(i);
   p.setZ(i,Math.sin(x*Math.PI)*(.023+.048*y+.018*Math.sin(12*y))+.015*y*Math.sin(x*6.28))
 }
 geo.computeVertexNormals();
 const map=texture(128,384,c=>{
   const a=c.createImageData(128,384);
   for(let y=0;y<384;y++)for(let x=0;x<128;x++){
     const i=(y*128+x)*4,u=x/128,v=y/384;
     const wobble=(.022+.043*v)*Math.sin(v*11+Math.sin(v*33)*.24)+.048*Math.cos(v*5+u*6.28);
     const s=u+wobble,crest=(k,b)=>Math.exp(-((s-k)**2)*b);
     const edge=crest(.096,400)+crest(.85,168)+.56*crest(.59,1260);
     const beam=Math.exp(-((v-.114-.118*Math.sin(3.14159*s))**2)*3200);
     const glint=Math.min(1,edge*(.48+.37*Math.sin(14*v))+.84*beam+.48*crest(.82,3500));
     const light=123+132*glint+18*Math.sin(u*8.1);
     a.data[i]=light-14;a.data[i+1]=light-4;a.data[i+2]=light+15;a.data[i+3]=81+96*glint
   }
   c.putImageData(a,0,0)
 });
 const material=new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:true,depthWrite:false});
 material.forceSinglePass=true;
 return {geo,material}
}
// A tiny ceiling light map keeps reflections fixed to the source luminaires
// when the viewpoint changes, even on phones without screen-space reflections.
function ceilingLightMap(){
 return texture(768,576,c=>{
   c.fillStyle='#000';c.fillRect(0,0,768,576);
   c.scale(16,16);c.translate(24,4);c.globalCompositeOperation='lighter';
   for(const [x,t] of lightBars){
     for(const [p,col] of [[.5,'#161b1c'],[.26,'#253131'],[.08,'#46575b'],[0,'#98a5a0']]){
       c.fillStyle=col;c.fillRect(x-.584-p,t-.163-p,1.168+p*2,.326+p*2)
     }
   }
   for(const [x,t] of circles){
     const g=c.createRadialGradient(x,t,.08,x,t,1.88);
     g.addColorStop(0,'#63bdff');g.addColorStop(.39,'#447cca');
     g.addColorStop(.55,'#163764');g.addColorStop(1,'#000');
     c.fillStyle=g;c.fillRect(x-2,t-2,4,4)
   }
   for(const [x,t,w,d,col] of [[2.93,4.75,.49,3.55,'#dfb45f'],[4.97,8.46,14.3,.57,'#eca946'],
     [19.3,8.46,.48,14.8,'#ffd487'],[-9.39,bakery.t+.61,6.24,.37,'#e44523']]){
     c.fillStyle=col;c.fillRect(x,t,w,d)
   }
   for(const {t,x,w,f} of buffetRuns){
     c.save();c.translate(x,t);c.rotate(f.az-frame.az+Math.PI/2);
     c.fillStyle='#51c98c';c.fillRect(-w/2,-.971,w,.62);c.restore()
   }
 })
}
// Bake diffuse contacts once. A restrained reflected strip follows the eye on
// the polished stone; no additional scene render or dynamic lights are needed.
function stone(low){
 const w=low?1024:2048,h=low?768:1536;
 const map=texture(w,h,c=>{
   c.fillStyle='#666b6c';c.fillRect(0,0,w,h);
   c.scale(w/48,h/36);c.translate(24,4);
   for(let j=-6;j<41;j++)for(let i=-30;i<30;i++){
     const f=Math.round(Math.cos(62*j+94*i)*4+Math.sin(j*39+i*133)*4);
     c.fillStyle='rgb('+(152+f)+','+(154+f)+','+(146+f)+')';
     c.fillRect(i*.8+.008,j*.8+.008,.784,.784)
   }
   const shade=(x,t,width,depth)=>{
     for(const [pad,k] of [[.62,.033],[.41,.045],[.27,.052],[.13,.101],[.06,.09],[.01,.096]]){
       c.fillStyle='rgba(32,26,18,'+k+')';
       c.fillRect(x-width/2-pad,t-depth/2-pad,width+2*pad,depth+2*pad)
     }
   };
   for(const [t,x] of guiSeats)shade(x,t,1.48,1.27);
   for(const [t,x] of guiPillars)shade(x,t,.67,.67);
   for(const {x,t,w,d,f} of fixtures){
     c.save();c.translate(x,t);
     if(f)c.rotate(f.az-frame.az+Math.PI/2);
     shade(0,0,w,d);c.restore()
   }
   for(const [x,t,w,d] of [[-20.14,11.3,.22,17.26],[1.73,4,.063,3.83],[-11.74,bakery.wall,16.68,.19],[19.6,15.83,.24,14.88]])shade(x,t,w,d);
   const p=c.getImageData(0,0,w,h),a=p.data;
   let seed=307;
   for(let i=0;i<a.length;i+=4){
     seed=(Math.imul(seed,1664525)+1013904223)>>>0;
     const k=(seed/4294967296-.5)*35;
     a[i]+=k;a[i+1]+=k;a[i+2]+=k
   }
   c.putImageData(p,0,0)
 });
 const mat=new T.MeshBasicMaterial({map}),reflection=ceilingLightMap();
 mat.onBeforeCompile=shader=>{
   shader.uniforms.lightMapGui={value:reflection};
   shader.vertexShader='varying vec3 stonePos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nstonePos=(modelMatrix*vec4(position,1.)).xyz;');
   shader.fragmentShader='uniform sampler2D lightMapGui; varying vec3 stonePos;\n'+localFrame+'\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    vec3 ray=normalize(stonePos-cameraPosition);
    vec3 bounce=stonePos+ray*(3.451/max(.13,-ray.y));
    vec2 coords=hallXY(bounce);
    vec2 lightUV=vec2((coords.x+24.)/48.,1.-(coords.y+4.)/36.);
    float finish=smoothstep(.055,.29,diffuseColor.g);
    vec3 glints=texture2D(lightMapGui,lightUV,0.72).rgb;
    diffuseColor.rgb*=.78+.097*min(1.,abs(ray.y)*3.);
    diffuseColor.rgb+=glints*(.036+.404*finish)*smoothstep(.066,.213,-ray.y);`)
 };
 return mat
}
export function roomSurfaces(scene,{draw,inside,low,sign}){
 const {hall}=xin.guiFront,{level:y,ceiling:h}=gui;
 const corners=indexById.B09.rings[0][0].slice(0,-1);
 const uv=p=>{const [t,x]=guiLocal(p);return [(x+24)/48,1-(t+4)/36]};
 surfaceSheet(scene,corners,y,stone(low),uv);
 const lattice=texture(256,256,c=>{
   c.fillStyle='#8b9295';c.fillRect(0,0,256,256);
   for(let x=0;x<256;x+=32)for(let z=0;z<256;z+=32){
     c.fillStyle='#485159';c.fillRect(x,z,30,30);
     c.fillStyle='#636e71';c.fillRect(x+2,z+1,27,26);
     c.fillStyle='#434c51';c.fillRect(x+3,z+1,24,21);
     c.fillStyle='#adb3b1';c.fillRect(x,z+30,32,2)
   }
 },true);
 const cut=(x1,t1,x2,t2)=>[[x1,t1],[x2,t1],[x2,t2],[x1,t2]].map(([x,t])=>alongGui(t,x));
 surfaceSheet(scene,corners,h,new T.MeshBasicMaterial({map:lattice}),p=>guiLocal(p).map(i=>i/1.04),true,
   [cut(-19.99,14.81,-16.72,18.65),cut(7.14,.44,12.48,3.96)]);
 const q=draw(hall);
 for(const t of [4.2,9.14,15.42,20.34]){
   const left=t<18?-16.42:-14.3;
   q(t,(19+left)/2,h-.064,.29,.155,19-left,'#b1b8b9',inside)
 }
 for(const [x,t] of lightBars){
   q(t,x,h-.061,.39,.066,1.244,'#bcc4c4',inside);
   q(t,x,h-.102,.326,.034,1.169,'#f4ffff',inside)
 }
 for(const t of [5.52,12.8,18.94])for(const x of [-11.2,-3.46,5.31,16.28]){
   if(t<8&&x>2)continue;
   q(t,x,h-.031,.661,.065,.661,'#969e9d',inside);
   for(let j=-4;j<=4;j++)q(t+j*.062,x,h-.078,.033,.02,.553,'#485554',inside)
 }
 // All circles share the same cut-out texture and ceiling plane.
 for(const [x,t] of circles){
   const r=t===2.68?1.02:.9;
   sign(hall,t,x,h-.178,r*2,r*2,'sky',true);
   const n=low?16:28;
   for(let i=0;i<n;i++){
     const angle=i*Math.PI*2/n;
     const a=hall.at(t+Math.cos(angle)*r,x+Math.sin(angle)*r);
     draw(xin.frame(a,hall.az-angle+Math.PI/2))(0,0,h-.117,6.31*r/n,.141,.052,'#37445b',inside)
   }
 }
}
