import {insideLibrary} from './library-plan.js';
import {teachingLayer} from './teaching-view.js';
import {viewMaterial} from './view-material.js';
import * as T from 'three'
import {rider} from './rider.js'
import {seatedPose} from './seated-pose.js'
import {locomotion} from './locomotion.js'
import {groundLevel,footLevel} from './walking.js'
import {shopLayer} from './market-view.js'
import {dormRenderLayer} from './xin3-kit.js'
import {insideMarket} from './market-plan.js'
import {xin} from './places.js'
import {insideDorm} from './xin3-plan.js'
import {inFood} from './food-plan.js'
import {inArcade} from './stand-plan.js'
import {inHall} from './hall.js'
import {inGui} from './gui.js'
import {studentBytes} from './bundles.js'
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import {inflateSync} from 'three/examples/jsm/libs/fflate.module.js'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'

export async function readStudent(){
 const bytes=inflateSync(await studentBytes())
 const parsed=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer,'')
 const root=parsed.scene
 const mixer=new T.AnimationMixer(root)
 const actions=Object.fromEntries(parsed.animations.map(clip=>[clip.name,mixer.clipAction(clip)]))
 root.traverse(m=>{
  if(!m.isMesh)return
  m.frustumCulled=false
  const mat=m.material
  if(mat.name==='Locks'||mat.name==='Fringe'){mat.roughness=.73;mat.specularIntensity=.21}
  if(mat.name==='Face'){mat.roughness=.59;mat.specularIntensity=.22}
  if(mat.map)mat.map.anisotropy=4
 })
 mixer.update(0)
 return {root,mixer,actions}
}


const wrap=r=>Math.atan2(Math.sin(r),Math.cos(r))
export function student(scene,actor){
 const {root:visual,actions,mixer}=actor
 const avatar=new T.Group()
 avatar.name='ShaheStudent'
 scene.add(avatar)
 avatar.add(visual);visual.rotation.y=Math.PI
 const soft={value:.04},visibility={value:1},onBoard={value:false}
 const shadow=new T.Mesh(new T.PlaneGeometry(.88,.65),viewMaterial({
   uniforms:{visibility},transparent:true,depthWrite:false, vertexShader:'varying vec2 v; void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform float visibility;varying vec2 v;void main(){gl_FragColor=vec4(.024,.019,.012,visibility*.4*(1.-smoothstep(.03,.5,length(v))));}'
 }))
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.011;avatar.add(shadow)
 const hemi=scene.children.find(l=>l.isHemisphereLight)
 visual.traverse(x=>{
   if(!x.isMesh)return
   x.frustumCulled=false
   x.castShadow=false;x.receiveShadow=false
   // Soft bounced light keeps the student readable without brightening the campus.
   x.material.onBeforeCompile=(s)=>{
    s.uniforms.shadeLift=soft
    s.uniforms.studentVisibility=visibility
    s.uniforms.onBoard=onBoard
    // In the saddle render the actual animated hands, sleeves and legs.
    // Mask the face and upper jacket in bind space, independent of lean.
    s.vertexShader='varying float rideClip;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      rideClip=max(.985-position.y,min(abs(position.x)-.14,1.275-position.y));
      #include <begin_vertex>
    `)
    // An identical fixed coverage mask on every part preserves opaque
    // depth ordering. Alpha blending would reveal eyeballs through skin.
    s.fragmentShader='varying float rideClip;uniform bool onBoard;uniform float shadeLift, studentVisibility;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     if(onBoard && rideClip < 0.)discard;
     if(studentVisibility < 1.0){
       float threshold = fract(52.982 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056,.00583715))));
       if(threshold >= studentVisibility)discard;
     }
     outgoingLight += diffuseColor.rgb * shadeLift;
     #include <opaque_fragment>
    `)
   }
 })
 avatar.traverse(x=>{x.layers.enable(shopLayer);x.layers.enable(dormRenderLayer);x.layers.enable(teachingLayer);x.layers.enable(5)})
 avatar.visible=false
 const pedal=rider(visual),sit=seatedPose(visual),drive=locomotion(actor)
 let facing=0,age=0,low=0,previous=null,finalH=0,timer=0,lastNight=null
 const disable=()=>{
   avatar.visible=false;previous=null;clearTimeout(timer)
   if(document.body.dataset.figure!=='hidden')document.body.dataset.figure='hidden'
 }
 const pose=({point,height,yaw,distance,dt,running,visible,coverage=1,motor,redraw,continuous,stance,bike,seated,pov=false})=>{
   if(!visible){disable();return false}
   const reset=!previous||!avatar.visible||distance>1.8||Math.hypot(point[0]-previous[0],point[1]-previous[1])>1.8
   if(reset){facing=yaw;low=height;drive.reset(yaw);finalH=height;age=0}
   avatar.visible=true
   // Keep animating while occluded; making room for the camera must not
   // restart the gait or reset the stairs when the avatar returns.
   onBoard.value=pov
   visibility.value=coverage
   visual.visible=shadow.visible=coverage>0
   let h=reset?0:Math.min(.1,Math.max(0,dt))
   const vel=h>1e-6?distance/h:0
   const speed=bike||vel<.016?0:seated?Math.min(vel,1.58):vel
   const aim=seated?seated.yaw:bike?bike.yaw:motor?.yaw??yaw
   if(bike||seated||motor?.keyed)facing=aim
   else facing+=wrap(aim-facing)*(1-Math.exp(-h*31))
   if(Math.abs(wrap(aim-facing))<.003)facing=aim
   const step=seated?height:groundLevel(point)
   let slope=null
   const onStep=Math.abs(height-step)>.005||Math.abs(finalH-height)>.011
   if(onStep&&speed>.01)age=.31
   else age=Math.max(0,age-h)
   if(age>0&&!seated){
     // Keep the torso on the smooth grade. Each ankle can use a different tread.
     const c=Math.cos(facing),s=Math.sin(facing)
     slope=(lx,lz)=>{
       const probe=[point[0]+lz*s-lx*c,point[1]+lz*c+lx*s]
       if(point.length>2)probe.push(point[2])
       const value=footLevel(probe)-low
       return Number.isFinite(value)&&Math.abs(value)<.275?value:0
     }
   }
   // When stopping on stairs, settle onto the tread under the heels.
   // The lens remains on the smooth grade and idle no longer needs full FPS.
   const target=height+(step-height)*Math.min(1,speed/.40)
   low=Math.abs(target-low)>.39?target:low+(target-low)*(1-Math.exp(-h*34))
   if(Math.abs(target-low)<.0008)low=target
   avatar.position.set(point[0],seated?height:bike?bike.height:low+stance.lift,-point[1]);avatar.rotation.y=-facing
   shadow.position.y=height-low-stance.lift+.0105
   shadow.scale.setScalar(1-.18*stance.air)
   if(bike||seated&&seated.t>.16)shadow.visible=false
   finalH=height
   const state=drive.update({x:point[0],y:point[1],speed,yaw:facing,dt:h,reverse:motor?.reverse,lead:motor?.lead||0,slope,stance})
   if(bike)pedal(bike)
   else if(seated)sit(seated)
   previous=point
   const night=hemi?.intensity<.91
   const inside=step<-.73||insideDorm(point)||insideLibrary(point)||inFood(point)||inArcade(point)||inHall(point)||inGui(point)||point[0]<-297&&point[0]>-351&&insideMarket(...xin.store.local(point))
   // Ease the bounce at a threshold. A one-frame change is especially
   // visible in the dark when walking back and forth across a doorway.
   const bounce=night?(inside?.64:.33):inside?.15:.041
   soft.value=reset||night!==lastNight?bounce:bounce+(soft.value-bounce)*Math.exp(-h*10)
   if(Math.abs(soft.value-bounce)<.001)soft.value=bounce
   lastNight=night
   const desc=seated?(seated.walking?'walk':seated.t>0?'sit':'idle'):bike?'cycle':stance.jumping?'jump':stance.crouched?'crouch':speed?(running?'jog':'walk'):'idle'
   if(document.body.dataset.figure!==desc)document.body.dataset.figure=desc
   const moving=!!(soft.value!==bounce||stance.changing||state.settling||speed||Math.abs(low-target)>.001||Math.abs(wrap(aim-facing))>.002||age>0)
   // Render idle breathing at a lower rate. Never drive autonomous movement on a hidden tab.
   if(!moving&&continuous&&redraw&&!document.querySelector('dialog[open]')&&document.visibilityState==='visible'){
     clearTimeout(timer)
     timer=setTimeout(()=>{if(avatar.visible&&document.visibilityState==='visible')redraw()},64)
   }
   return moving
 }
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&avatar.visible)window.dispatchEvent(new Event('resize'))})
 return {pose,hide:disable}
}
