import {south,main,indexById} from './places.js';
import {facadeLine} from './south-kit.js';
import {roofY} from './first-plan.js';
const {first:f,returnBay,axis}=south;
const ash='#d7d6d1',black='#263136',silver='#afada5',grey='#92948f';

// A continuous cladding schedule around the auditorium. Retain the
// curved south-east return of the surveyed roof and the two open bays
// beneath the library-facing glazed bridge. No volume below that bridge.
export function teachingOne(kit){
 const {draw,block,panes,put,hitBox,tiny}=kit,q=draw(f),h=roofY;
 const w=22.96;
 // Left and right solid jambs continue to grade behind the window case.
 for(const [lo,hi] of [[-11.48,-7.67],[7.67,11.48]]){
   const u=(lo+hi)/2;
   // Return the exterior case slightly into the opening. Its
   // end face would otherwise coincide with the entire inner jamb.
   q(u+(u<0?.014:-.014),-.111,5.273,hi-lo+.028,10.546,.468,ash,block);
   q(u,.124,.29,hi-lo,.431,.191,'#aaa79e');
   const x=u<0?-7.991:8.617;
   q(x,.189,2.232,1.259,1.911,.18,black);
   q(x,.284,2.236,1.147,1.819,.053,'#51606a',panes);
   q(x,.347,2.72,1.27,.052,.075,silver);
   q(x,.351,2.219,.043,1.884,.067,black);
   q(x,.263,1.21,1.355,.089,.418,'#b4b4a9')
 }
 // Vertical title, round seal, fine deep reveals across the metal grid.
 put('seal',f,-9.378,.171,9.349,1.345,1.345);
 put('exchange',f,-9.312,.155,5.769,.886,5.468);
 q(0,-.446,10.058,w,1.141,1.147,ash,block);
 q(0,.026,7.201,15.37,4.661,.154,black);
 for(let j=0;j<11;j++){
   const x=(j-5)*1.391;
   for(let t=0;t<3;t++){
     q(x,.126,5.657+t*1.544,1.367,1.522,.101,
       ['#627676','#677976','#637572','#586b6f','#5b7377'][(7*j+5*t+t*t)%5],panes)
   }
   q(x-.691,.178,7.217,.026,4.659,.034,black,tiny)
 }
 for(const y of [4.923,6.424,7.965,9.506])q(0,.19,y,15.322,.029,.05,black,tiny);
 q(0,.055,4.912,15.368,.117,.392,black);
 for(const s of [-1,1])for(const t of [5.76,9.16])q(7.727*s,.189,t,.127,.68,.159,grey);
 for(const y of [10.059,10.262,10.465])q(0,.168,y,w+.15,.061,.307,grey);
 q(0,.024,h,w+.19,.199,.631,'#c2c1b7');
 hitBox('A54',f.at(0,-5.988),f.az,w,h,12,h/2);

 // B shares the same coffered ceiling as A. The upper return above B
 // only has the pair of inset windows visible on the earlier ride.
 const side=draw(returnBay);
 side(-4.394,-.078,7.751,22.047,5.752,.323,ash,block);
 side(-4.394,-.081,5.118,22.157,.411,.582,'#c8c7bf');
 for(const x of [-9.418,-11.112]){
   side(x,.142,7.169,1.336,2.375,.173,'#93958e');
   side(x,.249,7.169,1.203,2.213,.078,'#344047',panes);
   side(x,.314,7.674,1.232,.066,.063,black);
   side(x,.254,5.94,1.421,.112,.297,'#b2b2ab')
 }
 for(const h of [10.055,10.261,10.469])side(-4.362,.117,h,22.195,.067,.233,grey);
 const a=draw(axis);
 a(161.322,37.898,5.267,.229,10.571,5.576,'#c6c5bf',block);
 // Outer wall round the large hall, stopping at the north facade.
 const ring=indexById.A54.rings[0][0];
 for(let i=3;i<ring.length-2;i++){
   const t=facadeLine(ring[i+1],ring[i]),d=draw(t),len=t.length;
   if(len<.1)continue;
   const span=len/2;
   // The south garden is visible through the end of the A/B portico.
   const bottom=i===9?4.914:-.0535;
   d(span,.012,(10.5435+bottom)/2,len+.011,10.5435-bottom,.229,ash,block);
   d(span,.015,10.641,len+.072,.196,.502,'#aaa99e');
   if(i!==9)d(span,.016,.337,len+.024,.579,.338,'#99998d');
   d(span,.015,5.398,len+.067,.143,.363,'#c1c0b7');
   if(i===9)continue;
   if(len<9.45)continue;
   const count=Math.max(1,Math.round(len/4.14)),gap=len/count;
   for(let j=0;j<count;j++)for(const y of [2.781,7.794]){
     const x=(j+.5)*gap;
     if(i===3&&len-x<16&&y<4)continue;
     d(x,.139,y,1.921,2.265,.11,'#888c8a');
     d(x,.209,y,1.812,2.169,.091,'#48555a',panes);
     d(x,.275,y+.486,1.893,.057,.045,black);
     d(x,.269,y,.042,2.187,.059,black);
     d(x,.217,y-1.172,2.15,.106,.433,silver)
   }
 }
 // D's recessed jambs and canopy share the side-ramp section in east-campus.
 hitBox('A54',main(184,50),axis.az,45.61,h,29.794,h/2)
}
