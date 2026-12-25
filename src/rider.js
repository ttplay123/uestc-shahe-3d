import * as T from 'three';
import {clamp,smooth} from './motor.js';

const V=()=>new T.Vector3(),Q=()=>new T.Quaternion();
const X=V().set(1,0,0),Y=V().set(0,1,0),Z=V().set(0,0,1);
export const place=(out,offset,rotation,origin)=>out.copy(offset).applyQuaternion(rotation).add(origin);

// Solve in character metres, before either the map yaw or the GLB's
// authoring rotation. Limit the reach and keep a stable bend plane even
// at the bottom of the pedal stroke. The rig's bind twist is preserved.
export function limb(a,b,end,bind,twist=false){
 const l=b.position.length(),m=end.position.length();
 const start=V(),dir=V(),mid=V(),up=Q(),lo=Q(),inv=Q(),ray=V();
 const refA=bind(a),refB=bind(b),axisA=Y.clone().applyQuaternion(refA),axisB=Y.clone().applyQuaternion(refB);
 return (origin,parent,target,pole,rotation)=>{
   place(start,a.position,parent,origin);
   dir.subVectors(target,start);
   const d=clamp(dir.length(),Math.abs(l-m)+.00001,l+m-.0002);
   dir.normalize();
   pole.addScaledVector(dir,-dir.dot(pole)).normalize();
   const u=(l*l+d*d-m*m)/(2*d);
   mid.copy(dir).multiplyScalar(u).addScaledVector(pole,Math.sqrt(Math.max(0,l*l-u*u)));
   up.setFromUnitVectors(axisA,ray.copy(mid).normalize()).multiply(refA);
   lo.setFromUnitVectors(axisB,ray.copy(dir).multiplyScalar(d).sub(mid).normalize()).multiply(refB);
   if(twist){
     // Distribute wrist pronation along the forearm without moving the hand.
     inv.copy(lo).invert().multiply(rotation);
     const arc=2*Math.atan2(inv.y,inv.w);
     lo.multiply(inv.setFromAxisAngle(Y,Math.atan2(Math.sin(arc),Math.cos(arc))*.55))
   }
   a.quaternion.multiplyQuaternions(inv.copy(parent).invert(),up);
   b.quaternion.multiplyQuaternions(inv.copy(up).invert(),lo);
   end.quaternion.multiplyQuaternions(inv.copy(lo).invert(),rotation)
 }
}

export function bind(b){
 const q=b.quaternion.clone();
 for(let p=b.parent;p?.isBone;p=p.parent)q.premultiply(p.quaternion);
 return q
}

export function rider(root){
 const get=n=>root.getObjectByName(n);
 const bones=['Pelvis','Spine','Chest','Neck','Head'].map(get);
 const [hips,spine,chest,neck,head]=bones;
 const rot=Q(),spineRot=Q(),chestRot=Q(),spinePos=V(),chestPos=V();
 const target=V(),pole=V(),sole=V(),orient=Q(),temp=Q(),turn=Q();
 const limbs=[1,-1].map(s=>{
   const bone=n=>get(n+(s===1?'L':'R'));
   const cl=bone('Clavicle'),hand=bone('Hand'),foot=bone('Foot'),toe=bone('Toe');
   const k=bone('Knuckles'),f=bone('Fingers');
   const arm=limb(bone('Arm'),bone('Forearm'),hand,bind,true);
   const leg=limb(bone('Thigh'),bone('Calf'),foot,bind);
   const bar=Q().setFromRotationMatrix(new T.Matrix4().makeBasis(
     V().set(0,s,0),Z,V().set(s,0,0)));
   const shoulder=V(),shoulderRot=Q();
   const cl0=cl.quaternion.clone(),foot0=bind(foot),toe0=toe.quaternion.clone();
   const knuckle=k.quaternion.clone(),finger=f.quaternion.clone();
   bones.push(cl,bone('Arm'),bone('Forearm'),hand,k,f,bone('Thigh'),bone('Calf'),foot,toe);
   return (b,stage,side)=>{
     const {phase,steer,foot:rest}=b;
     const sy=s*Math.cos(phase),sz=s*Math.sin(phase);
     // Bring the outside leg over the dipped frame before settling on
     // the saddle. One shoe finds the ground at lights and while parked.
     const over=s!==side?stage:0;
     const plant=s===side?rest:0;
     const pitch=.07+sz*.20;
     temp.setFromAxisAngle(X,pitch);
     sole.set(0,-.092,.097).applyQuaternion(temp);
     const toeLift=.047*Math.abs(Math.sin(pitch))-.0009;
     target.set(.148*s,.319+toeLift+.16*sy,-.042+.16*sz).sub(sole).applyQuaternion(rot);
     target.lerp(sole.set(.238*s,.1294,-.165),plant);
     target.y+=over*.32;
     target.z+=over*.22;
     orient.copy(foot0).premultiply(temp).premultiply(rot)
       .slerp(temp.setFromAxisAngle(X,.247).multiply(foot0),plant);
     pole.set(s*(.135+over*.34),0,1).applyQuaternion(rot);
     leg(hips.position,hips.quaternion,target,pole,orient);
     toe.quaternion.copy(toe0);

     // The fork carries both grips around the headset, including the
     // fore/aft difference between the inside and outside of a turn.
     place(shoulder,cl.position,chestRot,chestPos);
     cl.quaternion.copy(cl0).premultiply(temp.setFromAxisAngle(Y,-s*.31));
     shoulderRot.multiplyQuaternions(chestRot,cl.quaternion);
     target.set(s*.235,.33,-.17).applyQuaternion(turn);
     target.y+=.776;target.z+=.416;target.applyQuaternion(rot);
     pole.set(.56*s,-.95,-.41).applyQuaternion(rot);
     orient.copy(rot).multiply(turn).multiply(temp.setFromAxisAngle(X,.32)).multiply(bar);
     arm(shoulder,shoulderRot,target,pole,orient);
     k.quaternion.copy(knuckle).premultiply(temp.setFromAxisAngle(Z,s*.92));
     f.quaternion.copy(finger).premultiply(temp.setFromAxisAngle(Z,s*1.37))
   }
 });
 const saved=bones.map(()=>Q()),base=V(),post=V();
 return b=>{
   const {pose,phase,lean,steer,grade,effort,foot,elapsed,speed,braking}=b;
   const amount=smooth(.025,.86,pose);
   if(!amount)return;
   if(amount<1){
     base.copy(hips.position);
     bones.forEach((bone,i)=>saved[i].copy(bone.quaternion))
   }
   const stage=Math.sin(Math.PI*smooth(.17,.93,pose));
   const side=b.side||1;
   const pulse=effort*Math.sin(phase),lunge=smooth(1,9,speed);
   const push=.034*effort+.089*lunge+.087*braking+1.78*(b.compression||0);
   const bend=.365+push+.007*Math.sin(elapsed*2.4)+.009*effort*Math.cos(phase*2);
   rot.setFromAxisAngle(X,-grade).multiply(temp.setFromAxisAngle(Z,lean));
   turn.setFromAxisAngle(Y,-steer);
   post.set(.010*pulse+.033*side*foot,
      .94-.011*foot-.43*(b.compression||0)+.005*effort*Math.cos(phase*2)+.035*stage,
      -.187+.028*braking+.051*stage);
   hips.position.copy(post).applyQuaternion(rot);
   hips.quaternion.copy(rot).multiply(temp.setFromAxisAngle(X,.15+push*.24));
   hips.rotateY(-pulse*.038);
   spine.quaternion.setFromAxisAngle(X,bend*.47-.15-push*.24);
   chest.quaternion.setFromAxisAngle(X,bend*.53);
   chest.rotateY(-steer*.31+pulse*.044);
   chest.rotateZ(-lean*.14-pulse*.025);
   neck.quaternion.setFromAxisAngle(X,-bend*.52+.077);
   neck.rotateZ(-lean*.27);neck.rotateY(-steer*.36);
   head.quaternion.setFromAxisAngle(X,-bend*.38+.006);
   head.rotateZ(-lean*.37);head.rotateY(-steer*.32+clamp(-b.look,-.4,.4)*.55);
   place(spinePos,spine.position,hips.quaternion,hips.position);
   spineRot.multiplyQuaternions(hips.quaternion,spine.quaternion);
   place(chestPos,chest.position,spineRot,spinePos);
   chestRot.multiplyQuaternions(spineRot,chest.quaternion);
   for(const solve of limbs)solve(b,stage,side);
   if(amount<1){
     hips.position.lerp(base,1-amount);
     bones.forEach((bone,i)=>bone.quaternion.slerp(saved[i],1-amount))
   }
 }
}
