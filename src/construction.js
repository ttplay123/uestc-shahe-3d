import * as T from 'three';
import {viewMaterial} from './view-material.js';
import {pavement} from './paving.js';
import {prng} from './architecture.js';
import {rearLamps,at as libraryAt} from './library-furniture.js';
import {site,sitePoint,siteLocal,siteOutline,barrierHeight,lanePost,apronPaving,rearFlags,bambooBed,alleyLamps,bikePad,bikePadLamp} from './worksite.js';

const {az,origin,pit:[west,north,east,south]}=site;
const floor=-6.4;
const steel='#6c6963',rust='#8b533a',gold='#e99c21',light='#f2efe1',blue='#2866a1';
const shape=path=>new T.Shape(path.map(([x,z])=>new T.Vector2(x,-z)));
export function pitShader(){
 return [
   'vec2 siteDelta=m-vec2('+origin.join(',')+');',
   'vec2 axis=vec2('+Math.cos(az)+','+Math.sin(az)+');',
   'vec2 plot=vec2(dot(siteDelta,axis),dot(siteDelta,vec2(axis.y,-axis.x)));',
   'if(plot.x>'+west.toFixed(3)+'&&plot.x<'+east.toFixed(3)+'&&plot.y>'+north.toFixed(3)+'&&plot.y<'+south.toFixed(3)+')discard;'
 ].join('\n')
}

// Local X points out of the tunnel, local Z is the first right turn.
export function buildSite(scene,{label,hitBox,low,reflection}){
 const group=new T.Group();
 group.position.set(origin[0],0,-origin[1]);group.rotation.y=az;scene.add(group);
 const items=[],beacons=[],o=new T.Object3D(),unit=new T.Vector3(1,0,0),v=new T.Vector3();
 function part(x,z,y,w,h,d,tint,angle=0,slope=0){
   o.position.set(x,y,z);o.rotation.set(0,-angle,slope);o.scale.set(w,h,d);
   o.updateMatrix();items.push([o.matrix.clone(),tint])
 }
 function beam(a,b,w,col,h=w){
   const [x,z,y]=a,[u,t,k]=b;
   v.set(u-x,k-y,t-z);
   o.position.set((x+u)*.5,(k+y)*.5,(z+t)*.5);
   o.scale.set(v.length()+w*.28,h,w);
   o.quaternion.setFromUnitVectors(unit,v.normalize());o.updateMatrix();items.push([o.matrix.clone(),col])
 }
 const panel=(x,z,y,w,h,t,ink,bg,angle=0,key='C01')=>label(t,sitePoint(x,z),az-angle,w,h,y,ink,bg,'sans',key);
 const lamp=(x,z,y,w=.62)=>{
   part(x,z,y,w,.22,.26,'#fff7db');beacons.push([x,z,y,w])
 };
 const kit={part,beam,panel,lamp,group,low,hitBox,reflection};
 const deck=shape(siteOutline);
 deck.holes.push(shape([[west,north],[east,north],[east,south],[west,south]]));
 const apron=new T.Mesh(new T.ShapeGeometry(deck),new T.MeshLambertMaterial({color:'#a2917e',side:T.DoubleSide}));
 apron.rotation.x=-Math.PI/2;apron.position.y=.022;apron.receiveShadow=true;group.add(apron);
 excavation(kit);
 for(const crane of site.cranes)tower(kit,...crane);
 const fenceLight=hoardings(kit);
 parking(kit);
 pavements(kit);

 // A single locally culled batch keeps even the small latticework affordable.
 const power={value:0},material=new T.MeshLambertMaterial();
 material.onBeforeCompile=shader=>{
   shader.uniforms.workLights=power;
   shader.vertexShader='varying vec3 sitePos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nsitePos=(instanceMatrix*vec4(position,1.)).xyz;');
   shader.fragmentShader='varying vec3 sitePos; uniform float workLights;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 groundPos=sitePos.xz;
     vec2 d=groundPos-vec2(31.,-44.);
     vec2 e=groundPos-vec2(66.,-19.);
     vec2 f=groundPos-vec2(34.,-5.);
     float light=1.4/(1.+dot(d,d)*.026)+1.36/(1.+dot(e,e)*.026)+1.7/(1.+dot(f,f)*.033);
     vec2 paving=vec2(mod(sitePos.x,3.2),mod(sitePos.z,2.4));
     float joint=1.-smoothstep(.008,.056,min(paving.x,paving.y));
     float grain=fract(52.982*fract(dot(floor(groundPos*6.),vec2(.067,.00584))));
     float grit=1.+(grain-.5)*.085-.12*joint;
     outgoingLight*=mix(1.,grit,1.-smoothstep(-.8,.2,sitePos.y));
     float bounce=1.-.32*smoothstep(0.,6.,-sitePos.y);
     outgoingLight=outgoingLight*bounce+diffuseColor.rgb*workLights*(vec3(.87,.91,1.)*light*.93+vec3(.54,.39,.22)*smoothstep(2.,13.,sitePos.y));
     #include <opaque_fragment>`);
 };
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),material,items.length),color=new T.Color();
 for(let i=0;i<items.length;i++){
   mesh.setMatrixAt(i,items[i][0]);mesh.setColorAt(i,color.set(items[i][1]))
 }
 mesh.castShadow=mesh.receiveShadow=true;mesh.computeBoundingSphere();group.add(mesh);
 // The gate and the return have white floodlights. Use the worksite's
 // existing glow batch, with the centres on the exposed faces of the lamps.
 const wall=rearLamps.map(([x,d,h])=>[...siteLocal(libraryAt(x,d)),h]);
 for(const [x,z,h] of [...wall,...alleyLamps])beacons.push([x,z,h-.058,.406]);
 beacons.push([bikePadLamp[0],bikePadLamp[1]+.103,bikePadLamp[2]-.039,.48]);
 const wash=lightPaving(power,[...wall,...alleyLamps,bikePadLamp]);
 group.add(wash);
 const lights=new T.BufferGeometry().setFromPoints(beacons.map(([x,z,y])=>new T.Vector3(x,y,z)));
 lights.setAttribute('size',new T.Float32BufferAttribute(beacons.map(p=>p[3]),1));
 const sparkle=new T.Points(lights,viewMaterial({
   uniforms:{level:power},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
   vertexShader:`attribute float size;void main(){
     vec4 view=modelViewMatrix*vec4(position,1.);
     // Bias the point towards the viewer in metres, retaining its exact
     // screen centre even with a logarithmic depth buffer.
     view.xyz*=max(.95,1.-.073/max(.01,-view.z));
     gl_Position=projectionMatrix*view;
     gl_PointSize=clamp(4800.*size/(-view.z),4.,152.);}`,
   fragmentShader:`uniform float level;void main(){
     float r=length(gl_PointCoord-.5)*2.;
     float halo=pow(max(0.,1.-r),3.);
     gl_FragColor=vec4(.84,.94,1.,level*(halo*.63+2.*(1.-smoothstep(.02,.18,r))));
   }`
 }));
 group.add(sparkle);
 return amount=>{power.value=amount;wash.visible=sparkle.visible=amount>0;fenceLight(amount)}
}

// Keep the light on the ground, below the height of rims, tyres and
// garden paving. The falloff stays in local metres at both phone and PC LOD.
function lightPaving(power,lamps){
 const mat=viewMaterial({
   transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms:{power},
   vertexShader:`varying vec2 offset;void main(){
     offset=uv-.5;
     gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
   }`,
   fragmentShader:`varying vec2 offset;uniform float power;void main(){
     float falloff=max(0.,1.-dot(offset,offset)*4.);
     gl_FragColor=vec4(.96,.964,1.,.245*power*falloff*falloff);
   }`
 });
 const wash=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,lamps.length);
 const o=new T.Object3D();o.rotation.x=-Math.PI/2;
 lamps.forEach(([x,z,h],i)=>{
   o.position.set(x,.064,z);o.scale.setScalar(h*2.95);o.updateMatrix();
   wash.setMatrixAt(i,o.matrix)
 });
 return wash
}

function excavation({part,beam,lamp,low}){
 const w=east-west,d=south-north,cx=(east+west)/2,cz=(north+south)/2;
 part(cx,cz,floor-.24,w,.48,d,'#63584b');
 for(const [x,z,dx,dz,length] of [[west,north,1,0,w],[west,south,1,0,w],[west,north,0,1,d],[east,north,0,1,d]]){
   const along=(a,y,b,h,t,col)=>part(x+dx*a,z+dz*a,y,dx*b+dz*t,h,dx*t+dz*b,col);
   along(length/2,floor/2,length,-floor,.38,'#786f62');
   for(let j=.5;j<length;j+=1.6)along(j,(floor+.062)/2,.54,.062-floor,.68,'#8c8273');
   for(const y of [-4.15,-1.54,.08])along(length/2,y,length+.6,.54,.99,'#b0a797');
   along(length/2,1.11,length,.068,.068,'#c6c1ac');
   along(length/2,.76,length,.61,.043,'#24588b');
   for(let j=0;j<=length;j+=2.4)along(j,.62,.064,1.22,.074,steel)
 }
 for(const x of [west,east])for(const z of [north,south]){
   const u=x===west?1:-1,v=z===north?1:-1;
   beam([x+10*u,z,-1.5],[x,z+10*v,-1.5],.66,'#a9a18f');
   beam([x+6*u,z,-1.5],[x,z+6*v,-1.5],.45,'#999285')
 }
 // Part of the pit remains open behind the nearer cast slab.
 part(53,-15,-1.74,66,1.1,20.8,'#756b5c');
 for(let i=0;i<11;i++)for(let j=0;j<4;j++){
   const x=23+6*i,z=-22.9+j*5.2;
   part(x,z,-1.15,5.94,.085,5.14,['#995e40','#9d6f52','#956648','#b07c50'][(i*7+j*2)%4]);
   for(let k=0;k<3;k++)part(x+1.68*(k-1),z,-1.099,.042,.02,5.1,rust)
 }
 for(let i=0;i<9;i++)for(let j=0;j<3;j++){
   const x=24+7.16*i,z=-22.7+7.5*j,h=2.45+.22*((i+2*j)%4);
   if(Math.hypot(x-66,z+18.9)<3)continue;
   part(x,z,-1,.93,.29,.93,'#817568');
   for(const a of [-1,1])for(const b of [-1,1]){
     part(x+.36*a,z+.36*b,-1+h/2,.062,h,.062,'#625548');
     if(!low)part(x+.14*a,z+.36*b,-1+h/2,.033,h,.033,'#754c35')
   }
   for(let t=0;t<h;t+=low?.88:.44)for(const side of [-1,1]){
     part(x+.36*side,z,t-1,.036,.035,.78,steel);
     part(x,z+.36*side,t-1,.78,.035,.036,steel)
   }
 }
 const x0=50,x1=86,z0=-49,z1=-26;
 part(68,-37.5,.63,36,.27,23,'#89857b');
 for(let x=x0;x<=x1;x+=low?1.5:.75)part(x,-37.5,.79,.062,.11,23.1,rust);
 for(let z=z0;z<=z1;z+=low?1.5:.75)part(68,z,.86,36,.085,.07,'#5f5950');
 for(let x=x0;x<=x1;x+=2){
   for(let z=z0;z<=z1;z+=2.3){
     part(x,z,-2.83,.097,7.27,.097,'#9caba7')
   }
 }
 for(const [x,z,dx,dz,len] of [[x0,z0,1,0,36],[x0,z1,1,0,36],[x0,z0,0,1,23],[x1,z0,0,1,23]]){
   const at=(t,y)=>[x+t*dx,z+t*dz,y];
   for(let y=-5.9;y<1.8;y+=1.28)beam(at(0,y),at(len,y),.076,'#bdbcb0');
   for(let a=0;a<len;a+=2){
     beam(at(a,-5.9),at(a,2.05),.073,'#c0bead');
     if(a+4<=len)beam(at(a,-5.8),at(a+4,.63),.078,'#bcbaa6')
   }
   part(x+dx*len/2,z+dz*len/2,1.12,dx*len+.13,1.58,dz*len+.13,blue);
   for(const h of [.61,1.24,1.88])beam(at(0,h),at(len,h),.16,'#9eb1be')
 }
 for(const [x,z] of [[28,-36],[39,-38],[39,-29],[20,-29],[17,-45],[45,-45]]){
   part(x,z,-5.9,4.85,1,2.4,'#b09264');
   for(let j=0;j<5;j++)part(x,z-.93+j*.47,-5.35,5.03,.14,.39,j%2?'#d2af75':'#bd9157');
   for(const u of [-1.62,1.62])part(x+u,z,-5.33,.11,.21,2.5,'#554f4b')
 }
 for(const [x,z] of [[24,-16],[37,-11],[52,-9],[69,-12],[78,-18],[34,-22]]){
   part(x,z,-.56,3.8,.93,1.8,'#275d9c');
   part(x,z,-.091,3.44,.06,1.54,'#374861')
 }
 // Blue mesh, scaffold rails and exposed rebar at the edge facing the library.
 for(const z of [-4.95,-25.2]){
   part(53,z,-.46,66,1.28,.06,'#20487a');
   for(const y of [-.96,.14])part(53,z,y,66,.052,.085,'#9badb7');
   for(let x=20;x<=86;x+=1.5){
     part(x,z,-.34,.062,1.73,.072,'#7a8184');
     if(!low)part(x+.47,z-.17,-.74,.029,2.68,.029,rust)
   }
 }
 for(const [x,z] of [[27.5,-8.6],[40,-17.8],[47,-13.3],[61,-13],[76,-7.7],[82,-20]]){
   for(let i=0;i<13;i++){
     const shift=i%5*.25;
     part(x+i%3*.17,z+shift,-1.03+Math.floor(i/5)*.14,4.45,.135,.21,i%3?'#af8e5e':'#bda67f',.012*Math.floor(i/5))
   }
 }
 // Container cabins, material shelters and a stair tower against the retaining wall.
 for(const x of [18,25,32,39])cabin(part,x,.38,6.84,2.95);
 for(const z of [-39,-32,-25,-18,-11])cabin(part,5.35,z,3.42,6.63);
 for(const x of [41,53,65,77,88])cabin(part,x,-55.62,8.2,3.36);
 for(const x of [-35,-24,-13,-2])for(const z of [-47,-38]){
   part(x,z,.16,9.5,.34,5,'#928574');
   for(let i=0;i<8;i++)part(x+1.09*(i-3.5),z,.79,1.02,.97,4.53,i%2?'#9f6941':'#ad7a55');
   part(x,z,1.35,9.43,.18,4.91,blue)
 }
 for(const x of [41.5,44.3])for(const z of [-49.5,-46.8])part(x,z,-1.42,.13,9.88,.13,blue);
 for(let i=0;i<4;i++)for(let j=0;j<10;j++){
   const k=i%2?9-j:j;
   part(41.7+k*.262,-47.55-(i%2)*1.24,floor+2.12*i+.21*j,.285,.16,1.23,'#a9bbc1')
 }
 part(42.9,-48.22,3.52,3.48,.29,3.48,blue);
 for(const [x,z] of [[41,-51.66],[66,-19.4],[34,-3.13],[88.84,-42],[11,-50.6]]){
   part(x,z,2.08,.096,4.16,.096,steel);
   part(x,z,4.26,1.04,.6,.24,'#455456');lamp(x,z+.16,4.32,.93)
 }
}
function cabin(part,x,z,w,d){
 part(x,z,1.33,w,2.68,d,'#c8c9c1');part(x,z,2.71,w+.23,.18,d+.2,'#edf0ee');
 part(x,z,2.49,w+.15,.3,d+.16,blue);
 for(const p of [-1,1]){
   part(x+w*.27*p,z+d/2,1.51,w*.25,.99,.086,'#4e6978');
   part(x+w*.49*p,z,1.3,.094,2.62,d+.11,'#687d91')
 }
 part(x,z+d/2,1,.86,2,.087,'#526474')
}

function tower({part,beam,panel,lamp,hitBox},x,z,top,dir,length){
 const c=Math.cos(dir),s=Math.sin(dir);
 const at=(u,v,h)=>[x+u*c-v*s,z+u*s+v*c,h];
 const link=(a,b,size,col=gold)=>beam(at(...a),at(...b),size,col);
 const block=(u,v,h,w,t,d,col)=>part(...at(u,v,h),w,t,d,col,dir);
 const bottom=z<north?0:floor;
 const n=Math.ceil((top-bottom)/2.2),rise=(top-bottom)/n;
 block(0,0,bottom+.29,4.3,.58,4.3,'#b4ac98');
 const legs=[[-.95,-.95],[.95,-.95],[.95,.95],[-.95,.95]];
 for(let i=0;i<4;i++){
   const a=legs[i],b=legs[(i+1)%4];
   link([...a,bottom],[...a,top],.166);
   for(let j=0;j<n;j++){
     const y=bottom+j*rise;
     link([...a,y],[...b,y],.102);
     link([...(j%2?a:b),y],[...(j%2?b:a),y+rise],.116)
   }
 }
 for(const y of [top-5.5,top-3.2,top-.58]){
   block(0,0,y,3.74,.15,3.74,'#858a84');
   for(const side of [-1,1]){
     block(0,side*1.79,y+.92,3.68,.054,.05,steel);
     block(side*1.79,0,y+.92,.054,.05,3.68,steel);
     for(let i=-1;i<=1;i++){
       block(i*1.74,side*1.79,y+.47,.054,.95,.05,steel);
       if(!i)block(side*1.79,0,y+.47,.054,.95,.05,steel)
     }
   }
 }
 block(0,0,top,3.43,1.08,3.43,gold);
 const track=top+.86;
 for(const v of [-.76,.76])link([-9.6,v,track],[length,v,track],.21);
 link([-.6,0,track+1.94],[length,0,track+1.3],.17);
 const steps=Math.ceil(length/2.6);
 const spine=u=>[u,0,track+1.94-u*.64/length];
 for(let i=0;i<steps;i++){
   const a=i*length/steps,b=(i+1)*length/steps;
   for(const v of [-.76,.76]){
     link([a,v,track],spine(a),.091);
     link([a,v,track],spine(b),.113)
   }
   link([a,-.76,track],[a,.76,track],.086)
 }
 for(const side of [-1,1]){
   link([length,.76*side,track],spine(length),.082);
   link([0,0,track+1.96],[-8.4,.75*side,track],.055,steel);
   link([0,0,track+1.96],[-1.3,.75*side,track],.16);
   for(let i=0;i<8;i++)block(-9+i*1.18,.8*side,track+.52,.055,1.05,.055,steel);
   block(-4.62,.8*side,track+1.03,9.27,.044,.055,steel)
 }
 block(-5,0,track-.12,9.6,.25,2.18,gold);
 for(let j=0;j<5;j++){
   const t=-9.08+j*.56;
   block(t,0,track-1,.53,2.9,1.87,'#686f70');
   for(const y of [-.88,-1.97])block(t,0,track+y,.54,.48,1.93,'#e8b13e')
 }
 block(1.29,1.31,track+1.04,1.7,2.1,1.56,light);
 block(1.29,1.31,track+1.22,1.76,1.19,1.61,'#335261');
 block(1.29,1.31,track+.86,1.79,.056,1.68,'#c5d0d1');
 block(1.29,1.31,track+2.12,1.96,.17,1.72,light);
 block(-6.85,0,track+.81,5.6,1.6,2.21,light);
 for(const side of [-1,1]){
   const [u,v]=at(-6.85,1.128*side,0);
   panel(u,v,track+.81,5.45,1.5,'中国建筑','#18548a','#f2f0e6',dir+(side<0?Math.PI:0))
 }
 const hook=length*.47;
 block(hook,0,track-.24,1.64,.49,1.99,gold);
 for(const side of [-1,1])link([hook,side*.62,track],[hook,side*.16,top-9],.046,'#474f4c');
 block(hook,0,top-9,.81,.7,.46,gold);
 block(hook,0,top-9.5,.14,.47,.14,steel);
 for(const side of [-1,1])lamp(...at(1,side*1.23,top-1.1),1.23);
 hitBox(site.id,sitePoint(x,z),az-dir,2.4,top,2.4,top*.5);
 const pos=at((length-9.8)/2,0,track+.7);
 hitBox(site.id,sitePoint(...pos),az-dir,length+9.8,2.27,2,track+.7)
}

function fenceTexture(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
 const g=canvas.getContext('2d');
 g.fillStyle='#225843';g.fillRect(0,0,512,512);
 const rand=prng(544);
 for(let i=0;i<83000;i++){
   g.fillStyle=i%2?'#63894764':'#182d1c70';g.fillRect(rand()*512,rand()*512,1,4)
 }
 for(let i=0;i<512;i+=32){
   g.fillStyle='#2b705b';g.fillRect(i,0,3,512);
   g.fillStyle='#184e40';g.fillRect(i+3,0,2,512)
 }
 const shade=g.createLinearGradient(0,0,0,512);
 shade.addColorStop(0,'#031f2930');shade.addColorStop(.26,'#62927c0a');shade.addColorStop(1,'#00101c59');
 g.fillStyle=shade;g.fillRect(0,0,512,512);
 g.fillStyle='#263435';g.fillRect(0,424,512,88);
 for(let i=-64;i<524;i+=64){
   g.fillStyle='#edb94c';g.beginPath();g.moveTo(i+28,424);g.lineTo(i+60,424);
   g.lineTo(i+32,512);g.lineTo(i,512);g.fill()
 }
 for(const y of [12,408])for(let x=10;x<512;x+=64){
   g.fillStyle='#a9b9a4';g.fillRect(x,y,3,3)
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.RepeatWrapping;tex.anisotropy=4;
 return tex
}
function hoardings({part,beam,panel,lamp,hitBox,group}){
 const material=new T.MeshLambertMaterial({map:fenceTexture(),side:T.DoubleSide,emissive:'#235e4c',emissiveIntensity:0});
 const verts=[],uv=[],tri=[];
 const H=barrierHeight;
 const path=siteOutline;
 for(let i=1;i<path.length;i++){
   const [x,z]=path[i-1],[u,v]=path[i],dx=u-x,dz=v-z,len=Math.hypot(dx,dz),t=Math.atan2(dz,dx);
   const px=(x+u)/2,pz=(z+v)/2;
   const green=i>=2;
   const span=Math.ceil(len/2.96);
   if(green){
     const start=verts.length/3;
     verts.push(x,0,z,u,0,v,u,H,v,x,H,z);
     uv.push(0,0,span,0,span,1,0,1);tri.push(start,start+1,start+2,start,start+2,start+3)
   }else{
     part(px,pz,H/2,len,H,.11,'#bbc4c7',t);
     part(px,pz,H-.25,len,.46,.17,'#1e5d8d',t);
     part(px,pz,.16,len,.32,.19,'#435867',t)
   }
   part(px,pz,H+.012,len+.12,.09,.194,green?'#315c4e':'#235775',t);
   for(let j=0;j<=span;j++){
     const a=x+dx*j/span,b=z+dz*j/span;
     part(a,b,H/2,.11,H+.07,.13,green?'#17483c':'#637887',t);
     if(!green&&j%5===3)part(a,b,1.25,.71,2.55,.23,'#2b6290',t);
     if(green&&j%4===2){
       part(a,b,H+.09,.28,.18,.24,'#293c3e',t);
       lamp(a,b,H+.11,.26)
     }
   }
   if(path===siteOutline)hitBox('C01',sitePoint(px,pz),az-t,len,H,.19,H/2)
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(tri);geo.computeVertexNormals();
 const wall=new T.Mesh(geo,material);wall.castShadow=wall.receiveShadow=true;group.add(wall);
 // Back of the hoarding and the lamp seen from the tunnel mouth.
 part(14.18,-.21,1.28,.09,2.54,4.72,'#b3b9b9');
 for(let i=0;i<8;i++)part(14.11,-2.55+i*.66,1.27,.061,2.48,.035,'#8d9296');
 for(const y of [.38,1.31,2.17])part(14.10,-.21,y,.07,.063,4.72,'#717a7c');
 panel(14.04,-.2,1.64,1.14,.38,'施工区域','#fff','#2679b3',Math.PI/2);
 panel(14.04,-.2,1.29,1.14,.34,'禁止入内','#fff','#2679b3',Math.PI/2);
 lamp(13.94,-.2,2.19,.39);
 // The right-hand corrugated screen hides the parking area. The hoarding
 // behind the bamboo on the left belongs to the construction parcel.
 const length=32.87;
 const screen=new T.Mesh(new T.PlaneGeometry(length,H),new T.MeshPhongMaterial({
   color:'#406557',specular:'#637768',shininess:32,side:T.DoubleSide
 }));
 screen.position.set(11.16,H/2,1.53+length/2);screen.rotation.y=Math.PI/2;
 screen.receiveShadow=screen.castShadow=true;group.add(screen);
 for(let i=0;i<94;i++){
   const z=1.53+.35*(i+.5);
   part(11.19,z,H/2,.038,H,.029,'#203e34');
   part(11.21,z,.21,.072,.422,.35,'#222721');
   beam([11.26,z-.085,.063],[11.26,z+.088,.376],.108,'#ebbc45')
 }
 for(const y of [.424,H])part(11.215,17.96,y,.084,.075,length,'#979c8d');
 for(const side of [-1,1]){
   part(12.76+side*.79,34.4,1.31,1.58,2.59,.09,'#355644');
   for(const y of [.06,2.57])part(12.76+side*.79,34.32,y,1.62,.07,.068,'#859487')
 }
 panel(12.71,34.31,1.54,1.08,.46,'施工区域','#fff','#28699a',Math.PI);
 return night=>{material.emissiveIntensity=night*.42}
}

function parking({part,lamp,group}){
 const [x,z,u,v]=site.parking;
 part((x+u)/2,(z+v)/2,.019,u-x,.038,v-z,'#62696a');
 const [a,b,c,d]=site.annex,cx=(a+c)/2,cz=(b+d)/2;
 part(cx,cz,2.1,c-a,4.2,d-b,'#c4b7a1');
 part(cx,cz,4.23,c-a+.37,.18,d-b+.5,'#918c81');
 part(cx,cz,.29,c-a+.08,.58,d-b+.05,'#838179');
 for(let i=0;i<4;i++){
   const t=6.23+i*3.68;
   part(c,t,1.95,.13,1.61,1.95,'#eee9d8');
   part(c+.08,t,1.95,.09,1.45,1.81,'#394e54');
   for(const y of [1.38,2.38])part(c+.13,t,y,.075,.055,1.8,'#bcbcaa');
   for(const e of [-.51,0,.51])part(c+.13,t+e,1.95,.065,1.5,.06,'#c5c3b1');
   part(c,t+1.56,3.18,.56,.58,.88,'#dbd5c7')
 }
 for(const z of [2.42,5.86,9.43,12.98,16.53,19.85,21.22,24.82])part(3.85,z,.052,5.58,.022,.08,'#e4dbbd');
 part(6.66,11.17,.051,.102,.023,17.38,'#eac450');
 const wheels=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,16),
    new T.MeshLambertMaterial(),site.cars.length*8);
 const wheel=new T.Object3D(),tint=new T.Color();
 let j=0;
 for(const [i,[x,z]] of site.cars.entries()){
   const col=['#ece9dd','#1e3558','#e4e4da'][i%3],suv=i===2;
   const glass='#263e4b',h=suv?1.58:1.39,rear=suv?-1.48:-1.08;
   part(x,z,.505,4.46,.54,1.85,col);
   part(x,z,.82,4.31,.18,1.82,col);
   part(x+(rear+.61)/2,z,(h+.88)/2,.61-rear,h-.88,1.66,glass);
   part(x+(rear+.61)/2,z,h,.77-rear,.085,1.69,col);
   for(const [start,end] of [[rear,suv?-1.84:-1.81],[.61,1.33]]){
     const y=(h+.882)/2,angle=Math.atan((.882-h)/(end-start)),len=Math.hypot(h-.882,end-start);
     part(x+(start+end)/2,z,y,len,.079,1.71,glass,0,angle);
     for(const s of [-1,1])part(x+(start+end)/2,z+.837*s,y,len+.02,.09,.064,col,0,angle)
   }
   part(x-.26,z,h+.047,.88,.018,1.31,i===0?col:glass);
   part(x+2.238,z,.67,.066,.22,.81,'#213039');
   for(const sign of [-1,1]){
     part(x-.18,z+.82*sign,(.9+h)/2,.075,h-.89,.06,col);
     part(x,z+.931*sign,.28,2.23,.08,.039,'#3a4242');
     part(x+.94,z+.925*sign,1.03,.15,.12,.24,col);
     part(x+2.234,z+.60*sign,.66,.046,.17,.51,'#fbf1c6');
     part(x-2.233,z+.62*sign,.66,.04,.18,.48,'#922f28');
     for(const axle of [-1.41,1.38])for(const hub of [false,true]){
       const size=hub?.197:.325;
       wheel.position.set(x+axle,.346,z+(hub?.977:.86)*sign);
       wheel.rotation.x=Math.PI/2;wheel.scale.set(size,hub?.018:.221,size);wheel.updateMatrix();
       wheels.setMatrixAt(j,wheel.matrix);wheels.setColorAt(j++,tint.set(hub?'#a5abae':'#1a2022'))
     }
   }
   part(x+2.24,z,.42,.06,.19,.59,'#244569')
 }
 wheels.castShadow=true;group.add(wheels);
 for(const z of [3.2,15.4]){
   part(10.81,z,1.48,.063,2.96,.066,steel);lamp(10.81,z,2.94,.46)
 }
}
function pavements({part,panel,beam,lamp,group,low,reflection}){
 pavement(group,'asphalt',-.68,-2.64,14.21,1.65);
 pavement(group,'terracotta',11.04,1.46,14.29,28.6,.049);
 for(const span of apronPaving)pavement(group,'concrete',...span);
 pavement(group,'slabs',...rearFlags,.049);
 // Light flags against the green hoarding, with a grey edge band
 // flush with the bypass. No second surface under the band.
 const [start,wall,end,edge]=bikePad,band=.31;
 pavement(group,'slabs',start,wall,end,edge-band,.043);
 part((start+end)/2,edge-band/2,.027,end-start,.032,band,'#757571');
 const [lx,lz,ly]=bikePadLamp;
 part(lx,wall+.092,ly-.156,.122,.498,.108,'#364946');
 part(lx,(wall+lz)/2,ly+.067,.084,.08,lz-wall,'#3e5a51');
 part(lx,lz-.063,ly,.436,.182,.157,'#354843');
 part(lx,lz+.054,ly-.039,.375,.149,.081,'#fffff7');
 pavement(group,'slabs',68.24,33.99,72.12,56.52,.059);
 pavement(group,'concrete',96.35,27.7,105.69,36.4,.037);
 for(const z of [29.97,34.38]){
   const x=14.51;
   part(x,z,1.12,.64,2.24,.66,'#939483');
   for(let i=0;i<9;i++)part(x,z,.127+i*.252,.651,.244,.676,['#899283','#9ba28c','#7e8377'][i%3]);
   part(x,z,2.29,.71,.114,.701,'#686e61')
 }
 for(let i=0;i<18;i++)part(11.32+i*.044,33.95,.05,.019,.017,1.09,'#535455');
 const [x,z]=lanePost;
 part(x,z,1.1,.063,2.2,.063,'#b05028');
 const mirror=new T.Mesh(new T.CylinderGeometry(.47,.47,.1,28),new T.MeshLambertMaterial({color:'#d6512b'}));
 mirror.rotation.x=Math.PI/2;mirror.position.set(x-.29,2.05,z-.4);group.add(mirror);
 const silver=new T.Mesh(new T.SphereGeometry(.398,24,14),new T.MeshPhongMaterial({color:'#b5c9b7',specular:'#ffffff',shininess:30,envMap:reflection,combine:T.MixOperation,reflectivity:.73}));
 silver.layers.set(1);
 silver.position.set(x-.29,2.05,z-.46);silver.scale.z=.27;group.add(silver);
 beam([x-.29,z-.4,2.05],[x,z-.06,2.06],.065,'#6c7777');
 part(14.1,30.13,.57,.061,1.17,.065,'#434b4c');
 panel(14.07,30.06,1.1,.46,.35,'P','#fff','#185485',Math.PI);
 part(11.197,28.61,2.674,.068,.559,.073,'#5b6b64');
 part(11.305,28.61,2.921,.23,.079,.074,'#58645f');
 lamp(11.4,28.61,2.92,.37);
 bamboo(group,part,beam,low);
 // The long arm lights the gate and the short one lights the return.
 for(const [x,z,h] of alleyLamps){
   const base=10.62+(z<35?.67:0);
   part(base,z,h/2,.071,h,.076,'#6a756f');
   part((x+base)/2,z,h+.088,x-base+.093,.082,.075,'#7b8785');
   part(x,z,h+.068,.441,.079,.289,'#949d95');
   part(x,z,h,.394,.058,.262,'#fffbe8')
 }
}

function bamboo(group,part,beam,low){
 const rng=prng(1359),o=new T.Object3D(),v=new T.Color(),n=low?5200:8700,extra=low?1037:1935;
 // Three curved, folded blades per spray; the ridge catches the sunlight.
 const pos=[],idx=[];
 for(let j=-1;j<=1;j++){
   const k=pos.length/3;
   pos.push(-.65,0,0,.28,.17+j*.5,.64,.25,.52+j*.5,0,.28,.17+j*.5,-.64,.96,-.83+j*.73,0);
   idx.push(k,k+1,k+2,k,k+2,k+3,k+1,k+4,k+2,k+2,k+4,k+3)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
 const leaves=new T.InstancedMesh(g,new T.MeshLambertMaterial({side:T.DoubleSide}),n+extra);
 for(const axis of [0,1]){
   const size=axis?28.1:11.06,count=Math.ceil(size/.2);
   const at=(s,d=0)=>axis?[14.04+d*.42,1.54+s]:[s,1.6+d];
   const [x,z]=at(size/2,.37);
   part(x,z,.315,axis?.14:size,.61,axis?size:.81,'#7c8071');
   part(x,z,.64,axis?.15:size,.09,axis?size:.87,'#afb0a3');
   for(let i=0;i<count;i++){
     const base=at(i*size/count,.16+.54*rng()),tip=at(i*size/count+rng()*.43,.06+.76*rng());
     beam([...base,.6],[...tip,2.64+1.8*rng()],.034,'#64622c')
   }
 }
 for(let i=0;i<n;i++){
   const axis=i%7<5,d=rng()*.82-.31,s=.13+rng()*(axis?27.6:10.63);
   o.position.set(axis?13.99+d:s,.8+Math.pow(rng(),.81)*(2.83+.67*Math.sin(s)+rng()),axis?1.54+s:1.6+d);
   o.rotation.set((rng()-.5)*1.3,rng()*6.28,(rng()-.5)*1.9);
   const k=(low?1.4:1)*(.7+rng()*.61);
   o.scale.set(.308*k,.097*k,.053*k);o.updateMatrix();leaves.setMatrixAt(i,o.matrix);
   leaves.setColorAt(i,v.set(['#40592c','#506329','#273f1f','#465129','#576b39'][i%5]).multiplyScalar(.62+o.position.y*.13))
 }
 // A third, shorter bed faces the washroom window across the flags.
 // The bamboo turns back at the pale gatepost and starts below the
 // site light. Reuse the tunnel canopy's geometry and draw call.
 const [x0,z0,x1,z1]=bambooBed,mid=(x0+x1)*.5,d=(z0+z1)/2,run=z1-z0;
 part(mid,d,.252,x1-x0,.411,run,'#878b7f');
 part(mid,d,.47,x1-x0+.032,.091,run+.021,'#acada2');
 part(mid,d,.526,x1-x0-.115,.04,run-.114,'#504839');
 const stems=[];
 for(let i=0;i<61;i++){
   const z=z0+.155+(run-.419)*i/60,x=mid+(rng()-.5)*.365;
   const h=2.32+rng()*.977,dx=(rng()-.496)*.264,dz=(rng()-.52)*.215;
   stems.push([x,z,h,dx,dz]);
   beam([x,z,.526],[x+dx,z+dz,h],.027,i%2?'#555e2c':'#687343');
   if(i%3===0)beam([x+dx*.47,z+dz*.47,h*.5+.255],[x+dx+.297,z+dz-.15,h-.434],.017,'#5d6b38')
 }
 for(let i=n;i<n+extra;i++){
   const [x,z,h,dx,dz]=stems[i%stems.length];
   const t=.05+.994*Math.pow(rng(),.79),a=rng()*Math.PI*2;
   const r=.145+rng()*.285,drift=.07+.25*t;
   o.position.set(x+t*dx+r*.613*Math.cos(a),.574+t*(h-.43)+.217*Math.sin(1.82*a),
     z+t*dz+r*.73*Math.sin(a));
   o.rotation.set((rng()-.5)*1.22,a,-.51+rng()*.789);
   const f=(low?1.21:1)*(.764+rng()*.648);
   o.scale.set((.252+drift*.14)*f,.073*f,.065*f);o.updateMatrix();leaves.setMatrixAt(i,o.matrix);
   leaves.setColorAt(i,v.set(['#344222','#627635','#2e4620','#536837','#436330'][i%5]).multiplyScalar(.723+.281*t))
 }
 leaves.castShadow=leaves.receiveShadow=true;group.add(leaves)
}
