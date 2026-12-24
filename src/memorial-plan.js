import {grid,site,uv} from './north-grid.js';

// +z aims back towards the filmed approach from the medical square.
// The stone blades and letters turn together, independently of the
// rounded stair which follows the two streets.
export const memorial=grid(206.85,-31.37,-2.055);
export const plazaTrees=[grid(197.91,-27.682),grid(215.38,-26.841)];
export const deck=.456,tread=.523,apron=5.201;
const U=207.09,V=-31.137,W=12.77,D=7.16,R=3.71;
export function plazaRing(inset){
 const a=[];
 for(let i=0;i<4;i++){
   const u=U+([0,3].includes(i)?1:-1)*(W-R),v=V+(i<2?1:-1)*(D-R);
   for(let j=0;j<=14;j++){
     const angle=(i+j/14)*Math.PI*.5;
     a.push(site(u+(R-inset)*Math.cos(angle),v+(R-inset)*Math.sin(angle)))
   }
 }
 return a
}
export function plazaLevel(p,foot){
 if(Math.abs(p[0]-memorial.center[0])>17||Math.abs(p[1]-memorial.center[1])>17)return 0;
 const [u,v]=uv(p),x=Math.abs(u-U)-(W-R),z=Math.abs(v-V)-(D-R);
 const margin=R-Math.hypot(Math.max(x,0),Math.max(z,0));
 if(margin<0)return 0;
 const t=Math.min(3,margin/tread);
 if(t<3)return .042+.138*(foot?Math.max(1,Math.ceil(t)):t);
 const radius=Math.hypot(p[0]-memorial.center[0],p[1]-memorial.center[1]);
 return deck+(radius<apron?.018:0)
}
