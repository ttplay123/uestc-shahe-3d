import {corner,landing,incline,medStone} from './medical-plan.js';
import {site} from './north-grid.js';
import {districts} from './video-districts.js';
import {shelters} from './garden-plan.js';
import {laneFootprints,carts,binsAt,switches} from './lane-plan.js';
import {whiteGate,gateClosed} from './swim-lane.js';
import {buses} from './east-campus-plan.js';
import {shuttles} from './rear-plan.js';
import {linkAxis,palms} from './college-plan.js';
import {fieldSide,announce,retractors} from './racket-plan.js';
import {cycleRow} from './north-land-plan.js';
import {counterLine,roomBoxes,parcel,shopFronts,pf,stripeDoor,diningWalls,stalls,outdoorSets} from './video-rooms.js';

const cream='#fffaf0',teal='#097162',steel='#547471',ash='#7b8988',sill='#b49a72';
const colours={table:'#799bbe',pier:'#575c57',store:'#bfc3bb',drinks:'#bd7770',rope:'#b66e45',
 rack:'#5b8ac3',desk:'#dfb165',box:'#c99956',water:'#739cc4',wall:'#264b43'};
export const fixtureTint=t=>colours[t]||ash;
const rect=(at,x,y,w,d)=>[at(x-w/2,y-d/2),at(x+w/2,y-d/2),at(x+w/2,y+d/2),at(x-w/2,y+d/2)];
const dining=[[128.45,127],[counterLine,127],[counterLine,142.44],[166.08,148.42],[144.95,148.42],
 [144.95,170.1],[128.45,170.1]].map(p=>site(...p));
const front=[rect(pf,12.6,3.85,25.2,7.7)];
const equipment=Object.entries(roomBoxes).flatMap(([kind,fits])=>fits.map(([x,y,w,d,t])=>
 [rect(kind==='feng'?site:pf,x,y,w,d),fixtureTint(t)]));
const painted=cycleRow.map(({p:[x,y],az})=>{
 const u=.784*Math.cos(az),v=.784*Math.sin(az);
 return [[x-u,y-v],[x+u,y+v]]
});
const all=districts.flatMap(d=>d.edges.map(({f,type})=>[[f.at(-f.len*.5,0),f.at(f.len*.5,0)],type]));
const sleeper=districts.flatMap(d=>d.steps);
const posts=districts.flatMap(d=>d.posts);
const centerline=(f,width)=>[f.at(-width/2,0),f.at(width/2,0)];

export function mappedSurvey(polygon,s,id,stairs,opening){
 const line=(r,c=steel,t=1)=>polygon([r],null,c,t/s);
 for(const {ring,id:key} of laneFootprints)polygon([ring],key==='shed'?'#9badb3':'#d6cfba','#727d74',.634/s);
 for(const {f,w,bikes} of shelters)polygon([rect(f.at,0,0,w,2.412)],bikes?'#9aaab7':'#74a290',cream,.52/s);
 // An overhead gallery. A pale strip bordered by two dashed rails leaves
 // the walkable ground visible on the crossing between the colleges.
 polygon([rect(linkAxis.at,0,0,linkAxis.len,3.76)],'#95b9bb68');
 for(const z of [-1.81,1.81])for(let x=-linkAxis.len*.5;x<linkAxis.len*.5;x+=1.28){
   line([linkAxis.at(x,z),linkAxis.at(Math.min(x+.819,linkAxis.len*.5),z)],'#567b77',.731)
 }
 for(const f of [...shuttles,...buses]){
   polygon([rect(f.at,0,0,10.67,2.592)],'#a3b8bd',steel,.58/s);
   if(s>2)polygon([rect(f.at,4.122,0,.672,2.131)],'#50748c')
 }
 for(const f of palms)polygon([rect(f.at,0,0,5.394,3.987)],'#7ea374',sill,.53/s);
 for(const {f,n,w,toe,run} of sleeper){
   if(s>1.68&&toe-run>.021)polygon([rect(f.at,0,(toe-run)/2,w,toe-run)],'#e2d3bb');
   if(s>1)stairs(f.at,-w/2,toe-run,w/2,toe,false,n);
 }
 const {top,step,n,back,end}=landing,a=top+step*n;
 polygon([[[-a,-back],[0,-back],[0,0],[end,0],[end,top],[incline.returnX,top],
   [incline.returnX,a],[-a,a]].map(p=>corner.at(...p))],'#e2d3bb',sill,.44/s);
 polygon([rect(medStone.at,0,0,6.451,1.589)],'#f2e4c5','#935837',.879/s);
 if(s<1)return;
 for(let i=0;i<n;i++){
   const d=top+i*step;
   line([corner.at(-d,-back),corner.at(-d,d),corner.at(incline.returnX,d)],sill,.46)
 }
 polygon([rect(corner.at,(end+incline.returnX)/2,top+incline.width/2,end-incline.returnX,incline.width)],'#c1c0ba',sill,.49/s);
 for(const [pair,type] of all)line(pair,type==='sliding'?'#9e5c3a':type==='brick'?'#926857':steel,type==='dark'?1.275:.954);
 const {at,half}=whiteGate;
 if(gateClosed())line(centerline(whiteGate,half*2),'#bd5036',2.678);
 else for(const sign of [-1,1])line([at(sign*half,0),at(sign*half,-half)],teal,1.69);
 line(centerline(fieldSide,6.39),'#a45f44',1.97);
 line(centerline(announce,6.64),'#45635e',1.59);
 for(const {f,w,d} of switches)polygon([rect(f.at,0,0,w,d)],'#9aab9b');
 for(const f of carts)polygon([rect(f.at,-.28,0,3.142,1.335)],'#ac7151',cream,.44/s);
 polygon([rect(binsAt.at,0,0,4.572,1.105)],'#538471');
 if(s>1.61){
   for(const d of districts)for(const {f,glass} of d.doors)opening(f.at,0,.067,glass*.5);
   for(const {f,r} of posts)polygon([rect(f.at,0,0,r*2,r*2)],'#697f76');
   for(const {at} of retractors)polygon([rect(at,0,0,.341,.341)],'#445e59');
   for(const x of shopFronts)line([parcel.at(x-.88,0),parcel.at(x+.88,0)],teal,1.41)
 }
 if(s<=2.22)return;
 for(const row of painted)line(row,'#508088',.95);
 polygon([dining],cream,id==='A12'?teal:sill,1.261/s);
 polygon(front,cream,id==='L01'?teal:sill,1.261/s);
 for(const [ring,colour] of equipment)polygon([ring],colour);
 for(const [u,v] of outdoorSets)polygon([rect(site,u,v,1.31,1.53)],'#caa070');
 for(const {f} of diningWalls)line(centerline(f,f.len),'#577a84',1.19);
 for(const {f,n} of stalls)polygon([rect(f.at,0,0,f.len,1.012)],n===8?'#558e71':'#ca8a51');
 const {u,w}=stripeDoor;
 line([site(u-w/2,170.1),site(u+w/2,170.1)],teal,2.27)
}
