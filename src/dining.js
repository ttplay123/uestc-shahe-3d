import * as T from 'three';
import {atRear as f,rear,hall,tables,doorFraction} from './hall.js';

export function diningRoom(scene,{plane,label,selectable,glowing,indoor}){
 const {width:w,length:l,opening,lintel,counter}=hall;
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
   const pivot=new T.Group();pivot.rotation.y=az;scene.add(pivot);
   const leaf=(x,y,z,width,height,d,m=trim)=>{
     const obj=new T.Mesh(new T.BoxGeometry(width,height,d),m);
     obj.position.set(x,y,z);pivot.add(obj)
   };
   leaf(0,1.355,0,opening*.5,2.66,.031,glass);
   for(const edge of [-1,1])leaf(edge*(opening*.25-.027),1.35,0,.055,2.68,.088);
   for(const z of [.104,2.627])leaf(0,z,0,opening*.5,.135,.09);
   leaf(0,1.02,0,opening*.5,.072,.046,light);
   leaf(-side*.55,1.24,.09,.031,.41,.077,light);
   sliders.push([pivot,side])
 }
 function doorway(point,eye){
   const offset=Math.max(doorFraction(point),doorFraction(eye));
   for(const [leaf,side] of sliders){
     const [x,y]=f(side*(opening*.25+offset*opening*.5),.32);
     leaf.position.set(x,0,-y)
   }
 }
 doorway(null);
 // Continuous tile floor, a shallow coffered ceiling and a return wall on the inside.
 room(0,-l/2,.027,w,.062,l+.14,'#9b9889');
 for(let i=0;i<18;i++)for(let j=0;j<15;j++){
   const tone=['#dedace','#dcd8cb','#e1ded3','#e1ddd2'][(i*j+3*i+j)%4];
   room((i-8.5)*w/18,-(j+.5)*l/15,.064,w/18-.014,.027,l/15-.014,tone)
 }
 room(0,-l/2-.07,4.13,w,.2,l-.14,ivory);
 room(0,-l,2.05,w,4.13,.22,'#e5dbc2');
 room(0,-.175,3.505,w,.99,.23,ivory);
 room(0,-.15,2.844,opening+.22,.43,.23,black);
 room(0,-.246,2.85,1.38,.345,.098,'#007c5c');
 label('出 口',f(0,-.322),az+Math.PI,1.04,.27,2.85,'#ffffff',null,'sans','L08');
 for(const side of [-1,1]){
   const span=(w-opening)/2;
   room(side*(opening+span)/2,-.16,1.58,span,3.16,.23,ivory);
   room(side*(opening+span)/2,-.31,.58,span,1.16,.105,wood);
   room(side*(w/2-.09),-l/2-.08,2.05,.2,4.1,l-.16,ivory);
   room(side*(w/2-.21),-l/2-.08,.63,.09,1.26,l-.16,wood);
   room(side*(w/2-.23),-l/2-.08,1.26,.12,.08,l-.16,brass);
   for(let i=0;i<4;i++){
     const v=-2.13-3.25*i,x=side*(w/2-.275);
     room(x,v,2.32,.08,1.89,2.48,'#395651');
     room(x-side*.046,v,2.32,.038,1.7,2.31,'#9bad9d');
     for(const t of [-1,0,1])room(x-side*.071,v+t*.75,2.32,.047,1.74,.046,ivory);
     room(x,v,1.35,.29,.096,2.59,oak)
   }
 }
 for(let j=0;j<5;j++){
   const v=-1.61-j*2.88;
   room(0,v-1.37,3.902,w,.28,.18,stone);
   for(const x of [-6.63,-3.29,0,3.29,6.63]){
     room(x,v,3.992,1.76,.067,.58,'#938d7e');
     q(x,v,3.94,1.66,.064,.501,'#fff1cd',glowing)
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
 const C=-counter;
 room(0,C,.56,w-.6,1.1,1.08,'#59847a');
 room(0,C+.52,.215,w-.6,.24,.14,black);
 room(0,C,1.134,w-.39,.138,1.25,stone);
 room(0,C,2.937,w-.4,1.09,.82,wood);
 room(0,C+.31,2.367,w-.4,.069,.088,'#fff1b6');
 for(const [i,name] of ['面点','小炒','自选餐','汤粉','饮品'].entries()){
   const x=(i-2)*3.36;
   room(x,C+.423,2.913,3.12,.81,.106,i===2?'#9d4931':'#244c48');
   sign(name,x,C+.49,1.99,.55,2.92,'#fff6e0');
   room(x,C-.17,1.36,2.9,.3,.68,'#434946');
   for(let a=0;a<4;a++){
     room(x+(a-1.5)*.7,C-.17,1.519,.67,.047,.57,'#d3d0c1');
     room(x+(a-1.5)*.7,C-.17,1.548,.56,.025,.46,['#bc743e','#738449','#bf5737','#f4d287'][(i+a)%4])
   }
   for(const side of [-1,1])room(x+side*1.63,C+.235,1.79,.082,1.18,.1,black);
   room(x-.98,C+.451,1.367,.37,.29,.18,black);
   room(x-.98,C+.551,1.39,.3,.195,.028,'#a9d9d4');
   q(x,C+.13,2.341,3.1,.053,.14,'#fff1dc',glowing);
 }
 return doorway
}
