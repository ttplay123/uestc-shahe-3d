import {corner as medCorner,landing,glazedBays} from './medical-plan.js';
import {schoolFront,ribbonWindows} from './software-plan.js';
import {frontageBays,firstFace,firstCurtains,paneSetback} from './east-campus-plan.js';
import {sportsWindows,utilityWindows} from './lane-plan.js';
import {fourthPanes} from './college-plan.js';
import {portalBay} from './video-districts.js';
import {customBay} from './academic-plan.js';
import {data,basis,d2,height,xin} from './places.js';
import {cornerWall} from './south-layout.js';
import {partitionHeight,openWalls} from './hall.js';
import {coveredSides} from './covered.js';
import {spatialIndex} from './solids.js';
import {courtBlocks,onDeckWing,courtWindows} from './xin-north-plan.js';
import {isCourtWall} from './gui-terrace.js';
import {xin3Skin,xin3Opening} from './xin3-skin.js';

export function styleFor(b){
 if(b.kind==='roof')return'flat';
 if(b.id==='A44'||b.id==='A33'||b.id==='A27')return'limestone';
 if(b.kind==='dormitory'||b.kind==='apartments')return'dorm';
 if(b.id==='A51')return'main';
 if(b.id==='A12'||b.id==='A15')return'cafe';
 if(b.id==='A58')return'library';
 if(b.id==='A38')return'gym';
 if(b.id==='A41'||b.id==='A47'||b.id==='B09'||b.id==='A54')return'hall';
 if(['A24','A22'].includes(b.id))return'office';
 return b.kind==='school'?'hall':'sand'
}
export const windowPitch=style=>style==='limestone'?3.16:style==='dorm'?3.28:style==='cafe'?4.12:3.85;
export const omitted=['A48','A53','A56','A60','A63','A65','A61','A55','A23','A49','A50','A57','A40','A42','A45','A46','A12','A14','A16','A21','A29','A30','A31','A38','A32','A34','A36','A37','A43'];
export const windows=[];
const solids=spatialIndex();
export const windowBlocked=solids.blocked;

function facade(b,poly,part){
 const style=styleFor(b),pitch=windowPitch(style),main=style==='main',gym=style==='gym';
 const big=style==='hall'||style==='cafe',dining=b.id==='A15'||b.id==='B09';
 const n=part||b.levels||Math.min(...(b.partlevels.length?b.partlevels:[Math.round(height(b)/3.8)]))||1;
 const storey=height(b,part)/n;
 const w=style==='limestone'?1.59:pitch*(gym?191:big?182:main?83:style==='dorm'?139:136)/192;
 const h=style==='limestone'?2.41:storey*(gym?31:big?115:main?108:93)/192;
 const dy=storey*(1-(gym?108:big?34:38)/192)-h/2;
 if(dining)poly=openWalls(poly);
 if(b.id==='B06')poly=xin3Skin(poly);
 for(const [index,ring] of poly.entries()){
   let area=0;
   for(let i=1;i<ring.length;i++)area+=ring[i-1][0]*ring[i][1]-ring[i][0]*ring[i-1][1];
   const reverse=(index===0)===(area<0);
   for(let j=1;j<ring.length;j++){
     const a=ring[reverse?j:j-1],p=ring[reverse?j-1:j],len=d2(a,p);
     if(schoolFront(b.id,a,p)||xin3Opening(b.id,a,p)===Infinity)continue;
     if(b.id==='B09'&&isCourtWall(a,p))continue;
     if(b.id==='B16'&&xin.customClubWall(part,a,p))continue;
     if(b.id==='B12'&&Math.abs(xin.reform.local(a)[1])<.11&&Math.abs(xin.reform.local(p)[1])<.11)continue;
     if(onDeckWing(b.id,a,p)||b.id==='B05'&&xin.marketFacade(a,p))continue;
     if(len<w)continue;
     const az=Math.atan2(p[1]-a[1],p[0]-a[0]),point=basis(a,az);
     // Match the old UV projection on each wall, including interior courtyard rings.
     const offset=a[0]*Math.cos(az)+a[1]*Math.sin(az);
     const door=dining&&partitionHeight(a,p);
     for(let s=(Math.ceil((offset+w/2)/pitch-.5)+.5)*pitch-offset;s<=len-w/2+.001;s+=pitch){
       for(let i=door?1:0;i<n;i++){
         const center=point(s,0),y=storey*i+dy;
         // The end walls and the recessed balconies now have their own
         // sash geometry. Keep the upper windows above the surveyed bays.
         if(i<=2&&xin.ends.some(f=>Math.abs(f.local(center)[1])<.16&&Math.abs(f.local(center)[0])<9.63))continue;
         if(i>0&&i<=5&&['B06','B07','B10'].includes(b.id)&&
           [xin.home,xin.one,xin.two,xin.backs[0]].some(f=>Math.abs(f.local(center)[1])<.16&&Math.abs(f.local(center)[0])<29.4))continue;
         if(i===0&&[xin.one,xin.two,...xin.backs].some(f=>Math.abs(f.local(center)[1])<.16&&Math.abs(f.local(center)[0])<34.16))continue;
         if(xin.dorms[b.id]&&i===0){
           const faces=b.id==='B05'?[...xin.court,xin.tea,xin.store,xin.sign]:b.id==='B18'?[xin.six,xin.platform]:[xin.dorms[b.id]];
           if(faces.some(f=>{
             const [u,v]=f.local(center);
             return Math.abs(v)<.25&&Math.abs(u)<(f===xin.sign?7:f===xin.store||f===xin.tea||f===xin.college||f===xin.home||f===xin.platform?60:b.id==='B05'?14:5)
           }))continue
         }
         if(b.id==='A33'&&i===0&&fourthPanes.some(({f,w})=>{const [x,z]=f.local(center);return Math.abs(x)<w*.5+1.043&&Math.abs(z)<.551}))continue;
         if(b.id==='A28'&&i===0){
           const [x,z]=medCorner.local(center);
           if(x>=0&&x<=landing.end&&z>=-landing.back&&z<=0)continue
         }
         if(portalBay(b.id,center,i)||cornerWall(b.id,center)||customBay(b.id,center)&&(b.id!=='A44'||i===0))continue;
         const tall=b.id==='A26';
         windows.push({id:b.id,center,az,w,h:tall?(i?2.304:2.658):h,y:tall&&!i?2.076:y,style,
           ground:i===0,level:i,storey,pitch,left:s,right:len-s});
         if(i===0)solids.box(point(s,.144),az,w+.14,.29)
       }
     }
   }
 }
}
for(const [index,part,polys] of data.solid){
 const b=data.buildings[index];
 if(courtBlocks.includes(b.id)||omitted.includes(b.id)||b.kind==='roof'||['A58','A47','A51','A54'].includes(b.id))continue;
 for(const poly of polys){
   if(b.id===data.edits.covered.building){for(const side of coveredSides(poly))facade(b,side,part)}
   else facade(b,poly,part)
 }
}
for(const bay of ribbonWindows){
 windows.push(bay);
 if(bay.ground)solids.box(basis(bay.center,bay.az)(0,.152),bay.az,bay.w+.15,.336)
}
for(const [frames,w,h,y] of [[sportsWindows,1.777,1.429,1.818],[utilityWindows,1.284,.891,2.361]]){
 for(const f of frames){
   windows.push({id:'S04',center:f.center,az:f.az,w,h,y,style:'sand',ground:true});
   solids.box(f.at(0,.144),f.az,w+.14,.29)
 }
}
for(const {f,w} of fourthPanes){
 windows.push({id:'A33',center:f.center,az:f.az,w,h:1.962,y:2.019,style:'limestone',ground:true});
 solids.box(f.at(0,.144),f.az,w+.14,.29)
}
for(const {id,face,x,y,w,h} of courtWindows){
 windows.push({id,center:face.at(x,0),az:face.az,w,h,y,style:'court',ground:true});
 solids.box(face.at(x,.144),face.az,w+.221,.29)
}
// Dedicated glass fronts have their own reflections and handles.
// Their centre and edge frames still need to stop both feet and camera.
for(const {portal,x,center,az,w,h,y} of glazedBays){
 windows.push({id:'A28',center,az,w,h,y,style:'curtain',ground:true});
 solids.box(portal.at(x,.154),az,w+.105,.308)
}
for(const [x,w] of firstCurtains.flat()){
 const center=firstFace.at(x,-paneSetback);
 windows.push({id:'A54',center,az:firstFace.az,w,h:2.61,y:2.182,style:'curtain',ground:true});
 const reach=.116+paneSetback;
 solids.box(firstFace.at(x,.116-reach/2),firstFace.az,w+.13,reach)
}
for(const {id,f,x,y,w,h,ground} of frontageBays){
 windows.push({id,center:f.at(x,0),az:f.az,w,h,y,style:'sand',ground});
 if(ground)solids.box(f.at(x,.144),f.az,w+.14,.29)
}
