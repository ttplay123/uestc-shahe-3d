import * as T from 'three';
import {grid,span} from './north-grid.js';
import {officeBlock} from './west-layout.js';
import {data} from './places.js';
import {prng} from './architecture.js';

// Backdrop seen from the field, not new campus destinations. The upper
// volumes stay on existing off-campus footprints without a surveyed height.
// Two commercial towers have vertical fins. The others are residential.
export const horizon=[
 // Footprint, centre u/v, bearing relative to campus, w, d, estimated h.
 [1342679328,-291.44,275.02,2.158,34.3,27.3,78,1],
 [586022093,-335.83,233.15,1.2883,24.32,20.81,48],
 [1342679329,-218.98,334.76,.6636,29.68,20.31,53],
 [1342679331,-148.83,338.46,3.0374,30.98,13.12,39],
 [1342679318,-501.86,124.05,2.2241,31.12,16.77,89],
 [1342679320,-463.4,75.41,.6326,26.32,21.76,93],
 [1342679322,-482.34,11.06,3.1325,30.42,14.53,90],
 [1342679324,-533.92,-19.46,.5646,29.38,11.66,85],
 [1342679325,-521.02,-41.36,.6047,26.7,12.3,87],
 [1342679327,-456.71,-55.5,1.6676,30.14,16.14,96],
 [1342679340,-379.3,-152.2,1.5111,12.26,9.46,68]
];

// A single window mesh with different colours after dark. Mipmaps keep
// the tiny individual mullions legible at a distance without shimmering.
function outsideWindows(office){
 const make=()=>{
   const c=document.createElement('canvas').getContext('2d');
   c.canvas.width=256;c.canvas.height=512;
   return (x,y,w,h,col)=>{if(col){c.fillStyle=col;c.fillRect(x,y,w,h)}else return c.canvas}
 };
 const day=make(),night=make(),rng=prng(office?892:530);
 day(0,0,256,512,office?'#546472':'#b4aea3');
 night(0,0,256,512,'#000');
 for(let i=0;i<8;i++)for(let j=0;j<(office?20:24);j++){
   const dx=i*32,dy=j*512/(office?20:24);
   const w=office?31:26,h=office?24:16;
   day(dx,dy,32,1.3,office?'#7d8a90':'#867968');
   day(dx+1,dy+2,w,h,'#343c46');
   const lit=rng()<.148,warm=rng()<.52;
   for(let k=0;k<3;k++){
     const x=dx+1.7+(w-.66)*k/3,tint=office?['#2e4150','#334756','#374a59']:['#5f676b','#8696a2','#687887'];
     day(x,dy+2.27,w/3-1.24,h-1.08,tint[(rng()*3)|0]);
     if(lit&&rng()>.14)night(x,dy+3,w/3-1.38,h-2.03,warm?'#ffe3a9':'#ccdded')
   }
   day(dx+1,dy+h*.69,w,.88,'#3d4955')
 }
 const tex=c=>{const map=new T.CanvasTexture(c());map.anisotropy=2;map.colorSpace=T.SRGBColorSpace;return map};
 return new T.MeshLambertMaterial({map:tex(day),emissiveMap:tex(night),emissive:'#fffbef',emissiveIntensity:0})
}

function blocks(k){
 const wall=span(...data.context.blocks.find(r=>r[2]===1342679338)[1][0].slice(1,3).reverse());
 const q=k.draw(wall),{glass,litPanes,bars,fine,stone}=k;
 const porcelain='#ded4bf',tile='#aa9277',edge='#797774',window='#435157',grille='#808583';
 const w=wall.len;
 q(0,.047,7.81,w,15.62,.163,tile,stone);
 q(0,.482,15.623,w+.35,.294,1.54,porcelain,stone);
 q(0,-3.269,15.916,w-.76,.56,7.74,'#beb19e',stone);
 // Two recessed stair cores, each with tall, closely spaced fins.
 for(const s of [-1,1]){
   const x=s*w/4;
   q(x,.916,8.228,3.172,16.411,1.784,'#b7a285',stone);
   q(x,1.817,8.298,2.148,15.242,.108,'#35434c',glass);
   for(let j=-4;j<=4;j++)q(x+j*.264,2.065,8.298,.109,15.52,.48,porcelain,bars);
   q(x,1.163,16.508,3.51,.314,2.317,porcelain,stone)
 }
 const step=w/4-1.79,unit=(step-.14)/3;
 for(let i=0;i<4;i++){
   const x=(i-1.5)*w/4+(i%2?.87:-.87);
   for(let j=0;j<5;j++){
     const y=.054+j*3.12;
     q(x,.849,y,step,.22,1.636,porcelain,stone);
     q(x,1.593,y+.259,step,.52,.143,'#b1a18b',stone);
     q(x,1.597,y+.966,step,.066,.109,edge,bars);
     for(let m=-1;m<=1;m++){
       const u=x+unit*m,sealed=(i*13+j*3+m+3)%4===0;
       const depth=sealed?1.53:.159;
       q(u,depth,y+1.64,unit-.203,2.228,.139,window,(i*9+j*11+m)%5===0?litPanes:glass);
       for(let l=-1;l<=1;l++)q(u+l*unit*.294,depth+.076,y+1.61,.041,2.25,.043,grille,fine);
       if(!sealed)for(let l=-6;l<=6;l++)q(u+l*unit/13,1.584,y+.728,.026,.442,.026,grille,fine);
       q(u+unit*.5,1.594,y+1.611,.11,3.16,.116,porcelain,bars);
       if((m+4*j+i)%3===1){
         q(u-.67,1.704,y+.574,.951,.648,.445,'#c3bfb1',bars);
         q(u-.724,1.933,y+.581,.653,.53,.037,'#767878',fine);
         for(let l=-2;l<=2;l++)q(u-.724,1.959,y+.581+l*.099,.669,.025,.026,'#abb4ac',fine)
       }
     }
     for(const s of [-1,1])q(x+s*step*.495,.866,y+1.54,.12,3.16,1.647,'#b09e83',stone)
   }
   q(x,.791,15.703,step+.133,.224,1.821,'#d6c7b4',stone)
 }
 // The rear face seen across the track belongs to the same blue tower
 // as the west frontage. The lower wing keeps the full original span.
 const {tower:f,depth,podium:end}=officeBlock,rear=k.draw(f);
 const z=-depth-.046,panels=Math.ceil(f.len/2.1),bay=f.len/panels;
 for(let i=0;i<panels;i++){
   const x=bay*(i+.5)-f.len*.5;
   rear(x,z,33.56,bay-.129,41.06,.186,i%4===1?'#344553':'#3d5261',bars);
   rear(x-bay*.5,z-.14,33.57,i%4===1?.346:.172,41.53,.336,'#d7d7ce',bars);
   if(i%3)rear(x,z-.107,16.91+(i*7%11)*3.411,bay-.204,2.86,.023,'#6d7577',litPanes)
 }
 for(let i=0;i<13;i++)rear(0,z-.126,13.218+i*3.396,f.len,i%4?.131:.422,.134,i%4?'#65747c':'#d2d4cd',bars);
 // Balcony bands on the lower wing seen from the path by the pool.
 const a=k.draw(end);
 for(let i=0;i<4;i++){
   a(0,.495,3.12*(i+1)-.212,end.len-.37,.197,1.2,'#c9c5bd',stone);
   for(let j=0;j<14;j++){
     const x=end.len*((j+.5)/14-.5);
     a(x,.142,1.47+3.12*i,end.len/14-.39,1.902,.293,'#3c5261',j%5===i?litPanes:glass);
     a(x,.975,.951+3.12*i,end.len/14-.158,.661,.142,'#b3aa9f',bars)
   }
 }
}
export function cityBeyond(k){
 blocks(k);
 const batches=[[],[]],glazing=[outsideWindows(false),outsideWindows(true)];
 for(const [,u,v,turn,w,d,h,office=0] of horizon){
   const q=k.draw(grid(u,v,turn)),trim=office?'#d3d8d9':'#a59c90',edge=office?'#384857':'#766e65';
   q(0,0,h*.5,w,h,d,'#fff',batches[office]);
   for(const s of [-1,1]){
     const n=office?14:6;
     for(let i=0;i<=n;i++){
       q(w*(i/n-.5),s*d*.499,h*.5,office?.421:i%2?1.5:.622,h+.34,.711,trim,k.bars);
       q(s*w*.499,d*(i/n-.5),h*.5,.683,h+.35,office?.357:i%2?1.284:.611,trim,k.bars)
     }
   }
   if(office)for(let i=0;i<=5;i++)q(0,0,i*.2*h+.113,w+.63,.68,d+.58,trim,k.bars);
   q(0,0,h+.239,w+.35,.51,d+.573,edge);
   q(0,0,h+1.63,w*.709,2.62,d*.694,trim);
   q(0,0,h+2.986,w*.729,.234,d*.713,edge)
 }
 for(const [i,rows] of batches.entries())k.finishBatch(rows,new T.BoxGeometry(),glazing[i],false);
 return night=>{for(const material of glazing)material.emissiveIntensity=night*.91}
}
