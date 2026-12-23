import {trailNet,terrace,trail} from './xin-north-plan.js';
import {data,xin,d2,lerpXY} from './places.js';

// Each span ends at the next surveyed wall, existing barrier or building.
// Do not fence either portal, the road crossing or the rooftop outlook.
// The street-end guard is waist high. Elsewhere black posts follow the
// style of the short fence already in place at the activity room.
const {gate,club,gardenEdge}=xin;
const ring=data.campus[1][0];
export const boundarySpans=[];
function add(a,b,kind='rail'){
 const length=d2(a,b),az=Math.atan2(b[1]-a[1],b[0]-a[0]);
 const f=xin.frame(lerpXY(a,b,.5),az),half=length*.5;
 const thickness=kind==='wall'?.32:kind==='stucco'?.246:kind==='parking'?.115:.104;
 boundarySpans.push({a,b,f,half,length,az,kind,thickness,
   minX:Math.min(a[0],b[0])-3,maxX:Math.max(a[0],b[0])+3,
   minY:Math.min(a[1],b[1])-3,maxY:Math.max(a[1],b[1])+3})
}
function line(points,kind){
 for(let j=1;j<points.length;j++)add(points[j-1],points[j],kind)
}
line(ring.slice(2,6));
const {row,blindStart}=xin.north;
line([lerpXY(ring[7],ring[8],.1),ring[8],blindStart,row.at(-62.01,33.94)]);
line([blindStart,ring[9],ring[10]],'stucco');
// A single fence follows the bend by the laundry, then rejoins the
// straight property line. Do not leave a second railing behind the first.
const returnPost=lerpXY(ring[10],ring[11],.30);
line([ring[10],...trailNet.map(p=>row.at(...p)),returnPost],'mesh');
line([returnPost,ring[11],ring[12],club.at(22.92,11.68)]);
const [trailEnd,endX]=trail.at(-1);
const shutter={name:'欣苑边界',message:'卷帘已关闭，不能通往街道'};
const streetRail={name:'欣苑边界',message:'观景台不能下到街道，请沿台阶返回'};
const undergrowth={name:'欣苑边界',message:'小路到此为止，请原路返回'};
line([club.at(22.95,-27.95),ring[13],ring[14],ring[15]]);
// The wall behind SF stops at the return behind the last space.
line(ring.slice(15,18),'wall');
add(gardenEdge.at(0,-5.03),gardenEdge.at(-1.46,-5.03),'wall');
add(gardenEdge.at(0,-5.03),gardenEdge.at(xin.wallEnd,-5.03),'parking');
line([gate.at(5.95,-10.867),gate.at(40.008,-10.867),gate.at(40.008,-4.62)],'street');
// Also show the approach warning along the existing service spur. Its
// rails and colliders are supplied by the activity room.
export const backFence=[[14.38,.29,14.38,11.68],[14.38,11.68,22.92,11.68],[22.92,11.68,22.95,-27.95]];
for(const [u,v,x,z] of backFence)add(club.at(u,v),club.at(x,z),'existing');
export function placeBoundary(solids){
 for(const {f,az,length,thickness,kind} of boundarySpans){
   if(kind!=='existing')solids.box(f.center,az,length+.057,thickness)
 }
}
const warning={name:'欣苑边界',message:'请沿院内道路通行'};
const streetEnd={name:'欣苑边界',message:'沿街路段到此为止，请往大门走'};
export function boundaryNotice(p,heading){
 if(!Number.isFinite(heading)||p[0]>-210||p[1]>-4)return;
 const [x,v]=xin.lookout.local(p);
 if(x>=terrace.left&&x<=terrace.right&&v>=terrace.edge&&v<terrace.edge+1.35&&
    Math.cos(heading+xin.lookout.az)>.48)return streetRail;
 if(x> -7.92&&x< -2.34&&v>terrace.front&&v<terrace.front+2.89&&Math.cos(heading+xin.lookout.az)>.4)return shutter;
 const [a,b]=row.local(p);
 if(Math.abs(a-endX)<2.16&&b>trailEnd-2.16&&b<trailEnd&&Math.cos(heading+row.az)<-.37)return undergrowth;
 for(const {minX,maxX,minY,maxY,f,half,kind,az} of boundarySpans){
   if(p[0]<minX||p[0]>maxX||p[1]<minY||p[1]>maxY)continue;
   const [u,v]=f.local(p),x=u-Math.max(-half,Math.min(half,u));
   const dist=Math.hypot(x,v);
   if(dist>2.62||dist<.001)continue;
   const closing=(v*Math.cos(heading+az)-x*Math.sin(heading+az))/dist;
   if(closing>.31)return kind==='street'?streetEnd:warning
 }
}

export function boundaryGeometry({draw,low,rod}){
 for(const {f,kind,length,half} of boundarySpans){
   if(kind==='existing'||kind==='parking')continue;
   const q=draw(f);
   if(kind==='stucco'){
     q(0,0,1.275,length+.12,2.55,.224,'#d9d7cb');
     q(0,0,2.559,length+.19,.107,.391,'#787f7a');
     q(0,0,.162,length,.317,.247,'#8d9084');
     const n=Math.ceil(length/3.86);
     for(let i=0;i<=n;i++)q(i*length/n-half,0,1.319,.342,2.644,.344,'#bfc1b4');
     // Mineral streaks below the coping, on both sides of the return.
     for(let j=1;j<n*7;j++){
       const size=.083+.462*Math.pow(Math.cos(j*4.261),4);
       q(j*length/(n*7)-half,0,2.492-size/2,.069+.18*(j%3),size,.231,'#b7b9ad')
     }
     continue
   }
   if(kind==='mesh'){
     // Galvanised wire beside the path. The stays and tubular posts
     // rise above the fabric where it turns past the clothes rail.
     const posts=Math.ceil(length/2.61),pitch=length/posts;
     const wires=Math.ceil(pitch/(low?.24:.145));
     for(let j=0;j<=posts;j++){
       const u=j*pitch-half;
       q(u,0,1.281,.069,2.56,.072,'#8b989a');
       q(u,0,.169,.171,.317,.167,'#8a8b81');
       if(j<posts)rod(f,[u,0,.23],[u+pitch,0,2.03],.028,'#828886')
     }
     for(let i=1;i<posts*wires;i++)if(i%wires)q(i*pitch/wires-half,0,1.132,.013,1.935,.014,'#767e7b');
     for(let i=0;i<=11;i++){
       const t=i===0||i===11?.041:.014;
       q(0,0,.173+i*.176,length,t,t,'#798588')
     }
     continue
   }
   if(kind==='wall'){
     q(0,0,1.27,length+.07,2.54,.32,'#a9937f');
     q(0,0,2.58,length+.16,.14,.52,'#675e53');
     const n=Math.ceil(length/3.36);
     for(let j=0;j<=n;j++)q(j*length/n-half,0,1.32,.42,2.65,.48,'#ae9986');
     for(let j=0;j<6;j++)q(0,.166,.47+j*.32,length,.017,.027,'#7b6859');
     continue
   }
   const street=kind==='street',h=street?1.034:2.03;
   const iron=street?'#919495':'#293733',rise=street?.12:.178;
   const posts=Math.ceil(length/(street?1.83:2.47)),span=length/posts;
   if(!street){
     q(0,0,.089,length,.178,.185,'#766f65');
     q(0,0,.186,length,.057,.206,'#a8a698')
   }
   for(const t of street?[.153,.742,.999]:[.259,.466,1.815,2])q(0,0,t,length,.059,.069,iron);
   for(let j=0;j<=posts;j++){
     const u=j*span-half;
     q(u,0,h/2,.09,h,.092,iron);
     q(u,0,h+.031,.13,.066,.13,street?'#dea644':'#4d5a53');
     if(street)q(u,0,.81,.11,.127,.112,'#e4ac32')
   }
   // Thin uprights share the architecture instancing buffers. Keep the
   // same caps, collision line and top rail on both graphics settings.
   const k=Math.ceil(span/(low?.264:.175));
   for(let j=0;j<posts*k;j++)if(j%k)q(j*span/k-half,0,(rise+h)/2,.029,h-rise,.034,iron)
 }
}
