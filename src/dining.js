import * as T from 'three';
import {dining,stair} from './activity.js';
import {atRear as f,rear,hall,tables,pillars,counters,doorFraction,aisle,indoorPortals} from './hall.js';

export function diningRoom(scene,{plane,label,selectable,glowing,indoor}){
 const {length:l,opening,lintel,left,right,frontX,exit}=hall,w=right-left,mid=(left+right)/2;
 const {center,az}=rear,q=plane(center,az);
 const wood='#a96b3f',oak='#d99e65',black='#344746',brass='#e6b466',ivory='#efe6cf',stone='#b6b2a4',red='#a83928';
 const room=(u,v,y,width,h,d,col)=>q(u,v,y,width,h,d,col,indoor);
 const sign=(text,u,v,width,h,z,ink,style='sans')=>label(text,f(u,v),az,width,h,z,ink,null,style,'L08');
 // Portico and transom. The two moving glass leaves slide behind the fixed side lights.
 q(0,1.28,3.63,7.47,.22,3.21,'#b79666');
 q(0,2.81,3.38,7.54,.91,.2,'#fbf2d9',indoor);
 q(0,2.95,3.83,7.62,.08,.12,red);
 q(0,2.95,2.94,7.56,.074,.12,brass);
 sign('阳光餐厅',-.64,2.938,4.15,.83,3.41,red,'kai');
 q(2.11,2.939,3.405,.073,.508,.033,brass);
 sign('后门',2.834,2.97,1.15,.5,3.41,red);
 q(0,2.39,3.484,5.61,.06,.16,'#fff0bf',glowing);
 q(0,.22,2.886,5.94,.39,.38,black);
 q(0,.42,2.78,4.83,.058,.04,brass);
 q(0,.26,2.677,.42,.157,.37,black);
 q(0,1.9,.036,7.21,.068,4.26,stone);
 q(0,1.75,.076,3.2,.045,1.34,'#334c47');
 for(let i=-6;i<=6;i++)q(0,1.75+i*.084,.103,3.09,.008,.014,'#62736b');
 selectable('L08',f(0,1.38),az,1.92,7.3,3.82,2.84);
 const glass=new T.MeshPhongMaterial({color:'#72b6cc',opacity:.24,transparent:true,depthWrite:false,shininess:92});
 const trim=new T.MeshLambertMaterial({color:'#35494c'}),light=new T.MeshBasicMaterial({color:'#f7dfae'});
 const sliders=[];
 for(const side of [-1,1]){
   const x=side*3.19;
   q(x,.16,1.67,.48,3.34,.64,'#e0bc86');
   q(x,.22,.45,.54,.9,.67,'#966951');
   q(x,2.58,1.47,.24,2.94,.23,black);
   q(x,2.58,.18,.34,.36,.32,stone);
   q(x,.54,2.2,.18,.58,.13,'#ffeecc',glowing);
   q(side*2.6,.13,lintel/2,.78,lintel,.29,'#274457');
   q(side*2.25,.19,1.36,.13,2.72,.38,black);
   q(side*1.92,.071,1.37,.69,2.71,.067,'#405e65');
   q(side*1.92,.129,1.03,.69,.086,.048,brass);
   q(side*opening*.5,.04,1.36,.073,2.69,.18,black);
 }
 const front=plane(stair.origin,stair.az);
 front(0,3.53,.032,18.62,.067,7.76,'#bdb5a4');
 front(0,3.22,.07,3.36,.025,1.54,'#3e5350');
 front(0,2.1,3.789,18.6,1.55,.4,'#d9be90');
 front(0,2.14,2.948,18.61,.28,.48,black);
 front(0,2.16,2.725,4.9,.24,.46,black);
 front(0,2.423,2.708,3.52,.046,.031,brass);
 front(0,2.41,2.92,4.86,.05,.05,ivory,glowing);
 front(0,.84,3.147,4.92,.19,2.91,ivory,indoor);
 for(const side of [-1,1]){
   front(side*2.365,.825,1.53,.168,3.06,2.84,stone);
   front(side*8.94,.776,1.5,.59,3.01,2.83,'#dabe95');
   for(let j=0;j<5;j++){
     const x=side*(2.24+j*1.424);
     front(x,2.11,1.414,1.42,2.784,.22,'#315260');
     front(x+side*.69,2.268,1.44,.082,2.88,.1,black);
     front(x,2.261,1.03,1.424,.075,.055,brass);
     front(x,2.284,.22,1.39,.213,.076,'#768285')
   }
 }
 for(const [id,origin] of Object.entries(indoorPortals))for(const side of [-1,1]){
   const a=id==='L08'?az:stair.az;
   const pivot=new T.Group();pivot.rotation.y=a;scene.add(pivot);
   const leaf=(x,y,z,width,height,d,m=trim)=>{
     const obj=new T.Mesh(new T.BoxGeometry(width,height,d),m);
     obj.position.set(x,y,z);pivot.add(obj)
   };
   leaf(0,1.355,0,opening*.5,2.66,.031,glass);
   for(const edge of [-1,1])leaf(edge*(opening*.25-.027),1.35,0,.055,2.68,.088);
   for(const z of [.104,2.627])leaf(0,z,0,opening*.5,.135,.09);
   leaf(0,1.02,0,opening*.5,.072,.046,light);
   leaf(-side*.55,1.24,.09,.031,.41,.077,light);
   sliders.push({pivot,side,id,origin})
 }
 function doorway(point,eye){
   for(const {pivot,side,id,origin} of sliders){
     const offset=Math.max(doorFraction(point,origin),doorFraction(eye,origin));
     const u=side*opening*(.25+.5*offset);
     const [x,y]=id==='L08'?f(u,.32):dining(u,2.42);
     pivot.position.set(x,0,-y)
   }
 }
 doorway(null);
 room(mid,-l/2,.049,w,.058,l+.04,'#dfdacc');
 room(frontX,-(l+exit)/2,.049,4.76,.058,exit-l+.12,'#dfdacc');
 room(mid,-l/2,4.107,w,.18,l-.15,ivory);
 // Brass and green inlaid stripes align with both door centres.
 const turn=Math.atan2(frontX,exit),line=plane(center,az-turn);
 const span=Math.hypot(frontX,exit);
 for(const side of [-1,1]){
   line(side*1.38,-span/2,.083,.088,.009,span-.82,'#688279',indoor);
   line(side*1.50,-span/2,.083,.031,.009,span-.82,wood,indoor)
 }
 for(const door of [0,1]){
   const x=door?frontX:0,side=door?1:-1,z=door?-l+.2:-.2;
   const width=door?4.78:opening,head=door?3.08:2.66;
   room(mid,z,(4.08+head)/2,w,4.08-head,.19,ivory);
   for(const [a,b] of [[left,x-width/2],[x+width/2,right]]){
     room((a+b)/2,z,head/2,b-a,head,.19,ivory);
     room((a+b)/2,z+side*.121,.56,b-a,1.12,.095,wood);
     room((a+b)/2,z+side*.13,1.139,b-a,.063,.101,brass);
     for(let u=a+1.67;u<b-1.18;u+=3.4){
       room(u,z+side*.144,2.04,2.62,1.46,.12,'#3a555a');
       room(u,z+side*.22,2.07,2.49,1.31,.052,'#83a5a4');
       room(u,z+side*.264,2.05,.057,1.35,.04,ivory);
       room(u,z+side*.269,2.38,2.52,.042,.044,ivory)
     }
   }
   room(x,z+side*.06,head+.216,width+.19,.456,.16,black);
   room(x,z+side*.19,head+.218,1.86,.394,.069,'#007456');
   label(door?'正门出口':'后门出口',f(x,z+side*.243),door?az:az+Math.PI,1.6,.319,head+.216,'#ffffff',null,'sans',door?'A15':'L08')
 }
 for(const side of [-1,1]){
   const x=side===1?right:left;
   room(x-side*.1,-l/2,2.03,.2,4.06,l-.18,ivory);
   room(x-side*.213,-l/2,.62,.085,1.24,l-.2,wood);
   room(x-side*.23,-l/2,1.27,.11,.09,l-.2,brass)
 }
 for(let j=0;j<20;j++){
   const v=-1.75-j*3.4;
   room(mid,v-1.53,3.923,w,.181,.168,stone);
   for(let k=0;k<8;k++){
     const x=mid+(k-3.5)*3.86;
     room(x,v,3.935,1.78,.07,.52,'#807963');
     q(x,v,3.89,1.63,.059,.44,'#fff1cd',glowing)
   }
 }
 for(const [x,v] of pillars){
    room(x,v,2.03,.53,4.06,.53,'#ece4d1');
    room(x,v,.57,.58,1.14,.58,wood);
    room(x,v,1.153,.591,.056,.591,brass);
    room(x,v,3.8,.85,.324,.85,stone)
 }
 for(const t of [12,34.4,56.8]){
   const x=aisle(t);
   room(x,-t,3.365,3.19,.618,.16,'#1d554b');
   for(const s of [-1,1]){
     room(x+s*1.19,-t,3.779,.034,.62,.034,black);
     label(s>0?'正门 ↑':'后门 ↑',f(x,-t+s*.096),s>0?az:az+Math.PI,2.18,.432,3.369,'#fff6e1',null,'sans','L08')
   }
 }
 for(const [x,v] of tables){
   room(x,v,.83,1.88,.09,.82,wood);
   room(x,v,.891,1.91,.052,.84,'#edc289');
   room(x+.44,v,.999,.23,.17,.14,'#718d7f');
   room(x+.44,v,1.098,.113,.034,.054,ivory);
   for(const side of [-1,1]){
     const z=v+side*.765;
     room(x+.68*side,v,.45,.12,.79,.59,black);
     room(x,z,.516,1.76,.095,.456,x>0?'#558880':'#cb713d');
     room(x,z+side*.209,.817,1.76,.24,.065,x>0?'#4c7a72':'#b36b42');
     for(const s of [-1,1]){
       room(x+s*.639,z,.28,.079,.43,.341,black);
       room(x+s*.639,z+.209*side,.64,.057,.42,.061,black)
     }
   }
 }
 // Serving bays face the seating, leaving both exits in view.
 for(const [i,{side,x,t}] of counters.entries()){
   const a=az-side*Math.PI/2,origin=f(x,-t),bar=plane(origin,a);
   const counter=(u,v,y,width,h,d,col)=>bar(u,v,y,width,h,d,col,indoor);
   counter(0,.45,.57,11.22,1.12,1.22,'#568378');
   counter(0,1.067,.26,11.23,.236,.089,black);
   counter(0,.51,1.177,11.29,.146,1.25,stone);
   counter(0,.25,3.07,11.25,1.31,1.21,wood);
   counter(0,.86,3.05,11.07,.95,.066,i%2?'#a34b32':'#28554e');
   const title=['面点','小炒','自选餐','汤粉','饮品','米饭'][i];
   label(title,[origin[0]+.91*Math.sin(a),origin[1]-.91*Math.cos(a)],a,2.65,.65,3.05,'#fff6e0',null,'sans','L08');
   for(const j of [-1,0,1]){
     const u=j*3.64;
     counter(u,.45,1.394,3.05,.27,.68,black);
     for(let k=0;k<4;k++){
       counter(u+(k-1.5)*.71,.45,1.536,.66,.046,.527,'#d3d0c1');
       counter(u+(k-1.5)*.71,.45,1.566,.56,.03,.418,['#bc743e','#738449','#bf5737','#f4d287'][(k+i)%4])
     }
     for(const s of [-1,1])counter(u+1.76*s,.68,1.86,.082,1.23,.095,black);
     counter(u-.98,1,1.44,.37,.29,.18,black);
     counter(u-.98,1.1,1.459,.3,.195,.028,'#a9d9d4');
     bar(u,.6,2.389,3.2,.065,.139,'#fff2cb',glowing)
   }
 }
 return doorway
}
