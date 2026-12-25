import * as T from 'three';
import {L,sides,interior,queue,machines,trees,benches,parasols} from './library-furniture.js';
import {walls} from './library-walls.js';

// Small baked floor shadow and bounce map. This runs once, without a
// real-time shadow light per desk. It uses the same furniture plan as walking.
export function libraryLightmap(low){
 const res=low?512:768;
 const cn=document.createElement('canvas');
 cn.width=cn.height=2*res;
 const ctx=cn.getContext('2d',{alpha:false});
 ctx.fillStyle='#fff';ctx.fillRect(0,0,2*res,2*res);
 let ox,oy;const k=res/80;
 function shade(x,d,w,b,opacity,r=.44,a=0){
   const steps=6;
   ctx.save();
   ctx.translate(x,d);ctx.rotate(a);
   for(let j=0;j<steps;j++){
     const spread=r*Math.pow((j+.4)/steps,1.31);
     ctx.fillStyle='rgba(0,0,0,'+opacity*(1-j*.039)/steps+')';
     ctx.beginPath();
     ctx.roundRect(-w*.5-spread,-b*.5-spread,w+spread*2,b+spread*2,Math.max(.014,spread));
     ctx.fill()
   }
   ctx.restore()
 }
 for(let n=1;n<=4;n++){
   ox=(n-1)%2*res;oy=(n>2?1:0)*res;
   ctx.save();ctx.beginPath();ctx.rect(ox,oy,res,res);ctx.clip();
   ctx.translate(ox+res*.5,oy+res*.2);ctx.scale(k,k);
   for(const {kind,x,d,X,D,t} of walls[n]){
     const a=Math.atan2(D-d,X-x);
     const clear=['booth','boothLeaf','post','fixed','inner','hall','loungeGlass','cornerGlass','cornerReturn','endWindow','court','outer','parapet','openGlass'].includes(kind);
     shade((x+X)/2,(d+D)/2,Math.hypot(X-x,D-d),t,clear?.263:.521,clear?.395:.673,a)
   }
   if(n<=2){
     for(const {x,d,w,b} of interior[n].shelves)shade(x+.102,d+.075,w,b,.564,.702);
     for(const {x,d,w,b} of interior[n].tables)shade(x+.08,d+.076,w,b,.442,.753);
     for(const [x,d,w,b] of interior[n].pillars)shade(x,d,w,b,.526,.635);
     for(const {x,d} of interior[n].chairs)shade(x+.035,d+.044,.388,.411,.321,.317);
     for(const s of sides){
       shade(27.872*s,37.651,1.995,.858,.503,.479);
       shade(30.33*s,42.176,2.832,.283,.462,.495)
     }
   }
   if(n===1){
     for(const s of sides){
       shade(5.21*s,1.648,2.731,1.683,.356,.849);
       for(const x of [4.04,5.22,6.4])shade(s*x,1.821,.195,1.771,.567,.286);
       shade(5.61*s,10.65,.52,1.67,.517,.635);
       shade(2.345*s,7.825,.713,.407,.504,.406);
       shade(3.543*s,6.435,.441,.702,.487,.423);
       shade(3.653*s,2.247,.274,.389,.451,.266);
       shade(2.732*s,3.248,.471,.475,.557,.377)
     }
     shade(queue[0],(queue[1]+queue[2])/2,.221,queue[2]-queue[1],.39,.27);
     shade(-6.094,10.681,.391,1.388,.401,.451);
     shade(1.481,2.036,.516,.516,.443,.374);
     shade(0,5.72,6.6,3.79,.432,1.285);
     for(const o of machines)shade(...o,.611,.773);
     // Broad shade against the inner court walls, open to the sky in the middle.
     shade(0,18.3,12.35,7.1,.367,3.214);
     for(const x of [-19.316,19.316])shade(x,28.81,2,32,.27,3.694);
     for(const [x,d,h] of trees)shade(x+.6,d+1.19,h*.37,h*.404,.295,h*.613);
     for(const [x,d] of parasols)shade(x+.23,d+.29,1.88,1.68,.242,.917);
     for(const [x,d] of benches)shade(x+.141,d+.157,.568,1.99,.445,.705)
   }
   ctx.restore()
 }
 const t=new T.CanvasTexture(cn);
 t.flipY=false;t.colorSpace=T.NoColorSpace;
 t.anisotropy=2;t.needsUpdate=true;
 return t
}
