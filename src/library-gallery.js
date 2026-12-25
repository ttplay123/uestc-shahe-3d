import {L,acUnits,shelfDoors} from './library-furniture.js';
import {walls,isBalustrade,passage} from './library-walls.js';
import {PI,H,split,curtain,chrome,trim,milk,lamp,glassDoor} from './library-kit.js';

function readingWindows(k,f,along){
 const {n}=k,{w,q}=f,closed=n>2;
 const head=3.194,foot=.718;
 q(w/2,0,foot*.5,w,.181,foot,'#e0dfdb','skin');
 q(w/2,0,(head+4.14)/2,w-.039,.185,4.14-head,'#e2e3df','skin');
 q(w/2,0,(head+foot)*.5,w,.023,head-foot-.022,closed?'#567586':'#9bb3bb',closed?'pane':'glass');
 q(w/2,.048,.072,w-.055,.139,.145,'#424545','metal');
 q(w/2,-.091,.073,w-.061,.069,.146,'#666866');
 for(const y of [foot,2.531,head])q(w*.5,0,y,w-.038,.131,.056,'#e1e4e1','metal');
 q(w*.5,0,foot-.056,w-.022,.273,.091,'#b2b3b0','stone');
 split(0,w,Math.round(w/1.264),(u,b,i)=>{
   q(u+b*.5,0,(head+foot)/2,.064,.139,head-foot,'#d7dcda','metal');
   if(i===0)q(0,0,(head+foot)/2,.064,.136,head-foot,'#d7dcda','metal');
   if(i%5===3&&n<3){
     q(u,0,1.996,b,.106,.049,'#d6d9d6','metal');
     q(u+b*.34,.079,1.954,.143,.078,.029,trim,'metal')
   }
 });
 const bay=n===1&&!along;
 const count=bay?3:Math.max(1,Math.round(w/3.08));
 split(0,w,count,(u,b,i)=>{
   const blu=n===1,open=n>2?(i%2===1?.91:.29):blu?(along?.95:.974):!along&&k.side>0?.945:.379+.114*(i%3);
   const x=u+(i%2?-1:1)*b*(1-open)*.475;
   if(bay&&i){
     const edge=u-b/2;
     q(edge,.148,1.817,.351,.174,3.634,'#895f43','wood');
     q(edge,.241,1.88,.259,.016,.333,'#eee4cf','paper');
     q(edge,.253,1.758,.252,.014,.065,'#465744','mat')
   }
   if(!closed)curtain(f,x,b*open-(bay?.302:0),.147,3.038,blu?'#657faa':'#a2a8ae',.19);
   else if(i%2===0)q(u,-.077,1.932,b*.741,.016,2.267,'#697a83','drape')
 });
 if(n<3&&along)q(w-.68,.155,.363,.266,.095,.167,milk)
}
function rail(k,f){
 const {q,w}=f;
 if(k.n===1){
   q(w/2,0,-.247,w,.244,1.386,'#c3c6c2','skin');
   q(w/2,0,.458,w+.026,.319,.102,'#d0d1cb','stone');
   q(w/2,0,.049,w-.037,.304,.058,'#8c9088','metal')
 }else{
   q(w/2,0,.361,w,.208,1.49,'#c7cac9','skin');
   q(w/2,0,.714,w,.219,.018,'#787b79','metal');
   q(w/2,0,.624,w,.223,.081,'#dcdfdc','skin');
   q(w/2,0,1.106,w+.021,.283,.056,'#555957','metal');
   q(w/2,0,1.136,w,.252,.018,'#bcbebb','stone');
   q(w/2,0,.069,w,.241,.135,'#979b9b','stone');
   q(w/2,0,-.35,w-.032,.255,.091,'#777b78','shell');
   if(w>6)split(.9,w-.9,Math.round(w/4.53),(u,b,i)=>{
     q(u,.132,.17,.152,.116,.233,'#484d4a','metal');
     q(u,.173,.224,.131,.063,.116,'#9d9d88','metal')
   })
 }
}
// On P05 and V01 the units across the court hang on steel brackets.
// The freestanding ones beside the stacks below are separate obstacles.
function condensers(k,s){
 const {part,beam,box,n}=k;
 if(n===1)return;
 const face=(x,d,X,D)=>k.face(x,d,X,D);
 function mount(f,u,scale=1){
   const {q,rod,model}=f,depth=.413;
   model('condenser',u,depth,.017,0,scale,scale,scale);
   for(const j of [-1,1]){
     const a=u+j*.337*scale;
     q(a,.363,-.01,.056,.597,.048,'#797f80','metal');
     q(a,.152,-.14,.055,.087,.337,'#979b99','metal');
     rod(a,.153,-.286,a,.541,-.026,.021,'#6e7170','metal',1)
   }
   rod(u+.43,.367,.224,u+.569,.346,.147,.031,'#cacdc5');
   rod(u+.57,.346,.146,u+.622,.143,.224,.03,'#d1d2c7')
 }
 const start=s===1?9.17:5.6;
 const front=face(s*start,L.rail,s*18.76,L.rail);
 const side=face(s*18.8,13.925,s*18.8,40.765);
 if(n===2){
   for(const u of (s===1?[10.36,12.94,14.013,16.147,17.356]:[6.713,9.277,11.83,12.94,15.697,16.897])){
     const f=s===1?face(s*18.76,L.rail,s*start,L.rail):front;
     mount(f,s===1?18.76-u:u-start,.966)
   }
 }else if(s===1){
   mount(face(18.76,L.rail,start,L.rail),8.224,.902)
 }
 if(n<4){
   const ref=s===1?face(s*18.8,40.765,s*18.8,13.925):side;
   for(const d of n===2?[17.376,22.437,34.741]:[17.376]){
     mount(ref,s===1?40.765-d:d-13.925,.869)
   }
 }
}
export function gallery(k){
 const {box,part,label,beam,side:s,n}=k;
 // The end of each gallery is enclosed, with glass looking out across
 // the brick path. The black garden gates are downstairs, outside it.
 for(const {kind,x,d,X,D} of walls[n]){
   if(Math.sign(x+X)!==s)continue;
   if(kind==='inner')readingWindows(k,s>0?k.face(x,d,X,D):k.face(X,D,x,d),false);
   if(kind==='court')readingWindows(k,s>0?k.face(x,d,X,D):k.face(X,D,x,d),true);
   if(isBalustrade(kind)&&kind!=='stairEdge'){
     const f=s>0?k.face(X,D,x,d):k.face(x,d,X,D);
     if(kind!=='parapetEnd'){rail(k,f);continue}
     const {q,w}=f;
     q(w/2,0,.265,w-.016,.192,1.332,'#dfded8','skin');
     q(w/2,0,2.103,w-.054,.02,2.486,'#a7c1c5','glass');
     q(w/2,0,3.662,w-.031,.201,.703,'#dde1df','skin');
     for(const y of [.939,2.632,3.308])q(w/2,0,y,w-.06,.155,.061,'#e1e2e0','metal');
     split(0,w,4,(u,b,i)=>q(u+b/2,0,2.122,.063,.156,2.434,'#d8deda','metal'))
   }
 }
 box(s*6.912,L.walk,1.96,2.62,.203,4.14,n===1?milk:'#dadcdb',n===1?'':'skin');
 box(s*6.904,L.walk+.092,.078,2.617,.081,.147,'#626963','stone');
 glassDoor(k,passage.book(s),'blue',n<3);
 const x=s*L.glass;
 for(const d of shelfDoors)box(x,d,1.602,.158,.108,3.268,chrome,'metal');
 condensers(k,s);
 for(const d of acUnits){
   part('condenser',20.637*s,d,0,-H*s);
   beam(20.775*s,d-.43,.482,20.775*s,d-.622,.482,.032,'#e6e4da');
   beam(20.775*s,d-.622,.482,20.992*s,d-.622,.652,.032,'#d1cfbf')
 }
 // Downpipes and the small red marks on the blind corner, V06 and V11.
 for(const d of [14.145,37.255]){
   beam(s*20.834,d,-.029,s*20.834,d,3.674,.069,'#d9dbd6');
   for(const z of [.18,.334,1.244,3.066])k.cylinder(s*20.834,d,z,.083,.083,.063,'#bfc2bf','metal')
 }
 label(20.906*s,38.427,1.664,.796,.277,-s*H,'禁止吸烟','#9a3733','#f6ece6','NO SMOKING');
 if(n===2&&s===-1){
   part('pot',-19.314,44.39,0,PI,2.14);
   k.cylinder(-19.314,44.39,.192,.306,.306,.377,'#343738');
   k.cylinder(-19.314,44.39,.411,.321,.321,.071,'#272d2a');
   k.shade(-19.314,44.39,1.036,1.15)
 }
 for(let i=0;i<5;i++)lamp(k,(7.459+i*2.754)*s,12.578,L.lid,1.215,.293);
 for(let i=0;i<11;i++)lamp(k,19.862*s,14.376+i*2.811,L.lid,1.263,.27,H);
 for(const a of [22.27,25.03,27.694,30.671])lamp(k,a*s,43.717,L.lid,1.153,.261);
 for(const d of [19.725,30.136]){
   box(20.856*s,d,2.739,.133,.392,.17,'#838b8b','metal');
   label(20.773*s,d,2.738,.36,.143,-s*H,'安全出口','#133d2b','#99f79d','EXIT')
 }
 if(n>1)for(const a of [12.64,16.82]){
   box(s*a,13.491,.174,.163,.368,.197,'#8b8f8d','metal');
   box(s*a,13.361,.227,.112,.172,.142,'#737b78')
 }
 // Grilles and deep reveals below the overhanging ledge.
 for(const v of [17.34,32.423,39.507]){
   box(18.927*s,v,L.lid-.046,.08,.83,.108,'#737977','metal')
 }
 if(n>1){
   box(s*18.775,L.rail,1.903,.335,.33,4.14,'#d7dbd8','skin');
   box(s*18.775,40.951,1.903,.354,.332,4.14,'#d7dbd8','skin')
 }
}
