import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import {packedStudent} from '../scripts/student.mjs'
import {seats} from '../src/campus-seats.js'
import {chairFrame,dist} from '../src/seat-space.js'
import {seatingMotion,sampleMotion} from '../src/seat-motion.js'
import {seatedPose} from '../src/seated-pose.js'
import {rider} from '../src/rider.js'
import {locomotion} from '../src/locomotion.js'
import {WALK,RUN,accelerate} from '../src/motor.js'
import fs from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {posture,body} from '../src/posture.js'
for(const packed of [false,true])test((packed?'Published':'Original')+' character keeps its shoes planted and hands clear through crouch, takeoff and landing',async()=>{
 // Geometry-only test; images and UI are tested separately with the browser.
 const bin=packed?await packedStudent():fs.readFileSync(new URL('../src/art/student.glb',import.meta.url))
 const n=bin.readUInt32LE(12)
 const raw=JSON.parse(bin.subarray(20,20+n).toString())
 assert.deepEqual(raw.animations.map(a=>a.name).sort(),['Idle','Jog','Walk'])
 assert.equal(raw.images.length,3)
 assert.ok(raw.images.every(i=>i.bufferView!==undefined&&!i.uri))
 assert.ok(raw.buffers.every(b=>!b.uri))
 assert.equal(raw.skins[0].joints.length,27)
 if(packed){
   assert.ok(bin.length<800000)
   assert.ok(raw.extensionsRequired.includes('EXT_meshopt_compression'))
   assert.ok(raw.extensionsRequired.includes('EXT_texture_webp'))
   for(const t of raw.textures)assert.equal(raw.images[t.extensions.EXT_texture_webp.source].mimeType,'image/webp')
   for(const key of ['extensionsUsed','extensionsRequired'])raw[key]=raw[key].filter(k=>k!=='EXT_texture_webp')
 }
 delete raw.images;delete raw.textures;delete raw.samplers
 raw.materials=raw.materials.map(m=>({name:m.name}))
 const j=Buffer.from(JSON.stringify(raw)),fill=Buffer.alloc((4-j.length%4)%4,32)
 const nb=Buffer.concat([bin.subarray(0,20),j,fill,bin.subarray(20+n)])
 nb.writeUInt32LE(nb.length,8);nb.writeUInt32LE(j.length+fill.length,12)
 const {scene:root,animations}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(nb.buffer.slice(nb.byteOffset,nb.byteOffset+nb.length),'')
 const mixer=new T.AnimationMixer(root)
 const actions=Object.fromEntries(animations.map(clip=>[clip.name,mixer.clipAction(clip)]))
 const ride=rider(root),sit=seatedPose(root)
 const driver=locomotion({root,mixer,actions})
 const shoe=[[],[]]
 root.traverse(m=>{
   if(!m.isSkinnedMesh)return
   const {position:p}=m.geometry.attributes
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    if(y<.022)shoe[x>0?0:1].push([m,i])
   }
 })
 const P=new T.Vector3()
 function hit(set){
   let low=100
   for(let j=0;j<set.length;j++){
    const [m,i]=set[j]
    m.getVertexPosition(i,P)
    if(P.y<low)low=P.y
   }
   return low
 }
 const pose=posture(),dt=1/60
 const vec=new T.Vector3(),bone=name=>root.getObjectByName(name)
 let speed=0,y=0,peak=0,minHeight=Infinity,standing=0,lowShoe=Infinity
 for(let i=0;i<675;i++){
   if(i===65||i===241)assert.ok(pose.crouch())
   if(i===317||i===532)assert.ok(pose.jump())
   const stance=pose.update(dt)
   const target=i<110?0:i<270?WALK*.52:i<399?0:i<480?WALK:i<625?RUN:0
   speed=accelerate(speed,target,dt)
   y+=dt*speed
   driver.update({dt,y,speed,stance})
   root.updateMatrixWorld(true)
   const floor=Math.min(...shoe.map(hit))
   lowShoe=Math.min(floor,lowShoe)
   if(i===30||i===105){
     const h=new T.Box3().setFromObject(root,true).max.y
     if(i===30)standing=h
     else minHeight=h
   }
   if(stance.air>.97){
     peak=Math.max(peak,stance.lift+floor)
     assert.ok(floor>.026)
   }
   if(stance.amount===1){
     assert.ok(Math.abs(floor)<.007)
     for(const side of ['L','R']){
       const knee=bone('Calf'+side).getWorldPosition(vec)
       for(const key of ['Hand','Knuckles','Fingers']){
         const gap=bone(key+side).getWorldPosition(P).distanceTo(knee)
         assert.ok(gap>.112,'hand clips the knee at frame '+i)
       }
     }
   }
   for(const b of ['Pelvis','Head','CalfL','CalfR','ArmL','ArmR']){
     assert.ok(bone(b).matrixWorld.elements.every(Number.isFinite),b)
   }
 }
 assert.ok(Math.abs(standing-body.height)<.025)
 assert.ok(standing-minHeight>.32&&minHeight>1.15)
 assert.ok(lowShoe>-.009,'sole below ground by '+(-lowShoe))
 assert.ok(peak>.34)
 assert.equal(pose.update(dt).eye,body.eyes)
 // Backing up should reverse the contact order while the body retains
 // the same yaw. Check the real skinned shoes across the phase wrap.
 driver.reset()
 let phase
 for(let i=0;i<150;i++){
   y-=WALK*dt
   const current=driver.update({dt,y,speed:WALK,reverse:true,stance:pose.update(dt)})
   if(i>2){
     const delta=(phase-current.phase+1)%1
     assert.ok(delta>.01&&delta<.03,'unexpected reverse cadence at '+i)
   }
   phase=current.phase
   root.updateMatrixWorld(true)
   const floor=Math.min(...shoe.map(hit))
   assert.ok(floor>-.009&&floor<.013,'reverse step at '+i+' height '+floor)
 }

 // From the same standing rig, reach the seat without changing scale.
 // Check both feet against the floor / stool bar, and the actual joints
 // after turning the head. The following bike test also detects pose leaks.
 for(const [kind,h,desk] of [['wood',.462,.747],['wing',.45,0],['stool',.668,.978],
                             ['bench',.458,0],['stand',.464,0],['dining',.428,.775],['booth',.4965,.811]]){
   driver.reset()
   for(const t of [0,.12,.34,.5,.77,1,.87,.47,.13,0]){
     driver.update({dt,x:0,y:0,speed:0,stance:pose.update(dt)})
     sit({seat:{kind,h,desk},age:3*t,t,look:.94})
     root.updateMatrixWorld(true)
     for(const joint of ['Head','Pelvis','HandL','HandR','CalfL','CalfR'])
       assert.ok(bone(joint).matrixWorld.elements.every(Number.isFinite),kind+' '+joint)
     if(t!==1)continue
     const hips=bone('Pelvis').getWorldPosition(vec)
     assert.ok(hips.y-h>.11&&hips.y-h<.16,kind+' pelvis relative to seat')
     for(const sole of shoe)assert.ok(Math.abs(hit(sole)-(kind==='stool'?.281:0))<.006,kind+' shoe contact')
     for(const side of ['L','R']){
       const knee=bone('Calf'+side).getWorldPosition(vec)
       assert.ok(knee.z>.28&&knee.z<.51&&knee.y<h+.118,kind+' knee')
       const hand=bone('Hand'+side).getWorldPosition(P)
       assert.ok(hand.y>knee.y+.046,kind+' wrist')
       if(desk&&kind!=='booth')assert.ok(Math.abs(hand.y-desk-.042)<.01,kind+' hand at desk')
     }
   }
 }
 // Sample the animated GLB (also the compressed site copy). Check actual
 // bones in the grip, not just the requested target in the motion plan.
 for(const [id,start] of [[146,[.528,-.189]],[276,[.031,-.559]],[115,[-.028,-.574]],
                         [1507,[.317,-.413]],[1568,[.502,.135]],[2021,[0,.383]]]){
   const seat=seats[id],origin=chairFrame(seat).world(start)
   const yaw=Math.atan2(seat.p[0]-origin[0],seat.p[1]-origin[1])
   const plan=seatingMotion(seat,origin,yaw)
   const s={seat,plan,look:0}
   let prev=origin,frames=0
   driver.reset(yaw)
   for(let k=0;k<=Math.ceil(plan.duration*30);k++){
     s.time=s.age=Math.min(k/30,plan.duration)
     sampleMotion(s)
     const speed=s.walking?Math.min(1.58,dist(prev,s.point)*30):0
     driver.update({dt:1/30,x:s.point[0],y:s.point[1],speed,yaw:s.yaw,stance:pose.update(1/30)})
     sit(s);root.updateMatrixWorld(true)
     prev=s.point
     const support=Math.min(bone('FootL').getWorldPosition(P).y,bone('FootR').getWorldPosition(vec).y)
     if(!s.t)assert.ok(support>.082&&support<.124,'shoe lifted at '+id+' '+s.phase+' '+support)
     if(s.phase!=='pull')continue
     frames++
     const {hand}=s,side=hand.side===1?'L':'R'
     const wrist=bone('Hand'+side).getWorldPosition(P)
     assert.ok(wrist.distanceTo(vec.set(hand.wx,hand.wy,hand.wz))<.007,'wrist slipped at '+id)
     const knuckle=bone('Knuckles'+side).getWorldPosition(P)
     assert.ok(Math.abs(knuckle.y-hand.y)<.054&&Math.hypot(knuckle.x-hand.x,knuckle.z-hand.z)<.058,
       'missed moving rail at '+id)
   }
   assert.equal(frames>0,!!seat.loose)
   for(const sole of shoe)assert.ok(Math.abs(hit(sole)-(seat.kind==='stool'?.281:0))<.007,'foot rest '+id)
   driver.reset(yaw);driver.update({dt,speed:0,stance:pose.update(dt)})
   root.updateMatrixWorld(true)
   assert.ok(bone('Pelvis').position.y>.78,'seated pose leaked into walking')
 }
 // Check the actual skinned soles against both finite pedal decks, across
 // a complete crank turn, with alternating roll and steering lock.
 const b={pose:1,foot:0,elapsed:0,speed:6.4,effort:1,look:0,braking:0}
 const axis=new T.Vector3(0,1,0),bike=new T.Quaternion(),inv=new T.Quaternion()
 driver.reset()
 for(let k=0;k<28;k++){
   const t=k*2*Math.PI/28
   Object.assign(b,{phase:t,steer:.41*Math.sin(2*t),lean:.324*Math.sin(t),grade:.053*Math.cos(t)})
   driver.update({dt,x:0,y:0});ride(b);root.updateMatrixWorld(true)
   bike.setFromEuler(new T.Euler(-b.grade,0,b.lean));inv.copy(bike).invert()
   for(const s of [1,-1]){
     const wrist=bone(s===1?'HandL':'HandR').getWorldPosition(new T.Vector3()).applyQuaternion(inv)
     const grip=new T.Vector3(s*.235,.33,-.17).applyAxisAngle(axis,-b.steer)
     grip.add(new T.Vector3(0,.776,.416))
     assert.ok(grip.distanceTo(wrist)<.012,'wrist missed handlebar by '+grip.distanceTo(wrist))
     let contact=Infinity
     for(const [m,i] of shoe[s>0?0:1]){
       m.getVertexPosition(i,P).applyQuaternion(inv)
       if(Math.abs(P.x-s*.148)<.046&&Math.abs(P.z+.042-s*.16*Math.sin(t))<.05)
         contact=Math.min(contact,P.y-.319-s*.16*Math.cos(t))
     }
     assert.ok(Math.abs(contact)<.005,'pedal gap '+contact)
   }
 }
 ride({...b,foot:1,phase:2.14,steer:0,grade:0,lean:-.064,speed:0,effort:0})
 root.updateMatrixWorld(true)
 assert.ok(Math.abs(hit(shoe[0]))<.006)
 driver.update({dt});root.updateMatrixWorld(true)
 assert.ok(Math.abs(bone('Pelvis').position.z)<.08,'riding offsets leaked into walking')
})
