import {mappedSurvey} from './survey-map.js';
import {deliveryWing,frontDoors,parcel,shopFronts,cardWindow,cardSteps} from './video-rooms.js';
import {data} from './places.js';
import {st,gates,frame,courtFrame} from './north-grid.js';
import {northSurfaces} from './north-surface-plan.js';
import {track,netLine,laneGeometry,plateau,tables,frames,exercise,fences,
        ramps,poolWall,poolRings,pitchTurf,pitchWalk,pitchDoors} from './field-plan.js';
import {carParks} from './garage-layout.js';
import {sections,run,aisle,top,flights,walkPads} from './stand-plan.js';
import {gymFlights,sideReaders,smallDoor,rearGym} from './gym-plan.js';
import {sideGate} from './west-layout.js';
import {food,fittings,foodStairs,room,turnStair,serviceBridge,fengDoor} from './food-plan.js';
import {east,printShop as print} from './east-plan.js';
import {northFences} from './north-land-plan.js';
import {hallDoors,standRing,turnWall,shortRail,arcade,washDoors,roomDoor} from './stand-layout.js';
import {third,gymPorch} from './academic-plan.js';

// The old survey treats roofs above paths as closed buildings. Draw the
// actual ramps, access lanes and grandstand instead of the roof outlines.
export const replacedFootprints=new Set(['A16','A23','A29','A31','A32','A34','A36','A37','A40','A42','A43','A45','A46']);
const tones={asphalt:'#cdd2cd',slabs:'#efede1',plaza:'#f1eada',forecourt:'#eae7db',garden:'#e2d1a9',inlay:'#c7cbcb',
 soil:'#ab987d',beds:'#88a975',brick:'#dbb29e',concrete:'#dedbcf',grass:'#b4cca1'};
const fieldSet=data.grounds.filter(([kind])=>['basketball','tennis','padel','swimming_pool'].includes(kind));
const rect=(at,x,z,X,Z)=>[at(x,z),at(X,z),at(X,Z),at(x,Z)];
const active='#026c5a',rail='#526d63',chalk='#fffef3',step='#b2986c';
const {radius,bend,trackWidth,footballHalfWidth:D}=laneGeometry;
function loop(r,end=Infinity){
 const pts=[];
 for(const s of [1,-1])for(let i=0;i<=38;i++){
   const a=Math.PI*(i/38-.5);
   pts.push(track.at(s*Math.min(end,bend+r*Math.cos(a)),s*r*Math.sin(a)))
 }
 return pts
}
const trackEdge=loop(radius+trackWidth),grass=loop(radius,laneGeometry.turfEnd),lanes=Array.from({length:7},(_,i)=>loop(radius+(i+1)*1.218));
// Compute linework once. Keep the overview legible, then add centre
// lines, keys and service boxes when each court is large enough.
const stripes=[],details=[];
function mark(at,l,w){
 stripes.push(rect(at,-l,-w,l,w),[at(0,-w),at(0,w)])
}
function circle(at,r){
 return Array.from({length:20},(_,i)=>at(r*Math.cos(i*Math.PI/10),r*Math.sin(i*Math.PI/10)))
}
for(const [kind,[rim]] of fieldSet){
 if(kind!=='basketball'&&kind!=='tennis')continue;
 const {at,length}=courtFrame(rim);
 if(length>45)continue;
 if(kind==='basketball'){
   mark(at,14,7.5);
   details.push(circle(at,1.8));
   for(const d of [-1,1])details.push(rect(at,d*8.2,-2.45,d*14,2.45))
 }else{
   mark(at,11.885,5.485);
   details.push(rect(at,-11.885,-4.115,11.885,4.115),rect(at,-6.4,-4.115,6.4,4.115),[at(-6.4,0),at(6.4,0)])
 }
}
for(const {at} of frames){
 mark(at,10,5);
 details.push(rect(at,-6.95,-5,6.95,5),[at(-6.95,0),at(6.95,0)])
}
for(const {center,az,westIndex} of data.edits.pitches){
 const {at}=frame(center,az);
 mark(at,19.2,westIndex===1?8.5:8.85);
 stripes.push(circle(at,3));
 for(const d of [-1,1])details.push(rect(at,d*19.2,-1.5,d*20.25,1.5))
}
export const fittingTint=kind=>({
 kitchen:'#f0c588',fridge:'#84b7c4',counter:'#ac6f3b',stool:'#dec3a0',table:'#b67f56',
 cornerBooth:'#7b9d90',booth:'#7b9d90',water:'#629ab6',wall:'#be935e'
})[kind]||'#807f77';

export function mapGround(polygon,s,small,id){
 if(!small&&s>.4){
   for(const [k,polys] of Object.entries(northSurfaces))for(const poly of polys)polygon(poly,tones[k]);
 }
 polygon([plateau],'#deded2');
 polygon([pitchTurf],'#aac696');
 polygon([poolWall],'#e0ded3');
 polygon([trackEdge],'#b96852');
 polygon([grass],id==='S01'?'#549360':'#89b66d');
 if(s>1.15){
   const L=netLine;
   polygon([rect(track.at,-L,-D,L,D)],null, chalk,.92/s);
   polygon([[track.at(0,D),track.at(0,-D)]],null,chalk,.83/s);
   polygon([Array.from({length:28},(_,i)=>track.at(9.15*Math.cos(i*Math.PI/14),9.15*Math.sin(i*Math.PI/14)))],null,chalk,.78/s);
   for(const d of [-1,1]){
     polygon([rect(track.at,L*d,-20.1,(L-16.5)*d,20.1)],null,chalk,.75/s);
     polygon([rect(track.at,L*d,-9.16,(L-5.5)*d,9.16)],null,chalk,.75/s)
   }
   if(s>2.25)for(const ring of lanes)polygon([ring],null,'#ebc2a8',.63/s)
 }
 for(const [kind,rings] of fieldSet){
   const [key,tint]=kind==='basketball'?['S02','#5b9fcc']:kind==='swimming_pool'?['S03','#67b8c6']:
     kind==='tennis'?['S04','#519c93']:['S06','#3978a7'];
   polygon(rings,id===key?active:tint,chalk,.83/s)
 }
 for(const p of data.edits.pitches){
   const selected=id===p.id||id==='S05';
   polygon([p.ring],selected?'#418562':'#75a06b',selected?'#065d4b':chalk,(selected?1.9:.92)/s)
 }
 if(s>1.65&&!small){
   for(const line of stripes)polygon([line],null,'#f8f8e9',.72/s);
   if(s>2.62)for(const line of details)polygon([line],null,'#f9f7e8',.62/s)
 }
 polygon([pitchWalk],'#b5cfe5');
 for(const {f,half,len} of ramps){
   polygon([rect(f.at,-half,-len,half,0)],'#e1ad90',chalk,.57/s);
   if(s>2)for(let i=0;i<Math.floor(len/2);i++){
     const z=-(i+.5)*2;
     polygon([[f.at(-half*.52,z-.36),f.at(0,z+.31),f.at(half*.52,z-.36)]],'#fff6e1')
   }
 }
 if(s>1){
   for(const {a,b,kind} of fences){
     const closed=kind==='stop'||kind==='sliding'||kind==='belowStair';
     polygon([[a,b]],null,closed?'#9b553a':rail,(closed?2.18:1.01)/s)
   }
   for(const {a,b} of northFences)polygon([[a,b]],null,'#929783',.75/s);
   for(const f of tables)polygon([rect(f.at,-1.37,-.765,1.37,.765)],'#2476af',chalk,.45/s);
   for(const {f,w,d} of exercise)polygon([rect(f.at,-w/2,-d/2,w/2,d/2)],'#82714d');
   for(const {at,w,d} of poolRings){
     for(let i=-3;i<=3;i++)polygon([[at(-w/2,i*d/8),at(w/2,i*d/8)]],null,'#caeaed',.63/s)
   }
   for(const {at} of frames)polygon([[at(0,-4.27),at(0,4.27)]],null,chalk,.72/s)
 }
 for(const {hole,f,width:w,len,booth} of carParks){
   polygon([hole],'#849695','#536c66',.73/s);
   polygon([rect(f.at,-w/2,-len,w/2,-len*.73)],'#647672');
   if(booth)polygon([rect(f.at,booth[0]-1.24,booth[1]-1.35,booth[0]+1.24,booth[1]+1.35)],'#968e7a',chalk,.7/s);
   if(s>1)for(const d of [-1,1]){
     const x=w*.239*d;
     polygon([[f.at(x-.74,-4-d),f.at(x,-4+d),f.at(x+.74,-4-d)]],chalk)
   }
 }
}

export function mapFeatures(polygon,s,small,id){
 const fill=id==='A23'?active:'#cec6b4';
 polygon([standRing],fill,rail,.81/s);
 polygon([turnWall],fill,rail,.81/s);
 for(const [x,z,X,Z] of walkPads)polygon([rect(st,x,z,X,Z)],'#f5eddb');
 for(const [a,b,i,kind] of sections){
   polygon([rect(st,a,aisle+run*i,b,top)],{blue:'#43749f',gold:'#d7a850',dark:'#724d68'}[kind])
 }
 if(s>1.88){
   // The covered walk is underneath the last rows. Show it as a
   // continuous passage to the rear exit without cutting the seat rows.
   const {left,right,mouth,inner,outer,end,glassEnd}=arcade;
   polygon([rect(st,mouth,inner,right,outer)],'#fffef7');
   polygon([rect(st,left,outer,right,end)],'#fffef7');
   polygon([rect(st,right,end-.23,glassEnd,end)],'#318398');
   polygon([[shortRail.at(-shortRail.len/2,0),shortRail.at(shortRail.len/2,0)]],null,rail,.84/s);
   for(const [x,X] of washDoors)polygon([rect(st,x,10.38,X,inner)],'#fffef7');
   polygon([rect(roomDoor.at,-roomDoor.width/2,-.19,roomDoor.width/2,.029)],'#716957');
   for(const x of gates.C.posts)polygon([rect(gates.C.at,x-.103,-.32,x+.103,.32)],rail)
 }
 const stairs=(at,x,z,X,Z,across,n=7,color=step)=>{
   polygon([rect(at,x,z,X,Z)],color,small?null:'#846f4e',.48/s);
   if(s>2.14)for(let j=1;j<n;j++){
     const v=z+(Z-z)*j/n,u=x+(X-x)*j/n;
     polygon([across?[at(u,z),at(u,Z)]:[at(x,v),at(X,v)]],null,'#fff3d7',.58/s)
   }
 };
 for(const {x,t,X,T,along} of flights)stairs(st,x,t,X,T,along);
 for(const {f,s:dir,base,top,end,edge,width} of gymFlights){
   stairs(f.at,dir*base,edge-width,dir*top,edge,true,10);
   polygon([rect(f.at,dir*top,.6,dir*end,edge)],'#d6c5a4',rail,.62/s)
 }
 polygon([rect(deliveryWing.at,-13.94,-4.35,13.94,4.35)],'#c7b790',rail,.61/s);
 polygon([rect(print.at,print.door-print.half,print.depth/2,print.door+print.half,print.lip)],'#d4bda1',rail,.46/s);
 stairs(print.at,print.door-print.half,print.lip,print.door+print.half,print.toe,false,print.steps);
 for(const d of [-1,1]){
   polygon([rect(east.at,d*3.86,-1.86,d*9.03,2.92)],id==='G02'?active:'#4076a0',chalk,.66/s)
 }
 for(const {u,w} of frontDoors)stairs(fengDoor.at,u-169-w/2,.07,u-169+w/2,2.25,false,3);
 polygon([rect(parcel.at,25.2,-6.5,35.2,0)],'#c6c4ba',rail,.65/s);
 polygon([rect(parcel.at,-10,-6.5,0,0)],'#bccbd1',rail,.65/s);
 if(s>1.5){
   const {x,width:w,landing:l,depth:d,steps:n}=cardSteps;
   polygon([rect(cardWindow.at,-6.7,0,6.7,l)],'#d7c4ab',rail,.53/s);
   stairs(cardWindow.at,x-w/2,l,x+w/2,l+d,false,n);
   polygon([[cardWindow.at(-5.21,.71),cardWindow.at(.52,.71)]],null,'#41756c',1.63/s)
 }
 if(s>2)polygon([rect(serviceBridge.at,-1.31,0,1.31,6.89)],'#99bcc2','#338297',.62/s);
 for(const {f,width:w,a,b,end} of foodStairs){
   const tint=f===turnStair?'#e3b94e':'#477c9e';
   stairs(f.at,-w,a,0,b,false,9,tint);stairs(f.at,0,a,w,b,false,9,tint);
   polygon([rect(f.at,-w,b,w,end)],tint)
 }
 if(s<=.72)return;
 const opening=(at,x,z,r=1.5,forward=1)=>{
   polygon([[at(x-r,z),at(x+r,z)]],null,chalk,.73+1.23/s);
   const d=Math.max(1.4,2.9/s);
   const t=z+forward*(.18+.7/s);
   polygon([[at(x-d*.66,t+d*forward),at(x+d*.66,t+d*forward),at(x,t)]],active,chalk,.81/s)
 };
 if(!small)mappedSurvey(polygon,s,id,stairs,opening);
 for(const {u,w} of frontDoors)opening(fengDoor.at,u-169,0,w/2);
 opening(serviceBridge.at,0,0,1.27);
 for(const x of shopFronts)opening(parcel.at,x,0,.91);
 opening(print.at,print.door,print.depth/2,1.09);
 for(const d of [-1,1])opening(east.at,d*east.walk,1.76,.89);
 for(const g of Object.values(gates))opening(g.at,0,0,g.half,-1);
 if(s>1.27){
   for(const f of pitchDoors)opening(f.at,0,0,1.11,1);
   for(const f of hallDoors)opening(f.at,0,.08,f.width/2);
   opening(gymPorch.at,0,1.35,2.77);
   opening(rearGym.at,smallDoor,1.33,1.61);
   opening(third.at,0,.24,3.08);
   for(const x of sideReaders)polygon([rect(sideGate.at,x-.14,-.832,x+.14,.832)],'#2d4357')
 }
 if(s>2.14){
   polygon([rect(food.at,0,-room.d/2,room.w,room.d/2)],'#fff8ec',id==='L09'?active:'#9c764a',1.18/s);
   for(const {x,z,w,d,kind} of fittings)polygon([rect(food.at,x-w/2,z-d/2,x+w/2,z+d/2)],fittingTint(kind));
   opening((u,v)=>food.at(v,room.entry-u),0,room.w,room.half)
 }
}
