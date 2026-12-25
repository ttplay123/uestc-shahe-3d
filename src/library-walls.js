// One plan for the model, indoor locator and collision. Coordinates are
// in metres in the entrance frame. A gap in these spans is a real aperture.
import {L,rearGate,sides,interior,shelfDoors,wet,room,recessX,cornerRoom} from './library-furniture.js';

export const returnShelf=[3.33,11.84,2.19,.45];
export const boothEdge=room.glass;
export const wcDoor=[wet.door-wet.opening/2,wet.door+wet.opening/2];
export const innerGlass=7.38;
export const secondBand=[room.aisle-room.sideDoor/2,room.aisle+room.sideDoor/2];
export const gateReaders=[L.entry-L.channel,L.entry,L.entry+L.channel];
// Local endpoints also determine the side where each glass leaf is held.
// Looking down the long passage, the V10 stack doors push outward towards the court.
export const passage={
 stairs:s=>[s*L.core,s>0?13.393:11.759,s*L.core,s>0?11.759:13.393],
 book:s=>[s*L.glass,shelfDoors[+(s>0)],s*L.glass,shelfDoors[+(s<0)]],
 middle:()=>[-1.244,L.walk,1.244,L.walk],
 side:s=>[s*innerGlass,secondBand[0],s*innerGlass,secondBand[1]]
};
export const doorReach=w=>Math.min(.874,w*.453);
export const inset=.041;
function make(n){
 const walls=[];
 function add(kind,x,d,X,D,t=.114){
   if(Math.hypot(x-X,d-D)<.001)return;
   walls.push({kind,x,d,X,D,t})
 }
 const across=(kind,a,b,d,t)=>add(kind,a,d,b,d,t);
 const along=(kind,x,start,end,t)=>add(kind,x,start,x,end,t);
 const closed=n>2;
 // Include the real open leaves as short returns in the collision plan.
 function leaves([x,d,X,D]){
   const dx=X-x,dd=D-d,w=Math.hypot(dx,dd);
   for(const u of [inset,w-inset]){
     const v=x+u*dx/w,q=d+u*dd/w,t=(doorReach(w)+.022)/w;
     add('openGlass',v,q,v+dd*t,q-dx*t,.067)
   }
 }
 if(n===2)leaves(passage.middle());
 // The main hall reaches the entrance screen on 1F. On 2F a
 // continuous red-band vestibule separates it from the stair core.
 if(n===1){
   across('fixed',-3.00,3.00,L.threshold,.04);
   across('lowDesk',-3.18,3.18,3.941,.72);
   for(const s of sides)along('lowDesk',s*2.905,3.944,7.30,.65)
 }else{
   across('red',-L.core,closed?L.core:-1.239,L.walk);
   if(!closed)across('red',1.239,L.core,L.walk);
   if(n===2)across('upperFront',-L.corner,L.corner,.231,.213)
 }
 across('stairWindow',-L.core,L.core,L.stairEnd,.226);
 across('liftFace',L.core,9.17,L.rail,.211);
 along('lift',9.17,L.rail,17.42,.199);
 across('lift',L.core,9.17,17.42,.199);
 if(n===4)across('stop',-L.split,L.split,L.start,.129);
 for(const s of sides){
   leaves(passage.stairs(s));
   if(!closed)leaves(passage.book(s));
   if(n===2)leaves(passage.side(s));
   const edge=(kind,a,b,d,t)=>across(kind,a*s,b*s,d,t);
   const line=(kind,x,a,b,t)=>along(kind,x*s,a,b,t);
   line('core',L.core,13.39,L.stairEnd,.208);
   line('newel',L.split,L.start-.08,L.landing,.203);
   line('jamb',L.core,L.walk,11.766,.144);
   edge('wall',L.core,8.22,L.walk,.197);
   edge('inner',8.22,L.glass,L.walk,.137);
   edge('parapet',s>0?9.17:L.core,L.inner,L.rail,.225);
   line('parapet',L.inner,L.rail,n>1?40.93:L.first,.215);
   if(n===1)line('parapet',L.inner,L.last,40.93,.215);
   else line('parapetEnd',L.inner,40.93,L.back,.178);
   if(n===1){
     line('parapetEnd',L.inner,40.93,L.back,.178);
     for(const d of [L.first,L.last])edge('stairEdge',L.low,L.inner,d,.142)
   }
   line('court',L.glass,L.walk,shelfDoors[0],.138);
   if(closed)line('closed',L.glass,...shelfDoors);
   line('court',L.glass,shelfDoors[1],L.bath,.138);
   line('stone',L.glass,L.bath,L.end,.158);
   line('endWindow',L.side,L.end,L.back,.194);
   edge('endWindow',L.inner,L.side,L.back,.197);
   edge('stone',L.glass,L.side,L.bath,.17);
   edge('stone',L.glass,22.57,L.end,.135);
   edge('women',22.57,23.87,L.end,.125);
   edge('stone',23.87,wcDoor[0],L.end,.135);
   if(closed)edge('men',...wcDoor,L.end,.135);
   edge('stone',wcDoor[1],L.side,L.end,.135);
   line('wet',wet.x,L.bath,L.end,.138);
   line('frost',L.side,L.bath,L.end,.213);
   if(!closed){
     // The blind wall and the urinal service chase meet the outside wall.
     // There is only one way round the screen, on the basin side.
     edge('wet',wet.corner,wet.outer,wet.screen,.184);
     line('wet',wet.outer,wet.screen,L.end,.121);
     line('chase',wet.back+.101,L.bath,wet.screen,.202);
     for(let i=0;i<3;i++)edge('partition',wet.x,wet.front+.058,wet.row+i*wet.pitch,.058);
     edge('wet',wet.x,wet.step,wet.row+3*wet.pitch+.087,.174);
     line('plinth',wet.front,wet.row,wet.row+3*wet.pitch,.032);
     for(const v of wet.ends)edge('screen',wet.back-.712,wet.back,v,.048);
     line('leaf',wcDoor[1]-.087,L.end-1.117,L.end-.09,.048);
     line('outer',L.side,11.53,L.bath,.233);
     line('blank',L.side,8.136,11.53,.24);
     line(n===1?'outer':'blackdoor',L.side,6.07,8.136,.246);
     line(n===1?'blue':'outer',L.side,n===1?3.84:L.front,6.07,.243)
   }
   if(n===1){
     edge('fixed',7.445,L.corner,L.threshold,.12);
     for(const x of [2.64,7.8,12.928,15.64])line('post',x,-.399,.931,.535);
     // Recessed return at the joint between the straight storefront and
     // the slanted glazing. Beyond it the reading lounge continues.
     line('post',L.corner,L.threshold,room.cornerD,.137);
     add('angle',s*L.corner,room.cornerD,s*recessX,room.alcove,.227);
     edge('loungeGlass',recessX,room.end,room.alcove,.16);
     line('loungeEnd',room.end,room.alcove,room.wall,.196);
     edge(s>0?'historyShort':'history',room.divider,s>0?27.687:L.side,room.wall,.211);
     if(s>0){
       edge('discussion',27.687,29.043,3.844,.148);
       edge('historyShort',29.043,L.side,3.844,.2);
       for(const d of interior[1].booths){
         edge('booth',boothEdge,L.side,d-1.24,.058);
         line('booth',boothEdge,d-1.24,d-.52,.056);
         line('booth',boothEdge,d+.53,d+1.24,.056);
         // The open glass panel lies against the wall side of the entrance.
         edge('boothLeaf',boothEdge+.026,boothEdge+.89,d-.489,.035)
       }
       edge('booth',boothEdge,L.side,11.532,.058)
     }
   }else if(n===2){
     edge('upperFront',L.tip,L.side,L.front,.212);
     add('angle',s*L.corner,.231,s*L.tip,L.front,.227);
     line('hall',innerGlass,.232,secondBand[0],.135);
     line('hall',innerGlass,secondBand[1],L.walk,.135);
     if(s<0){
       const {inner,outer,front,back}=cornerRoom;
       line('cornerGlass',outer,front,back,.076);
       edge('cornerReturn',inner,outer,back,.076)
     }
   }
 }
 if(n===1){
   const {near,far,pier,depth}=rearGate;
   for(const s of sides){
     const x=s*L.sideGate;
     along('iron',x,near,far,depth);
     across('ironTip',s*L.side,x,near,.213);
     for(const d of [near,far])along('ironPier',x,d-pier/2,d+pier/2,pier)
   }
   across('barrier',-L.sideGate,L.sideGate,far,.238)
 }
 return walls
}
export const walls=[null,...[1,2,3,4].map(make)];
export const isBalustrade=k=>['parapet','parapetEnd','stairEdge'].includes(k);
