import {gates,offset} from './north-grid.js';
import {gymSides} from './gym-plan.js';
import {testingWall} from './lane-plan.js';
import {serif} from './survey-props.js';

const milk='#e5e4da',silver='#afb7b3',iron='#455458';
const sides=[-1,1];

// The roof beside the gym follows the fence, while the B entrance hood
// runs out over the short approach itself. The free spans are kept open.
function roofs(k){
 const {B,C}=gates;
 {
   const q=k.draw(B),across=offset(B,0,0,-Math.PI/2);
   const ht=z=>3.978+z*.169;
   k.incline(across,-3.897,.594,0,ht(-3.897),ht(.594),.099,3.58,'#e8ece5');
   for(const s of sides){
     k.incline(across,-3.92,.625,1.712*s,ht(-3.92)-.091,ht(.625)-.091,.177,.124,milk);
     for(const z of [-3.49,-1.788,-.12]){
       const y=ht(z),base=.782+.78*z/B.approach;
       q(1.476*s,z,(y+base)/2,.108,y-base,.103,milk);
       q(1.476*s,z,base+.073,.16,.152,.177,'#818788')
     }
   }
   for(const z of [-3.86,-2.789,-1.707,-.621,.48])q(0,z,ht(z)-.083,3.442,.081,.078,silver);
   q(0,-1.65,ht(-1.65)-.178,1.32,.062,.118,'#f6fae8',k.glowing);
   k.lights.push([...B.at(0,-1.65),3.438])
 }
 {
   const f=offset(C,-3.833,0),q=k.draw(f);
   const along=offset(f,0,0,-Math.PI/2);
   k.incline(along,-.941,1.72,0,3.263,3.512,.122,11.213,milk);
   for(const z of [-.941,1.72])q(0,z,z>0?3.438:3.176,11.229,.182,.083,'#d3d8d6');
   for(const x of [-5.321,-2.715,-.132,2.293,5.373]){
     q(x,0,1.654,.147,3.282,.14,milk);
     k.incline(along,-.889,1.725,x,3.181,3.402,.113,.108,silver);
     k.rod(f,[x,0,2.634],[x,1.044,3.222],.089,milk,k.bars);
     q(x,0,.214,.187,.373,.176,'#8c9394')
   }
   for(const x of [-3.74,1.124,3.901])q(x,-.21,3.102,1.342,.053,.104,'#fbfaec',k.glowing);
   k.lights.push([...C.at(-.118,-.146),3.065])
 }
}

// The end elevation faces the swimming pool. The fitness club remains
// underneath the seats and the separate corrugated hall is further back.
function testingCentre(k,art){
 const f=testingWall,q=k.draw(f);
 q(0,0,1.747,17.939,3.493,.203,'#e4e3d9',k.matte);
 q(0,.112,.298,17.941,.595,.096,'#b4b2a9',k.stone);
 q(0,.133,3.428,17.935,.141,.157,'#caccc6');
 q(-7.61,.13,1.282,1.862,2.437,.091,'#c4c5bb');
 for(const s of sides){
   q(-7.61+s*.429,.194,1.281,.847,2.302,.082,milk);
   q(-7.61+s*.134,.259,1.214,.052,.264,.054,'#796e55')
 }
 for(let i=0;i<5;i++){
   const x=-5.472+i*1.921;
   k.reveal(f,x,.152,1.416,.945,1.193,k.glass,'#687676',2,'#d4d6cf');
   for(let n=-4;n<=4;n++)q(x+n*.15,.302,1.543,.031,1.219,.035,silver,k.fine);
   for(const y of [1.017,1.562,2.044])q(x,.289,y,1.456,.041,.053,silver,k.bars)
 }
 const name='学生体质健康测试中心',letters=[-8.04,-6.752,-5.41,-3.41,-2.548,-1.683,-.82,.041,1.953,3.104];
 for(let j=0;j<name.length;j++){
   const x=letters[j];
   art.face(f,x,.174,2.891,.763,.663,(c,w,h,t)=>{
     t(name[j],w*.507,h*.547,h*.81,'#74522c',w*.938,serif);
     t(name[j],w*.482,h*.51,h*.81,'#c4954b',w*.93,serif)
   },168)
 }
 k.reveal(f,6.488,.144,4.728,.319,5.918,k.litPanes,'#3f545b',4,iron);
 for(const y of [1.86,3.293,4.756])q(6.49,.259,y,4.773,.061,.088,iron);
 q(6.438,.12,6.693,4.89,.811,.282,'#dddcd2',k.stone);
 for(const [x,h] of [[-4.329,4.148],[.961,6.373],[6.401,7.14]]){
   q(x,.027,h/2,.362,h,.665,'#d8d9d2',k.matte);
   q(x,.053,.222,.423,.384,.706,'#9ba19f');
 }
 q(6.326,.824,6.187,5.183,.146,1.672,'#e4e1d4');
 for(let j=0;j<4;j++){
   const x=3.846+j*.779;
   q(x,.668,5.609,.059,1.055,.061,iron);
   q(x,.662,5.054,.321,.143,.322,iron,k.caps);
   q(x,.662,4.97,.246,.053,.245,'#e4f8f0',k.glowing)
 }
}

function gymScreen(k){
 const f=gymSides[0],q=k.draw(f);
 for(const s of sides){
   const u=s*21.977;
   // A diagonal pair encloses the glass ribbon at the two corners.
   const face=(x,z,y)=>k.pt(f.at(x,z),y);
   const level=y=>u+s*y*.15;
   for(let j=0;j<6;j++){
     const y=.084+j*1.303,Y=y+1.277;
     const p=(a,t)=>face(level(t)+a,1.246,t);
     k.quad(p(-.712,y),p(.712,y),p(.712,Y),p(-.712,Y),'#d6d8d6');
     for(const a of [-.704,.701])k.rod(f,[level(y)+a,1.26,y],[level(Y)+a,1.26,Y],.042,silver,k.bars)
   }
   for(let j=0;j<4;j++){
     const y=.324+j*1.64;
     q(s*24.374,1.181,y,.763,.062,.064,'#8b9694',k.bars)
   }
 }
 // A recessed patterned grille is visible just after the west foot gate.
 const g=offset(f,23.875,1.171),r=k.draw(g);
 r(0,0,2.201,1.571,3.969,.094,'#344241');
 for(let i=0;i<5;i++)for(let j=0;j<2;j++){
   const x=(j-.5)*.747,y=.651+.755*i;
   for(const a of sides)k.rod(g,[x-.358,.091,y-.359*a],[x+.358,.091,y+.359*a],.072,'#9fa9a3',k.bars);
   r(x,.106,y+.366,.758,.058,.064,'#9fa9a3',k.bars);
   r(x-.37,.094,y,.066,.746,.06,'#9fa9a3',k.bars)
 }
 for(const x of [-18.18,-12.12,-6.06,0,6.06,12.12,18.18]){
   q(x,.865,3.481,.205,.109,.25,'#788788');
   q(x,.978,3.448,.165,.059,.065,'#fcf6e5',k.glowing)
 }
}
export function standApproach(k,art){
 gymScreen(k);
 roofs(k);
 testingCentre(k,art)
}
