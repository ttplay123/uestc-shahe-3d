const from=[-137.84,-149.36],to=[-256.12,-190.27];
const dx=to[0]-from[0],dy=to[1]-from[1],len=Math.hypot(dx,dy);
const az=Math.atan2(dy,dx),c=dx/len,s=dy/len;
export const tunnel={from,to,len,az,halfWidth:2.36,height:4.75,left:27.25,right:20.25};
export function tunnelLocal(p){
 const x=p[0]-from[0],y=p[1]-from[1];
 return [x*c+y*s,x*s-y*c]
}
export const tunnelWorld=(u,v=0)=>[from[0]+u*c+v*s,from[1]+u*s-v*c];
// Both mouths start on a flat apron. The side walk crosses the end of the wall at T01.
export const portal={setback:1.02,wall:2.49,cap:.19,rail:2.21,post:2.38,roof:8.3};
export const portals=[[from,az-Math.PI/2],[to,az+Math.PI/2]];
export function tunnelSpace(p,r){
 const [u,w]=tunnelLocal(p),v=Math.abs(w),d=Math.min(u,len-u);
 const edge=u<len/2?tunnel.left:tunnel.right;
 if(d>portal.setback-.14-r&&d<edge+.07+r&&v>portal.rail-.065-r&&v<portal.wall+portal.cap+r)return false;
 if(d>0&&v<tunnel.halfWidth)return d<=portal.setback-.14-r||v<tunnel.halfWidth-r-.06;
}
export const tunnelFlights=[
 {run:4.95,steps:11,count:3,gap:(tunnel.left-portal.setback-14.85)/2},
 {run:(tunnel.right-portal.setback-2.59)/2,steps:16,count:2,gap:2.59}
];
function stairDrop(d,{count,run,gap}){
 const phase=Math.min(count-1,Math.floor(d/(run+gap)));
 return (phase+Math.min(1,(d-phase*(run+gap))/run))*tunnel.height/count
}
export function levelAt(u){
 if(u<=0||u>=len)return 0;
 if(u<portal.setback||len-u<portal.setback)return 0;
 if(u<tunnel.left)return -stairDrop(u-portal.setback,tunnelFlights[0]);
 if(u>len-tunnel.right)return -stairDrop(len-u-portal.setback,tunnelFlights[1]);
 return -tunnel.height
}
export function passage(p){
 const [u,w]=tunnelLocal(p);
 return Math.abs(w)<tunnel.halfWidth?levelAt(u):0
}
// The same risers that make up the mesh support the tyres. The pitch
// of each tread is greater than the wheel radius, so only the nearest
// uphill edge can touch the back of the tyre. Flat landings use their
// own height and the last half-step gets the same treatment at the toe.
export function passageTyre(u,along,radius){
 const side=Number(u>len*.5),d=(side?len-u:u)-portal.setback;
 const {count,run,gap,steps}=tunnelFlights[side];
 if(d<0)return .042;
 const flight=Math.min(count-1,Math.floor(d/(run+gap)));
 const step=run/steps,fall=tunnel.height/count/steps;
 const x=d-flight*(run+gap),j=Math.min(steps,Math.floor(x/step));
 const top=-(flight*steps+j)*fall;
 const tread=j===steps?top:top-.5*fall;
 const edge=j===0?(flight?top:.042):top+.5*fall;
 const back=(x-j*step)/Math.max(.001,Math.abs(along));
 return back>=radius?tread:Math.max(tread,edge+Math.sqrt(radius*radius-back*back)-radius)
}
export function cutawayShader(){
 return [
   'vec2 tunnelDelta=m-vec2('+from[0]+','+from[1]+');',
   'float along=dot(tunnelDelta,vec2('+c+','+s+'));',
   'float sideway=dot(tunnelDelta,vec2('+s+','+(-c)+'));',
   'if(abs(sideway)<2.365&&along>'+portal.setback+'&&along<'+(len-portal.setback)+'&&(along<'+tunnel.left+'||along>'+(len-tunnel.right)+'))discard;'
 ].join('\n')
}
// Undocumented dimensions are inferred for the visual model. The two portals use mapped positions.
export function underpass(plane,glowing,lamps){
 const q=plane(from,az),width=4.79,low=-tunnel.height,end=len-tunnel.right;
 for(const side of [-1,1]){
   q(len/2,side*portal.wall,-2.49,len,4.87,.26,'#b9bebd',glowing);
   for(const start of [portal.setback,end]){
     const span=(start===end?tunnel.right:tunnel.left)-portal.setback;
     q(start+span/2,side*portal.wall,.34,span+.1,.75,.28,'#96988e');
     q(start+span/2,side*portal.wall,.74,span+.1,.10,2*portal.cap,'#6e7979')
   }
 }
 for(let dir=0;dir<2;dir++){
   const {run,count,gap,steps}=tunnelFlights[dir];
   const u=d=>dir?len-portal.setback-d:d+portal.setback;
   for(let k=0;k<count;k++){
     const a=k*(run+gap),b=a+run,mark=levelAt(u(b));
     for(let j=0;j<steps;j++){
       const cursor=u(a+(j+.5)*run/steps),y=levelAt(cursor);
       q(cursor,0,y-.10,run/steps+.014,.201,width,dir?'#838382':'#9d9d97',glowing);
       q(cursor,0,y+.005,run/steps*.10,.009,dir?3.91:4.1,'#6d726e',glowing);
       for(const v of [-2.12,2.12])q(cursor,v,y+.005,run/steps,.009,dir?.31:.11,dir?'#2a3336':'#e6b35b',glowing)
     }
     if(k<count-1){
       const x=u(b+gap*.5);
       q(x,0,mark-.1,gap+.04,.2,width,'#aaafa8',glowing);
       if(!dir)q(x,0,mark+.002,gap,.01,.26,'#d7ad66',glowing)
     }
     if(!dir)for(const side of [-1,1]){
       const v=portal.rail*side;
       for(let i=0;i<7;i++){
         const d=a+(i+.5)*run/7;
         q(u(d),v,levelAt(u(d))+.91,run/7+.02,.11,.085,'#576b6f');
       }
       for(const d of [a,a+run*.5,b])q(u(d),v,levelAt(u(d))+.46,.064,.94,.075,'#667678');
       if(k<count-1)q(u(b+gap*.5),v,mark+.91,gap+.12,.09,.08,'#71817e')
     }
   }
 }
 const mid=(tunnel.left+end)/2,length=end-tunnel.left;
 q(mid,0,low-.1,length+.08,.2,width,'#aaa18c',glowing);
 q(mid,0,-1.25,length,.28,width+.2,'#aeaca3',glowing);
 for(const s of [-1,1]){
   q(mid,s*2.04,low+.009,length,.02,.243,'#393d39',glowing);
   q(mid,s*2.26,low+.096,length-.032,.195,.219,'#a49c84',glowing);
   q(mid,s*2.333,low+1.036,length,1.917,.084,'#c0b49a',glowing);
   q(mid,s*2.302,low+1.906,length-.038,.082,.102,'#323333',glowing);
   q(mid,s*2.331,low+2.282,length-.018,.66,.12,'#aaaead',glowing);
   q(mid,s*2.159,low+2.679,length,.156,.433,'#636867',glowing);
   q(mid,s*2.012,low+2.92,length-.03,.333,.116,'#989f9e',glowing);
   q(mid,s*2.148,low+3.1,length,.134,.422,'#737976',glowing)
 }
 for(let x=tunnel.left;x<end;x+=1.1){
   for(const s of [-1,1]){
     q(x,s*2.279,low+2.275,.026,.688,.039,'#444948',glowing);
     q(x,s*1.952,low+2.943,.023,.391,.038,'#4a4f4e',glowing)
   }
 }
 for(let x=tunnel.left+.92;x<end;x+=4.25){
   q(x,0,-1.486,.193,.08,2.694,'#effbff',lamps);
   q(x,0,-1.415,.26,.075,2.879,'#8b8f8f',glowing);
 }
}
