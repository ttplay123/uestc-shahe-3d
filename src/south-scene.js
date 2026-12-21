import {buildCampusRails} from './campus-boundary.js';
import {southSkyline} from './south-skyline.js';
import {avenueDetails} from './south-street.js';
import {winterGrove} from './winter-grove.js';
import {libraryCorner} from './library-corner.js';
import {southGate} from './south-gate.js';
import {southKit} from './south-kit.js';
import {southSigns} from './south-signs.js';
import {southGround} from './south-ground.js';
import {mainHall} from './main-hall.js';
import {teachingOne} from './teaching-one.js';
import {teachingTwo} from './teaching-two.js';

export function buildSouth(input){
 const kit=southKit(input),signs=southSigns(kit.scene);
 kit.put=signs.put;
 southGround(kit);mainHall(kit);teachingOne(kit);teachingTwo(kit);southGate(kit);libraryCorner(kit);winterGrove(kit);avenueDetails(kit);southSkyline(kit);
 buildCampusRails(kit);
 kit.finish();
 const lights=signs.finish();
 return {update:kit.update,apply(night){kit.apply(night);lights(night)}}
}
