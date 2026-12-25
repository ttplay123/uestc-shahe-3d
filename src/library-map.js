import {L,library,local,sides,libFloor,interior,extension,cornerRoom,queue,room,islands,trees,parasols} from './library-furniture.js';
import {insideLibrary,libraryLocation} from './library-plan.js';
import {walls,gateReaders} from './library-walls.js';

const shell='#fdfcf7',teal='#155f58',ground='#e9f0e9',grey='#dbe4e1',glass='#6798ad',oak='#c49962',blue='#106bc0';
function shape(n,rect,poly,stroke){
 const from=n===1?-.44:.231;
 if(n===1)rect(-32.7,44.78,65.4,4.38,'#eceadc');
 rect(-L.inner,L.rail,L.inner*2,L.back-L.rail,n===1?'#efeee3':'#e6eee5');
 for(const ring of islands)poly(ring,n===1?'#bfd79f':'#d4e3cb');
 for(const [x,d] of trees)rect(x-.55,d-.55,1.1,1.1,n===1?'#7ca174':'#c2d3be');
 rect(-32,3.845,64,7.555,n<3?shell:grey);
 rect(-16.6,from,33.2,3.845-from,n<3?shell:grey);
 rect(-L.glass,L.walk,L.glass*2,L.rail-L.walk,shell);
 for(const s of sides){
   const b=(a,d,w,h,col)=>rect(s===1?a:-a-w,d,w,h,col);
   b(18.8,11.4,13.2,33.6,shell);
   b(21,11.4,11,25.7,n<3?'#edf2f6':grey);
   b(21,37.1,11,5.32,n<3?'#e1e3ef':grey);
   b(32,10.81,6.9,6.58,grey);
   poly([[16.6,.231],[25.88,-9.26],[32,-9.26],[32,3.855],[16.6,3.855]].map(([x,d])=>[x*s,d]),n===2?shell:grey);
   if(n===1){
     poly(extension(s),shell);
     if(s>0)b(queue[0]-.05,queue[1],.1,queue[2]-queue[1],teal);
     b(16.43,L.first,2.37,5.5,'#e7c693');
     for(let j=0;j<6;j++)b(16.43+j*.39,L.first,.069,5.5,'#ab845b');
     for(const a of gateReaders)b(a-.11,1,.22,1.49,teal)
   }
 }
 for(const [x,d] of parasols)rect(x-.97,d-.97,1.94,1.94,n===1?'#a77e5a':'#d4ddd5');
 rect(-L.core,13.44,L.core*2,8.56,shell);
 rect(L.core,13.76,3.57,3.66,'#c6d9dd');
 rect(-L.core,L.start,L.core*2,L.landing-L.start,'#f5dfbb');
 for(let j=1;j<12;j++)rect(-5.5,14.08+j*.415,11,.058,'#c09d70');
 if(n===2){
   const {inner,outer,front,back}=cornerRoom;
   rect(-outer,front,outer-inner,back-front,'#b5cacf')
 }
 if(n<3){
   for(const {x,d,w,b} of interior[n].shelves)rect(x-w/2,d-b/2,w,b,'#9cafbd');
   for(const {x,d,w,b,kind,model} of interior[n].tables){
     const col=kind==='wing'?(model==='sand'?'#b49a71':'#578990'):kind==='bin'?'#365271':kind==='study'?'#adbcbf':oak;
     rect(x-w/2,d-b/2,w,b,col)
   }
   for(const [x,d,w,b] of interior[n].pillars)rect(x-w/2,d-b/2,w,b,'#697d81');
   for(const {x,d,kind} of interior[n].chairs)rect(x-.188,d-.185,.375,.37,kind==='grey'?'#a5b3b6':'#dabaab')
 }
 for(const {x,d,X,D,kind,t} of walls[n]){
   if(kind==='plinth')continue;
   stroke(x,d,X,D,kind==='lowDesk'?oak:/Window|outer|court|inner|fixed|hall|upperFront|angle|loungeGlass|booth|cornerGlass|cornerReturn|openGlass/.test(kind)?glass:teal,Math.max(t,.133))
 }
}
// The plan has hundreds of desks, chairs and walls. Redraw only the
// arrow on walk frames, invalidating the backing store on floor or resize.
let planCache;
function floorImage(n,w,h,cx,cy,s){
 if(planCache?.n===n&&planCache.w===w&&planCache.h===h)return planCache.canvas;
 const canvas=document.createElement('canvas');
 canvas.width=Math.round(2*w);canvas.height=Math.round(2*h);
 const c=canvas.getContext('2d',{alpha:false});
 c.scale(2,2);c.fillStyle=ground;c.fillRect(0,0,w,h);
 c.save();c.translate(cx,cy);c.scale(s,-s);
 shape(n,(x,d,b,l,color)=>{c.fillStyle=color;c.fillRect(x,d,b,l)},(ring,color)=>{
   c.beginPath();for(const [x,d] of ring)c.lineTo(x,d);c.closePath();c.fillStyle=color;c.fill()
 },(x,d,u,v,col,t)=>{
   c.beginPath();c.moveTo(x,d);c.lineTo(u,v);c.lineWidth=Math.max(.75/s,t);c.strokeStyle=col;c.stroke()
 });
 c.restore();c.fillStyle=teal;c.font='bold 11px system-ui';c.fillText(n+'F',5,14);
 planCache={n,w,h,canvas};
 return canvas
}
export function miniLibrary(c,w,h,p,yaw){
 if(!insideLibrary(p))return false;
 const [x,d]=local(p),n=libFloor(p),s=Math.min((w-10)/78,(h-7)/60),cx=w/2,cy=h*.5+20*s;
 c.save();
 c.drawImage(floorImage(n,w,h,cx,cy,s),0,0,w,h);
 c.translate(cx+s*x,cy-s*d);c.rotate(yaw+library.az);
 c.beginPath();c.moveTo(0,-7);c.lineTo(4.25,4.25);c.lineTo(0,2.7);c.lineTo(-4.25,4.25);c.closePath();c.fillStyle=blue;c.strokeStyle='#fff';c.lineWidth=2.6;c.stroke();c.fill();
 c.restore();return true
}
const r=v=>Math.round(v*100)/100;
const X=x=>r(332+8.17*x),Y=d=>r(432-8.17*d);
export function libraryDiagram(p,yaw){
 if(!insideLibrary(p)||!Number.isFinite(yaw))return;
 const [x,d]=local(p),n=libFloor(p);
 let q='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 664 560" role="img" aria-label="'+libraryLocation(p)+'，蓝色箭头标记位置与朝向">'+
   '<rect width="664" height="560" rx="17" fill="'+ground+'"/>';
 shape(n,(x,d,b,l,color)=>{
   q+='<rect x="'+X(x)+'" y="'+Y(d+l)+'" width="'+r(b*8.17)+'" height="'+r(l*8.17)+'" fill="'+color+'"/>'
 },(ring,color)=>{q+='<polygon points="'+ring.map(([x,d])=>X(x)+','+Y(d)).join(' ')+'" fill="'+color+'"/>'},
 (x,d,u,v,col,t)=>{q+='<path d="M'+X(x)+' '+Y(d)+'L'+X(u)+' '+Y(v)+'" stroke="'+col+'" stroke-width="'+Math.max(1.28,r(t*8.17))+'"/>'});
 const text=(x,d,title,sz=14,col=teal)=>{
   q+='<text text-anchor="middle" x="'+X(x)+'" y="'+Y(d)+'" font-size="'+sz+'" font-weight="650" fill="'+col+'" stroke="#fffefa" stroke-width="3.6" paint-order="stroke">'+title+'</text>'
 };
 for(const s of sides){
   if(n<3){
     text(s*26.7,25.13,n===1?'密集书库':'开架书库');
     text(s*16,n===1?7.356:room.aisle-.46,(s<0?'左翼':'右翼')+'阅览区');
     if(n===1)text(s*18.845,.871,'休息区',12);
     text(s*23.8,39.1,'女卫',12);text(s*29.41,39.1,'男卫',12);
     if(n===1)text(s*13.87,24.78,'台阶',12)
   }else text(s*26.6,23.93,'未开放',13,'#6f7e7e');
   text(s*13.15,11.92,'临院廊',12);
   text(s*4,15.71,n>1?'↓':'',15,'#8d5329')
 }
 text(0,29.64,n===1?'馆内花园':'内院上空',16);
 text(0,15.71,n===4?'止步':'上楼 ↑',12,'#8d5329');
 text(7.41,15.11,'电梯',11);
 if(n===1){
   text(0,4.9,'服务台',13);
   text(-5.22,-2.9,'出口 ↓',13);text(5.22,-2.9,'↑ 入口',13);
   text(0,46.33,'后院小径',13)
 }else text(0,5.14,n===2?'中厅':'阅览区未开放');
 const help=n===1?'正门左出右进，临院两翼中段可下花园。':n===2?'从书库的玻璃门进入临院走廊，尽头有卫生间。':'本层开放临院走廊，从楼梯两侧下楼。';
 text(0,-13.3,help,15);
 text(0,50.47,libraryLocation(p),17,blue);
 q+='<g transform="translate('+X(x)+' '+Y(d)+') rotate('+r((yaw+library.az)*180/Math.PI)+')"><circle r="15" fill="#2a80d6" opacity=".15"/><path d="M0 -13 L8 8 L0 5 L-8 8 Z" stroke-linejoin="round" fill="'+blue+'" stroke="#fff" stroke-width="2.3"/></g></svg>';
 return {title:'图书馆 · '+n+' 楼',plan:q}
}
