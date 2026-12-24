import {fixtureTint} from './survey-map.js';
import {counterLine,videoRoom,roomBoxes,frontDoors,shopFronts,parcel,stalls} from './video-rooms.js';
import {uv,axis} from './north-grid.js';
import {turnWall,shortRail,washDoors,roomDoor,arcade} from './stand-layout.js';
import {stand} from './north-grid.js';
import {inFood,food,fittings,room} from './food-plan.js';
import {standLayer,inArcade,sections,flights,run,aisle,top,walkPads,panelTank,roundTank} from './stand-plan.js';
import {fittingTint} from './north-map.js';

const ink='#264b43',teal='#08735d',blue='#116fb4',paper='#fffef7',outline='#7c948a';
const foodBoxes=[[-room.d/2,0,room.d,room.w,paper,ink],...fittings.map(({x,z,w,d,kind})=>
 [-z-d/2,x-w/2,d,w,fittingTint(kind)]),[-room.entry-room.half,room.w-.08,room.half*2,.25,'#c6e7da']];
const grandstand=[
 [0,-16.7,106,16.7,'#dfddd5',outline],
 ...walkPads.map(([a,b,c,d])=>[a,-d,c-a,d-b,paper]),
 ...sections.map(([a,b,i,kind])=>[a,-top,b-a,top-aisle-run*i,{blue:'#5381a8',gold:'#dab356',dark:'#745067'}[kind]]),
 ...flights.map(({x,t,X,T})=>[x,-T,X-x,T-t,'#bf8752','#925e35'])
];
const passage=[
 [-3,-24,39,24,paper,outline],
 [5.7,-11.92,16.4,11.92,'#c4d2c9',outline],
 [0,-8.68,5.7,8.68,'#d1d5c9',outline],
 [1.92,-8.68,2.065,5.58,'#c78e58','#925e35'],
 [3.985,-8.68,1.715,5.58,'#d6ad7b','#925e35'],
 [1.92,-3.1,3.78,1.98,'#efcf97',outline],
 [panelTank.s-panelTank.w/2,-panelTank.t-panelTank.d/2,panelTank.w,panelTank.d,'#87999e',outline],
 [roundTank.s-roundTank.r,-roundTank.t-roundTank.r,roundTank.r*2,roundTank.r*2,'#87999e',outline],
 [7.37,-10.38,5.38,8.53,'#aad3df'],[14.1,-10.38,5.15,8.53,'#e1c1bf'],
 ...washDoors.map(([x,X])=>[x,-12,X-x,1.62,paper]),
 [22.1,-21.86,13.9,21.86,'#97c6b5',outline],[22.1,-21.86,13.9,.22,'#237a91'],
 [22.1,-19.94,.19,5.64,'#237a91']
];
const smallDoor=[arcade.left-.16,-roomDoor.atT-roomDoor.width/2,.26,roomDoor.width,'#75614b'];
const wedge=turnWall.map(stand.local),rail=[-1,1].map(d=>stand.local(shortRail.at(d*shortRail.len/2,0)));
const symbols=kind=>roomBoxes[kind].map(([u,v,w,h,t])=>[u-w/2,-v-h/2,w,h,fixtureTint(t)]);
const fengBoxes=[
 [128.45,-148.42,counterLine-128.45,21.42,paper,ink],[128.45,-170.1,16.5,21.74,paper,ink],
 ...symbols('feng'),[counterLine-.52,-142.52,1.31,15.52,'#cd974e'],[143.69,-148.97,22.48,1.27,'#cd974e'],
 [137.3,-144.49,1.01,5.638,'#63a9b5'],
 ...frontDoors.map(({u,w})=>[u-w/2,-127.16,w,.44,teal]),[141.125,-170.32,2.55,.49,teal],
 ...Array.from({length:11},(_,i)=>[165.62+i*(counterLine-166.08)/10,-149+i*.564,1.334,1.257,'#cd974e'])
];
const parcelBoxes=[[0,-7.7,25.2,7.7,paper,ink],...symbols('parcel'),...shopFronts.map(x=>[x-.94,-.153,1.87,.263,teal])];
function localPosition(p,yaw){
 if(!Number.isFinite(yaw))return;
 const kind=videoRoom(p);
 if(kind==='feng'){
   const [u,v]=uv(p);
   return {kind,x:u,y:-v,angle:yaw+axis,boxes:fengBoxes}
 }
 if(kind==='parcel'){
   const [x,y]=parcel.local(p);return {kind,boxes:parcelBoxes,x,y,angle:yaw+parcel.az}
 }
 if(inFood(p)){
   const [x,z]=food.local(p);
   return {kind:'food',boxes:foodBoxes,x:-z,y:x,angle:yaw+food.az+Math.PI/2}
 }
 const up=p[2]===standLayer;
 if(up||inArcade(p)){
   const [x,y]=stand.local(p);
   return {kind:up?'tier':'arcade',boxes:up?grandstand:passage,x,y,angle:yaw+stand.az}
 }
}

export function miniNorth(ctx,w,h,p,yaw){
 const here=localPosition(p,yaw);
 if(!here)return false;
 const {kind,boxes,x,y,angle}=here,isFood=kind==='food';
 const plan=kind==='parcel'?[26.3,9.1,12.6,3.86]:kind==='feng'?[Math.min(46,w*29/h),29,
   Math.min(157,Math.max(143,x)),Math.min(156,Math.max(141,-y))]:null;
 const size=plan?Math.min((w-8)/plan[0],(h-9)/plan[1]):Math.min((w-8)/(isFood?15.7:47),(h-9)/(isFood?13:26));
 const mid=isFood?0:kind==='tier'?Math.max(20,Math.min(85,x)):16.5;
 ctx.fillStyle='#e6f0e6';ctx.fillRect(0,0,w,h);
 ctx.save();ctx.translate(w/2,h/2);ctx.scale(size,size);
 if(plan)ctx.translate(-plan[2],plan[3]);else ctx.translate(-mid,isFood?-6.39:kind==='tier'?6.59:12);
 for(const [u,v,a,b,color,border] of boxes){
   ctx.fillStyle=color;ctx.fillRect(u,v,a,b);
   if(border){ctx.strokeStyle=border;ctx.lineWidth=.91/size;ctx.strokeRect(u,v,a,b)}
 }
 if(kind==='arcade'){
   ctx.beginPath();for(const p of wedge)ctx.lineTo(...p);
   ctx.closePath();ctx.fillStyle='#c4d2c9';ctx.fill();ctx.strokeStyle=outline;ctx.stroke();
   ctx.fillStyle=smallDoor[4];ctx.fillRect(...smallDoor.slice(0,4));
   ctx.beginPath();ctx.moveTo(...rail[0]);ctx.lineTo(...rail[1]);ctx.stroke()
 }
 ctx.translate(x,y);ctx.rotate(angle);ctx.scale(1/size,1/size);
 ctx.fillStyle='rgba(15,92,177,.34)';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,14,-2.09,-1.05);ctx.closePath();ctx.fill();
 ctx.beginPath();ctx.arc(0,0,3.62,0,Math.PI*2);ctx.fillStyle=blue;ctx.fill();
 ctx.strokeStyle='#fff';ctx.lineWidth=1.42;ctx.stroke();ctx.restore();
 return kind
}
const shape=([x,y,w,h,fill,stroke='none'],width)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const label=(x,y,t,s,c=ink,side='middle')=>`<text x="${x}" y="${y}" text-anchor="${side}" dominant-baseline="middle" font-size="${s}" font-weight="600" fill="${c}">${t}</text>`;
const marker=({x,y,angle},r)=>`<g transform="translate(${x} ${y}) rotate(${angle*180/Math.PI}) scale(${r})">
 <path d="M0 0L-1.74 -2.79Q0 -3.92 1.74 -2.79Z" fill="${blue}" opacity=".25"/>
 <circle r="1" fill="${blue}" stroke="white" stroke-width=".29"/><path d="M0 -2.44L.78 -1.15Q0 -1.55 -.78 -1.15Z" fill="${blue}" stroke="white" stroke-width=".13"/></g>`;
const svg=(title,view,body)=>`<svg viewBox="${view}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${title}，蓝点为你的位置">${body}</svg>`;

export function northDiagram(p,yaw){
 const here=localPosition(p,yaw);
 if(!here)return;
 const {kind,boxes}=here;
 if(kind==='feng'||kind==='parcel'){
   const meal=kind==='feng',title=meal?'风华餐厅 · 一楼':'菜鸟驿站 · 取件区';
   let b=boxes.map(r=>shape(r,meal?.164:.068)).join('');
   if(meal){
     for(const {n,f} of stalls){
       const [u,v]=uv(f.center);
       b+=label(u+(n===1?-2.1:n>7||n===0?2.46:0),-v-(n>=2&&n<=7?2.086:0),n===0?'东坡肉':n===1?'水吧':n+' 号',1.11,'#754418')
     }
     for(const [i,{u}] of frontDoors.entries())b+=label(u,-125.43,(i+1)+' 号门',1.23,teal);
     b+=label(142,-171.9,'3 号帘门 · 蓝棚',1.246,teal)+label(133,-142.42,'饮料柜 →',1.064)+
       label(153.9,-161.14,'← 小厅',1.667)+label(157.4,-156.55,'主厅 ↓',1.65);
   }else{
     b+=label(1.37,1.09,'收银门',.831,teal)+label(11,1.09,'取件门',.831,teal)+label(21.76,1.09,'往顺丰 →',.774)+
       label(2.08,-5.48,'收银区',.593)+label(15.71,-5.337,'取件区',.673)+label(23.64,-6.91,'大件',.687)+
       label(8.98,-1.98,'↔',1.07,teal)
   }
   return {title,plan:svg(title,meal?'126 -174 52 51':'-1 -8.75 27 11',b+marker(here,meal?.698:.303))}
 }
 if(kind==='food'){
   const title='西北美食屋';
   let b=boxes.map(r=>shape(r,.084)).join('');
   b+=label(6.91,5.27,'打餐窗口',.528,'#67431c');
   b+=label(6.91,7.31,'兰州拉面',.398,'#67431c');
   b+=label(6.78,2.46,'饮料',.438,'#67431c');
   b+=label(-6.62,3.96,'沿窗卡座',.416,'#fff');
   b+=label(-6.47,10.31,'卡座',.419,'#fff');
   b+=label(-room.entry,13.21,'出入口',.591,teal);
   b+=label(-7.65,13.25,'←  阳光餐厅广场',.434,ink,'start');
   b+=label(7.69,13.25,'文印中心  →',.434,ink,'end');
   b+=label(0,14.259,'蓝点是你的位置，箭头指向前方',.468,'#536f65');
   return {title,plan:svg(title,'-8.32 -.51 16.64 15.36',b+marker(here,.258))}
 }
 // Use two plans at different scales so the return staircase and the
 // passage directly beneath the seats can never look like one opening.
 const title=kind==='tier'?'西操场看台 · 座席层':'西操场看台 · 檐廊层';
 let b=label(-2,-25,'座席层',3.24,kind==='tier'?teal:ink,'start')+
       label(105.92,-24.86,'前排留空区在中段',2.62,ink,'end');
 b+=grandstand.map(r=>shape(r,.231)).join('');
 for(const {x,t,X,T,along} of flights)for(let j=1;j<7;j++){
   const v=-t-(T-t)*j/7,u=x+(X-x)*j/7;
   b+=`<path d="M${along?u:x} ${along?-T:v}L${along?u:X} ${along?-t:v}" stroke="#f4e2b4" stroke-width=".184"/>`
 }
 b+=label(2,4.04,'侧梯',2.91)+label(34.51,7.41,'正面小梯',2.73)+label(81,4.76,'跑道一侧',2.61,ink);
 if(kind==='tier')b+=marker(here,1.348);
 b+=label(-2,15.06,'看台下方',3.26,kind==='arcade'?teal:ink,'start')+
    label(106,15.06,'沿檐廊走到尽头，左转出门',2.65,ink,'end');
 b+='<g transform="translate(8 64) scale(1.88)">';
 b+=passage.map(r=>shape(r,.118)).join('');
 b+='<polygon points="'+wedge.join(' ')+'" fill="#c4d2c9" stroke="#7c948a" stroke-width=".11"/>';
 b+=shape(smallDoor,0)+label(16.61,-19.37,'小房间',.88);
 b+='<polyline points="'+rail.join(' ')+'" stroke="#7c948a" stroke-width=".14"/>';
 b+=label(3.66,-5.64,'侧梯',1.19)+label(10,-5.66,'男厕',1.28)+label(16.65,-5.66,'女厕',1.28);
 b+=label(29,-13.96,'健身俱乐部',1.36)+label(29,-11.16,'力量训练区',1.06);
 b+=label(20.6,-23.04,'↑ 出口',1.06,teal)+label(30,-22.98,'往羽毛球馆 →',1.03,teal);
 b+=label(14.46,-16.68,'檐廊',1.12,ink)+'<path d="M14.46 -15.92V-14.04" stroke="#52675d" stroke-width=".084"/>';
 b+='<path d="M-2 -9L2.94 -10.02L4.53 -12.92L5.27 -13.42H19.78L20.6 -14.25V-22.24" fill="none" stroke="#268a71" stroke-dasharray=".9 .41" stroke-width=".213"/>';
 if(kind==='arcade')b+=marker(here,.666);
 b+='</g>'+label(81,32.3,'从侧梯下楼',2.84,teal,'start')+label(81,40.1,'左转到操场 C 门',2.55,ink,'start')+
    label(81,47.63,'右转进檐廊',2.55,ink,'start')+label(81,55.21,'出门右侧是羽毛球馆',2.28,ink,'start')+label(51.2,70.1,'蓝点是你的位置，侧梯连接两层',2.994,'#4c7061');
 return {title,plan:svg(title,'-5 -29 114 103',b)}
}
