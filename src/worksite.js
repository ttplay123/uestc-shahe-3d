import {data,basis,d2} from './places.js';

export const site=data.edits.construction;
const {origin,az,route}=site,{nodes}=data.network;
const c=Math.cos(az),s=Math.sin(az);
export const sitePoint=basis(origin,az);
export const siteLocal=([x,y])=>[(x-origin[0])*c+(y-origin[1])*s,(x-origin[0])*s-(y-origin[1])*c];
export const corners=site.turns.map(i=>nodes[i]);
export const bypass=route.map(i=>nodes[i]);
export const siteOutline=site.ring.map(siteLocal);
export const carFence=site.parkingFence.map(siteLocal);
export const siteRect=([x,y,u,v])=>[[x,y],[u,y],[u,v],[x,v],[x,y]].map(p=>sitePoint(...p));
export const barrierHeight=2.46;
export const lanePost=[14.32,34.38];
export const junction=site.junction.map(i=>nodes[i]);
export const grove=site.osmanthus;
// The last full-width lawn stops before the narrow hedge at the side
// of the library. The only gate stands at the end of the paved return.
export const rearFlags=[10.12,34.4,18.26,42.92];
export const bambooBed=[10.227,34.43,10.959,40.532];
export const gateHedge=[14.415,41.56,18.183,43.396];
export const gateTree=[16.258,42.32];
export const bikePad=[14.28,29.4,21.56,31.496];
export const bikePadLamp=[17.024,29.778,2.481];
export const alleyLamps=[[11.142,39.91,3.936],[11.934,34.623,3.518]];
grove.beds[0][0]=rearFlags[2];
// Cut the new flags out of the adjoining concrete. The same spans
// reserve the ground when compiling the surrounding streets.
export const apronPaving=[
 [9,28.6,bikePad[0],34.4],[bikePad[0],bikePad[3],rearFlags[2],34.4],
 [rearFlags[2],bikePad[3],bikePad[2],36.61],[bikePad[2],bikePad[1],100,36.61],
 [rearFlags[2],36.61,54.2,43.16]
];
// At the open end of the construction passage the planting stops at
// the seam of the library plaza. Leave the scooter row on the flags.
grove.beds[2]=[72.12,35.1,90.25,42.99];
grove.trees[7]=[88.79,40.37,2.56,6.21];
// The three osmanthus beds have their own cast edging beside the
// library. Keep the planting mask, the wheels and the mesh in step.
export const groveSoil=.115,groveLip=.166,groveHalf=.0725;
export const plantingCuts=grove.beds.map(([x,z,u,v])=>{
 const rim=d=>siteRect([x-d,z-d,u+d,v+d]);
 return {cap:[rim(groveHalf),rim(-groveHalf)],soil:rim(-groveHalf)}
});
export const osmanthus=grove.trees.map(([x,z,r,h])=>({p:sitePoint(x,z),r,h}));
const inBox=([x,y],[a,b,u,v],r)=>x>a-r&&x<u+r&&y>b-r&&y<v+r;
const fenceDepth=.14;
const a=siteOutline.map(p=>p[0]),b=siteOutline.map(p=>p[1]);
const bounds=[Math.min(...a),Math.min(...b),Math.max(...a),Math.max(...b)];
export const nearSite=(p,r=0)=>inBox(siteLocal(p),bounds,r);
export function siteBlocked(p,r,contains,touches){
 const q=siteLocal(p),clear=r+fenceDepth;
 if(inBox(q,bounds,clear)&&(contains(p,site.ring)||touches(p,site.ring,clear)))return true;
 if(d2(q,lanePost)<r+.14)return true;
 if(inBox(q,[15,35,91,49],r)&&osmanthus.some(t=>d2(t.p,p)<r+.25))return true;
 if(inBox(q,[14.18,29.64,14.84,30.31],r)||inBox(q,[14.18,34.05,14.84,34.71],r))return true;
 if(inBox(q,[11.08,34.32,14.38,34.47],r))return true;
 if(inBox(q,bambooBed,r)||inBox(q,gateHedge,r))return true;
 if(inBox(q,[11.06,29.39,11.27,34.43],r))return true;
 if(!inBox(q,site.parking,clear+1))return false;
 return touches(p,site.parkingFence,clear)||inBox(q,site.annex,r)||
   site.cars.some(([x,y])=>Math.abs(q[0]-x)<2.37+r&&Math.abs(q[1]-y)<1.02+r)
}
export function clearOfSite(p,r=0){
 const q=siteLocal(p);
 if(inBox(q,site.parking,r+.45))return false;
 if(q[0]<bounds[0]-r||q[0]>bounds[2]+r)return true;
 if(q[1]>bounds[1]-r&&q[1]<bounds[3]+r+3.1)return false;
 return !(q[1]>=0&&q[1]<76&&(Math.abs(q[0]-siteLocal(corners[2])[0])<r+3.6||
    q[0]>8-r&&q[0]<99+r&&q[1]<50+r))
}
export function detourStep(segment,prev){
 if(!prev)return '';
 const i=corners.indexOf(segment.from);
 if(i===0&&prev.from===bypass[0])return '右转，进入围挡间的便道';
 if(i===0&&segment.to===bypass[0])return '左转，前往地下通道';
 if(i===1){
   // The alley uses the former service road up to the granite posts.
   const towardFirst=p=>d2(p,corners[0])<d2(corners[1],corners[0]);
   if(segment.to===bypass[3]&&towardFirst(prev.from))return '左转，沿工地围挡直行';
   if(prev.from===bypass[3]&&towardFirst(segment.to))return '右转，进入围挡间的便道';
 }
 if(i===2){
   if(segment.to===junction[1])return prev.from===bypass[3]?'直行，汇入校内道路':'右转，汇入校内道路';
   if(prev.from===junction[1])return segment.to===bypass[5]?'左转，走到图书馆小广场':'直行，沿围挡往地下通道走';
   return segment.to===bypass[5]?'右转，走到图书馆小广场':'左转，沿围挡往地下通道走'
 }
 return ''
}
export function siteLocation(p){
 if(d2(p,bypass.at(-1))<24)return '图书馆 · 门前小广场';
 if(d2(p,corners[2])+d2(p,bypass.at(-1))<d2(corners[2],bypass.at(-1))+.68)return '图书馆方向';
 const [x,z]=siteLocal(p);
 if(inBox([x,z],rearFlags,0))return '图书馆 · 后巷铁门外';
 if(grove.beds.some(b=>inBox([x,z],b,.4)))return '图书馆旁 · 桂花树下';
 if(!nearSite(p,14))return '';
 if(d2(p,junction[0])+d2(p,junction[1])<d2(...junction)+.66)return '施工便道 · 校内路口';
 if(d2(p,corners[0])+d2(p,corners[1])<d2(corners[0],corners[1])+1.85)return '施工便道 · 停车场旁';
 if(d2(p,corners[1])+d2(p,corners[2])<d2(corners[1],corners[2])+.85)return '图书馆旁 · 施工便道';
 return ''
}
