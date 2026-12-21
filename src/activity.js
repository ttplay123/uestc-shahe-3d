import {branch,fork} from './north-grid.js';
import {data,basis} from './places.js';
import {passage} from './passage.js';
import {bridgeZ} from './crossings.js';

export const stair=data.edits.activity;
const {origin,az,u,width,foot,run,landing,rise,top}=stair;
export const dining=basis(origin,az);
export const frontPoint=basis(stair.facade,az);
export const wanyou=data.edits.wanyou;
export const wanPoint=basis(wanyou.origin,wanyou.az);
const wc=Math.cos(wanyou.az),ws=Math.sin(wanyou.az);
export function wanLocal([x,y]){
 const dx=x-wanyou.origin[0],dy=y-wanyou.origin[1];
 return [dx*wc+dy*ws,dx*ws-dy*wc]
}
export function wanSide(v){
 return v<fork.merge?wanyou.width*.5:v<=fork.split?3.185:branch(v)+fork.half
}
export function wanSpace(p,r){
 const [x,v]=wanLocal(p),u=Math.abs(x);
 if(v<-.26||v>fork.end+r||u>wanSide(v)+.202+r)return;
 if(v>fork.split-r-.128){
  const b=branch(v),clear=r+.122;
  if(u<b-fork.half-clear&&v>fork.split+clear)return;
  return Math.abs(u-b)<fork.half-clear
 }
 if(v<fork.merge+r+.13)return v>.43+r&&u<wanyou.width/2-.129-r;
 return u<3.053-r
}
export function wanRise(v,steps=false){
 const {rise,top}=wanyou;
 if(v<top)return rise;
 if(v<=fork.merge){
  const u=(fork.merge-v)/(fork.merge-top);
  return fork.mid+(rise-fork.mid)*(steps?Math.ceil(u*fork.upperSteps)/fork.upperSteps:u)
 }
 if(v<=fork.split)return fork.mid;
 const u=Math.max(0,(fork.end-v)/(fork.end-fork.split));
 return fork.mid*(steps?Math.ceil(u*fork.lowerSteps)/fork.lowerSteps:u)
}
export function wanHeight(p,steps=false){
 const [x,v]=wanLocal(p);
 if(v<0||v>fork.end||Math.abs(x)>wanSide(v)||v>fork.split&&Math.abs(x)<branch(v)-fork.half)return 0;
 return wanRise(v,steps)
}
const c=Math.cos(az),s=Math.sin(az);
export const entranceHalf=1.09;
// A visitor looking along the street or standing upstairs leaves the doors shut.
export function glassSlide(p){
 if(!p)return 0;
 const [x,v]=localStair(p);
 const t=Math.max(0,Math.min(1,(2.88-Math.abs(v-stair.glass))/1.83,(1.97-Math.abs(x))/.79));
 return t*t*(3-2*t)
}
export const stairRim=[dining(u-width/2,0),dining(u+width/2,0),dining(u+width/2,stair.glass),dining(u-width/2,stair.glass),dining(u-width/2,0)];
export function localStair([x,y]){
 const dx=x-origin[0],dy=y-origin[1];
 return [dx*c+dy*s-u,dx*s-dy*c]
}
export function stairSpace(p,r){
 const [x,v]=localStair(p),a=Math.abs(x);
 if(v<-.15-r||v>stair.glass+.2+r||a>width/2+.25+r)return;
 if(a>width/2-.16-r||v<=foot+r&&a>width/2-.28-r||v<1.49+r)return false;
 return v<stair.glass-.32-r||a<entranceHalf-r
}
// The camera follows a continuous slope across the treads and levels out on the landings.
export function stairHeight(v){
 if(v<=top)return rise;
 const d=foot-v;
 if(d<=0)return 0;
 const climb=Math.min(run,d)+Math.max(0,d-run-landing);
 return rise*climb/(2*run)
}
export function walkHeight(p){
 const [x,v]=localStair(p);
 if(Math.abs(x)<width/2&&v>=0&&v<=foot)return stairHeight(v);
 return wanHeight(p)||(bridgeZ(p)??passage(p))
}
