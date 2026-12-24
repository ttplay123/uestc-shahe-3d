import {section} from './library-kit.js';
import {sides} from './library-furniture.js';
import {floors,roof,envelope} from './library-shell.js';
import {gallery} from './library-gallery.js';
import {amenities,washroom} from './library-wet.js';
import {stairwell,lift} from './library-core.js';
import {foyer,central} from './library-hall.js';
import {desks,reading} from './library-reading.js';
import {stacks} from './library-books.js';
import {garden} from './library-garden.js';

// Lazily materialise each area. All authoring detail remains available in
// Blender. Handheld devices can keep unrelated aisles entirely off the GPU.
export function libraryAreas(){
 const zones=[];
 function area(n,role,side,name,...build){
   const title=(n?n+'F':'院区')+' · '+(side?side===1?'右翼 / ':'左翼 / ':'')+name;
   zones.push({n,role,side,make:()=>section(title,n,role,side,k=>build.forEach(fn=>fn(k)))})
 }
 area(0,'roof',0,'屋面与侧塔',roof);
 area(0,'yard',0,'花园、台阶与后巷',garden);
 for(let n=1;n<=4;n++){
   area(n,'skin',0,'外窗与幕墙',envelope);
   area(n,'shell',0,'楼板与天花',floors);
   area(n,'stair',0,'主梯、半层平台与电梯间',stairwell,lift);
   if(n===1)area(n,'hall',0,'门厅与流通台',foyer);
   if(n===2)area(n,'hall',0,'中厅',central,desks);
   for(const s of sides){
     area(n,'gallery',s,'临院廊与尽头窗',gallery,amenities);
     if(n>2)continue;
     area(n,'reading',s,'阅览区与展墙',reading);
     area(n,'stacks',s,'书库',stacks);
     area(n,'tables',s,'阅览桌椅',desks);
     area(n,'wet',s,'男卫生间',washroom)
   }
 }
 return zones
}
