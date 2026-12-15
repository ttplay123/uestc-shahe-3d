import {data,basis} from './places.js';
import {passage} from './passage.js';
import {bridgeZ} from './crossings.js';

export const stair=data.edits.activity;
const {origin,az,u,width,foot,run,landing,rise,top}=stair;
export const dining=basis(origin,az);
const c=Math.cos(az),s=Math.sin(az);
export const stairRim=[dining(u-width/2,0),dining(u+width/2,0),dining(u+width/2,foot),dining(u-width/2,foot),dining(u-width/2,0)];
export function localStair([x,y]){
 const dx=x-origin[0],dy=y-origin[1];
 return [dx*c+dy*s-u,dx*s-dy*c]
}
export function onRail(p){
 const [x,y]=localStair(p),w=Math.abs(x);
 return y>-.5&&y<foot+.12&&(Math.abs(w-width/2)<.26||w<width/2&&y<1.98)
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
 return bridgeZ(p)??passage(p)
}
