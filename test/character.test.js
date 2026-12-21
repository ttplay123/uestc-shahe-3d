import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import {packedStudent} from '../scripts/student.mjs'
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
})
