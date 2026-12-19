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
 const thickness=kind==='wall'?.32:kind==='parking'?.115:.104;
 boundarySpans.push({a,b,f,half,length,az,kind,thickness,
   minX:Math.min(a[0],b[0])-3,maxX:Math.max(a[0],b[0])+3,
   minY:Math.min(a[1],b[1])-3,maxY:Math.max(a[1],b[1])+3})
}
function line(points,kind){
 for(let j=1;j<points.length;j++)add(points[j-1],points[j],kind)
}
line(ring.slice(2,6));
line([lerpXY(ring[7],ring[8],.1),...ring.slice(8,13),club.at(22.92,11.68)]);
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
 for(const {minX,maxX,minY,maxY,f,half,kind,az} of boundarySpans){
   if(p[0]<minX||p[0]>maxX||p[1]<minY||p[1]>maxY)continue;
   const [u,v]=f.local(p),x=u-Math.max(-half,Math.min(half,u));
   const dist=Math.hypot(x,v);
   if(dist>2.62||dist<.001)continue;
   const closing=(v*Math.cos(heading+az)-x*Math.sin(heading+az))/dist;
   if(closing>.31)return kind==='street'?streetEnd:warning
 }
}

export function boundaryGeometry({draw,low}){
 for(const {f,kind,length,half} of boundarySpans){
   if(kind==='existing'||kind==='parking')continue;
   const q=draw(f);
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
