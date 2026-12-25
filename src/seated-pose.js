import * as T from 'three';
import {bind,limb,place} from './rider.js';
import {smooth,clamp} from './motor.js';

const v=()=>new T.Vector3(),q=()=>new T.Quaternion();
const X=v().set(1,0,0),Y=v().set(0,1,0),Z=v().set(0,0,1);

// Solve within the original GLB skeleton. Never rescale the character to
// fit the furniture. Capture the bind pose before locomotion starts.
export function seatedPose(root){
 const get=n=>root.getObjectByName(n);
 const joints=['Pelvis','Spine','Chest','Neck','Head'].map(get);
 const [hips,spine,chest,neck,head]=joints;
 const original=v(),body=v(),bodyQ=q(),back=v(),backQ=q();
 const target=v(),pole=v(),rotation=q(),delta=q();
 const sides=[1,-1].map(s=>{
   const find=n=>get(n+(s>0?'L':'R'));
   const clavicle=find('Clavicle'),hand=find('Hand'),foot=find('Foot'),toe=find('Toe');
   const knuckles=find('Knuckles'),fingers=find('Fingers');
   const arm=limb(find('Arm'),find('Forearm'),hand,bind,true);
   const leg=limb(find('Thigh'),find('Calf'),foot,bind);
   const rest=clavicle.quaternion.clone(),sole=bind(foot),toe0=toe.quaternion.clone();
   const shoulder=v(),shoulderQ=q();
   const palm=q().setFromRotationMatrix(new T.Matrix4().makeBasis(v().set(0,s,0),Z,v().set(s,0,0)));
   const phalanx=knuckles.quaternion.clone(),tip=fingers.quaternion.clone();
   joints.push(clavicle,find('Arm'),find('Forearm'),hand,knuckles,fingers);
   return (seat,amount,weight)=>{
     const {kind,h}=seat;
     const desk=kind==='booth'?0:seat.desk;
     const high=kind==='stool',stand=kind==='stand';
     // The window stools have a crossbar at 26.8 cm. At the stadium
     // feet rest on the step below the molded seat. At a table, tuck
     // the heels back slightly to leave the central pedestal clear.
     const dz=high?.116:stand?.379:desk?.321:kind==='wing'?.489:.429;
     const ankle=high?.281:0;
     const depth=dz*(.16*amount+.84*weight)+.032*s*amount;
     target.set(s*(.085+amount*(high?.003:desk?.028:.056)),.092+ankle*weight,depth);
     pole.set(s*(high?.049:desk?.074:.143),0,1);
     rotation.setFromAxisAngle(Y,s*(high?.012:.102)*weight).multiply(sole);
     leg(hips.position,hips.quaternion,target,pole,rotation);
     toe.quaternion.copy(toe0);

     place(shoulder,clavicle.position,bodyQ,body);
     clavicle.quaternion.copy(rest).premultiply(delta.setFromAxisAngle(Y,-s*(desk?.136:.049)));
     shoulderQ.multiplyQuaternions(bodyQ,clavicle.quaternion);
     // Palms over the desk or on the thighs. Bend at both the elbow and
     // the wrist, using a downward pole so the elbows stay by the torso.
     const z=desk?(high?.294:.359):.261;
     target.set(s*(desk?.169:.125),desk?desk+.042:h+.175,z+.012*s);
     target.y+=.274*(1-weight);
     pole.set(.319*s,-1,-.478);
     rotation.setFromAxisAngle(Y,-s*(desk?.313:.115)).multiply(palm);
     rotation.premultiply(delta.setFromAxisAngle(X,desk?.117:.294));
     arm(shoulder,shoulderQ,target,pole,rotation);
     knuckles.quaternion.copy(phalanx).premultiply(delta.setFromAxisAngle(Z,s*.119));
     fingers.quaternion.copy(tip).premultiply(delta.setFromAxisAngle(Z,s*.185))
   }
 });
 const legs=[];
 for(const s of ['L','R'])for(const name of ['Thigh','Calf','Foot','Toe'])legs.push(get(name+s));
 const saved=joints.map(q),legStart=legs.map(q);
 return ({seat,t,look,age})=>{
   const amount=smooth(.055,.95,t),weight=smooth(.27,.98,t);
   if(!amount)return;
   const {h,kind,desk}=seat;
   const settle=smooth(.055,.3,t);
   if(settle<1)legs.forEach((b,i)=>legStart[i].copy(b.quaternion));
   const leaning=Math.sin(Math.PI*weight),breath=.005*Math.sin(age*2.14);
   const pitch=(desk?.13:kind==='wing'?-.052:.032)+.306*leaning+breath;
   const turn=clamp(-look,-.84,.84)*.74;
   if(amount<1)joints.forEach((joint,i)=>saved[i].copy(joint.quaternion));
   original.copy(hips.position);
   const inset=kind==='wing'?.065:kind==='stand'?.021:desk?-.016:.006;
   hips.position.set(0,h+(kind==='stool'?.143:kind==='booth'?.138:.126),inset+.043*leaning).lerp(original,1-weight);
   hips.quaternion.setFromAxisAngle(X,.059+pitch*.43);
   spine.quaternion.setFromAxisAngle(X,pitch*.27-.059);
   chest.quaternion.setFromAxisAngle(X,pitch*.3);
   chest.rotateY(turn*.12);
   neck.quaternion.setFromAxisAngle(X,-pitch*.425+.048);
   neck.rotateY(turn*.41);
   head.quaternion.setFromAxisAngle(X,-pitch*.42+.047-breath);
   head.rotateY(turn*.47);
   place(back,spine.position,hips.quaternion,hips.position);
   backQ.multiplyQuaternions(hips.quaternion,spine.quaternion);
   place(body,chest.position,backQ,back);
   bodyQ.multiplyQuaternions(backQ,chest.quaternion);
   for(const solve of sides)solve(seat,amount,weight);
   if(settle<1)legs.forEach((b,i)=>b.quaternion.slerp(legStart[i],1-settle));
   // Legs are solved for the moving hip. Blend only their start so the
   // transition from an interrupted walk to feet at rest is continuous.
   for(let i=0;i<joints.length;i++){
     const joint=joints[i];
     if(amount<1)joint.quaternion.slerp(saved[i],1-amount)
   }
 }
}
