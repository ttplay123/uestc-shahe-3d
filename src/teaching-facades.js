import {grid,offset} from './north-grid.js';
import {firstFace,firstWalls,firstCurtains,paneSetback,teaching3,screenBays} from './east-campus-plan.js';
import {streetParts} from './street-mesh.js';

// The uprights are masonry returns. The curtain and the fixed pane sit
// behind the stone face and in front of the mapped rear volume.
export function firstElevation(k){
 const f=firstFace,q=k.draw(f),stone=k.stone;
 const panel='#dcdad2',head='#e0e0d9',joint='#abaea7',metal='#797e79';
 const linen=[],vents=[],top=10.647;
 const sheet=(l,r,b,t,shade=panel)=>{
   if(r<=l)return;
   // The street facade is 0.20 degrees off the indoor axis. Put
   // the stone reveal ahead of both ends of the upper window frame.
   const front=b>=4.44?.184:0;
   // At D the stone stops inside the jamb, clear of the interior lining.
   const depth=b>=4.44?.922:.761;
   q((l+r)/2,front-depth/2,(b+t)/2,r-l,t-b,depth,shade,stone);
   const cols=Math.round((r-l)/1.35);
   for(let i=1;i<cols;i++){
     q(l+(r-l)*i/cols,front+.009,(b+t)/2,.012,t-b,.014,joint,k.fine)
   }
   for(let i=Math.ceil((b+.001)/.808);i*.808<t;i++)
     q((l+r)/2,front+.015,i*.808,r-l,.012,.012,joint,k.fine)
 };
 const [left,right]=firstWalls;
 // The side door remains inset. The two cheeks meet the landing, leaving
 // the ramp and its handrail in the clear.
 // A continuous sill to the second-floor reading windows, not three
 // more storeys of false windows on the same wall.
 sheet(left[0],right[1],4.44,5.703,head);
 sheet(left[0],-12.24,5.703,top,head);
 sheet(13.429,right[1],5.703,top,head);
 sheet(-12.24,13.429,9.992,top,head);
 q(.032,-.318,top+.086,45.592,.181,1.29,'#dbdbd1',stone);
 q(.032,.28,top-.03,45.633,.062,.138,'#918f84');
 for(const [i,[l,r]] of firstWalls.entries()){
   sheet(l,r,.129,.872);
   sheet(l,r,3.506,4.44);
   q((l+r)/2,-.308,.121,r-l,.242,.69,'#96988e',stone);
   let edge=l;
   for(const [x,w] of firstCurtains[i]){
     sheet(edge,x-w/2,.872,3.506);
     edge=x+w/2;
     q(x,-.395,2.181,w,2.64,.136,'#344344');
     const n=w>2?3:1;
     linen.push({...offset(f,x,-.31),width:w-.054,base:2.183,scaleY:2.602,depth:1.15});
     q(x,-paneSetback,2.182,w-.03,2.61,.018,'#7395a2',k.clear);
     for(let j=0;j<=n;j++)
       q(x+w*(j/n-.5),-.092,2.183,.054,2.636,.071,metal,k.bars);
     q(x,-.076,3.476,w,.062,.082,metal,k.bars);
     q(x,-.063,.882,w+.119,.074,.317,'#a5a69e',stone);
     q(x,.087,.834,w+.129,.042,.059,'#70736f',k.bars)
   }
   sheet(edge,r,.872,3.506)
 }
 for(const x of [-21.042,-17.945]){
   vents.push({...offset(f,x,.021),width:1.445,scaleY:.639,base:3.949})
 }
 streetParts(k.scene,'linen',linen,false);
 streetParts(k.scene,'louvre',vents);
}

// The top of the perforated wall is tied back to the entrance canopy.
// Through the hollow blocks the recessed wall remains visible in shade.
export function thirdElevation(k){
 const f=teaching3.f,q=k.draw(f),blocks=[],base=.533,h=.429,width=3.729;
 for(const x of screenBays){
   q(x,-.921,2.567,width+.032,4.896,.32,'#394145');
   for(let j=0;j<10;j++)for(let i=0;i<10;i++){
     blocks.push({...offset(f,x+(i-4.5)*width/10,-.052),base:base+h*(j+.5),width:width/10,scaleY:h})
   }
 }
 streetParts(k.scene,'breezeBlock',blocks);
 const mid=(screenBays[0]+screenBays[1])/2,span=screenBays[1]-screenBays[0]+width;
 for(const x of [mid-span/2-.095,mid,mid+span/2+.095]){
   q(x,-.747,2.555,x===mid?.537:.19,5.107,1.589,'#e0ded6',k.stone)
 }
 q(mid,-.69,5.048,span+.42,.45,1.579,'#e5e5da',k.stone);
 q(mid+.248,.203,5.479,span+.516,.425,.774,'#c9c9c1',k.stone);
 q(mid+.248,.613,5.641,span+.539,.067,.102,'#eeece3',k.bars);
 q(mid,-.38,.255,span+.116,.51,1.697,'#979991',k.stone);
 q(mid,.313,.502,span+.149,.073,.485,'#d1d0c7',k.stone);
 for(let i=-9;i<=9;i++)k.tuft(f,mid+.406*i,.252,.617,.301,.213+.027*Math.cos(i),.207,i%3?'#424e28':'#637638')
}

export function teachingGardens(k){
 const fans=[];
 for(const [u,v,size,height] of [[221,-242.32,1.037,1.184],[239.7,-242.319,.97,1.048],
   [247.023,-242.4,1.074,1.25],[312.73,-84.82,1.57,2.233]]){
   fans.push({...grid(u,v,u),base:.079,width:size,depth:size,scaleY:height})
 }
 streetParts(k.scene,'cycadFan',fans);
 for(const [u,v] of [[223.13,-240.61],[237.737,-240.883],[245.04,-241.02]]){
   const g=grid(u,v);
   for(let i=0;i<3;i++){
     const a=2*Math.PI*i/3+Math.PI/2,c=Math.cos(a),s=Math.sin(a);
     k.rod(g,[1.041*c,1.041*s,.063],[.157*c,.157*s,2.182],.081,'#8c7451');
     k.rod(g,[.194*c,.194*s,1.994],[.183*c,.183*s,2.058],.102,'#424136')
   }
   k.rod(g,[0,0,2.001],[0,0,2.097],.457,'#4d5040')
 }
 for(const [l,r,v] of [[217.711,220.37,-242.906],[222.217,227.149,-242.915],
     [236.652,238.766,-242.826],[240.855,245.796,-242.94],[313.11,316.63,-83.261]]){
   const f=grid(l,v),n=Math.round((r-l)/.592);
   for(let i=0;i<n;i++){
     k.tuft(f,(i+.5)*(r-l)/n,0,.279,.452,.323+Math.sin(i*4.64)*.046,.453,i%3?'#556e32':'#58622d')
   }
 }
}
