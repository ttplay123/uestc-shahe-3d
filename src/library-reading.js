import {L,sides,interior} from './library-furniture.js';
import {walls} from './library-walls.js';
import {H,PI,chrome,bronze,milk,split,lamp,fan,random,floorShade} from './library-kit.js';
import {bookWalls} from './library-books.js';

const black='#3d4246',walnut='#7d5840';
function history(k,wall){
 const {x,d,X,D,kind}=wall,{box,label}=k;
 const w=Math.abs(X-x),m=(x+X)/2;
 const left=m<0;
 if(kind==='discussion'){
   box(m,d,2.984,w,.166,1.481,'#926943','wood');
   for(const s of sides)box(m+s*(w*.5-.047),d,1.181,.09,.213,2.36,'#553b2a','wood');
   box(m,d,1.147,w-.154,.149,2.287,'#674733','wood');
   box(m,d+.092,1.536,w*.443,.057,.66,'#59808d','pane');
   box(m-.397,d+.129,1.011,.073,.089,.281,chrome,'metal');
   box(m-.331,d+.178,1.036,.194,.048,.037,chrome,'metal');
   label(m,d+.092,2.483,1.088,.241,PI,'讨论室','#443631','#f4f1df','DISCUSSION ROOM');
   return
 }
 box(m,d,1.834,w,.206,3.668,'#926949','wood');
 box(m,d+.112,.061,w,.057,.122,black,'stone');
 if(w<4)return;
 const n=left?4:3;
 split(Math.min(x,X),Math.max(x,X),n,(u,b,i)=>{
   box(u,d+.108,1.909,b-.35,.075,2.341,'#b48b69','wood');
   box(u,d+.148,1.913,b-.467,.025,2.219,'#e9e7dc','paper');
   label(u,d+.166,1.923,b-.515,2.13,PI,left?(i===n-1?'图书馆简介':'发展历程'):'馆藏展示',
     '#e8e7df','#484947',String(i),left?'history':'exhibit');
   box(u+b/2-.021,d+.135,1.812,.207,.13,3.624,bronze,'wood');
   box(u,d+.29,3.207,b-.538,.088,.044,'#fff3d7','lamp')
 })
}
function booths(k){
 const {box,label}=k;
 for(const {x,d,X,D,kind} of walls[1]){
   if(kind!=='booth')continue;
   const f=k.face(x,d,X,D),{q,w}=f;
   q(w/2,0,1.247,w,.021,2.452,'#94a8b1','glass');
   for(const h of [.036,2.463])q(w/2,0,h,w+.04,.062,.056,black,'metal');
   for(const u of [0,w])q(u,0,1.247,.046,.057,2.457,'#323c3e','metal')
 }
 for(const [j,d] of interior[1].booths.entries()){
   box(29.362,d,2.467,1.133,.068,.056,black,'metal',H);
   label(29.307,d+.763,1.532,.292,.133,-H,String(j+1).padStart(2,'0'),'#d3d5d0','#363e40');
   box(29.427,d-.497,1.224,.187,.017,2.347,'#91a3a9','glass');
   k.beam(29.491,d-.459,.953,29.491,d-.459,1.352,.016,black);
   lamp(k,30.49,d,3.53,.956,.203)
 }
}
function ledge(k,x,d,w,b){
 k.box(x,d,1.788,w,b,3.576,'#eeefec');
 k.box(x,d,.084,w+.083,b+.082,.169,'#60615c','stone');
 k.box(x,d,3.464,w+.08,b+.075,.392,'#e8e9e6');
 k.shade(x,d,w+.72,b+.719)
}
export function reading(k){
 const {n,side:s,box,label}=k;
 bookWalls(k);
 if(n===1){
   for(const r of walls[1]){
     if(Math.sign(r.x)!==s)continue;
     if(r.kind.startsWith('history')||r.kind==='discussion')history(k,r)
   }
   if(s===1)booths(k);
   split(3.848,11.354,43,(d,b)=>box(24.268*s,d,3.601,15.36,.043,.121,'#a68d6f','wood'));
   for(const d of [4.581,6.789,9.625]){
     for(const x of [9.735,13.154,16.573,19.992,23.411,26.833,30.247]){
       if(s>0&&x>29)continue;
       lamp(k,x*s,d,3.546,1.535,.192)
     }
   }
   for(const x of [11.715,19.247,26.689])fan(k,s*x,8.263,3.521);
   // Direction panel beside the end of the exhibition wall, P59–60.
   box(12.461*s,7.677,2.631,.06,2.184,.435,'#e9e8e1');
   for(const z of [6.85,8.51])k.beam(12.461*s,z,2.846,12.461*s,z,3.588,.01,chrome);
   label(12.419*s,7.677,2.635,2.145,.419,-s*H,'一楼'+(s<0?'A':'B')+'区','#34427a','#fff4de','Area '+(s<0?'A':'B')+', 1F','zone');
   for(let i=0;i<2;i++){
     box((7.931+i*.478)*s,4.437,.339,.42,.398,.673,'#393f40','metal');
     box((7.931+i*.478)*s,4.437,.686,.36,.331,.037,'#202527')
   }
 }else{
   // P65: the name is only legible on the right-hand door. Keep signage
   // with the reading floor so a distant exterior never decodes the atlas.
   if(s===1)label(31.839,7.103,2.777,1.618,.338,-H,'闭架阅览服务处','#292b2c','#e8e5db','Closed Stack');
   for(const [x,d,w,b] of interior[2].pillars)if(Math.sign(x)===s)ledge(k,x,d,w,b);
   if(s===-1)for(const r of walls[2].filter(r=>r.kind==='cubicle')){
     const {q,w}=k.face(r.x,r.d,r.X,r.D);
     q(w/2,0,.546,w,.057,1.052,'#deddd6');
     q(w/2,0,1.545,w,.039,.924,'#b5cacf','frost');
     for(const z of [.058,1.086,2.026])q(w/2,0,z,w+.02,.086,.072,'#ebece4','metal');
     split(0,w,Math.round(w/1.217),(u,b,i)=>{
       q(u-b/2,0,1.023,.057,.087,2.046,milk,'metal')
     })
   }
   for(let i=0;i<8;i++)for(let j=-3;j<=3;j++){
     const x=9.177+i*3.02,d=1.659+j*2.726;
     if(d<.201&&x+d<18.24)continue;
     lamp(k,x*s,d,L.lid,1.234,.379);
     if(i%2===1)box(s*x,d,3.562,2.996,.026,.025,'#cecdc7','metal')
   }
   for(const a of [12.83,21.345,29.195])fan(k,a*s,6.349,3.637)
 }
}
function seating(k,item,rng){
 const {x,d,az,len,kind,w,b,id}=item;
 const {n,part,shade,box}=k;
 const round=kind==='round';
 if(round)part('round',x,d);
 else part(kind,x,d,0,az,len*.5,kind==='ledge'?1:az?w:b,1);
 floorShade(k,x,d,w,b);
 const t=(a,v)=>[x+a*Math.cos(az)-v*Math.sin(az),d+a*Math.sin(az)+v*Math.cos(az)];
 const y=round?.756:.748;
 if(kind==='ledge'){
   part('volumes',x+len*.373,d,y,.26,.793);
   part('cup',x-len*.272,d-.079,y);
   if(len>2)part('laptop',x+.116,d,y,PI+.045);
   return
 }
 // Keep a clear strip for the central power sockets. The main computer
 // and its lead share a seat, books occupy the two corners opposite.
 const side=item.mode?(az?-item.mode:item.mode):id%2?-1:1;
 const laptop=(u,v,s,turn=.045)=>{
   part('laptop',...t(u,v),y,az+(s>0?PI:0)+turn,.974);
   shade(...t(u,v-.024*s),.443,.343,y+.004,.238,az)
 };
 const pc=(id*5+n*2)%8<=4;
 if(round){
   if(pc)laptop(0,.078*side,side);
   if(id%3===0)part('thermos',...t(-.317,.139),y,0,.937);
   return
 }
 const cable=pc&&id%3===0,second=pc&&id%5===0&&!item.mode;
 if(pc){
   const u=len*.138*(rng()-.5);
   laptop(u,.267*side,side,.104*(rng()-.5));
   if(cable)part('adaptor',...t(u-.574,side*.267+.029),y,az,.889);
   if(id%2===1)part('cup',...t(len*.358,side*.297),y+.002);
   if(second)laptop(.289*len,-side*.273,-side,-.054)
 }
 if((id*13+n)%7<5){
   if(!second)part('volumes',...t(len*.316,-side*.213),y,az+.38*rng(),.921);
   if(id%4===2)part('thermos',...t(len*.375,-side*.426),y);
   if(id%3){
     for(const i of sides){
       const u=-len*.284+i*.092;
       box(...t(u,-side*.265),y+.012,.181,.239,.021,'#e8e3d7','paper',az);
       for(let j=0;j<5;j++)box(...t(u,-side*(.198+j*.034)),y+.024,.132,.003,.0014,'#888478','',az)
     }
   }
 }
 if(id%5===0&&!cable){
   const p=t(-len*.306,.261*side);
   box(...p,y+.013,.123,.219,.024,'#453a32','mat',az);
   box(...p,y+.027,.111,.203,.006,'#34404a','pane',az)
 }
}
export function desks(k){
 const {n,side,part,shade}=k,{desks,chairs}=interior[n];
 const rand=random(13+n*124+side*782);
 const want=x=>side===0?Math.abs(x)<7.38:Math.sign(x)===side&&Math.abs(x)>=7.38;
 for(const it of desks)if(want(it.x))seating(k,it,rand);
 for(const {x,d,az,kind,id} of chairs){
   if(!want(x))continue;
   const angle=az+(rand()-.5)*(id%7===3?.189:.051);
   part(kind==='grey'?'cantilever':'timber',x,d,0,angle,1);
   shade(x,d,.731,.706,.007,.341,angle)
 }
}
