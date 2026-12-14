const from=[-137.84,-149.36],to=[-256.12,-190.27];
const dx=to[0]-from[0],dy=to[1]-from[1],len=Math.hypot(dx,dy);
const az=Math.atan2(dy,dx),c=dx/len,s=dy/len;
export const tunnel={from,to,len,az,halfWidth:2.36,height:4.75,left:27.25,right:27.75};
export function tunnelLocal(p){
 const x=p[0]-from[0],y=p[1]-from[1];
 return [x*c+y*s,x*s-y*c]
}
export const tunnelWorld=(u,v=0)=>[from[0]+u*c+v*s,from[1]+u*s-v*c];
const run=4.95,steps=11;
function stairDrop(d,span){
 const gap=(span-3*run)*.5;
 const phase=Math.min(2,Math.floor(d/(run+gap)));
 return (phase+Math.min(1,(d-phase*(run+gap))/run))*tunnel.height/3
}
export function levelAt(u){
 if(u<=0||u>=len)return 0;
 if(u<tunnel.left)return -stairDrop(u,tunnel.left);
 if(u>len-tunnel.right)return -stairDrop(len-u,tunnel.right);
 return -tunnel.height
}
export function passage(p){
 const [u,w]=tunnelLocal(p);
 return Math.abs(w)<tunnel.halfWidth?levelAt(u):0
}
export function cutawayShader(){
 return [
   'vec2 tunnelDelta=m-vec2('+from[0]+','+from[1]+');',
   'float along=dot(tunnelDelta,vec2('+c+','+s+'));',
   'float sideway=dot(tunnelDelta,vec2('+s+','+(-c)+'));',
   'if(abs(sideway)<2.365&&along>0.&&along<'+len+'&&(along<'+tunnel.left+'||along>'+(len-tunnel.right)+'))discard;'
 ].join('\n')
}
// Undocumented dimensions are inferred for the visual model. The two portals use mapped positions.
export function underpass(plane,glowing,lamps){
 const q=plane(from,az),width=4.79,low=-tunnel.height,end=len-tunnel.right;
 for(const side of [-1,1]){
   q(len/2,side*2.49,-2.37,len,.1+4.77,.26,'#b9bebd',glowing);
   for(const start of [0,end]){
     const span=start===0?tunnel.left:tunnel.right;
     q(start+span/2,side*2.49,.34,span+.1,.75,.28,'#96988e');
     q(start+span/2,side*2.49,.74,span+.1,.10,.38,'#6e7979')
   }
 }
 for(let dir=0;dir<2;dir++){
   const span=dir?tunnel.right:tunnel.left,gap=(span-3*run)*.5;
   const u=d=>dir?len-d:d;
   for(let k=0;k<3;k++){
     const a=k*(run+gap),b=a+run,mark=levelAt(u(b));
     for(let j=0;j<steps;j++){
       const cursor=u(a+(j+.5)*run/steps),y=levelAt(cursor);
       q(cursor,0,y-.10,run/steps+.014,.201,width,'#9d9d97',glowing);
       q(cursor,0,y+.003,run/steps*.10,.009,width-.12,'#6d726e',glowing);
       for(const v of [-2.12,2.12])q(cursor,v,y+.005,run/steps,.009,.11,'#e6b35b',glowing)
     }
     if(k<2){
       const x=u(b+gap*.5);
       q(x,0,mark-.1,gap+.04,.2,width,'#aaafa8',glowing);
       q(x,0,mark+.002,gap,.01,.26,'#d7ad66',glowing)
     }
     for(const side of [-1,1]){
       const v=2.21*side;
       for(let i=0;i<7;i++){
         const d=a+(i+.5)*run/7;
         q(u(d),v,levelAt(u(d))+.91,run/7+.02,.11,.085,'#576b6f');
       }
       for(const d of [a,a+run*.5,b])q(u(d),v,levelAt(u(d))+.46,.064,.94,.075,'#667678');
       if(k<2)q(u(b+gap*.5),v,mark+.91,gap+.12,.09,.08,'#71817e')
     }
   }
 }
 const mid=(tunnel.left+end)/2,length=end-tunnel.left;
 q(mid,0,low-.1,length+.08,.2,width,'#a8adae',glowing);
 q(mid,0,low+.005,length,.012,.31,'#e6b357',glowing);
 q(mid,0,-1.25,length,.28,width+.2,'#c9cdce',glowing);
 for(const v of [-2.34,2.34]){
   q(mid,v,low+.21,length,.42,.1,'#455e5e',glowing);
   q(mid,v,low+1.32,length,.13,.086,'#447d7d',glowing);
   q(mid,v,low+1.52,length,.06,.086,'#89b5a4',glowing)
 }
 for(let x=tunnel.left;x<end;x+=1.2){
   q(x,0,low+.008,.022,.01,width,'#828886',glowing);
   for(const v of [-2.35,2.35])q(x,v,low+1.69,.018,3.38,.044,'#889491',glowing)
 }
 for(let x=tunnel.left+1.3;x<end;x+=4.6){
   q(x,0,-1.48,1.95,.12,.47,'#eef6ec',lamps);
   q(x,0,-1.415,.22,.11,width,'#9eaaaa',glowing);
   for(const v of [-1.6,1.6])q(x,v,-1.48,.16,.075,.61,'#9eaaaa',glowing)
 }
}
