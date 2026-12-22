import {bridge,flights,sidewalks} from './crossings.js';
import {buildGate} from './west-entrance.js';
import {vergeTrees} from './west-garden.js';
import {westStreet} from './west-street.js';
import {westGround} from './west-ground.js';
import {gymFront} from './west-gym.js';
import {westSigns} from './west-signs.js';
import {kitForWest} from './west-kit.js';
import {bridgeStructure} from './bridge-structure.js';

export function buildCrossings(kit){
 const {plane}=kit;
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
 return west.update
}
