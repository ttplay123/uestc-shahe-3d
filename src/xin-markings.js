import {xin,data,d2,lerpXY} from './places.js';

// Travel direction is defined by the oriented centreline. Rotating a
// tangent clockwise gives the right-hand traffic lane, even on a bend.
const {nodes}=data.network;
const {gardenEdge:edge}=xin;
const lanes=(a,b)=>[nodes[a],nodes[b]];
export const arrows=[];
function right([a,b],t,offset,turn=false){
 const center=lerpXY(a,b,t),az=Math.atan2(b[1]-a[1],b[0]-a[0]);
 const base=xin.frame(xin.frame(center,az).at(0,offset),az);
 arrows.push({base,center,turn})
}
right(lanes(79,78),.82,.804,true);
right(lanes(132,90),.391,1.34);
right(lanes(90,132),.232,1.34);
right([edge.at(60.4,6.9),edge.at(91.4,6.3)],.31,1.45);
right([edge.at(91.4,6.3),edge.at(60.4,6.9)],.31,1.41);
export const centerDashes=[];
function dashes([a,b],start=2.16,end=2.16){
 const len=d2(a,b);
 for(let t=start;t+1.84<len-end;t+=5.08)
   centerDashes.push([lerpXY(a,b,t/len),lerpXY(a,b,(t+1.84)/len)])
}
// Measure the yellow stripe continuously around the palm bed. Split a
// dash at a vertex rather than drawing a chord across the inside kerb.
let station=0;
const road=xin.north.drive;
for(let i=1;i<road.length-2;i++){
 const [a,b]=lanes(road[i-1],road[i]),len=d2(a,b);
 for(let start=1.48;start<station+len;start+=4.68){
   const lo=Math.max(0,start-station),hi=Math.min(len,start+1.79-station);
   if(hi-lo>.01)centerDashes.push([lerpXY(a,b,lo/len),lerpXY(a,b,hi/len)])
 }
 station+=len
}
dashes(lanes(83,xin.bend),.83,2.69);
dashes(lanes(132,78),1.98,3.38);
dashes(lanes(89,87),1.64,3.31);
dashes([edge.at(11.36,9.35),edge.at(24.38,5.62)],2.28,1.49);
dashes([edge.at(24.38,5.62),edge.at(58.73,5.31)],1.52,1.28);
dashes(lanes(300,163),3.91,3.5);
dashes(lanes(163,79),3.27,3.78);
