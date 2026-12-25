import {L,room,interior,machines,sides,cartX,serviceSeats,chairModel} from './library-furniture.js';
import {gateReaders,passage,secondBand,innerGlass} from './library-walls.js';
import {lounges} from './library-lounge.js';
import {strips} from './library-entrance.js';
import {H,PI,milk,trim,chrome,lamp,split,fan,glassDoor} from './library-kit.js';

const dark='#4b3426',walnut='#885e41',oak='#b18457';
function entry(k,s){
 const {part,box,shade,label,kinetic}=k;
 const x=L.entry*s;
 for(const [i,u] of gateReaders.entries()){
   const z=u*s,r=s>0?0:PI;
   part('readerPost',z,L.portal,0,r);
   part('magnetic',z,2.746);
   box(z,2.746,.883,.028,.412,1.419,'#c2cfcc','glass');
   shade(z,1.716,.472,2.206);
   for(const a of sides){
     if(i+a<0||i+a>2)continue;
     const lane=(s>0?2:0)+i+(a>0?0:-1);
     // A pair of swinging wings per lane. The screen never seals
     // either exit and the motion is visible from the lobby as well.
     kinetic('flap',lane*2+(a>0?1:0),z+.329*a*s,L.portal,.565,.442,.025,.681,'#273339','metal')
   }
 }
 strips(k,s);
 for(const u of [2.64,7.8,12.928,15.64]){
   box(u*s,.524,1.738,.561,.9,3.476,'#a07854','wood');
   box(u*s,.532,.077,.601,.953,.158,'#433c34','stone');
   for(let i=-2;i<=2;i++)box(u*s+i*.105,.989,1.812,.018,.018,3.296,'#77573f','wood')
 }
 box(s*5.223,3.578,.002,4.677,.145,.004,'#414244','stone');
 box(x,-.204,2.355,.481,.094,.213,'#242521','metal');
 label(x,-.154,2.357,.446,.186,PI,s>0?'入 口':'出 口','#25251e','#f0e7ca',s>0?'ENTRANCE':'EXIT');
 part('pot',s*3.403,.535,.003,0,2.42,2.42,3.81);
 part('pot',s*7.148,.391,.003,.875,1.936,1.936,2.874);
 for(const [u,d,w,b] of interior[1].pillars){
   if(Math.sign(u)!==s)continue;
   box(u,d,1.791,w,b,3.582,walnut,'wood');
   box(u,d,.084,w+.043,b+.039,.168,'#47382e','stone')
 }
}
function desk(k){
 const {box,part,shade,label}=k;
 // Circulation desk, back-to-back trolleys and the lectern visible
 // down the centre flight (P56). The rear aisle stays continuous.
 box(0,3.974,.537,6.448,.721,1.069,walnut,'wood');
 box(0,3.982,1.095,6.557,.844,.063,'#bc9264','wood');
 box(0,3.604,.084,6.494,.051,.157,'#5c4534','metal');
 for(let j=-8;j<=8;j++)box(j*.37,3.607,.575,.008,.018,.841,'#624836');
 label(0,3.583,.603,2.345,.517,0,'流通服务台','#825c41','#fff1c8','CIRCULATION  DESK','letters');
 for(const s of sides){
   box(s*2.89,5.833,.514,.656,2.856,1.018,'#aa7c50','wood');
   box(s*2.89,5.832,1.066,.755,2.912,.069,'#c69f6c','wood');
   box(s*2.907,5.834,.076,.687,2.886,.152,'#50463b');
   part('desktop',s*2.905,5.873,1.101,-H*s);
   part('bookCart',s*cartX,7.825,0,s*.063);
   shade(s*cartX,7.825,1.261,.831,.007,.502,s*.063);
   for(let j=0;j<2;j++)part('volumes',s*2.914,6.918-.328*j,1.112,j*1.4);
   shade(s*2.898,5.703,1.282,3.426)
 }
 for(const u of [-1.829,0,1.829]){
   part('desktop',u,3.946,1.129,PI);
   part('volumes',u+.493,3.937,1.126,.52)
 }
 for(const {x,d,az,kind} of serviceSeats)part(chairModel[kind],x,d,0,az);
 box(0,7.537,.461,2.486,.389,.911,'#73573d','wood');
 box(0,7.536,.058,2.761,.489,.114,'#66513d','wood');
 box(0,7.649,1.157,3.386,.149,1.013,'#a08052','wood',0,.364);
 // The actual display is broad, tilted towards the stairs.
 box(0,7.757,1.168,3.214,.106,.837,'#26354d','',0,.364);
 label(0,7.83,1.167,3.117,.793,PI,'馆藏及服务导览','#223b62','#edf5f8','UESTC','board',.364);
 shade(0,3.964,7.4,1.502);shade(0,7.715,6.57,1.337);
 for(const s of sides){
   box(s*5.609,10.65,1.785,.494,1.614,3.57,walnut,'wood');
   box(s*5.611,10.648,.081,.574,1.689,.162,'#353735','stone');
   label(s*5.608,9.835,1.65,.378,.542,0,'阅览须知','#f4e8d8','#783b25','','notice')
 }
}
// The side of the column in the short reverse pan (V03, 27.15–27.99)
// is also visible at the lower right of P56. Keep the blue door clear.
function lowCabinet(k){
 const {box,part,shade}=k,c='#48362e';
 const u=-6.094,d=10.681;
 for(const z of [d-.688,d+.236,d+.688])box(u,z,.491,.398,.032,.98,c,'wood');
 for(const y of [.139,.426,.713,.945])box(u,d,y,.384,1.396,.027,c,'wood');
 box(u+.191,d,.531,.024,1.389,.836,c,'wood');
 for(const y of [.154,.441,.728]){
   part('volumes',u,d-.429,y,y*.492,1.066);
   part('volumes',u,d-.036,y,.124-y*.386,1.148);
   box(u,d+.462,y+.063,.309,.293,.127,y>.5?'#70757a':'#b9bcbb','mat',.124*y)
 }
 part('thermos',u+.051,d-.271,.967,0,1.038);
 part('volumes',u-.023,d+.304,.962,.217);
 shade(u,d,.712,1.814);
 box(-5.615,9.718,.313,.418,.248,.626,'#a92f2a','metal');
 k.label(-5.615,9.58,.441,.35,.167,0,'灭火器箱','#a82d28','#f7ebe1','FIRE')
}
function register(k){
 const {part,box,beam,label,shade}=k;
 // P62: a narrow round table in front of the central locked glass,
 // and the two open books on its white top. Keep both gate lines free.
 part('guideTable',1.481,2.036);
 shade(1.481,2.036,.881,.841);
 box(0,-.236,2.383,4.607,.117,.175,chrome,'metal');
 label(0,-.169,2.389,.431,.207,PI,'安全出口','#242521','#f4e2b5','E X I T');
 for(const s of sides){
   beam(s*.104,-.233,.837,s*.104,-.233,1.428,.022,chrome);
   for(const h of [.86,1.391])beam(s*.104,-.23,h,s*.104,-.327,h,.016,chrome);
   beam(0,-.208,1.177,s*.156,-.209,1.186,.011,trim);
   box(s*4.011,5.817,.004,.173,3.071,.006,'#2e2a29','stone');
   for(const d of [7.787,10.462])box(s*4.011,d,.004,.171,.171,.006,'#29292b','stone');
   part('bookCart',s*3.543,6.435,0,H*s);
   shade(s*3.543,6.435,.712,1.234);
   const x=3.653*s,d=2.247;
   part('signCone',x,d);
   label(x,d+.127,.317,.225,.276,PI,'小心地滑','#f3c422','#392621','CAUTION','caution',.321);
   label(x,d-.127,.317,.225,.276,0,'小心地滑','#f3c422','#392621','CAUTION','caution',.321)
 }
 box(0,-.196,1.117,.063,.042,.098,'#494237','metal');
 // A rotating, narrow book rack beside the desk in V03 / 33 s.
 for(const s of sides){
   const x=2.732*s,d=3.248;
   k.cylinder(x,d,.556,.067,.067,1.095,trim,'metal');
   for(let j=0;j<=3;j++)k.cylinder(x,d,.089+j*.326,.291,.291,.032,'#543727','wood');
   for(let j=0;j<3;j++)for(let i=0;i<15;i++){
     const a=i*2*PI/15+.072*j;
     if((j*3+i)%7===0)continue;
     const h=.21+((i*11+j)%5)*.014;
     box(x+.197*Math.cos(a),d+.197*Math.sin(a),.109+j*.326+.5*h,.145,.049,h,
       ['#782a2a','#e4dcd1','#b58e50','#27394e','#b7bbb3'][i%5],'paper',a)
   }
 }
}
function machinesAtWall(k){
 const {box,label,shade,part}=k;
 for(const [i,[x,d,w,b]] of machines.entries()){
   const c=['#dbdfdf','#272b2c','#5074be'][i],h=[1.371,2.003,1.924][i],z=d-b*.5;
   box(x,d,h/2,w,b,h,c,'metal');
   box(x,d,.083,w+.053,b+.055,.166,'#515355','metal');
   box(x,z-.01,h*.684,w*.846,.036,i===1?.687:.533,i===1?'#131719':'#e1e6e2');
   box(x,z-.036,h*.676,w*.639,.032,i===1?.345:.351,i?'#163449':'#425550','pane');
   if(i===2){
     box(x,z-.044,.349,w*.927,.095,.571,'#e1b03d');
     label(x,z-.098,.354,.891,.372,0,'咖啡','#e4bf51','#342c21','COFFEE');
     box(x,z-.056,.837,.539,.059,.341,'#282a28');
     label(x,z-.075,1.299,.589,.309,0,'现磨咖啡','#eff2f2','#346c91','COFFEE')
   }else if(i===1){
     box(x,z-.077,1.02,.017,.094,1.933,'#696f73','metal');
     box(x,z-.114,.765,.031,.103,.33,'#e1e2db','metal')
   }else{
     box(x,z-.239,.796,w*.703,.441,.089,'#caccc6','metal');
     label(x,z-.056,1.224,.731,.141,0,'自助服务','#ecede8','#25434b')
   }
   shade(x,d,w+.327,b+.425)
 }
 part('extinguisher',5.977,10.095,.008)
}
export function foyer(k){
 const {box}=k;
 for(const s of sides)entry(k,s);
 desk(k);machinesAtWall(k);lowCabinet(k);register(k);
 lounges(k);
 // Alternating extruded timber ribs and recessed linear fixtures.
 split(.127,11.36,64,(v,b)=>box(0,v,3.601,33.11,.043,.121,'#a68d6f','wood'));
 for(const x of [-4.616,-1.45,1.45,4.616]){
   for(const d of [1.41,4.582,7.677,10.731])lamp(k,x,d,3.541,1.374,.208)
 }
 for(const s of sides){
   for(const a of [8.996,11.758,14.615])lamp(k,s*a,1.629,3.541,1.318,.183);
   fan(k,3.107*s,6.178,3.519)
 }
}
export function central(k){
 const {box}=k;
 const c='#d7d9d6';
 for(const s of sides){
   for(const d of [1.013,3.764,8.16,10.683])lamp(k,s*3.811,d,L.lid,1.226,.185);
   for(const [l,r] of [[room.cornerD,secondBand[0]],[secondBand[1],L.walk]]){
     box(s*innerGlass,(l+r)/2,1.83,.111,r-l,3.66,'#e4e3dd','wall');
     box(s*innerGlass,(l+r)/2,.079,.173,r-l,.159,'#444746','stone')
   }
   glassDoor(k,passage.side(s),'red');
   box(innerGlass*s,room.aisle,.007,1.667,room.sideDoor-.152,.014,'#474b50','mat');
   box(innerGlass*s,room.aisle,3.158,.246,room.sideDoor+.36,1.004,c,'wall');
   if(s<0){
     // P41: distribution boxes on the return wall opposite the frosted room.
     box(-7.516,6.948,1.605,.13,.46,.867,'#d5d0b9','metal');
     for(const y of [1.35,1.612,1.874]){
       box(-7.588,6.948,y,.026,.367,.117,'#504c41','metal');
       for(const v of [-.12,-.04,.04,.12])box(-7.605,6.948+v,y,.021,.051,.068,'#e7e3d0')
     }
     for(const d of [6.836,6.977])k.beam(-7.48,d,1.976,-7.48,d,3.656,.016,chrome);
     box(-7.453,6.071,1.469,.022,.443,.562,'#ebe8d8','paper');
     box(-7.469,6.071,1.623,.013,.4,.055,'#91382e');
     for(let j=0;j<5;j++)box(-7.469,6.071,1.533-.059*j,.013,.344,.009,'#66635f')
   }
   for(const d of secondBand)box(innerGlass*s,d,1.846,.207,.159,3.69,chrome,'metal');
   for(const d of [1.187,10.168]){
     box(s*6.737,d,1.766,.802,.447,3.532,c,'skin');
     box(s*6.737,d,.078,.866,.516,.156,'#414444','metal')
   }
   box(2.112*s,5.737,3.493,.269,5.721,.344,milk);
   box(1.902*s,5.731,3.601,.14,5.574,.069,'#fff6da','lamp');
   box(6.947*s,5.732,3.459,.539,11.031,.408,c);
   split(.939,10.649,6,d=>k.cylinder(6.937*s,d,3.249,.072,.072,.017,'#fff5db','lamp'))
 }
 for(const d of [2.899,8.585]){
   box(0,d,3.494,4.488,.269,.342,milk);
   box(0,d+(d<5?.217:-.217),3.614,3.906,.119,.076,'#fff5d5','lamp')
 }
 for(const x of [-5.16,-1.31,1.31,5.16])lamp(k,x,5.718,3.64,1.115,.24,H)
}
