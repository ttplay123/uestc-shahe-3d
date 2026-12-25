import {L,base,sides,room,recessX,extension} from './library-furniture.js';
import {split,curtain,milk,sill,chrome,trim} from './library-kit.js';

const skin='#d5d8d6',dark='#363f41';
const grey='#b0aeaa',stone='#766857',black='#292b2b',tile='#b6b9b7';
const pair=[-1,1];
function wing(s,x1,x2,d1,d2){
 return [s<0?-x2:x1,s<0?-x1:x2,d1,d2]
}
export function floors(k){
 const {n,slab,polygon}=k;
 const h=n===1?.945:.382;
 const floor=(l,r,f,b,c=stone,m='stone',t=h)=>slab(l,r,f,b,0,t,c,m);
 const front=n===1?L.threshold:.231;
 // Precisely adjacent, non-overlapping floor finishes: marble centre,
 // inset black verge, grey plank reading areas and flecked stack floors.
 if(n===1){
   floor(-16.6,16.6,front,3.844);
   floor(-7.25,7.25,3.844,L.walk);
   for(const s of sides){
     floor(...wing(s,7.25,7.481,3.844,L.walk),black,'stone');
     floor(...wing(s,7.481,32,room.wall,L.walk),'#949698','plank');
     // The lounge continues past the front mullion. Its marble floor turns
     // to the grey end bay at a joint, without a second surface under it.
     polygon([[s*L.corner,room.cornerD],[s*recessX,room.alcove],[s*recessX,room.wall],[s*L.corner,room.wall]],0,h,stone,'stone');
     floor(...wing(s,recessX,room.end,room.alcove,room.wall),'#989695','plank');
     const shell=[[recessX,room.alcove],[L.tip,L.front],[L.side,L.front],[L.side,room.wall],
       [room.end,room.wall],[room.end,room.alcove]].map(([x,d])=>[x*s,d]);
     polygon(shell,-.013,.922,grey,'shell')
   }
 }else{
   floor(-7.38,7.38,front,L.walk,stone);
   for(const s of sides){
     floor(...wing(s,7.38,L.corner,front,L.walk),tile,'floor');
     polygon([[s*L.corner,front],[s*L.tip,L.front],[s*32,L.front],[s*32,L.walk],[s*L.corner,L.walk]],0,h,tile,'floor')
   }
 }
 floor(-L.core,L.core,L.walk,L.start,n===1?stone:'#afaca5',n===1?'stone':'floor');
 for(const s of sides){
   floor(...wing(s,L.core,L.inner,L.walk,L.rail),tile,'walkway');
   floor(...wing(s,L.inner,L.glass,L.walk,L.back),tile,'walkway');
   floor(...wing(s,L.glass,L.side,L.walk,11.701),black,'stone');
   floor(...wing(s,L.glass,L.side,11.701,L.bath),tile,'floor');
   floor(...wing(s,L.glass,L.side,L.bath,L.end),'#c6c1ba','tile');
   floor(...wing(s,L.glass,L.side,L.end,L.back),tile,'walkway')
 }
 const cap=(l,r,f,b,col=milk,m='')=>slab(l,r,f,b,L.lid+.087,.087,col,m);
 const first=n===1?'#6b6252':milk;
 cap(-L.corner,L.corner,front,L.walk,first,n===1?'slat':'');
 for(const s of sides){
   cap(...wing(s,L.corner,32,3.844,L.walk),first,n===1?'slat':'');
   if(n===1)polygon(extension(s),L.lid+.087,.087,first,'slat');
   else polygon([[s*L.corner,.231],[s*L.tip,L.front],[s*32,L.front],[s*32,3.844],[s*L.corner,3.844]],L.lid+.087,.087,milk);
   cap(...wing(s,L.core,L.inner,L.walk,L.rail),'#77776f','slat');
   cap(...wing(s,L.inner,L.glass,L.walk,L.end),'#6c6f69','slat');
   cap(...wing(s,L.glass,L.side,L.walk,L.end),milk,'strip');
   cap(...wing(s,L.inner,L.side,L.end,L.back),'#65675f','slat')
 }
 cap(-L.core,L.core,L.walk,L.start);
 if(n===4)cap(-L.core,L.core,L.start,L.stairEnd);
 // The one lift stack sits to the right of the stair. No extra route to the garden.
 slab(L.core,9.17,L.rail,17.42,0,h,grey);
 cap(L.core,9.17,L.rail,17.42);
 if(n===1)slab(-L.core,L.core,L.start,L.stairEnd,-.014,.889,grey);
}
export function roof(k){
 const {box,slab,polygon}=k,t=L.roof;
 const material='#b5b4ae';
 const trimRoof=(x,d,X,D)=>{
   const {q,w}=k.face(x,d,X,D);
   q(w/2,0,t+.14,w+.091,.317,.449,'#c6cac9','skin');
   q(w/2,0,t+.368,w+.16,.396,.073,'#dddfdb','shell');
   q(w/2,0,t-.176,w+.119,.372,.081,'#868e91','shell')
 };
 slab(-L.corner,L.corner,.231,L.rail+.018,t,.339,material,'walkway');
 slab(-L.core,L.core,L.rail+.018,L.stairEnd+.022,t,.339,material,'walkway');
 slab(L.core,9.17,L.rail+.018,17.42,t,.339,material,'walkway');
 trimRoof(-L.corner,.231,L.corner,.231);
 trimRoof(-L.core,L.stairEnd,L.core,L.stairEnd);
 trimRoof(9.17,17.42,L.core,17.42);
 trimRoof(9.17,L.rail,9.17,17.42);
 for(const s of sides){
   polygon([[s*L.corner,.231],[s*L.tip,L.front],[s*L.side,L.front],[s*L.side,L.back],
     [s*L.inner,L.back],[s*L.inner,L.rail],[s*L.corner,L.rail]],t,.339,material,'walkway');
   trimRoof(s*L.corner,.231,s*L.tip,L.front);
   trimRoof(s*L.tip,L.front,s*L.side,L.front);
   trimRoof(s*L.side,L.front,s*L.side,L.back);
   trimRoof(s*L.side,L.back,s*L.inner,L.back);
   trimRoof(s*L.inner,L.back,s*L.inner,L.rail);
   trimRoof(s*L.inner,L.rail,s<0?-L.core:9.17,L.rail);
   trimRoof(s*L.core,s<0?L.rail:17.42,s*L.core,L.stairEnd);
   // Keep the historic construction-lane tower and its external, shut side door.
   const e=s<0?38.712:39.79,d=s<0?10.52:11.038,z=s<0?17.235:17.65;
   box((32+e)*.5*s,(d+z)/2,t/2,e-32,z-d,t,'#c3c7c6','skin');
   trimRoof(32*s,d,e*s,d);trimRoof(e*s,d,e*s,z);trimRoof(e*s,z,32*s,z);
   for(let j=1;j<4;j++)box((32+e)*s*.5,(d+z)/2,base(j+1)-.21,e-31.918,z-d+.063,.106,'#b6bdbd','shell')
 }
}
// Window face order: edge runs left to right when observed from the outside.
function exterior(k,x,d,X,D,kind,closed=false){
 const {n}=k,f=k.face(x,d,X,D),{q,w}=f;
 const tall=kind==='blueFront',rear=kind==='rear',frost=kind==='frost';
 const blue=kind==='blue',end=kind==='end',darkDoor=kind==='blackdoor';
 const blind=kind==='blind',glassHeight=tall?3.42:rear?2.86:3.09;
 const outer=tall?'#384e61':chrome,s=darkDoor?0:tall?.158:rear?.776:frost?1.07:.754;
 const width=tall?1.065:rear?1.348:1.191;
 const count=Math.max(1,Math.round(w/width));
 if(blind){
   q(w/2,0,1.976,w,.216,4.14,skin,'skin');return
 }
 if(s>0)q(w/2,0,(s-.006)/2,w+.017,.249,s+.012,skin,'skin');
 const hi=darkDoor?2.473:glassHeight;
 q(w/2,0,(L.rise+hi)/2,w+.017,.249,L.rise-hi,skin,'skin');
 if(!darkDoor){
   q(w/2,.009,s-.01,w-.036,.314,.083,sill,'metal');
   q(w/2,-.114,.072,w-.023,.057,.139,trim);
   split(0,w,count,(u,b,i)=>{
     if(closed){
       const c=tall?['#315876','#3e6488','#537798','#415f7f']:['#597884','#65818f','#456376','#527482'];
       q(u,-.045,(hi+s)/2,b,.065,hi-s,c[(i*7+n)%4],'pane');
       if(i%3===1)q(u,-.004,hi-.289,b*.77,.017,.024,'#c1d7d9','pane')
     }
     if(i&&tall&&i%9===n&&!closed){
       q(u,.112,hi-.624,b-.093,.079,.705,dark,'metal');
       q(u,.165,hi-.597,b-.165,.034,.537,'#53769a','pane');
       q(u,.211,hi-.968,b-.087,.28,.061,dark,'metal')
     }
     q(u+b/2,.016,(hi+s)/2,.054,.141,hi-s,outer,'metal')
   });
   q(0,.016,(hi+s)/2,.057,.14,hi-s,outer,'metal');
   for(const y of [s,hi-.673,hi])q(w/2,.014,y,w-.051,.117,.056,outer,'metal');
   if(!closed)q(w/2,.002,(s+hi)/2,w,.019,hi-s-.027,frost?'#7193a6':tall?'#5c87ae':'#88a7b9',frost?'frost':'glass');
   if(!end&&!rear&&!frost&&!closed&&kind!=='uncovered'){
     const pieces=Math.max(1,Math.round(w/3.62));
     split(0,w,pieces,(u,b,i)=>{
       const span=blue?b-.059:Math.max(.711,b*(.25+.18*((n+2*i)%3)));
       const y=u-(b-span)*.41;
       curtain(f,y,span,.132,3.137,blue?'#617b9d':tall?'#bbbeb5':'#7b8587',-.231)
     })
   }
 }else{
   q(w/2,0,1.237,w,.184,2.474,'#1a282e','pane');
   for(const u of [.083,w/2,w-.083])q(u,-.118,1.238,.067,.091,2.474,'#d5d8d6','metal');
   q(w/2,-.118,2.44,w-.036,.087,.087,milk);
   q(w/2,-.161,1.084,w,.031,.066,'#325292');
   for(const i of pair)f.rod(w/2+.11*i,-.199,.781,w/2+.11*i,-.199,1.39,.019,'#495156');
 }
}
export function envelope(k){
 const {n,box}=k;
 if(n>1)exterior(k,-L.corner,.231,L.corner,.231,'blueFront',n>2);
 for(const s of sides){
   const front=(a,d,b,e,t,c=n!==2)=>s<0?exterior(k,-b,e,-a,d,t,c):exterior(k,a,d,b,e,t,c);
   const outside=(d,e,t,c=n>2)=>front(32,d,32,e,t,c);
   if(n===1){
     front(L.corner,room.cornerD,recessX,room.alcove,'blueFront',false);
     front(recessX,room.alcove,L.tip,L.front,'blueFront',true)
   }else front(L.corner,room.cornerD,L.tip,L.front,'blueFront');
   front(L.tip,L.front,32,L.front,'blueFront');
   outside(L.front,3.844,n===1?'outer':'uncovered',n!==2);
   outside(3.844,6.07,n===1?'blue':'outer');
   outside(6.07,8.136,n===1?'blue':n===2?'blackdoor':'outer');
   outside(8.136,10.8,n===1?'blue':'outer');
   outside(10.8,17.58,'blind');
   outside(17.58,L.bath,'outer');
   outside(L.bath,L.end,'frost',false);
   outside(L.end,L.back,'end',false);
   front(L.side,L.back,L.inner,L.back,'rear',false);
   box(s*31.982,L.back-.01,1.985,.271,.346,4.14,skin,'skin');
   if(n===1)box(16.602*s,-.105,1.915,.228,.816,3.83,skin,'skin');
   if(n===1)box(s*31.89,(L.front+L.back)/2,-.481,.408,L.back-L.front,.963,'#878984','shell');
   const joints=[L.front,3.84,10.77,17.63,27.46,L.bath,L.end];
   for(const d of joints)box(s*31.943,d,1.965,.395,.25,4.14,skin,'skin');
   if(n===1){
     const wall=(x,d,X,D)=>{
       const {w,q}=k.face(x,d,X,D);
       q(w*.5,0,-.47,w+.054,.238,.964,'#a3a6a6','skin')
     };
     wall(s*L.corner,.231,s*L.tip,L.front);
     wall(s*L.tip,L.front,s*32,L.front);
     wall(s*L.inner,L.back,s*32,L.back)
   }
 }
 if(n>1)for(const x of [-15.5,-5.19,5.19,15.5]){
   box(x,.197,1.96,.524,.584,4.14,'#b0b8ba','skin');
   box(x,-.107,1.96,.436,.067,4.114,'#e3e5e4','shell')
 }
}
