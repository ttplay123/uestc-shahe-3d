import * as T from 'three';
import {viewMaterial} from './view-material.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {inflateSync} from 'three/examples/jsm/libs/fflate.module.js';
import {bicycleBytes} from './bundles.js';
import {tyreLift} from './ground-contact.js';
import {racks,parking,fleetColors} from './bike-parking.js';

// The simple mesh is both the distance LOD and an immediately rideable
// fallback on slow connections. Both rigs use identical metre-scale pivots.
function proxy(){
 const group=new T.Group(),v=(x,y,z)=>new T.Vector3(x,y,z);
 function pivot(name,parent,x=0,y=0,z=0){
   const o=new T.Group();o.name=name;o.position.set(x,y,z);parent.add(o);return o
 }
 const frame=pivot('Frame',group),fork=pivot('Fork',frame,0,.776,.416);
 const gold=0xffba08,dark=0x252b37,metal=0x88949d;
 function add(parent,geo,p,color){
   const attr=new T.BufferAttribute(new Float32Array(geo.attributes.position.count*3),3),c=new T.Color(color);
   for(let i=0;i<attr.count;i++)attr.setXYZ(i,c.r,c.g,c.b);
   geo.setAttribute('color',attr);
   geo.translate(...p);
   parent.add(new T.Mesh(geo))
 }
 function bar(parent,a,b,r,color){
   const p=v(...a),q=v(...b),d=q.clone().sub(p);
   const g=new T.BoxGeometry(r,d.length(),r);
   g.applyQuaternion(new T.Quaternion().setFromUnitVectors(v(0,1,0),d.normalize()));
   add(parent,g,p.lerp(q,.5),color)
 }
 function box(o,p,size,c){add(o,new T.BoxGeometry(...size),p,c)}
 for(const [name,o,y,z] of [['FrontWheel',fork,-.44,.123],['RearWheel',frame,.336,-.519]]){
   const wheel=pivot(name,o,0,y,z);
   add(wheel,new T.TorusGeometry(.308,.028,4,18).rotateY(Math.PI/2),[0,0,0],dark);
   for(let i=0;i<4;i++){
     const t=Math.PI*i/4,y=Math.cos(t)*.29,z=Math.sin(t)*.29;
     bar(wheel,[0,-y,-z],[0,y,z],.008,metal)
   }
   box(wheel,[0,0,0],[.113,.076,.076],metal);
   box(wheel,[0,.23,0],[.02,.027,.091],gold)
 }
 const bb=[0,.307,-.042];
 bar(frame,bb,[0,.84,-.18],.052,gold);bar(frame,bb,[0,.336,-.519],.039,dark);
 bar(frame,[0,.336,-.519],[0,.69,-.138],.028,gold);
 bar(frame,bb,[0,.398,.16],.08,gold);bar(frame,[0,.398,.16],[0,.768,.423],.079,gold);
 bar(fork,[0,-.44,.123],[0,.105,-.026],.042,gold);
 bar(fork,[0,.104,-.026],[0,.289,-.087],.03,metal);
 bar(fork,[-.29,.289,-.102],[.29,.289,-.102],.037,dark);
 box(frame,[0,.824,-.158],[.159,.055,.26],dark);
 box(fork,[0,.094,.182],[.31,.194,.25],dark);
 box(fork,[0,.201,.182],[.353,.025,.296],gold);
 const crank=pivot('Crank',frame,...bb);
 for(const [s,name] of [[1,'PedalL'],[-1,'PedalR']]){
   const pedal=pivot(name,crank,s*.148,s*.16,0);
   box(pedal,[0,0,0],[.115,.024,.082],dark);
   box(crank,[s*.093,s*.08,0],[.022,.16,.019],metal)
 }
 const kick=pivot('Kick',frame,.057,.316,-.418);
 bar(kick,[0,0,0],[.123,-.302,-.171],.016,dark);
 return group
}

// Flatten a posed hierarchy into one indexed instance template. Meshopt
// may leave normalized, interleaved or padded (RGBA) attributes.
function flatten(root){
 const pos=[],norm=[],colors=[],index=[],v=new T.Vector3(),m=new T.Matrix3();
 root.updateWorldMatrix(true,true);
 root.traverse(o=>{
   if(!o.isMesh)return;
   const {position:p,normal:n,color:c}=o.geometry.attributes,idx=o.geometry.index;
   const offset=pos.length/3;
   m.getNormalMatrix(o.matrixWorld);
   for(let i=0;i<p.count;i++){
     v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);pos.push(v.x,v.y,v.z);
     v.fromBufferAttribute(n,i).applyMatrix3(m);norm.push(v.x,v.y,v.z);
     colors.push(c.getX(i),c.getY(i),c.getZ(i))
   }
   for(let i=0;i<(idx?.count??p.count);i++)index.push(offset+(idx?idx.getX(i):i))
 });
 const g=new T.BufferGeometry();
 for(const [key,data] of [['position',pos],['normal',norm],['color',colors]])
   g.setAttribute(key,new T.Float32BufferAttribute(data,3));
 g.setIndex(index);g.computeBoundingSphere();return g
}
function enamel(tint){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.46,metalness:.13});
 m.onBeforeCompile=s=>{
   s.uniforms.paintTone={value:tint};
   s.vertexShader='uniform vec3 paintTone;\n'+s.vertexShader.replace('#include <color_vertex>',`
     vColor = color;
     if(color.r>.965 && color.g>.432 && color.g<.54 && color.b<.02){
       #ifdef USE_INSTANCING_COLOR
         vColor.rgb=instanceColor.rgb;
       #else
         vColor.rgb=paintTone;
       #endif
     }
   `);
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
     'outgoingLight+=diffuseColor.rgb*.087;\n#include <opaque_fragment>')
 };
 return m
}
function rig(root,material){
 const get=n=>root.getObjectByName(n),front=get('FrontWheel'),rear=get('RearWheel');
 const crank=get('Crank'),left=get('PedalL'),right=get('PedalR'),fork=get('Fork'),kick=get('Kick');
 root.traverse(o=>{
   if(o.isMesh){o.material=material;o.frustumCulled=false}
 });
 return {root,pose({phase,wheel,steer,lean,grade,kickUp}){
   root.rotation.z=lean;
   root.rotation.x=-grade;
   fork.rotation.y=-steer;
   rear.rotation.x=front.rotation.x=wheel;
   crank.rotation.x=phase;
   left.rotation.x=right.rotation.x=-phase;
   kick.rotation.set(1.03*kickUp,.304*kickUp,0,'YXZ')
 }}
}

function contact(){
 const mat=viewMaterial({transparent:true,depthWrite:false,
   vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 v;void main(){
     float wide=1.-smoothstep(.0,.5,length(v));
     float tireContact=1.-smoothstep(.0,.089,length(vec2(v.x*.63,abs(v.y)-.245)));
     gl_FragColor=vec4(.065,.06,.047,.33*wide+.46*tireContact);
   }`});
 return new T.InstancedMesh(new T.PlaneGeometry(1.06,2.16).rotateX(-Math.PI/2),mat,racks.length+1)
}

export function bicycleScene(scene,low,dirty){
 const tint=new T.Color(fleetColors[0]),mat=enamel(tint),src=proxy();
 const maxDetail=low?6:13;
 const root=new T.Group(),dark=contact(),dummy=new T.Object3D();
 let live=rig(src,mat),near,revision=-1,loadStarted=false;
 const far=new T.InstancedMesh(flatten(src),mat,racks.length);
 // Register the paint attribute before the first render. Some start
 // views have no bikes in range. Changing the shader on reaching a rack
 // would otherwise cause a synchronous link halfway through a flight.
 far.setColorAt(0,tint);
 far.frustumCulled=dark.frustumCulled=false;
 root.name='CampusBicycle';root.add(src);root.visible=false;
 scene.add(root,far,dark);
 const colors=fleetColors.map(c=>new T.Color(c));
 const last=new T.Vector3(Infinity,0,0);
 const list=racks.map(b=>{
   const c=Math.cos(b.az),s=Math.sin(b.az);
   const at=d=>b.lift?.042+b.lift:tyreLift(b.p[0]+c*d,b.p[1]+s*d,c,s);
   const a=at(.539),z=at(-.519);
   return {b,d:Infinity,detail:false,y:.007+(.519*a+.539*z)/1.058,grade:Math.atan2(a-z,1.058)}
 });
 const update=(camera,ride)=>{
   if(!loadStarted){
     loadStarted=true;
     setTimeout(load,0)
   }
   const cam=camera.position;
   if(revision!==parking.revision||cam.distanceToSquared(last)>.48**2){
     last.copy(cam);revision=parking.revision;
     const close=[];
     for(const item of list){
       const {b}=item;
       item.d=(b.p[0]-cam.x)**2+(b.p[1]+cam.z)**2+(cam.y-.75)**2;
       if(!b.away&&near&&item.d<(item.detail?17:14)**2)close.push(item);
       item.detail=false
     }
     close.sort((a,b)=>a.d-b.d);
     for(let i=0;i<Math.min(close.length,maxDetail);i++)close[i].detail=true;
     far.count=dark.count=0;
     if(near)near.count=0;
     for(const {b,d,detail,y,grade} of list){
       if(b.away||d>(low?68:105)**2)continue;
       const mesh=detail?near:far;
       dummy.position.set(b.p[0],y,-b.p[1]);
       dummy.rotation.set(-grade,Math.PI/2+b.az,0,'YXZ');
       dummy.updateMatrix();
       mesh.setMatrixAt(mesh.count,dummy.matrix);mesh.setColorAt(mesh.count++,colors[b.type]);
       dummy.position.y+=.017;dummy.updateMatrix();dark.setMatrixAt(dark.count++,dummy.matrix)
     }
     for(const mesh of [near,far,dark]){
       if(!mesh)continue;
       mesh.instanceMatrix.needsUpdate=true;
       if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
     }
   }
   const b=ride||parking.parked;
   root.visible=!!b;
   if(!b)return;
   tint.copy(colors[b.type]);
   const q=ride?b.bikePoint:b.p;
   root.position.set(q[0],b.height,-q[1]);
   root.rotation.y=ride?Math.PI-b.yaw:Math.PI/2+b.az;
   live.pose(ride||{phase:b.phase,wheel:0,lean:-.05,grade:b.grade||0,steer:.055,kickUp:0});
   shadow.position.copy(root.position);shadow.position.y+=.017;
   shadow.rotation.set(-b.grade||0,root.rotation.y,0,'YXZ')
 };
 // The moving footprint does not invalidate the stationary instance buffers.
 const shadow=new T.InstancedMesh(dark.geometry,dark.material,1);
 shadow.frustumCulled=false;shadow.setMatrixAt(0,new T.Matrix4());scene.add(shadow);
 async function load(){
   try{
     const bytes=inflateSync(await bicycleBytes());
     const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer,'');
     const mesh=gltf.scene;
     near=new T.InstancedMesh(flatten(mesh),mat,maxDetail);near.setColorAt(0,tint);near.frustumCulled=false;
     scene.add(near);root.remove(src);root.add(mesh);
     src.traverse(o=>{if(o.isMesh)o.geometry.dispose()});
     live=rig(mesh,mat);revision=-1;dirty()
   }catch(error){
     console.warn('使用轻量单车模型',error);
     window.addEventListener('online',load,{once:true})
   }
 }
 return (camera,ride)=>{
   update(camera,ride);
   shadow.visible=root.visible
 }
}
