import {stand} from './north-grid.js';
import {inFood,food,fittings,room} from './food-plan.js';
import {standLayer,inArcade,sections,flights,run,aisle,top,walkPads,baseRooms,panelTank,roundTank} from './stand-plan.js';
import {fittingTint} from './north-map.js';

const ink='#264b43',teal='#08735d',blue='#116fb4',paper='#fffef7',outline='#7c948a';
const foodBoxes=[[-room.d/2,0,room.d,room.w,paper,ink],...fittings.map(({x,z,w,d,kind})=>
 [-z-d/2,x-w/2,d,w,fittingTint(kind)]),[-room.entry-room.half,room.w-.08,room.half*2,.25,'#c6e7da']];
const grandstand=[
 [-2.28,-18.12,108.28,18.12,'#dfddd5',outline],
 ...walkPads.map(([a,b,c,d])=>[a,-d,c-a,d-b,paper]),
 ...sections.map(([a,b,i,kind])=>[a,-top,b-a,top-aisle-run*i,{blue:'#5381a8',gold:'#dab356',dark:'#745067'}[kind]]),
 ...flights.map(({x,t,X,T})=>[x,-T,X-x,T-t,'#bf8752','#925e35'])
];
const passage=[
 [-3,-19.91,46,11.87,paper,outline],
 ...baseRooms.filter(([,t])=>t>=0).map(([x,t,X,T])=>[x,-T,X-x,T-t,'#b9c7bd',outline]),
 [-2.28,-9.95,9.48,9.95,'#c78e58','#925e35'],
 [.08,-16.28,.27,4.34,'#7d9488'],
 [panelTank.s-panelTank.w/2,-panelTank.t-panelTank.d/2,panelTank.w,panelTank.d,'#87999e',outline],
 [roundTank.s-roundTank.r,-roundTank.t-roundTank.r,roundTank.r*2,roundTank.r*2,'#87999e',outline],
 [9.76,-8.46,5.85,7.29,'#aad3df'],[21.74,-8.46,6.09,7.29,'#dfbebe'],
 [35.55,-18.12,7.45,11.57,'#81b59f']
];
function localPosition(p,yaw){
 if(!Number.isFinite(yaw))return;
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
 const size=Math.min((w-8)/(isFood?15.7:47),(h-9)/(isFood?13:26));
 const mid=isFood?0:kind==='tier'?Math.max(20,Math.min(85,x)):20;
 ctx.fillStyle='#e6f0e6';ctx.fillRect(0,0,w,h);
 ctx.save();ctx.translate(w/2,h/2);ctx.scale(size,size);
 ctx.translate(-mid,isFood?-6.39:kind==='tier'?6.59:10);
 for(const [u,v,a,b,color,border] of boxes){
   ctx.fillStyle=color;ctx.fillRect(u,v,a,b);
   if(border){ctx.strokeStyle=border;ctx.lineWidth=.91/size;ctx.strokeRect(u,v,a,b)}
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
    label(106,15.06,'沿檐廊走到尽头，向外转',2.65,ink,'end');
 b+='<g transform="translate(5 64) scale(2.32)">';
 b+=passage.map(r=>shape(r,.118)).join('');
 b+=label(2.52,-4.64,'侧梯',1.228)+label(12.69,-4.8,'男厕',1.277)+label(24.75,-4.8,'女厕',1.277);
 b+=label(39.19,-12.26,'健身俱乐部',1.068)+label(15.38,-15.21,'看台下檐廊',1.134);
 b+=label(24,-19.04,'通往羽毛球馆和泳池',1.02,teal);
 b+='<path d="M-1 -9.9V-10.81H33.31V-18.39" fill="none" stroke="#268a71" stroke-dasharray="1 .48" stroke-width=".236"/>';
 if(kind==='arcade')b+=marker(here,.666);
 b+='</g>'+label(51.2,70.1,'蓝点是你的位置，侧梯连接两层',2.994,'#4c7061');
 return {title,plan:svg(title,'-5 -29 114 103',b)}
}
