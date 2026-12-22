import {st,stand} from './north-grid.js';
import {arcade,clubDoor,doorGlass} from './stand-layout.js';

const {right,end,glassEnd}=arcade;
const paper='#e6e6de',metal='#53605f',white='#f8f7ef',rubber='#283036',tubing='#798080';

// These are through-windows. No wall or opaque proxy between the glass
// and the equipment, including the glazing facing the short corridor.
export function fitnessClub(k){
 const {draw,matte,bars,clear,glowing,rod,stainless,label}=k;
 const q=draw(stand),f=clubDoor,d=draw(f),center=(right+glassEnd)/2,w=glassEnd-right;
 // Stop the concrete base, fascia and glass at the first mullion.
 // The return used to overlap all three at the corner. At a grazing
 // angle its outside face was less than a millimetre from the plinth.
 const pier=.243,paneStart=right+.42,paneEnd=glassEnd-.238-pier/2;
 const span=(paneEnd-paneStart)/10,bayCenter=(paneStart+paneEnd)/2,bayW=paneEnd-paneStart;
 const jamb=(t,T,width=.218)=>q(right+width/2,-(t+T)/2,3.397,width,6.79,T-t,paper,matte);
 jamb(9.97,doorGlass.start);jamb(doorGlass.end,end,paneStart-pier/2-right);
 q(right+.109,-(doorGlass.start+doorGlass.end)/2,4.696,.218,4.17,doorGlass.end-doorGlass.start,paper,matte);
 const mullions=[16.57-doorGlass.end,-2.21,-1.05,0,1.05,16.57-doorGlass.start];
 for(const [i,x] of mullions.entries()){
   d(x,0,1.335,.047,2.586,.107,metal,bars);
   if(!i)continue;
   const u=mullions[i-1],m=(x+u)/2;
   d(m,-.012,1.335,x-u-.043,2.497,.023,'#bcdad5',clear);
   d(m,.006,2.575,x-u,.062,.117,metal,bars);
   d(m,.008,.115,x-u,.103,.096,metal,bars);
   if(i===3||i===4){
     const s=Math.sign(m);
     d(s*.123,.079,1.21,.036,.737,.049,'#d9ddd9');
     for(const y of [.881,1.516])d(s*.123,.041,y,.039,.044,.089,metal,bars);
     d(m,.015,1.001,x-u-.055,.047,.014,'#c99450',bars)
   }else d(m,-.025,.249,x-u,.253,.097,'#929994',matte)
 }
 label('力量训练区',f.at(0,.03),f.az,2.112,.296,2.887,'#1c2529',null);
 d(2.75,.053,1.736,.717,1.07,.08,'#3f5363',bars);
 d(2.75,.099,1.712,.648,.923,.023,'#cdd4d5',matte);
 for(let i=0;i<11;i++)d(2.75,.119,2.068-i*.072,.554-i%3*.032,.014,.014,'#59646a',k.fine);
 // Make the piers stop on the tiled plinth. An upper strip of clear
 // panes and the cream eaves continue all the way down the alley.
 q(bayCenter,-end+.105,.252,bayW,.504,.212,'#c8cbc7',k.stone);
 q(bayCenter,-end+.085,4.997,bayW,.656,.173,paper);
 q(bayCenter,-end+.088,6.774,bayW,.417,.183,'#d5d6cf',matte);
 // A slim downpipe follows the outside of the solid pier.
 const drain=right+.154;
 rod(stand,[drain,-end-.081,.176],[drain,-end-.081,6.836],.101,'#b9beb9',stainless);
 for(const y of [.41,2.637,4.77,6.44])q(drain,-end-.066,y,.132,.047,.139,'#777f7c',bars);
 for(let i=0;i<=10;i++){
   const x=paneStart+span*i;
   q(x,-end+.083,3.397,pier,6.79,.274,metal);
   if(i===10)continue;
   const m=x+span/2;
   for(const y of [.495,2.291,3.065,4.661,5.343,6.555])q(m,-end+.011,y,span-.166,.077,.151,metal,bars);
   for(let j=1;j<=4;j++){
     const a=x+span*j/5;
     q(a,-end+.011,2.558,.054,4.173,.114,metal,bars);
     q(a,-end+.012,5.953,.057,1.166,.124,metal,bars)
   }
   q(m,-end+.046,2.581,span-.234,4.133,.038,'#b8d3d4',clear);
   q(m,-end+.046,5.952,span-.231,1.148,.036,'#bad2d5',clear)
 }
 q(center,-10.083,3.44,w,6.87,.226,'#c9d3ce',k.neon);
 q(glassEnd-.119,-(9.97+end)/2,3.41,.238,6.813,end-9.97,paper,matte);
 q(center,-15.914,.081,w-.011,.076,11.762,'#51565a',bars);
 q(center,-16.705,6.896,w, .238,11.31,paper,matte);
 q(center,-22.316,6.946,w,.213,.157,'#d7dcd9',bars);
 q(center,-16.47,7.129,w,.254,11.025,'#cdcec6');
 // Opaque wall behind the rake, above the low zone of the gym.
 q(center,-11.567,5.146,w,3.367,.142,paper,matte);
 q(center,-10.79,3.371,w,.212,1.447,paper,matte);
 for(let i=0;i<10;i++){
   const s=right+(i+.5)*w/10;
   q(s,-16.39,6.662,.14,.267,10.59,'#b7b9b4',matte);
   q(s,-16.58,6.466,2.681,.09,.299,white,glowing);
   q(s,-11.081,2.942,2.794,.082,.331,white,glowing);
   if(i%2===0)q(s,-14.921,.128,4.723,.014,4.407,'#b5946c',k.neon);
   // Strength racks, benches, weight plates and treadmills are visible
   // through the entrance and through the long glass frontage.
   const a=s-.83,t=13.76;
   for(const dir of [-1,1]){
     q(a+dir*.687,-t,1.151,.083,2.057,.09,tubing,bars);
     q(a+dir*.687,-t,.189,.099,.097,1.841,rubber,bars);
     for(const j of [0,1]){
       const u=a+dir*(.85+j*.108);
       rod(stand,[u,-t,1.507],[u+dir*.094,-t,1.507],.44-j*.061,j?'#374141':rubber,k.caps)
     }
   }
   q(a,-t,2.144,1.452,.063,.101,tubing,bars);
   q(a,-t,1.507,2.37,.037,.044,'#c5cfcb',bars);
   q(a,-t-.43,.604,.389,.118,1.466,i%3?rubber:'#903d33',matte);
   for(const z of [t-.11,t+.92])q(a,-z,.349,.128,.426,.122,metal,bars);
   for(let j=0;j<2;j++){
     const u=s-.79+1.584*j,v=19.31;
     q(u,-v,.249,.915,.242,1.985,metal,matte);
     q(u,-v,.379,.672,.041,1.792,rubber,bars);
     for(const dir of [-1,1]){
       rod(stand,[u+dir*.389,-v-.73,.386],[u+dir*.389,-v-.41,1.53],.075,tubing,stainless);
       q(u+dir*.389,-v-.143,1.311,.073,.083,.685,rubber,bars)
     }
     q(u,-v-.38,1.544,.912,.329,.159,rubber,bars);
     q(u,-v-.291,1.55,.42,.208,.027,'#567278',bars)
   }
 }
 for(const x of [23.6,26.64,29.71]){
   q(x,-15.41,3.384,.064,.073,4.05,'#fffdfa',glowing)
 }
}
