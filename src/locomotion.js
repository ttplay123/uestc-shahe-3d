import * as T from 'three'
import {clamp,angle,smooth,SPRINT,RUN} from './motor.js'
const lerp=T.MathUtils.lerp, damping=(rate,dt)=>1-Math.exp(-dt*rate)
const v=()=>new T.Vector3(),q=()=>new T.Quaternion()
const place=(target,parent,offset,quat)=>target.copy(offset).applyQuaternion(quat).add(parent)
// Transfer a desired ankle position to the two leg rotations while preserving
// the original pole of the recorded knee and the shoe's world orientation.
// Cache the two-bone support points once; no scene traversal or mesh rebuild during play.
function soleSensor(root,shoe,toe){
 const points=[],seen=new Set(),u=v()
 root.traverse(m=>{
  if(!m.isSkinnedMesh)return
  const sk=m.skeleton,foot=sk.bones.indexOf(shoe),end=sk.bones.indexOf(toe)
  if(foot<0||end<0)return
  const {position,skinIndex,skinWeight}=m.geometry.attributes
  for(let i=0;i<position.count;i++){
   if(position.getY(i)>.027)continue
   let a=0,b=0
   for(let j=0;j<4;j++){
    const k=skinIndex.getComponent(i,j)
    if(k===foot)a+=skinWeight.getComponent(i,j)
    if(k===end)b+=skinWeight.getComponent(i,j)
   }
   if(a+b<.999)continue
   const p=v().fromBufferAttribute(position,i)
   const hash=p.toArray().map(c=>Math.round(c*100000)).join('/')
   if(seen.has(hash))continue
   seen.add(hash)
   const pivot=p.clone().applyMatrix4(sk.boneInverses[foot]).multiplyScalar(a).addScaledVector(toe.position,b)
   const tip=p.applyMatrix4(sk.boneInverses[end]).multiplyScalar(b)
   points.push({pivot,tip,p:v()})
  }
 })
 let prior=null
 const low=v(),was=v(),dir=v(),d=q()
 function sample(rot){
   let bottom=null
    dir.set(0,1,0).applyQuaternion(d.copy(rot).invert())
   let depth=100
   for(const pt of points){
     const y=pt.p.copy(pt.tip).applyQuaternion(toe.quaternion).add(pt.pivot).dot(dir)
     if(y<depth){depth=y;bottom=pt}
   }
   if(!bottom)throw Error('Missing shoe sole')
   if(prior)was.copy(prior.p).applyQuaternion(rot)
   low.copy(bottom.p).applyQuaternion(rot)
   prior=bottom
   return -depth+.00022
 }
 return {low,was,sample,clear:()=>{prior=null}}
}
function foot(root,side){
 const suffix=side>0?'L':'R'
 const thigh=root.getObjectByName('Thigh'+suffix),calf=root.getObjectByName('Calf'+suffix),foot=root.getObjectByName('Foot'+suffix)
 const ankle=v(),knee=v(),hip=v(),refUp=q(),refLo=q(),refShoe=q()
 const U=calf.position.length(),L=foot.position.length(),max=U+L-.0006
 const line=v(),pole=v(),target=v(),joint=v(),a=v(),b=v(),upper=q(),lower=q(),inv=q()
 const oldLoc={ground:false,x:0,y:0,dx:0,dz:0},sensor=soleSensor(root,foot,root.getObjectByName('Toe'+suffix))
 let f=0
 function reset(){oldLoc.ground=false;oldLoc.dx=oldLoc.dz=0;oldLoc.close=null;oldLoc.ready=false;sensor.clear();f=0}
 function sample(pelvis){
  place(hip,pelvis.position,thigh.position,pelvis.quaternion)
  refUp.multiplyQuaternions(pelvis.quaternion,thigh.quaternion)
  place(knee,hip,calf.position,refUp)
  refLo.multiplyQuaternions(refUp,calf.quaternion)
  place(ankle,knee,foot.position,refLo)
  refShoe.multiplyQuaternions(refLo,foot.quaternion)
  target.copy(ankle)
 }
 function plan(x,y,yaw,t,run,w,speed,ratio,turn,lift,air,slope,dt){
  // Heel, ball and toe all travel on the same stride in straight motion.
  // During corners keep a brief world-space anchor and release before toe-off.
  const phase=(t+(side===1?0:.5))%1
  const end=lerp(.588,.275,smooth(.015,.812,run))
  const stance=phase<end
  const small=clamp((1-ratio)*.92,0,1)
  const shift=small*w
  const idle=.04*side-.012
  const cs=Math.cos(yaw),sn=Math.sin(yaw)
  target.z=lerp(idle,ankle.z,1-shift*.82)
  if(w<.999){
   // Let the foot trailing the weight land in place at the end of a step.
   const arc=Math.sin(Math.PI*w)
   target.y+=arc*.034*(stance?.06:1.)
  }
  const floor=sensor.sample(refShoe)
  const pressure=(phase<end?1:smooth(end+.058,end-.028,phase))+smooth(.970,1,phase)
  const basic=smooth(.34,.94,w)
  target.y=lerp(Math.max(floor,target.y),floor,clamp(pressure,0,1)*basic)
  if(!stance&&w<.9)target.y=Math.max(target.y,floor+.021*smooth(0,.26,w)*smooth(.9,.36,w))
  const contact=(phase<end+.028||phase>.977)&&target.y-floor<.0040&&w>.145&&speed>.018&&lift<.02&&air<.001
  // Track a rolling support point rather than pinning the moving ankle.
  const delta=sensor.was
  const wx=x+(target.z+delta.z)*sn-(target.x+delta.x)*cs
  const wy=y+(target.z+delta.z)*cs+(target.x+delta.x)*sn
  if(contact&&oldLoc.ground){
   const dx=oldLoc.x-wx,dy=oldLoc.y-wy
   const permitted=smooth(.14,.49,w)
   const careful=1-smooth(.05,.13,dt)
   const strength=permitted*careful
   oldLoc.dx=clamp(-dx*cs+dy*sn,-.054,.054)*strength
   oldLoc.dz=clamp(dx*sn+dy*cs,-.082,.082)*strength
  }else{
   const bleed=Math.exp(-dt*(w<.06?34:16))
   oldLoc.dx*=bleed;oldLoc.dz*=bleed
  }
  target.x+=oldLoc.dx;target.z+=oldLoc.dz
  oldLoc.ground=contact
  oldLoc.x=x+(target.z+sensor.low.z)*sn-(target.x+sensor.low.x)*cs
  oldLoc.y=y+(target.z+sensor.low.z)*cs+(target.x+sensor.low.x)*sn
  // Save the two current footprints on braking. Land the airborne foot,
  // then lift and bring the support foot in, instead of dragging it in place.
  if(air>0)oldLoc.close=null
  if(air===0&&oldLoc.ready&&speed<1.08&&oldLoc.speed>speed+.009&&Math.abs(turn)<1.3&&!oldLoc.close&&w>.048){
    const first=phase>=.53||phase<.03
    const stride0=Math.hypot(oldLoc.tx-x,oldLoc.ty-y)
    oldLoc.close={time:0,start:first?0:.137,dur:first?.139:.194,
      x:oldLoc.tx,y:oldLoc.ty,elev:oldLoc.elev,arc:clamp(stride0*.17,.012,.046)}
  }
  if(oldLoc.close){
   const c=oldLoc.close
   c.time+=dt
   if(speed>oldLoc.speed+.035||Math.abs(turn)>2.35||c.time>c.start+c.dur+.012&&w<.005){
     oldLoc.close=null
   }else{
     const alpha=smooth(c.start,c.start+c.dur,c.time)
     const dx=c.x-x,dy=c.y-y
     target.z=lerp(dx*sn+dy*cs,idle,alpha)
     target.x=lerp(-dx*cs+dy*sn,.097*side,alpha)
     target.y=floor+c.elev*(1-alpha)+c.arc*Math.sin(Math.PI*alpha)
     oldLoc.ground=false;oldLoc.dx=oldLoc.dz=0
   }
  }
  oldLoc.speed=speed;oldLoc.ready=true
  oldLoc.tx=x+target.z*sn-target.x*cs;oldLoc.ty=y+target.z*cs+target.x*sn
  oldLoc.elev=clamp(target.y-floor,0,.22)
  if(lift>0){
    // On pivots, unweight one foot while the other bears the turn.
    const u=smooth(.0,.75,lift)
    target.y+=.034*u
    target.z+=side*.029*u*Math.sign(turn)
  }
  if(air){target.y+=air*(side>0?.103:.056);target.z+=air*side*.063}
  if(slope){
    const rise=clamp(slope(target.x,target.z),-.195,.195)
    target.y+=rise*smooth(.0,.38,w)
  }
  // Do not pull the pelvis sharply down when a blend temporarily puts
  // the target beyond anatomical reach. Shorten just the last part of
  // the reach instead. On stairs retain room for a controlled descent.
  const allowed=slope?.048:.0042
  const height=hip.y-target.y-allowed
  const maxR=Math.sqrt(Math.max(.0001,max*max-height*height))
  const rx=target.x-hip.x,rz=target.z-hip.z
  const r=Math.hypot(rx,rz)
  if(r>maxR&&r>1e-6){
    target.x=hip.x+rx*maxR/r;target.z=hip.z+rz*maxR/r
    oldLoc.x=x+(target.z+sensor.low.z)*sn-(target.x+sensor.low.x)*cs
    oldLoc.y=y+(target.z+sensor.low.z)*cs+(target.x+sensor.low.x)*sn
  }

  return target.y+Math.sqrt(Math.max(.0001,max*max-(target.x-hip.x)**2-(target.z-hip.z)**2))-hip.y
 }
 function solve(pelvis,drop,back,bend,air){
  a.subVectors(ankle,hip).normalize()
  pole.subVectors(knee,hip)
  pole.addScaledVector(a,-pole.dot(a)).normalize()
  hip.y+=drop;hip.z-=back
  // Knees follow a stable forward pole in the deeper crouch, even at the
  // almost-straight point of a recorded gait. The feet keep their contact.
  pole.lerp(b.set(.09*side,0,1),Math.min(1,bend*1.6+air*.45))
  line.subVectors(target,hip)
  const dist=clamp(line.length(),Math.abs(U-L)+.0001,max)
  line.normalize()
  pole.addScaledVector(line,-pole.dot(line)).normalize()
  if(pole.z<.015){pole.set(0,0,1).addScaledVector(line,-line.z).normalize()}
  const d=(U*U-L*L+dist*dist)/(2*dist)
  joint.copy(hip).addScaledVector(line,d).addScaledVector(pole,Math.sqrt(Math.max(.000001,U*U-d*d)))
  upper.setFromUnitVectors(a.copy(calf.position).applyQuaternion(refUp).normalize(),b.subVectors(joint,hip).normalize()).multiply(refUp)
  lower.setFromUnitVectors(a.copy(foot.position).applyQuaternion(refLo).normalize(),b.copy(hip).addScaledVector(line,dist).sub(joint).normalize()).multiply(refLo)
  thigh.quaternion.multiplyQuaternions(inv.copy(pelvis.quaternion).invert(),upper)
  calf.quaternion.multiplyQuaternions(inv.copy(upper).invert(),lower)
  foot.quaternion.multiplyQuaternions(inv.copy(lower).invert(),refShoe)
 }
 return {reset,sample,plan,solve,side,ankle,target}
}
export function locomotion({root,mixer,actions}){
 const clips=['Idle','Walk','Jog'].map(name=>actions[name].play())
 const bone=n=>root.getObjectByName(n)
 const pelvis=bone('Pelvis'),neck=bone('Neck'),chest=bone('Chest'),head=bone('Head')
 const arms=['L','R'].map(s=>[bone('Arm'+s),bone('Forearm'+s)])
 const rest=arms.map(pair=>pair.map(b=>{
   const track=actions.Idle.getClip().tracks.find(t=>t.name===b.name+'.quaternion')
   return track?q().fromArray(track.values):b.quaternion.clone()
 }))
 const eyelids=[bone('UpperLid'),bone('LowerLid')]
 const idleZ=eyelids.map(b=>b.position.y)
 const legs=[foot(root,1),foot(root,-1)]
 const prior=[]
 root.traverse(b=>{if(b.isBone)prior.push({b,p:b.position.clone(),r:b.quaternion.clone()})})
 let t=.14,direction=1,gait=0,run=0,clock=0,lastSpeed=0,accel=0,lastYaw=0,turn=0,pivot=0,anticipate=0,drop=0
 const reset=(yaw=0)=>{
  t=.14;direction=1;gait=0;run=0;lastSpeed=accel=turn=pivot=anticipate=drop=0
  lastYaw=yaw
  for(const leg of legs)leg.reset()
 }
 function update({dt,x=0,y=0,yaw=0,speed=0,reverse=false,lead=0,slope=null,stance=null}){
   // Restore the unclamped pose, since AnimationMixer can elide unchanged tracks.
   for(const {b,p,r} of prior){b.position.copy(p);b.quaternion.copy(r)}
   const h=clamp(dt,0,.1),actual=clamp(speed,0,SPRINT)
   const omega=h>1e-6?clamp(angle(yaw-lastYaw)/h,-10,10):0
   let raw=h>1e-6?(actual-lastSpeed)/h:0
   accel=lerp(accel,clamp(raw,-17,12),damping(12,h))
   turn=lerp(turn,omega,damping(17,h))
   anticipate=lerp(anticipate,clamp(lead*.41+omega*.041,-.66,.66),damping(12,h))
   const moving=actual>.027
   if(moving)direction=reverse?-1:1
   if(!lastSpeed&&moving&&gait<.061)t=t<.5?.17:.67
   const slow=smooth(.016,.86,actual)
   const drive=moving?.255+.745*slow:0
   gait=lerp(gait,drive,damping(moving?19:12.3,h))
   if(gait<.006&&!moving)gait=0
   if(gait>.9995&&drive===1)gait=1
   const goal=smooth(1.86,3.64,actual)
   run=lerp(run,goal,damping(22,h))
   if(run>.9995)run=1
   if(run<.0005)run=0
   const sprint=smooth(RUN,SPRINT,actual)
   const stride=lerp(1.485,2.69+.316*sprint,run)
   const cadence=clamp(actual/stride,lerp(.69,1.21,run),lerp(1.47,1.96+.05*sprint,run))
   const ratio=clamp(actual/Math.max(.001,stride*cadence),0,1.18)
   // Time is locked to distance once in full swing. Finish a partial step
   // on release, retaining the previous leg order at walk/run crossfades.
   // Backpedal through the same planted contacts in reverse order,
   // retaining the step direction until both feet come to rest.
   t=(t+direction*h*cadence*(moving?1:gait*.97))%1
   if(t<0)t+=1
   pivot=(pivot+Math.abs(omega)*h/2.50)%1
   clock+=h
   const weights=[1-gait,gait*(1-run),gait*run]
   for(let k=0;k<3;k++){
     const a=clips[k],dur=a.getClip().duration
     a.time=k===0?clock%dur:t*dur;a.setEffectiveWeight(weights[k])
   }
   mixer.update(0)
   for(const {b,p,r} of prior){p.copy(b.position);r.copy(b.quaternion)}
   // Sparse blink independent of the locomotion period.
   const sec=clock%10.67
   const blink=([1.58,4.97,8.26]).reduce((u,a)=>Math.max(u,smooth(a-.075,a,sec)*smooth(a+.137,a+.017,sec)),0)
   for(let i=0;i<eyelids.length;i++)eyelids[i].position.y=idleZ[i]+(i===0?-1:1)*.01487*blink
   const air=stance?.air||0,bend=stance?.amount||0,compress=stance?.load||0
   const back=bend*.126+compress*.28
   const lean=clamp(direction*accel*.0063,-.058,.078)+.047*sprint+bend*.46+compress*.97+air*.117
   // Move the hands clear of flexing knees and lift the arms on take-off.
   if(bend||air||compress){
     for(let i=0;i<arms.length;i++){
       const [arm,elbow]=arms[i],side=i?-1:1
       // Short crouched steps need a smaller arm swing than the walk clip.
       arm.quaternion.slerp(rest[i][0],bend*.68)
       elbow.quaternion.slerp(rest[i][1],bend*.58)
       arm.rotateZ(-side*.225*air)
       arm.rotateX(-bend*(.693+.106*gait)-air*.506+compress*1.6)
       arm.rotateZ(-side*.297*bend)
       elbow.rotateX(-bend*(.644+.104*gait)-air*.39)
       elbow.rotateZ(-side*.128*bend)
     }
   }
   const banking=clamp(turn*(.012+.0052*actual),-.17,.17)
   chest.rotateX(lean);chest.rotateY(-anticipate*.29);chest.rotateZ(banking)
   neck.rotateX(-.37*lean);neck.rotateY(-anticipate*.31);neck.rotateZ(-banking*.19)
   head.rotateX(-.52*lean);head.rotateY(-anticipate*.4);head.rotateZ(-banking*.51)
   const turnSteps=smooth(.72,4.6,Math.abs(turn))*smooth(1.72,.18,actual)
   let targetDrop=0
   for(const leg of legs){
    leg.sample(pelvis)
    const step=turnSteps*Math.max(0,leg.side*Math.sin(pivot*2*Math.PI))**1.63*.64
    const reach=leg.plan(x,y,yaw,t,run,gait,actual,ratio,turn,step,air,slope,h)
    targetDrop=Math.min(targetDrop,reach)
   }
   drop=clamp(Math.min(targetDrop,lerp(drop,targetDrop,damping(20,h))),-.112,0)
   const offset=drop-(stance?.drop||0)
   pelvis.position.y+=offset;pelvis.position.z-=back
   for(const leg of legs)leg.solve(pelvis,offset,back,bend,air)
   lastYaw=yaw;lastSpeed=moving?actual:0
   return {phase:t,gait,run,dt:h,speed:actual,ratio,drop,turn,settling:!!(gait||Math.abs(turn)>.011||Math.abs(anticipate)>.001||Math.abs(accel)>.042||Math.abs(drop-targetDrop)>.0001)}
 }
 return {update,reset,legs}
}
