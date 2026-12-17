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
export const wanSide=v=>wanyou.width/2+.72*(Math.max(0,v)/wanyou.foot)**3;
export function wanSpace(p,r){
 const [x,v]=wanLocal(p);
 if(v<-.24||v>wanyou.foot+r||Math.abs(x)>wanSide(v)+.22+r)return;
 return v>r+.43&&Math.abs(x)<wanSide(v)-.16-r
}
export function wanHeight(p,steps=false){
 const [x,v]=wanLocal(p);
 if(v<0||v>wanyou.foot||Math.abs(x)>wanSide(v))return 0;
 const t=Math.min(1,(wanyou.foot-v)/wanyou.run);
 return wanyou.rise*(steps?Math.ceil(t*wanyou.steps)/wanyou.steps:t)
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
