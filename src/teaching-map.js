import {teachingAt,teachingLocation} from './teaching-plan.js';
import {faculty} from './faculty-plan.js';
import {second} from './second-plan.js';
import {firstHall,firstUpper} from './first-plan.js';
import {angle} from './places.js';
import {shift,rect,elevation} from './teaching-grid.js';

// Both maps consume the collision plan, including half landings. Do
// not draw an opaque floor over a stair when looking at the upper map.
function floorAt(p){
 const v=teachingAt(p);
 if(!v||v.f.outside)return;
 if(v.f.shaft&&elevation(v.f,v.x,v.z)>3.44)v.lev=firstUpper;
 return v
}
const tea='#fffdf6',ink='#345365',blue='#0b71c5',green='#008371';
const toRing=o=>rect(-o.w/2,-o.d/2,o.w/2,o.d/2).map(p=>shift(o.x,o.z,o.a,...p));
function draw(level,poly,line){
 const upper=level===firstUpper,extra=upper?firstHall:null;
 for(const l of upper?[level,extra]:[level]){
   const show=o=>l===extra?o.shaft:upper||!o.upperOnly;
   for(const f of l.surfaces)if(show(f)){
     poly(f.ring,f.step?'#eabf83':f.shaft?'#fae8c9':f.outside?'#d9ded9':f.material==='yard'?'#d0dfd5':f.material==='oak'?'#f3e3cb':tea);
     if(f.step)for(let i=1;i<f.step.n;i++){
       const s=f.step,u=s.len*(i/s.n-.5);
       line(shift(s.x,s.z,s.a,u,-s.w/2),shift(s.x,s.z,s.a,u,s.w/2),'#b08352',.07)
     }
   }
   for(const o of l.walls)if(show(o)&&!(upper&&o.shaft&&o.decor&&!o.upperOnly)){
     line(shift(o.x,o.z,o.a,-o.w/2,0),shift(o.x,o.z,o.a,o.w/2,0),
      /Glass|window/.test(o.kind)?'#80adc1':o.kind==='rail'?'#94806a':ink,Math.max(o.d,.157))
   }
   if(l===extra)continue;
   for(const o of l.objects)if(!o.decor&&o.w>.535){
     poly(toRing(o),/Flight|recess|Stair/.test(o.kind)?'#c4cac8':o.kind==='pot'?'#699479':'#94a5ac')
   }
   for(const o of l.doors)if(!o.internal){
     if(o.clear)line(shift(o.x,o.z,o.a,-o.w/2,0),shift(o.x,o.z,o.a,o.w/2,0),'#80adc1',.26);
     const r=(o.clear??o.w)/2;
     line(shift(o.x,o.z,o.a,-r,0),shift(o.x,o.z,o.a,r,0),green,.61);
     if(o.bays>1)for(const {u,s,turn,width} of o.hinges){
       const hinge=shift(o.x,o.z,o.a,u,0);
       line(hinge,shift(...hinge,o.a+turn,-s*width,0),'#527890',.13)
     }
   }
 }
}
const location=(lev)=>lev===faculty?[0,-33,236,107]:lev===second?[176,-14.5,73,76]:[172,49,82,47];
let cache;
export function miniTeaching(c,w,h,p,yaw){
 const v=floorAt(p);
 if(!v)return false;
 const {lev,x,z}=v,wide=lev===faculty,[mx,mz,W,D]=location(lev);
 // The main block is longer than two football pitches. In the small
 // inset move a local crop along the floor instead of losing the doors.
 const s=wide?Math.min(w/62,h/41):Math.min(w/W,h/D);
 if(!cache||cache.lev!==lev||cache.s!==s){
   const map=document.createElement('canvas');
   map.width=Math.ceil(2*s*W);map.height=Math.ceil(2*s*D);
   const ctx=map.getContext('2d');
   ctx.scale(2*s,2*s);ctx.translate(W/2-mx,D/2-mz);
   draw(lev,(r,col)=>{
     ctx.fillStyle=col;ctx.beginPath();for(const q of r)ctx.lineTo(...q);ctx.closePath();ctx.fill()
   },(a,b,col,t)=>{
     ctx.lineWidth=Math.max(.86/s,t);ctx.strokeStyle=col;
     ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()
   });
   cache={lev,s,map}
 }
 const cx=w/2-(wide?x-mx:0)*s,cy=h/2-(wide?z-mz:0)*s;
 c.save();c.fillStyle='#e4ece7';c.fillRect(0,0,w,h);
 c.drawImage(cache.map,cx-s*W/2,cy-s*D/2,s*W,s*D);
 c.font='bold 11px system-ui';c.fillStyle=ink;c.fillText(lev===firstUpper?'2F':'1F',5,14);
 c.translate(cx+(x-mx)*s,cy+(z-mz)*s);c.rotate(yaw+angle);
 c.beginPath();c.moveTo(0,-7);c.lineTo(4.6,4.4);c.lineTo(0,2.7);c.lineTo(-4.6,4.4);c.closePath();
 c.lineWidth=2.6;c.strokeStyle='#fff';c.stroke();c.fillStyle=blue;c.fill();c.restore();return true
}
const labels=new Map([
 [faculty,[[0,10.2,'广场正门'],[-57.71,10.2,'小门'],[58.03,10.2,'小门'],[-59,-25,'后花园门'],[57.9,-25,'后花园门'],[0,-32,'后花园'],[0,-19,'中央大厅',ink],[-31,-4.1,'一楼长廊',ink],[33,-4.1,'一楼长廊',ink],[-104,-83,'图书馆侧',ink],[102,-83,'二教侧',ink],[-108,-3.5,'前厅'],[108,-3.5,'前厅'],[-108,-50,'后厅'],[108,-56,'后厅']]],
 [second,[[156,6.1,'玻璃正门'],[185.9,18.74,'往一教'],[146,-30.55,'往主楼'],[178.65,-18.3,'天井',ink],[174.5,-36.8,'教室外廊',ink],[200,-18.6,'教室外廊',ink],[188.97,-18.1,'楼梯',ink],[165,-6.03,'大厅',ink]]],
 [firstHall,[[142.43,37,'宽台阶'],[145.88,48.14,'门廊',ink],[151.91,57.62,'玻璃门'],[162.11,54.95,'大厅',ink],[165.57,32.6,'主梯 ↑'],[185,44.11,'一楼长廊',ink],[203,52.55,'侧梯 ↑'],[195.44,29.2,'往二教'],[198,37.27,'侧门']]],
 [firstUpper,[[154.16,50.15,'前厅',ink],[165.97,32.66,'主梯 ↓'],[177.11,40,'弧形前台',ink],[188.08,32.61,'窗边长厅',ink],[184.2,48.33,'二楼长廊',ink],[202.03,37.02,'卫生间',ink],[203.58,55.41,'侧梯 ↓']]]
]);
const n=x=>Math.round(x*10)/10;
export function teachingDiagram(p,yaw){
 const v=floorAt(p);if(!v||!Number.isFinite(yaw))return;
 const {lev,x,z}=v,[mx,mz,W,D]=location(lev),s=664/W,H=n(s*D);
 const point=([u,d])=>[n(332+s*(u-mx)),n(H/2+s*(d-mz))].join(',');
 let plan='<svg role="img" aria-label="当前楼层，绿色标记出入口，蓝色箭头为你的方向" viewBox="0 0 664 '+(H+26)+'">';
 draw(lev,(pts,col)=>plan+='<polygon points="'+pts.map(point).join(' ')+'" fill="'+col+'"/>',
  (a,b,col,t)=>plan+='<path d="M'+point(a)+'L'+point(b)+'" stroke="'+col+'" stroke-width="'+Math.max(1.4,n(s*t))+'"/>');
 plan+='<g text-anchor="middle" font-size="14" font-weight="600" stroke="#f6faf7" stroke-width="3.4" paint-order="stroke">';
 for(const [u,d,name,col=green] of labels.get(lev))plan+='<text fill="'+col+'" transform="translate('+point([u,d])+')" dy=".32em">'+name+'</text>';
 plan+='<text x="332" y="'+(H+16)+'" fill="'+ink+'">蓝色箭头为当前位置　绿色为出入口　橙色为台阶或坡道</text></g>';
 plan+='<path fill="'+blue+'" stroke="#fff" stroke-width="2.4" transform="translate('+point([x,z])+') rotate('+n((yaw+angle)*180/Math.PI)+')" d="M0,-14L9,10L0,6L-9,10Z"/></svg>';
 return {plan,title:teachingLocation(p)}
}
