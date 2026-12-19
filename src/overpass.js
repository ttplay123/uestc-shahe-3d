import {gates,lane,boothU,bridge,flights,sidewalks} from './crossings.js';
import {buildGate} from './west-entrance.js';
import {vergeTrees} from './west-garden.js';
import {westStreet} from './west-street.js';
import {westGround} from './west-ground.js';
import {gymFront} from './west-gym.js';
import {westSigns} from './west-signs.js';
import {kitForWest} from './west-kit.js';
import {bridgeStructure} from './bridge-structure.js';

export function buildCrossings(kit){
 const {plane,label,glowing,lobby,hitBox}=kit;
 const stone='#b1b0a3',aluminium='#aebec4',frame='#516974',teal='#245451',cream='#e7e1d2';
 const west=kitForWest(kit);
 bridgeStructure(west);
 if(kit.scene){
   west.signs=westSigns(kit.scene);
   buildGate(west);
   gymFront(west);
   westGround(west);
   westStreet(west);
   vergeTrees(west);
   west.signs.finish();
   west.finish()
 }
 // The slab faces on both sides are clipped to the road in the surface
 // plans. Only the raised guide strips belong on top of those faces.
 const feet=flights.filter(f=>f.a===bridge.west).map(f=>f.b);
 for(const leg of sidewalks){
   if(!feet.includes(leg.a)&&!feet.includes(leg.b))continue;
   const q=plane(leg.from,leg.az);
   q(leg.len/2,0,.067,leg.len,.028,.383,'#baa378');
   for(const i of [-1,0,1])q(leg.len/2,i*.104,.087,leg.len,.012,.047,'#d8bf85')
 }
 for(const gate of gates){
   if(gate.id!=='G02')continue;
   const {center,az,at,id,booth:s}=gate;
   const u=boothU(gate),opening=lane(gate);
   const f=plane(center,az),h=3.74,post=-s*(opening+.49);
   f(0,.32,.012,gate.width+1.05,.058,6.25,'#b8b7af');
   f(0,2.9,.053,2*opening,.06,.26,'#636359');
   for(let k=-Math.floor(opening);k<opening;k++)f(k+.25,2.9,.085,.43,.011,.26,'#efbd59');
   f(u,0,1.733,3.02,2.654,3.27,'#ded9ca');
   f(u,0,.25,3.16,.5,3.41,'#918d84');
   f(u,0,3.21,3.44,.38,3.89,teal);
   f(u,0,3.46,3.55,.15,3.96,cream);
   f(u,0,3.59,3.22,.15,3.61,'#a09e94');
   hitBox(id,at(u,0),az,3.18,3.66,3.6,1.83);
   for(const k of [-1,1]){
     f(u,k*1.65,1.76,2.72,1.44,.08,'#365461',lobby);
     f(u,k*1.72,1.04,2.85,.11,.21,stone);
     for(let i=-2;i<=2;i++)f(u+i*.67,k*1.71,1.76,.053,1.52,.055,'#d7d8cc');
     f(u,k*1.716,2.08,2.73,.048,.048,aluminium);
     f(u,k*1.99,2.73,3.56,.17,.94,'#526c70');
     f(u,k*2.26,2.619,2.76,.049,.095,'#ffedbb',glowing);
     f(u+k*1.53,0,1.78,.08,1.39,2.82,'#3b5864',lobby);
     for(let j=-2;j<=2;j++)f(u+k*1.586,j*.69,1.78,.05,1.44,.052,'#d7d8cc');
     f(post,k*.616,h*.52,.65,h*.76,.08,'#6e7a7a');
     for(let i=1.05;i<h-.55;i+=.19)f(post,k*.672,i,.66,.046,.072,aluminium);
     const board='电子科技大学  东门';
     f(u,k*1.96,3.22,3.39,.61,.065,teal);
     label(board,at(u,k*2.002),az+(k<0?Math.PI:0),3.23,.41,3.24,'#fff9ec',null,'sans',id);
     label('值班室',at(u,k*1.765),az+(k<0?Math.PI:0),1.05,.38,1.69,'#fffced',teal,'sans',id)
   }
   f(post,0,h/2,1,h,1.19,cream);
   f(post,0,h+.04,1.07,.15,1.28,stone);
   hitBox(id,at(post,0),az,1.08,h,1.26,h/2);
   for(const k of [-1,1]){
     for(let i=0;i<8;i++)f(k*(opening+1.09+i*.236),0,.88,.067,1.76,.09,frame);
     for(const y of [.23,1.49])f(k*(opening+1.91),0,y,1.81,.08,.08,frame)
   }
   // Open upright barrier leaves the central pedestrian lane unobstructed.
   const hinge=post+s*.36;
   f(hinge,.7,.52,.33,1.04,.41,'#48575c');
   f(hinge,.7,1.08,.32,.09,.4,'#efb24a');
   for(let i=0;i<8;i++)f(hinge,.7,1.25+i*.3,.102,.302,.087,i%2?'#fbf6e5':'#b74029');
 }
 return west.update
}
