import {cityBeyond} from './north-context.js';
import {academics} from './north-academics.js';
import {landscape} from './north-landscape.js';
import {northGround} from './north-ground.js';
import {garages} from './north-garage.js';
import {gymDetails} from './north-gym.js';
import {mealFronts} from './meal-fronts.js';
import {eastStreet} from './east-scene.js';
import {cafe} from './north-cafe.js';
import {northKit} from './north-kit.js';
import {fieldGates} from './field-gates.js';
import {fieldSurface} from './field-surface.js';
import {athletics} from './field-equipment.js';
import {natatorium} from './natatorium.js';
import {grandstand} from './grandstand.js';
import {badminton} from './badminton.js';

export function buildNorth(source){
 const kit=northKit(source);
 northGround(kit);
 landscape(kit);
 academics(kit);
 garages(kit);
 gymDetails(kit);
 fieldSurface(kit);
 const turns=fieldGates(kit);
 athletics(kit);
 natatorium(kit);
 grandstand(kit);
 badminton(kit);
 mealFronts(kit);
 eastStreet(kit);
 const slide=cafe(kit),city=cityBeyond(kit),{update,apply}=kit.finish();
 return {update,doors(p,eye){slide(p,eye);turns(p,eye)},apply(night){apply(night);city(night)}}
}
