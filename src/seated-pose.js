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
 const target=v(),pole=v(),rotation=q(),delta=q(),plant=v();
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
   return (state,amount,weight)=>{
     const {seat,hand,grasp=0,stepBlend=0,guard=0,reach=0}=state;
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
     // The legs follow measured footprints on the way in. Keep the
     // last contacts as the pelvis moves backwards, then tuck in.
     let toeOut=s*(high?.012:.102)*weight;
     if(stepBlend){
       const step=state.steps[s===1?0:1];
       target.lerp(plant.set(step.x,.092+step.y,step.z),stepBlend);
       toeOut+=(step.yaw-toeOut)*stepBlend
     }else if(state.adjusting&&!high){
       const [x,z,u]=state.push,f=s>0?smooth(.015,.676,u):smooth(.316,.996,u);
       target.x+=clamp(x*(u-f),-.03,.03);target.z-=clamp(z*(u-f),-.043,.043);target.y+=.038*Math.sin(Math.PI*f)
     }
     pole.set(s*(high?.049:desk?.074:.143)+stepBlend*.27*Math.sin(toeOut),0,1);
     rotation.setFromAxisAngle(Y,toeOut).multiply(sole);
     leg(hips.position,hips.quaternion,target,pole,rotation);
     toe.quaternion.copy(toe0);
     if(!grasp&&!amount&&!guard&&!reach)return;

     place(shoulder,clavicle.position,bodyQ,body);
     clavicle.quaternion.copy(rest).premultiply(delta.setFromAxisAngle(Y,-s*(desk?.136:.049)));
     shoulderQ.multiplyQuaternions(bodyQ,clavicle.quaternion);
     if((grasp||reach)&&!guard){
       // Use the near hand. The wrist clears the rail on the way in
       // and out. During the pull the knuckles stay just above the
       // moving top edge and the curled fingertips wrap over it.
       if(s===hand.side){
         const flat=hand.y<.6;
         const extend=smooth(.018,.847,grasp);
         target.set(s*.176,Math.max(1.018,hand.y+.132),.159);
         target.lerp(plant.set(hand.wx,hand.wy,hand.wz),extend);
         target.y+=.115*Math.sin(Math.PI*grasp);
         rotation.setFromAxisAngle(X,flat?.041:.193).multiply(palm);
         rotation.premultiply(delta.setFromAxisAngle(Y,hand.twist*extend));
         pole.set(.587*s,-.42,-.92);
         knuckles.quaternion.copy(phalanx).premultiply(delta.setFromAxisAngle(Z,s*(.093+(flat?.009:.94)*grasp)));
         fingers.quaternion.copy(tip).premultiply(delta.setFromAxisAngle(Z,s*(.135+(flat?.013:.855)*grasp)))
       }else{
         const flat=hand.y<.6;
         target.set(s*.264,.827-(flat?.165:-.043)*grasp,(flat?.238:-.046)*grasp);
         rotation.setFromAxisAngle(X,1.26-(flat?.63:0)*grasp).multiply(palm);
         pole.set(s*.39,.09,-1);
         knuckles.quaternion.copy(phalanx);fingers.quaternion.copy(tip)
       }
       arm(shoulder,shoulderQ,target,pole,rotation);
       return
     }
     // Palms over the desk or on the thighs. Bend at both the elbow and
     // the wrist, using a downward pole so the elbows stay by the torso.
     const z=desk?(high?.294:.359):.261;
     target.set(s*(desk?.169:.125),desk?desk+.048+.029*guard:h+.175,z+.012*s);
     target.y+=.274*(1-weight);
     if(desk){
       const tuck=guard*(1-weight);
       target.z-=(.144+.033*s)*tuck;
       target.y-=(.066-.019*s)*tuck;
       if(state.draw){
         target.z-=.102*state.draw;
         target.y+=.054*Math.sin(Math.PI*state.draw)*weight
       }
     }
     if(reach){
       if(s===hand.side)target.lerp(plant.set(s*.176,Math.max(1.018,hand.y+.132),.159),reach);
       else target.lerp(plant.set(s*.264,.827,0),reach)
     }
     pole.set((desk?.527:.319)*s,-1,desk?-.937:-.478);
     rotation.setFromAxisAngle(Y,-s*(desk?.313:.115)).multiply(palm);
     rotation.premultiply(delta.setFromAxisAngle(X,desk?.089+guard*(.56-.256*weight):.294));
     if(reach){
       if(s===hand.side)plant.set(.587*s,-.42,-.92);
       else plant.set(s*.39,.09,-1);
       pole.lerp(plant,reach);
       rotation.slerp(delta.setFromAxisAngle(X,s===hand.side?(hand.y<.6?.041:.193):1.26).multiply(palm),reach)
     }
     arm(shoulder,shoulderQ,target,pole,rotation);
     knuckles.quaternion.copy(phalanx).premultiply(delta.setFromAxisAngle(Z,s*.119));
     fingers.quaternion.copy(tip).premultiply(delta.setFromAxisAngle(Z,s*.185))
   }
 });
 const legs=[];
 for(const s of ['L','R'])for(const name of ['Thigh','Calf','Foot','Toe'])legs.push(get(name+s));
 const saved=joints.map(q),legStart=legs.map(q);
 return state=>{
   const {seat,t,look,age,grasp=0,stepBlend=0,adjusting=0,guard=0}=state;
   const amount=smooth(.055,.95,t),weight=smooth(.215,.98,t),trunk=Math.max(amount,grasp),arms=Math.max(trunk,Math.min(1,guard+(state.reach||0)));
   if(!arms&&!stepBlend)return;
   const {h,kind,desk}=seat;
   const settle=Math.max(stepBlend,smooth(.055,.3,t));
   if(settle<1)legs.forEach((b,i)=>legStart[i].copy(b.quaternion));
   const leaning=Math.sin(Math.PI*weight),breath=.005*Math.sin(age*2.14);
   const low=state.hand?.y<.6;
   const pitch=grasp?(low?.782:.365):(desk?.13:kind==='wing'?-.052:.032)+.362*leaning+breath+.141*adjusting;
   const turn=grasp?.189*state.side:clamp(-look,-.84,.84)*.74;
   if(trunk<1&&arms)joints.forEach((joint,i)=>saved[i].copy(joint.quaternion));
   original.copy(hips.position);
   const inset=kind==='wing'?.065:kind==='stand'?.021:desk?-.016:.006;
   if(grasp){
     // A four-legged stool is reached by bending at both knees. With
     // a high back only a small forward weight shift is needed.
     hips.position.lerp(plant.set(.026*state.side,low?.643:state.hand.y<.77?.824:.852,low?-.108:-.041),grasp)
   }else if(weight)hips.position.set(0,h+(kind==='stool'?.155:kind==='booth'||kind==='bench'||seat.area==='market'?.154:.142)+.012*adjusting,inset+.043*leaning).lerp(original,1-weight);
   if(state.tuck)hips.position.z-=state.tuck;
   if(stepBlend){
     // Both legs have a finite reach. Sink the hips as the feet spread,
     // rather than pulling the support shoe off the floor.
     let cap=.891;
     for(const [i,foot] of state.steps.entries()){
       const dx=foot.x-hips.position.x-(i?-.078:.078),dz=foot.z-hips.position.z;
       cap=Math.min(cap,.089+foot.y+Math.sqrt(Math.max(.22,.799**2-dx*dx-dz*dz)))
     }
     hips.position.y+=Math.min(0,cap-hips.position.y)*stepBlend
   }
   if(trunk){
     hips.quaternion.setFromAxisAngle(X,.059+pitch*.43);
     spine.quaternion.setFromAxisAngle(X,pitch*.27-.059);
     chest.quaternion.setFromAxisAngle(X,pitch*.3);
     chest.rotateY(turn*.12);
     neck.quaternion.setFromAxisAngle(X,grasp?.113:-pitch*.425+.048);
     neck.rotateY(turn*.41);
     head.quaternion.setFromAxisAngle(X,grasp?.191:-pitch*.42+.047-breath);
     head.rotateY(turn*.47)
   }
   // Solve the limbs from the blended trunk, so the feet stay planted
   // as the upper body leans in and releases the rail.
   if(trunk&&trunk<1)for(let i=0;i<5;i++)joints[i].quaternion.slerp(saved[i],1-trunk);
   place(back,spine.position,hips.quaternion,hips.position);
   backQ.multiplyQuaternions(hips.quaternion,spine.quaternion);
   place(body,chest.position,backQ,back);
   bodyQ.multiplyQuaternions(backQ,chest.quaternion);
   for(const solve of sides)solve(state,amount,weight);
   if(settle<1)legs.forEach((b,i)=>b.quaternion.slerp(legStart[i],1-settle));
   // Legs are solved for the moving hip. Blend only their start so the
   // transition from an interrupted walk to feet at rest is continuous.
   for(let i=5;i<joints.length;i++){
     const joint=joints[i];
     if(arms&&arms<1)joint.quaternion.slerp(saved[i],1-arms)
   }
 }
}
