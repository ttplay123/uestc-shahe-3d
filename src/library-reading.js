import {L,sides,interior,room,chairModel,chairAngle} from './library-furniture.js';
import {walls} from './library-walls.js';
import {H,PI,chrome,milk,split,lamp,fan,random,floorShade} from './library-kit.js';
import {bookWalls} from './library-books.js';

const black='#3d4246';
function history(k,wall){
 const {x,d,X,kind}=wall,{box,label}=k;
 const w=Math.abs(X-x),m=(x+X)/2;
 const left=m<0;
 if(kind==='discussion'){
   // The small door immediately beside the last exhibition bay is closed.
   box(m,d,2.961,w,.173,1.464,'#956e50','wood');
   box(m,d,1.138,w-.084,.077,2.267,'#3d5056','pane');
   for(const y of [.097,2.235])box(m,d,y,w,.137,.142,'#372d29','metal');
   for(const s of sides)box(m+s*(w*.5-.047),d,1.141,.091,.135,2.278,'#382f27','metal');
   box(m,d+.052,1.228,w-.155,.028,.318,'#a4aca7','frost');
   k.beam(m-.47,d+.132,.869,m-.47,d+.132,1.329,.019,chrome);
   for(const y of [.892,1.307])k.beam(m-.47,d+.056,y,m-.47,d+.136,y,.016,chrome);
   label(m,d+.093,2.481,1.061,.233,PI,'讨论室','#443631','#f4f1df','DISCUSSION ROOM');
   return
 }
 box(m,d,1.834,w,.206,3.668,'#926949','wood');
 box(m,d+.112,.061,w-.027,.057,.122,black,'stone');
 if(w<4)return;
 // Lay out the artwork inside the actual clear spans. An even division of
 // the wall used to run straight through the timber column casings.
 const bays=[],end=Math.max(x,X),start=Math.min(x,X);
 let cursor=start;
 function bay(to){
   const len=to-cursor;
   if(len<1.3)return;
   split(cursor,to,Math.ceil(len/4.84),(u,b)=>bays.push([u,b]))
 }
 for(const [px,,width] of interior[1].pillars.slice().sort((a,b)=>a[0]-b[0])){
   if(px+width/2<=start||px-width/2>=end)continue;
   bay(px-width/2);
   cursor=px+width/2
 }
 bay(end);
 bays.forEach(([u,b],i)=>{
   box(u,d+.116,1.909,b-.133,.068,2.341,'#b48b69','wood');
   box(u,d+.159,1.913,b-.224,.028,2.219,'#e9e7dc','paper');
   label(u,d+.186,1.923,b-.291,2.13,PI,left?(i===bays.length-1?'图书馆简介':'发展历程'):'馆藏展示',
     '#e8e7df','#484947',String(i),left?'history':'exhibit');
   box(u,d+.259,3.207,b-.318,.088,.044,'#fff3d7','lamp')
 })
}
function booths(k){
 const {box,label}=k,posts=new Set();
 for(const {x,d,X,D,kind} of walls[1]){
   if(kind==='boothLeaf'){
     const {q,w,rod}=k.face(x,d,X,D);
     q(w/2,0,1.224,w,.017,2.347,'#91a3a9','glass');
     q(w-.014,0,1.211,.046,.035,2.368,black,'metal');
     for(const s of sides){
       rod(w-.103,.041*s,.953,w-.103,.041*s,1.352,.013,black);
       for(const h of [.972,1.333])rod(w-.103,0,h,w-.103,.041*s,h,.009,black)
     }
     continue
   }
   if(kind!=='booth')continue;
   const f=k.face(x,d,X,D),{q,w}=f;
   q(w/2,0,1.247,w,.021,2.452,'#94a8b1','glass');
   for(const h of [.036,2.463])q(w/2,0,h,w+.04,.062,.056,black,'metal');
   for(const u of [0,w]){
     const key=f.pt(u).map(t=>Math.round(t*1000)).join();
     if(posts.has(key))continue;
     posts.add(key);
     q(u,0,1.247,.046,.057,2.457,'#323c3e','metal')
   }
   if(w>2){
     q(w*.49,0,1.253,w*.897,.045,2.282,'#e2e2de','mat');
     q(w*.49,0,.052,w*.896,.063,.098,black,'metal')
   }
 }
 for(const [j,d] of interior[1].booths.entries()){
   box(29.362,d,2.467,1.133,.068,.056,black,'metal',H);
   label(29.307,d+.763,1.532,.292,.133,-H,String(j+1).padStart(2,'0'),'#d3d5d0','#363e40');
   box(29.321,d-.864,1.551,.014,.224,.309,'#efebde','paper');
   lamp(k,30.49,d,3.53,.956,.203)
 }
}
function cornerPanel(k,r){
 // P41–42. The short return is against the entrance wall. A white-framed
 // frosted panel occupies just the corner, well clear of the open door.
 const {q,w,rod}=k.face(r.x,r.d,r.X,r.D);
 const count=r.kind==='cornerGlass'?3:2;
 split(0,w,count,(u,b,i)=>{
   q(u,0,.541,b-.046,.047,1.012,'#e3e2d9');
   q(u,0,1.51,b-.049,.037,.892,'#98aab4','frost');
   q(u-b/2,0,1.009,.053,.075,2.015,milk,'metal');
   if(i===count-1&&count===2)q(w,0,1.009,.053,.075,2.015,milk,'metal');
   if(count===3&&i===1)q(u,-.03,1.586,.224,.012,.283,'#eae7dc','paper');
   if(count===3&&i===2)rod(u-b*.394,-.071,.921,u-b*.394,-.071,1.188,.014,chrome)
 });
 for(const z of [.044,1.043,1.984])q(w/2,0,z,w,.081,.062,milk,'metal')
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
   if(s<0)for(const r of walls[2]){
     if(r.kind==='cornerGlass'||r.kind==='cornerReturn')cornerPanel(k,r)
   }
   const bin=interior[2].tables.find(q=>q.kind==='bin'&&Math.sign(q.x)===s);
   box(bin.x,bin.d,.284,bin.w-.04,bin.b-.04,.558,'#265792','mat');
   box(bin.x,bin.d,.544,bin.w,bin.b,.102,'#292d32','mat');
   box(bin.x,bin.d,.593,bin.w-.047,bin.b-.049,.014,'#111618');
   // V08 f555: the suspended sign is over the turn before the end shelf.
   if(s<0){
     const x=-21.847,d=room.aisle+.627;
     box(x,d,2.887,.059,1.588,.396,milk,'metal');
     for(const z of [-.612,.612])k.beam(x,d+z,3.061,x,d+z,L.lid,.009,black);
     label(x+.035,d,2.887,1.574,.394,H,'二楼A区','#253058','#eee7d5','Area A, 2F','zone')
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
 const {x,d,az,len,kind,w,b,id,seats}=item;
 const {n,part,shade,box}=k;
 const round=kind==='round';
 if(kind==='reader')part(kind,x,d,0,az,len*.5,b,1);
 else if(kind==='ledge')part(kind,x,d,0,az,len*.5,1,1.31);
 else part(kind==='study'?kind+seats:kind,x,d,0,az);
 floorShade(k,x,d,w,b);
 const t=(a,v)=>[x+a*Math.cos(az)-v*Math.sin(az),d+a*Math.sin(az)+v*Math.cos(az)];
 const y=round?.755:kind==='ledge'?.978:.747;
 if(kind==='ledge'){
   part('volumes',x+len*.358,d,y,.26,.793);
   part('cup',x-len*.269,d-.079,y);
   if(len>2)part('laptop',x+.116,d,y,PI+.045);
   return
 }
 const laptop=(u,v,s,turn=.045)=>{
   part('laptop',...t(u,v),y,az+(s>0?PI:0)+turn,.974);
   shade(...t(u,v-.024*s),.443,.343,y+.003,.238,az)
 };
 if(round){
   if((id*5+n*2)%8<=4)laptop(0,.078*(item.mode||1),item.mode||1);
   if(id%3===0)part('thermos',...t(-.317,.139),y,0,.937);
   return
 }
 // Scatter per work place. Leave the seam, the sockets and the opposite
 // place free. The shallow desks have a single occupied edge.
 const sideDesk=kind==='sideDesk',square=kind==='square';
 const space=len/seats;
 for(const side of item.mode?[item.mode]:sides){
   if(square&&!item.edges.includes(side>0?'b':'f'))continue;
   const v=sideDesk?-.054:side*(square?.347:.293);
   for(let i=0;i<seats;i++){
     const u=(i-(seats-1)*.5)*space+(rng()-.5)*.076;
     const which=rng();
     if(square&&which>=.603&&side>0){
       part('thermos',...t(u-.183,v-.074),y);
       part('volumes',...t(u+.138,v),y,az-.097,.792)
     }else if(which<((square||sideDesk)?.41:.236)){
       laptop(u,v,side,.128*(rng()-.5));
       if(rng()<.375)part('cup',...t(u+.246,v+.073*side),y);
       if(square&&u>-.01)part('adaptor',...t(u-.545,v+.052),y,az,.82)
     }else if(which<.5){
       part('volumes',...t(u-.08,v),y,az+.48*(rng()-.5),.885);
       if(rng()<.53)part('thermos',...t(u+.132,v+.096*side),y)
     }else if(which<.603){
       for(const a of sides){
         const p=u+a*.092;
         box(...t(p,v),y+.008,.181,.239,.015,'#e8e3d7','paper',az);
         for(let j=-2;j<=2;j++)box(...t(p,v+j*.034),y+.017,.132,.003,.0014,'#847e74','',az)
       }
     }else if(which<.69){
       box(...t(u,v),y+.012,.104,.188,.024,'#453a32','mat',az);
       box(...t(u,v),y+.026,.096,.175,.005,'#34404a','pane',az)
     }
     if(kind==='study'){
       box(...t((i-seats*.5)*space+.164,side*.502),y+.002,.138,.069,.003,'#304e7c','mat',az)
     }
   }
 }
}
export function desks(k){
 const {n,side,part,shade}=k,{desks,chairs}=interior[n];
 const rand=random(13+n*124+side*782);
 const want=x=>side===0?Math.abs(x)<7.38:Math.sign(x)===side&&Math.abs(x)>=7.38;
 for(const it of desks)if(want(it.x))seating(k,it,rand);
 for(const seat of chairs){
   const {x,d,kind,id}=seat;
   if(!want(desks[id].x))continue;
   const angle=chairAngle(seat,desks);
   part(chairModel[kind],x,d,0,angle);
   shade(x,d,.731,.706,.007,.341,angle)
 }
}
