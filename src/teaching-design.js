import {drawing} from './teaching-kit.js';
import {structure} from './teaching-shell.js';
import {portals} from './teaching-doors.js';
import {install} from './teaching-install.js';
import {mainBuilding} from './teaching-palace.js';
import {secondBuilding} from './teaching-court.js';
import {upperInterior,hallInterior} from './teaching-first.js';
import {faculty} from './faculty-plan.js';
import {firstHall,firstUpper} from './first-plan.js';
import {second} from './second-plan.js';

export function design(level){
 const {g,shapes,lights}=drawing(level);
 structure(g);portals(g);
 if(level===faculty)mainBuilding(g);
 if(level===firstHall)hallInterior(g);
 if(level===firstUpper)upperInterior(g);
 if(level===second)secondBuilding(g);
 install(g);
 return {id:level.id,label:level.label,layer:level.layer,shapes,lights}
}
