import {pair,P,handrail} from './teaching-kit.js';
import {firstHall,firstUpper,lobbyStair,endStair,firstTop,upperY} from './first-plan.js';
import {faculty} from './faculty-plan.js';
import {second} from './second-plan.js';

const tiles={chalk:'chalkFloor',oak:'oakFloor'};
// The tread tops use the same integer rise schedule as footLevel. Only
// the eye interpolates. Ramps are continuous, including the two arcades.
function deck(root,f){
 const {l,t,r,b,rect,ring,step:s,y,cap,material,shaft}=f,lev=root.level;
 const c=tiles[material]??material;
 const H=shaft?.243:lev.layer?.49:Math.max(.093,y+.013);
 function build(bottom,height,paint){
   if(rect)root.b((l+r)/2,(t+b)/2,bottom,r-l,height,b-t,paint);
   else root.solid(ring,bottom,height,paint)
 }
 if(!s)build(y-H,H,c);
 else{
   const g=root.at(s.x0,s.z0,y,s.a),h=s.Y-y;
   if(s.n){
     const rise=h/s.n,len=s.len/s.n;
     for(let i=0;i<s.n;i++){
       const top=(i+1)*rise,base=shaft?top-.28:-H;
       g.b((i+.5)*len,0,base,len,top-base,s.w,c);
       const w=shaft?.048:.037;
       g.b(i*len+w*.5-.011,0,top-.044,w,.039,s.w-(shaft?.309:.005),material==='chalk'?'stone':f.outside?'dove':'ash');
       if(shaft||s.n>=3&&!f.outside){
         g.b(i*len-.004,0,top-.057,.012,.011,s.w-(shaft?.309:.023),'basin')
       }
     }
     if(shaft){
       const run=Math.hypot(s.len,h);
       g.b(s.len/2,0,h/2-.328,run,.151,s.w-.036,'wall',0,{rz:Math.atan2(h,s.len)});
       // Brushed rail on the wall and a separate centre balustrade.
       const v=lev===firstHall&&s.x<180?-s.w/2+.149:s.w/2-.147;
       handrail(g,.056,v,.046,s.len-.072,v,h+.022,'wall',1.01,[0,Math.sign(v)*.129])
     }
   }else{
     // A cut profile keeps the ends exactly at x=0 and x=len, with
     // no overhanging lip or horizon-visible overlap between ramps.
     g.solid([[0,-H],[s.len,-H],[s.len,h],[0,0]],-s.w/2,s.w,c,true)
   }
 }
 if(Number.isFinite(cap)&&!f.ramp&&(!f.outside||material==='basalt')){
   const thick=lev===firstHall&&cap===firstTop?upperY-.49-firstTop:lev===firstUpper||shaft?.225:.241;
   build(cap,thick,material==='basalt'?'soft':'ceiling')
 }
}
// The four end windows are white from the hall, with a darker metal
// rebate and a continuous stone sill on the street side. Start at grade
// so a low camera never sees through the riser below the curtain wall.
function corridorWindow(g,w,H,rail,sill,head,n,dir){
 const t=g.at(0,0,0,dir<0?P:0),out=.204;
 t.b(0,.009,-g.y,w,sill+g.y-.01,.205,'cladding');
 t.b(0,out,-g.y,w+.131,sill+g.y-.03,.162,'cladding');
 t.b(0,out,head-.57,w+.147,H-head+.592,.179,'cladding');
 t.b(0,out+.042,sill-.093,w+.189,.08,.327,'stone');
 t.b(0,out+.051,head-.611,w+.163,.069,.201,'stone');
 for(const s of pair)t.b(s*(w*.5-.058),out,sill-.064,.227,head-sill-.489,.172,'cladding');
 const h=head-sill-.588;
 for(let j=0;j<=n;j++){
   const x=j*w/n-w*.5;
   t.b(x*(w-.36)/w,.186,sill,.067,h,.109,'ink')
 }
 for(const y of [sill,rail,head-.642])t.b(0,.181,y,w-.349,.073,.108,'ink')
}
function window(g,w,H,type,d){
 const isSlot=type==='window',tall=type==='tallGlass',entry=type==='entryGlass';
 const porch=type==='foyerGlass'&&g.y<1;
 const sill=isSlot?.93:tall?.59:entry?.274:porch?.278:.097,head=tall?H-.237:porch?2.943:H-.081;
 const black=tall||type==='foyerGlass'||type==='porchGlass',steel=entry?'lead':black?'ink':'white';
 const n=Math.max(entry?1:2,Math.round(w/(tall?5.13:isSlot?1.237:1.678)));
 const gap=w/n;
 const rail=sill+(head-sill)*(isSlot?.71:tall?.56:.683);
 const street=isSlot&&g.level===second;
 const outward=street&&(g.z< -40||g.x>204)?-1:1;
 if(street)corridorWindow(g,w,H,rail,sill,head,n,outward);
 g.b(0,0,-.07,w,sill+.07,d+.068,tall?'cladding':isSlot?'wall':'slate');
 g.b(0,0,sill-.047,w-.035,.067,d+.14,steel);
 g.b(0,0,head,w,Math.max(.088,H-head),d+.112,porch?'bronze':steel);
 for(let i=0;i<=n;i++){
   const x=gap*(i-n/2);
   g.b(x,0,sill,tall?.39:.067,head-sill,d+.041,tall?'chalk':steel);
   if(!i)continue;
   const u=x-gap/2,edge=gap/2-(tall?.19:.015);
   g.b(u,0,rail,edge*2,.064,d+.014,steel);
   if(tall){
     const sub=g.at(u,0,sill);
     for(const k of [-1,-.5,.5,1])sub.b(k*(edge-.036),0,0,.082,head-sill,d-.017,'ink');
     sub.b(0,0,.016,edge*2,.068,d-.009,'ink');
     for(const s of pair)sub.b(0,s*.087,0,edge*2+.144,.123,.18,'putty');
     for(const k of [-.75,.75])sub.b(k*edge,0,(rail-sill)*.508,edge*.5,.045,d-.033,'ink')
   }
   g.pane(u,0,sill+.016,edge*2-.02,head-sill-.014,street?'streetGlass':isSlot?'clear':tall?'sky':'smoke',outward<0?P:0);
   if(entry&&w>2||porch)for(const s of pair)
     g.sign('stripe',u,.034*s,.929,edge*2-.027,.133,s<0?P:0)
 }
}
function wall(root,f){
 const {w,x,z,y,H,d,a,kind:k}=f,g=root.at(x,z,y,a),h=H-y;
 if(k==='clear')return; // exterior arcade has its own sills and frames
 if(k==='rail'){
   const [u,v]=f.base??[y,y];
   handrail(g,-w/2,0,u-y,w/2,0,v-y,f.upperJoin?'join':'steel');
   return
 }
 if(k==='window'||k.endsWith('Glass'))return window(g,w,h,k,d);
 if(k==='coping'){
   g.b(0,0,-.042,w,h-.041,d,'granite');
   g.b(0,0,h-.106,w+.04,.052,d+.101,'basin');
   g.b(0,0,h-.054,w+.07,.061,d+.141,'slate');
   return
 }
 const main=root.level===faculty,first=root.level===firstHall||root.level===firstUpper;
 const c={paint:first?'wall':'chalk',stone:'quartz',lift:'chalk',exchange:'cladding',black:'slate'}[k]??k;
 const floor=(main&&k!=='black'&&h>2.7)||k==='granite'||k==='exchange'?0:y;
 // The plinth is marginally deeper on both sides. End joints are
 // truncated rather than drawing duplicate coplanar faces.
 const bottom=floor-y;
 const cap=(h>2.36&&!f.decor&&!f.shaft)?Math.max(h+.126,first&&y===upperY?4.52:0):h;
 g.b(0,0,bottom,w,cap-bottom,d,c);
 if(f.upperOnly||w<.14||h<1.69||f.decor)return;
 const plinth=k==='ivory'?.27:k==='greyWall'||k==='granite'?.276:f.pale?.085:k==='paint'&&first?.16:.193;
 const skirting=k==='ivory'?'basin':k==='greyWall'||k==='granite'?'slate':k==='paint'&&f.pale?'ash':'jet';
 g.b(0,0,-.011,w-.019,plinth+.011,d+.059,skirting);
 if(h>2.83&&!f.shaft){
   g.b(0,0,h-.081,w-.027,.073,d+.054,k==='ivory'?'cream':k==='granite'?'stone':'putty');
   if(k==='greyWall'){
     for(const t of [.918,.96])g.b(0,0,t,w-.022,.016,d+.03,'silver')
   }
 }
}
function edgeTrim(root){
 if(root.level===firstHall){
   const s=lobbyStair,e=endStair;
   // Cap the inner well at ground level, leave the void open above.
   const w=s.X-s.x-s.w,d=s.Z-s.z-s.w/2;
   root.b((s.x+s.X)/2,s.Z-d/2,.19,w,.97,d,'nightStone');
   root.b(s.x+s.w/2+.041,s.Z-d/2,1.153,.102,.238,d-.052,'slate');
   root.b((s.x+s.X)/2,s.z+s.w/2+.04,1.15,w,.218,.093,'slate');
   root.b(s.X-s.w/2-.045,s.Z-d/2,1.161,.101,.236,d,'slate');
   root.b(s.X-.001,41.98,upperY-.358,s.w+.039,.372,.115,'wall');
   root.b(e.x-.017,e.Z,upperY-.341,.167,.35,e.w,'wall');
   root.b(e.x-.016,e.z,firstTop,.144,.754,e.w,'wall');
   // Narrow soffits between staggered ceiling heights.
   root.b(170.72,47.405,4.517,.278,.683,4.429,'quartz');
   root.b(198.087,45.194,4.484,5.771,.715,.156,'putty');
   root.b(198.087,37.733,4.285,5.834,.271,.139,'putty');
   // End of the stair and WC share a refitted reveal.
   root.b(205.83,47.384,5.031,.204,5.14,4.387,'wall')
 }else if(root.level===faculty){
   for(const s of pair){
     for(const [x0,z0] of [[s<0?57.71:58.03,s<0?-17.28:-17.46]]){
       const x=x0*s;
       for(const t of [-1,1])root.b(x+5.26*t,-9.22,4.243,.266,.439,3.024,'dove');
       root.b(x,z0+2.51,3.94,10.524,.651,.199,'ash');
       root.b(x,-12.1,4.201,10.511,.474,.174,'dove')
     }
     for(const z of [-9.22,s<0?-55.55:-61.91])root.b(104.85*s,z,3.78,.166,.691,3.028,'putty')
   }
 }else if(root.level===second){
   // Edge beams below the upper galleries where the floor changes level.
   for(const x of [166.376,185.604])root.b(x,-31.04,4.115,.268,.376,4.976,'cold');
   for(const z of [-24.54,-5.68])root.b(191.965,z,4.113,5.146,.391,.281,'cold')
 }
}
export function structure(g){
 for(const f of g.level.surfaces)deck(g,f);
 for(const f of g.level.walls)wall(g,f);
 edgeTrim(g)
}
