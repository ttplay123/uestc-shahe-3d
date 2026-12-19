import * as T from 'three';
import {xin} from './places.js';
import {market,marketFixtures,insideMarket,floorPlan,marketPart} from './market-plan.js';

const {store}=xin;
export const shopLayer=2;
// Only drop the outdoor layers when an entire plane of the lens frustum
// excludes both the entrance and its adjacent clear display windows.
// The test uses the actual lens, including a third-person camera outside.
export function marketVisibility(){
 const portal=[];
 for(const u of [market.glassLeft-.13,market.glassRight+.13])for(const y of [market.level-.07,market.ceiling]){
   const [x,z]=store.at(u,0);
   portal.push(new T.Vector3(x,y,-z))
 }
 const clip=new T.Matrix4(),frustum=new T.Frustum();
 return camera=>{
   const {x,y,z}=camera.position;
   if(y<market.level+.1||y>market.ceiling-.18||Math.abs(x-store.center[0])>23||Math.abs(z+store.center[1])>23)return false;
   const [u,v]=store.local([x,-z]);
   if(v>-.21||!insideMarket(u,v))return false;
   camera.updateMatrixWorld();
   frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   return frustum.planes.some(plane=>portal.every(p=>plane.distanceToPoint(p)<-.035))
 }
}
const shelves={
 ice:'#3478a0',spring:'#478686',water:'#63a0bf',cases:'#77a6bc',checkout:'#397769',desk:'#397769',
 baskets:'#407365',packs:'#af6333',bread:'#bd8749',pillar:'#808d86',divider:'#706e65',noodles:'#ca9058'
};
export const shelfColour=kind=>shelves[kind]||'#caa163';

// Keep the map in the orientation of the confirmed plan: door down,
// noodles in the top left. Rotate the bearing, not the shelves.
export function miniMarket(ctx,w,h,position,yaw){
 const [u,v]=store.local(position);
 if(!insideMarket(u,v))return false;
 const s=Math.min((w-10)/(market.right-market.left),(h-11)/-market.annex);
 const left=w/2-(market.left+market.right)*s/2,top=h/2-market.annex*s/2;
 ctx.fillStyle='#f2f5ed';ctx.fillRect(0,0,w,h);
 ctx.save();ctx.translate(left,top);ctx.scale(s,s);
 ctx.beginPath();for(const [x,z] of floorPlan)ctx.lineTo(x,z);
 ctx.closePath();ctx.fillStyle='#fffaf0';ctx.fill();
 ctx.lineWidth=1.29/s;ctx.strokeStyle='#375f55';ctx.stroke();
 ctx.fillStyle='#c4ded3';ctx.fillRect(-market.halfDoor,-.24,market.halfDoor*2,.97);
 for(const {x,v:z,w,d,kind} of marketFixtures){
   ctx.fillStyle=shelfColour(kind);
   ctx.fillRect(x-w/2,z-d/2,w,d)
 }
 ctx.restore();
 ctx.save();
 ctx.translate(left+u*s,top+v*s);ctx.rotate(yaw+store.az);
 ctx.fillStyle='rgba(14,117,177,.26)';ctx.beginPath();ctx.moveTo(0,0);
 ctx.arc(0,0,Math.min(14,s*2.06),-2.14,-1);ctx.closePath();ctx.fill();
 ctx.strokeStyle='#fff';ctx.lineWidth=1.28;ctx.fillStyle='#0b6fb4';
 ctx.beginPath();ctx.arc(0,0,Math.min(s*.594,4.14),0,2*Math.PI);ctx.fill();ctx.stroke();
 ctx.restore();
 return true
}

// Enlarging the locator never changes the walker's pose. Use shop metres
// directly in the viewBox, so labels and the bearing share the same axes
// and the same fixtures as navigation and collision checks.
export function marketDiagram(point,yaw){
 const [u,v]=store.local(point);
 if(!insideMarket(u,v)||!Number.isFinite(yaw))return '';
 const paper='#fffef9',ink='#1f443d',teal='#08735e',blue='#0b6fb4';
 const label=(x,y,text,size=.44,c=ink,anchor='middle',weight=600)=>
   `<text x="${x}" y="${y+size*.351}" font-size="${size}" font-weight="${weight}" fill="${c}" text-anchor="${anchor}">${text}</text>`;
 const location=marketPart(u,v);
 const tag=location.replace('校园超市 · ','').replace('校园超市三分店','进店区域');
 let plan=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12.55 -14.86 16.96 16.08" role="img" aria-label="${location}。入口在下方，泡面区在左上角，蓝点为你的位置。">
    <path d="M${floorPlan.join('L')}Z" fill="${paper}" stroke="${ink}" stroke-width=".103" stroke-linejoin="round"/>
    <path d="M${-market.halfDoor} 0h${market.halfDoor*2}" stroke="#e6f3ec" stroke-width=".16"/>
    <path d="M${-market.halfDoor+.05} 0v.39M${market.halfDoor-.05} 0v.39" stroke="${teal}" stroke-width=".075"/>
    <path d="M-.9 ${market.back}h1.8" stroke="#958e84" stroke-width=".12"/>
    <rect x="-6.94" y="-14.27" width="10.79" height="4.27" rx=".42" fill="#fff" stroke="#dce9e2" stroke-width=".044"/>
    <circle cx="-6.13" cy="-13.36" r=".23" fill="${blue}"/>
    ${label(-5.55,-13.36,'你在这里',.51,'#40615c','start')}
    ${label(-6.39,-12.18,tag,.79,teal,'start',700)}
    <path d="M-6.35 -11.58h9.48" stroke="#e2ebe4" stroke-width=".05"/>
    ${label(-6.39,-10.81,'走道从入口往里依次编号',.479,'#546e66','start',500)}
    ${label(0,-9.424,'员工通道',.424,'#69685f')}
    ${label(0,.58,'入口',.551,teal)}
    ${label(-9.78,-14.613,'泡面区',.48,ink)}
  `;
 const names={household:'日用百货 · 文具',chips:'薯片 · 袋装零食',sweets:'饼干 · 糖果',drinks:'饮料 · 乳品',ice:'冷藏冰柜',packs:'卤味',checkout:'收银台',water:'大桶水',tissue:'纸品',hanging:'干货',sundries:'柜后商品'};
 for(const {kind,x,v:z,w,d} of marketFixtures){
   const base=shelfColour(kind),service=['desk','checkout','spring','baskets'].includes(kind);
   const light=service?'#cfe6dd':['ice','water','cases'].includes(kind)?'#cae5ed':kind==='packs'?'#f6ccab':['divider','pillar'].includes(kind)?'#bebfb7':'#f6e4bc';
   const color=service?ink:kind==='ice'||kind==='water'?'#164c68':'#684427';
   plan+=`<rect x="${x-w/2}" y="${z-d/2}" width="${w}" height="${d}" rx=".055" stroke="${base}" stroke-width=".042" fill="${light}"/>`;
   const title=names[kind]||(kind==='bread'&&w>d?'面包':kind==='noodles'&&x>-10&&d>w?'泡面':'');
   if(!title)continue;
   if(kind==='checkout')plan+=['收','银','台'].map((ch,i)=>label(x,z+(i-1)*.587,ch,.51,teal)).join('');
   else if(w>d)plan+=label(x,z,title,kind==='bread'||kind==='household'?.424:.484,color);
   else [...title].forEach((ch,i)=>{plan+=label(x,z+(i-(title.length-1)/2)*.525,ch,kind==='packs'?.481:.411,color)})
 }
 for(const [i,z] of [-1.32,-3.436,-5.56,-7.583].entries()){
   const pos=Math.abs(v-z)<.61&&Math.abs(u+6.67)<1.69?-4.93:-6.67;
   plan+=label(pos,z,'第 '+(i+1)+' 道',.502,'#506860')
 }
 plan+=`<g transform="translate(${u} ${v}) rotate(${(yaw+store.az)*180/Math.PI})">
   <path d="M-.54 -.83L0 -.535 .54 -.83 0 .045Z" fill="${blue}" opacity=".22"/>
   <path d="M0 -.72L.27 -.284Q0 -.455 -.27 -.284Z" fill="${blue}" stroke="#fff" stroke-width=".035"/>
   <circle r=".27" fill="${blue}" stroke="#fff" stroke-width=".083"/>
  </g></svg>`;
 return plan
}
