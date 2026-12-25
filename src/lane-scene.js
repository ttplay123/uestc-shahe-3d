import * as T from 'three';
import {offset} from './north-grid.js';
import {gateClosed,whiteGate,atLane} from './swim-lane.js';
import {carts,laneFootprints,sportsWindows,utilityWindows,yardLights,
  switches,darkGate,shedDoor,binsAt,binsSmall} from './lane-plan.js';
import {plaques} from './video-kit.js';
import {sortBins,tinRoof} from './survey-props.js';

const chalk='#e6e6d9',tin='#9ca7a6',dull='#65716e',iron='#32403d',dark='#233032';
const sides=[-1,1];

// Both leaves pivot about their actual hinge lines. The collision solver
// can defer a change while either the player or a wheel is in that arc.
function poolGate(k){
 const {half,az,center}=whiteGate;
 const frame=new T.Group(),q=k.draw(whiteGate);
 frame.position.set(center[0],0,-center[1]);frame.rotation.y=az;k.scene.add(frame);
 const cube=new T.BoxGeometry(),metal=new T.MeshPhongMaterial({shininess:34,specular:0x666861});
 function parts(items){
   const mesh=new T.InstancedMesh(cube,metal,items.length);
   for(const [i,[x,y,z,w,h,d,c]] of items.entries()){
     mesh.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));
     mesh.setColorAt(i,new T.Color(c))
   }
   mesh.receiveShadow=true;mesh.castShadow=true;frame.add(mesh);
   return mesh
 }
 const leaves=sides.map(s=>{
   const l=half-.137,list=[],a=-s;
   const put=(x,...p)=>list.push([a*x,...p]);
   for(const y of [.152,2.675])put(l*.5,y,0,l,.061,.066,chalk);
   for(const x of [.039,l-.038])put(x,1.416,0,.069,2.486,.081,chalk);
   for(let i=1;i<=17;i++)put(l*i/18,1.414,0,.029,2.476,.037,'#f0efe5');
   put(l-.152,1.258,0,.193,.224,.086,'#a6a9a4');
   for(const r of sides){
     for(const y of [1.079,1.437])put(l-.133,y,r*.082,.042,.039,.119,tin);
     put(l-.133,1.258,r*.134,.039,.392,.046,chalk)
   }
   put(l-.182,.094,0,.083,.133,.073,dark);
   const blade=parts(list);
   blade.position.x=s*(half-.093);
   for(const y of [.41,2.27])q(s*(half-.051),0,y,.184,.204,.103,dull);
   return blade
 });
 const lock=parts([[0,1.26,.095,.549,.051,.041,iron],[0,1.26,-.095,.549,.051,.041,iron],
   [-.124,1.179,-.142,.081,.123,.075,'#bb9a53'],[-.124,1.224,-.129,.054,.09,.049,iron]]);
 let previous;
 return ()=>{
   const shut=gateClosed();
   if(shut===previous)return;
   previous=shut;lock.visible=shut;
   for(let i=0;i<2;i++)leaves[i].rotation.y=shut?0:-sides[i]*Math.PI/2
 }
}

function ironDoor(k,f,w,h,base=0,color='#3a5159',pair=false){
 const q=k.draw(f);
 q(0,.028,base+h/2,w+.111,h+.105,.088,dull);
 q(0,.092,base+h/2,w,h,.064,color);
 q(0,.137,base+.044,w,.074,.031,tin);
 if(pair)q(0,.138,base+h/2,.022,h,.024,dark);
 for(const x of pair?[-.1,.1]:[w*.34]){
   q(x,.145,base+1.061,.057,.205,.041,tin);
   q(x,.189,base+1.104,.141,.031,.064,'#b6b6a8')
 }
}
function lowHouses(k,art){
 for(const {id,f,w,d,height:h} of laneFootprints){
   const q=k.draw(f),sheet=id==='shed'||id==='rear',paint=sheet?'#cbcfc8':'#e4e1d6';
   q(0,0,h/2,w,h,d,paint,sheet?k.boxes:k.stone);
   // Split skirting keeps each doorway clear, including the small step
   // in front of the sport-card counter.
   for(const side of sides){
     q(0,side*(d/2+.017),.129,w,.258,.064,iron);
     q(side*(w/2+.017),0,.129,.064,.258,d+.093,iron);
     for(const t of sides)q(side*(w/2-.031),t*(d/2-.035),h/2,.148,h-.044,.144,sheet?tin:'#c4c3b9')
   }
   if(sheet){
     const ff=offset(f,0,0,Math.PI*.5);
     tinRoof(k,ff,d+.522,w+.54,h+.249,'#727e83',.192);
     for(const side of sides)for(let z=-d*.5+.2;z<d*.5;z+=.289){
       q(side*(w/2+.019),z,h/2,.042,h-.088,.025,'#9ea7a7',k.fine)
     }
     continue
   }
   q(0,0,h+.053,w+.394,.177,d+.37,'#aaa99d');
   q(0,0,h+.171,w+.442,.075,d+.416,'#ced1c9');
   // The tiled utility frontage faces into the yard. The sports office
   // faces the other direction, over the small step towards the courts.
   const turn=id==='depot'?Math.PI:id==='pool'?Math.PI/2:0;
   const edge=offset(f,0,0,turn),W=id==='pool'?d:w,D=id==='pool'?w:d,b=k.draw(edge);
   for(let y=.383;y<h-.14;y+=.245)b(0,D/2+.009,y,W-.061,.014,.026,'#b4b6ab',k.fine);
   for(let x=.42-W/2;x<W/2;x+=.492)b(x,D/2+.012,h/2,.012,h-.217,.023,'#bcbeb0',k.fine);
   if(id==='depot'||id==='sport'){
     const awning=id==='depot'?1.884:1.069;
     const l=id==='depot'?22.784:10.135;
     const x=id==='depot'?0:-8.843;
     const a=offset(edge,x,D/2),g=k.draw(a);
     k.incline(offset(a,0,0,-Math.PI/2),0,awning,0,h-.194,h-.363,.086,l,'#7e8a87');
     g(0,awning,h-.386,l,.167,.092,'#b5bcb9');
     const n=id==='sport'?3:Math.ceil(l/3.46);
     for(let i=0;i<=n;i++){
       const t=(i/n-.5)*(l-.18);
       k.rod(a,[t,.064,h-.944],[t,awning-.094,h-.426],.065,dull,k.bars);
       k.rod(a,[t,.036,h-.249],[t,awning,h-.422],.074,dull,k.bars);
       if(i<n)g(t+l/(n*2),awning-.316,h-.467,1.344,.056,.093,'#fffae2',k.glowing)
     }
   }
 }
 ironDoor(k,shedDoor,1.406,2.259,.371,'#35536a');
 for(const x of [-29,-18,-10])ironDoor(k,atLane(x,17.773,Math.PI),1.353,2.387,0,'#556662',true);
 for(const x of [17.23,35.54])ironDoor(k,atLane(x,4.328),1.731,2.355,x<20?.124:0,'#455c64',true);
 for(const f of [...sportsWindows,...utilityWindows]){
   const sports=sportsWindows.includes(f),w=sports?1.779:1.293,y=sports?1.818:2.361,h=sports?1.429:.891;
   const q=k.draw(f);
   q(0,.148,y-h/2-.067,w+.274,.118,.326,'#b4b4a9');
   for(const m of sides)q(0,.24,y+m*(h/2-.14),w+.042,.036,.043,tin,k.bars);
   for(let i=-4;i<=4;i++)q(w*i*.109,.247,y,.026,h,.035,tin,k.fine)
 }
 const sign=atLane(17.125,4.288),s=k.draw(sign);
 s(0,.045,2.916,5.926,.756,.098,'#174676');
 art.sign(sign,0,.107,2.908,5.672,.634,'运 动 卡 办 理 处',chalk,undefined,147,'SPORTS CARD SERVICE');
 k.reveal(sign,3.671,.061,1.251,1.118,1.118,k.glass,'#51676d',2);
 s(3.671,.237,1.098,1.582,.097,.492,'#c6c9bd',k.stone)
}

// As on the return pass, the single wheel and seat point along the
// frontage. The narrow tailgate is at the opposite end of the cargo bed.
function tricycle(k,f,i){
 const q=k.draw(f),paint=i<3?'#994a3c':'#416f98',box=i%2?'#a9aa95':'#d1d1bd';
 const tyre='#202425';
 const beam=(a,b,d,t=paint)=>k.rod(f,a,b,d,t);
 beam([.473,-.54,.351],[.473,.54,.351],.124,iron);
 for(const [x,z] of [[-1.578,0],[.473,-.524],[.473,.524]]){
   const y=.347;
   k.oval(f,x,z,y,.303,.303,.119,tyre);
   for(const t of z?[Math.sign(z)]:sides){
     k.oval(f,x,z+t*.092,y,.182,.182,.039,tin);
     k.oval(f,x,z+t*.139,y,.078,.078,.025,dull);
     for(let j=0;j<4;j++){
       const dx=.158*Math.cos(j*Math.PI/4),dy=.158*Math.sin(j*Math.PI/4);
       k.rod(f,[x-dx,z+t*.129,y-dy],[x+dx,z+t*.129,y+dy],.018,dull,k.cables)
     }
   }
 }
 q(-.21,0,.511,2.693,.131,.597,iron);
 q(-1.182,0,.444,.751,.083,.824,dull);
 q(-.857,0,.648,.483,.419,.713,paint);
 q(-.817,0,.907,.563,.144,.73,tyre);
 q(-.565,0,1.119,.117,.491,.705,tyre);
 for(const s of sides){
   beam([-1.578,s*.147,.353],[-1.324,s*.112,1.12],.06,tin);
   beam([-1.736,s*.437,.531],[-1.498,s*.473,1.901],.053);
   beam([-.467,s*.489,.64],[-.414,s*.489,1.908],.048);
   q(-1.323,s*.357,1.186,.061,.063,.187,tyre)
 }
 beam([-1.324,0,.859],[-1.324,0,1.211],.052,tin);
 beam([-1.324,-.37,1.19],[-1.324,.37,1.19],.055,tin);
 q(-1.562,0,.917,.206,.472,.744,paint);
 q(-1.683,0,1.019,.081,.172,.392,'#ebddba');
 q(-1.534,0,1.533,.031,.66,.894,'#698189',k.clear);
 q(-.953,0,1.931,1.34,.075,1.082,paint);
 q(-.925,0,1.884,1.312,.023,1.011,'#b1b5a3');
 q(.386,0,.704,1.722,.109,1.193,paint);
 q(.386,0,.788,1.61,.096,1.082,dull);
 const height=i===1||i===4?1.072:.695;
 for(const t of sides){
   q(.386,t*.579,.767+height/2,1.687,height,.095,box);
   q(.386,t*.601,.805+height,1.774,.068,.082,paint);
   for(let j=-2;j<=2;j++)q(.386+j*.381,t*.631,.778+height/2,.038,height,.025,tin,k.fine);
   q(1.222,t*.49,.642,.066,.093,.218,'#a32e27');
   q(.386+t*.831,0,.781+height/2,.086,height,1.178,t>0?paint:dull)
 }
 for(let j=1;j<4;j++)q(1.268,0,.782+j*height/4,.019,.031,1.024,dull,k.fine);
 q(1.276,0,.741,.034,.142,.32,'#d4b851')
}

function yardFurniture(k,art){
 const gate=k.draw(darkGate);
 for(const y of [.162,1.258,2.664])gate(0,0,y,3.351,.075,.139,iron);
 for(const x of [-1.638,1.638])gate(x,0,1.395,.092,2.575,.141,iron);
 gate(1.401,.095,1.265,.222,.212,.059,dark);
 for(const f of yardLights){
   const q=k.draw(f);
   q(0,0,.273,.268,.552,.269,dull);
   q(0,0,2.43,.121,4.712,.121,tin,k.caps);
   q(0,.234,4.704,.129,.067,.607,tin);
   q(0,.586,4.651,.279,.115,.592,'#9ca5a1');
   q(0,.614,4.57,.251,.065,.474,'#fff9db',k.glowing);
   k.lights.push([...f.at(0,.62),4.526])
 }
 for(const [i,{f,w,d}] of switches.entries()){
   const h=i?1.717:2.344,n=Math.ceil(w/.943),q=k.draw(f),color=i===1?'#638778':'#aab7b1';
   q(0,0,.173,w+.163,.349,d+.113,'#8c8a7e',k.stone);
   q(0,0,h/2+.307,w,h,d,color);
   q(0,0,h+.377,w+.113,.125,d+.174,dull);
   for(let j=0;j<n;j++){
     const x=(j+.5-n*.5)*w/n,face=d/2;
     q(x,face+.037,h*.5+.306,w/n-.035,h-.121,.058,i===1?'#4f7668':'#cad1c3');
     q(x+w/n*.349,face+.089,h*.56,.041,.194,.05,dark);
     for(let m=0;m<5;m++)q(x,face+.083,.568+m*.065,w/n*.689,.019,.044,dull,k.fine);
     if(j===0)art.face(f,x,face+.081,h*.765+.276,.286,.239,(c,W,H,t)=>{
       c.beginPath();c.moveTo(W*.5,1);c.lineTo(W-1,H-1);c.lineTo(1,H-1);c.closePath();
       c.fillStyle='#f1c842';c.fill();c.strokeStyle='#292e2b';c.lineWidth=2;c.stroke();
       t('ϟ',W*.5,H*.62,H*.596,'#20292b',W*.55)
     },208)
   }
 }
 sortBins(k,art,binsAt,4,1.126);
 for(const f of binsSmall)sortBins(k,art,f,1,.988);
 const side=k.draw(atLane(-30.524,15.21,-Math.PI/2));
 for(const x of [-.91,.935]){
   side(x,.151,1.302,.943,1.021,.319,'#a7aaa1');
   for(let i=0;i<6;i++)side(x,.329,1.536-.093*i,.75,.041,.051,dull,k.fine)
 }
 carts.forEach((f,i)=>tricycle(k,f,i))
}

// The small ticket/reader bay is set back under a curved canopy. The
// pool fence turns into the two side walls of the building.
function poolOffice(k){
 const f=atLane(-7.275,-3.342,Math.PI/2),q=k.draw(f);
 k.reveal(f,-2.989,.063,2.676,.991,1.616,k.glass,'#4c5f5f',3);
 k.reveal(f,3.906,.06,1.711,1.038,1.497,k.glass,'#485e63',2);
 q(0,.032,1.424,4.401,2.829,.071,'#242e31');
 k.reveal(f,.154,.098,2.006,.087,2.529,k.glass,'#314956',2,dull);
 for(const s of sides){
   q(.165+s*.163,.281,1.263,.047,.731,.082,tin);
   q(s*2.228,.072,1.412,.175,2.845,.286,chalk)
 }
 // A shallow barrel of milky glass, with slender hoops at the edges.
 const crown=(j,z)=>[.037+2.416*Math.sin(j*Math.PI/18),z,2.864+.495*Math.cos(j*Math.PI/18)];
 for(let i=-9;i<9;i++){
   const pt=(j,z)=>{const [x,,y]=crown(j,z);return k.pt(f.at(x,z),y)};
   k.quad(pt(i,.081),pt(i+1,.081),pt(i+1,2.082),pt(i,2.082),i%2?'#7ca6a3':'#86aca9');
   for(const z of [.112,2.102])k.rod(f,crown(i,z),crown(i+1,z),.062,tin,k.stainless);
   if(i%3===0)k.rod(f,crown(i,.059),crown(i,2.106),.041,chalk)
 }
 for(const x of [-2.276,2.301]){
   q(x,1.896,1.541,.116,3.027,.116,tin,k.caps);
   k.rail(f,x,.176,x,1.886,.032,.032,.963,tin,.13)
 }
 for(const x of [-1.436,-.162,1.128]){
   q(x,1.464,.56,.232,1.051,.843,'#939d9a');
   q(x,1.464,1.103,.247,.077,.875,'#384644');
   q(x,1.893,.897,.156,.18,.057,iron);
   q(x,1.935,.906,.072,.039,.013,'#ff8e62',k.glowing);
   if(x<1)q(x+.536,1.373,.725,.849,.479,.071,'#799d9b',k.clear)
 }
 q(.036,.945,2.821,2.118,.063,.125,'#f7f6db',k.glowing)
}
export function swimLane(k,art){
 lowHouses(k,art);
 yardFurniture(k,art);
 poolOffice(k);
 const update=poolGate(k);
 update();
 return update
}
