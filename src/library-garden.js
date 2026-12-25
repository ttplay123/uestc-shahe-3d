import {gateHedge,gateTree,sitePoint} from './worksite.js';
import {L,rearGate,rearLamps,local,sides,trees,benches,islands,parasols} from './library-furniture.js';
import {PI,H,split,random} from './library-kit.js';

const stone='#c6c7be',coping='#d9dad4',iron='#263438';
const paving='#b3b5ad';
function grille(k,s){
 const {near,far,pier,base,height,depth,columns,rows}=rearGate;
 const {q,w,rod}=k.face(s*L.sideGate,near,s*L.sideGate,far);
 const steel='#222929',hinge='#484e4c',white='#e0e2db';
 // A single pair of leaves between masonry posts. The corner pier
 // returns along the frosted parking screen, as seen from the gallery.
 for(const u of [0,w]){
   q(u,0,1.324,pier,pier,2.604,white,'skin');
   q(u,0,2.638,pier+.008,pier+.008,.042,'#999c97','stone');
   q(u,0,2.713,pier+.041,pier+.041,.11,'#e2e1da','stone');
   q(u,0,.126,pier+.01,pier+.01,.184,'#bcbeb7','stone')
 }
 const between=L.sideGate-L.side-pier/2;
 k.box(s*(L.side+between/2),near,1.301,between,.213,2.58,white,'skin');
 k.box(s*(L.side+between/2),near,2.618,between,.253,.057,white,'stone');
 k.box(s*L.sideGate,(near+far)/2,.089,.291,w-pier,.1,'#a09f96','stone');
 const half=w/2,span=(w-pier)/2-.046,m=base+height/2;
 for(const side of sides){
   const ctr=half+side*(span/2+.012),post=ctr+side*span/2;
   for(const edge of [-1,1]){
     q(ctr+edge*(span-.047)/2,0,m,.047,depth,height,steel,'metal');
     q(ctr,0,m+edge*(height-.041)/2,span-.094,depth,.041,steel,'metal')
   }
   // A single perforated sheet on each leaf. Keep the rails, stiles,
   // hinges and 4 x 5 diamond borders as actual three-dimensional parts.
   const a=(span-.085)/columns,b=(height-.076)/rows;
   q(ctr,0,m,a*columns,.006,b*rows,'#1b2021','punched');
   for(let l=1;l<columns*2;l++)q(ctr+(l-columns)*a/2,-.017,m,l%2?.013:.019,.024,height-.082,steel);
   q(ctr,-.041,m,span-.094,.033,.037,steel,'metal');
   for(let i=0;i<columns;i++)for(let j=0;j<rows;j++){
     const x=ctr+(i-(columns-1)/2)*a,y=m+(j-(rows-1)/2)*b;
     for(const dx of sides)for(const dy of sides)
       rod(x,.006,y+dy*b*.314,x+dx*a*.289,.006,y,.029,steel,'',1)
   }
   for(const y of [base+.286,base+height-.298]){
     q(post+side*.021,0,y,.046,.135,.173,hinge,'metal');
     q(post+side*.044,0,y,.016,.272,.212,'#505554','metal')
   }
 }
 q(half,-.065,m-.024,.293,.053,.103,'#363c3b','metal');
 q(half,.057,m-.058,.099,.046,.159,'#303638','metal');
 q(half,.079,m-.071,.053,.022,.076,'#74746a','metal');
 k.shade(s*L.sideGate,(near+far)/2,.389,w-.28,L.garden+.012,.42)
}
// Looking into the closed right-hand lane from the construction bypass:
// a low hedge, the whitewashed fork and a short mesh return before the
// frosted window. The long strip of bamboo faces this planting.
function serviceBed(k){
 const {box,part,beam,shade}=k;
 const [u,v,U,V]=gateHedge;
 const [right,end]=local(sitePoint(u,v)),[left,start]=local(sitePoint(U,V));
 const w=right-left,b=end-start,x=(right+left)*.5,d=(end+start)*.5;
 const rnd=random(49);
 box(x,d,.083,w,.001+b,.11,'#84847c','stone');
 box(x,d,.143,w-.121,b-.125,.035,'#584d38','bark');
 for(const a of sides){
   box(x+a*(w-.069)/2,d,.145,.071,b,.138,'#a6a69b','stone');
   box(x,d+a*(b-.064)/2,.145,w-.138,.067,.138,'#aaa99d','stone')
 }
 for(let i=0;i<11;i++)for(const r of [0,1]){
   part('hedge',right-.337-r*.617,start+.214+i*(b-.428)/10,
     .384+.048*rnd(),rnd()*.21,.774,.521+.078*rnd(),.481+.081*rnd())
 }
 shade(right,d,.625,b+.187,.06,.356);
 // The short dark return on the tiled wall is behind the foliage.
 const post=left+.194;
 for(let i=0;i<4;i++)box(post,start+i*(b-.03)/3,1.343,.054,.061,2.44,'#3c4543','metal');
 const rails=[.646,1.507,2.548];
 for(const h of rails)box(post,d,h,.046,b,.034,'#353f3e');
 for(let i=0;i<32;i++)box(post,start+.059+i*(b-.118)/31,1.586,.018,.012,1.906,'#343e3c');
 for(let i=0;i<14;i++){
   const h=.706+i*.133;
   if(!rails.some(y=>Math.abs(h-y)<.023))box(post+.017,d,h,.012,b,.011,'#343e3c')
 }
 for(const [tx,u,h] of rearLamps){
   box(tx-.226,u,h+.049,.454,.148,.109,'#59615c','metal');
   box(tx,u,h,.265,.44,.099,'#edfcff','lamp')
 }
 const paint='#e6e7dd',wood='#584d3b';
 const [X,D]=local(sitePoint(...gateTree));
 beam(X,D,.154,X-.056,D,.834,.093,paint,'bark');
 for(const a of sides){
   const e=X-.065+a*.093,j=D+a*.214;
   beam(X-.056,D,.811,e,j,1.356,.071,paint,'bark');
   beam(e,j,1.356,e-.142,j+a*.079,2.401,.074,wood,'bark');
   for(let i=0;i<6;i++){
     const angle=2.397*i,rad=.264+.384*rnd();
     const l=e+.143+rad*Math.cos(angle),z=j+a*.139+rad*Math.sin(angle);
     const h=2.032+i*.253+rnd()*.257;
     beam(e-.114,j+a*.067,1.818+i*.09,l,z,h,.036,wood,'bark');
     part('olive',l,z,h-.081,rnd()*PI,.594,.72,.513)
   }
 }
}
function smoothLine(ring){
 for(let i=0;i<2;i++)ring=ring.flatMap(([x,d],j)=>{
   const [u,v]=ring[(j+1)%ring.length];
   return [[x*.77+u*.23,d*.77+v*.23],[x*.23+u*.77,d*.23+v*.77]]
 });
 return ring
}
function planting(k,ring,i,rnd){
 const {polygon,face,part}=k,curved=smoothLine(ring),middle=i===0;
 const bed=L.garden+(middle?.367:.094);
 polygon(curved,bed,bed-L.garden+.012,'#8a9955','lawn');
 for(const [j,[x,d]] of curved.entries()){
   const [X,D]=curved[(j+1)%curved.length],{pt,q,w}=face(x,d,X,D);
   const t=middle?.337:.112;
   q(w/2,0,L.garden+t/2,w+.024,.143,t,'#a8aa9e','walkway');
   q(w/2,0,L.garden+t+.033,w+.034,middle?.247:.158,.065,coping,'stone');
   if(!middle)continue;
   const u=X-x,v=D-d,l=Math.max(1,Math.hypot(x,d-29.46));
   split(0,w,Math.max(1,Math.round(w/.37)),(a,b)=>{
     const [xx,dd]=pt(a,0);
     const nx=xx-xx/l*.438,nd=dd-(dd-29.46)/l*.438;
     part('hedge',nx,nd,bed+.172,Math.atan2(v,u)+rnd()*.28,b*1.91,.644,.463+rnd()*.143);
   })
 }
 const cx=curved.reduce((a,t)=>a+t[0],0)/curved.length,cd=curved.reduce((a,t)=>a+t[1],0)/curved.length;
 if(!middle)for(let j=0;j<19;j++){
   const p=curved[Math.floor(rnd()*curved.length)],x=p[0]*.657+.343*cx,d=p[1]*.657+.343*cd;
   part('hedge',x,d,bed+.082,rnd()*3,.39+rnd()*.435,.484,.295)
 }
}
function canopy(k,x,d,h,j,rnd,rear=false){
 const {beam,part}=k;
 const middle=!rear&&j<3,open=middle||!rear&&(j===4||j===10);
 const ground=rear?0:L.garden+(middle?.367:.094);
 const trunk=h*(middle?.013:.0225),span=h*(open?.277:.341);
 const z1=ground+1.126,z2=ground+h*(open?.406:.49),tilt=rnd()*.432-.177;
 const bark='#534b3f',paint='#d9dbcd';
 beam(x,d,ground-.066,x+tilt*.43,d,z1,trunk,paint,'bark');
 beam(x+tilt*.43,d,z1,x+tilt,d,z2,trunk*.908,bark,'bark');
 if(middle){
   // The pale trunks split below the paint line in P28 and in V04 at 35 s.
   beam(x+.091,d+.071,ground,x+.31,d+.062,z1,trunk*.755,paint,'bark');
   beam(x+.31,d+.062,z1,x+tilt+.306,d+.174,z2+.231,trunk*.701,bark,'bark')
 }
 for(let i=0;i<8;i++){
   const a=i*2.395+x,y=ground+h*(.654+i*.036+.096*rnd());
   const r=span*(.837-.059*i+rnd()*.208);
   const X=x+r*Math.cos(a),D=d+r*Math.sin(a);
   const fork=middle&&Math.cos(a-.404)>.02;
   const fx=x+tilt+(fork?.306:0),fd=d+(fork?.174:0),fz=z2+(fork?.231:0);
   const ax=fx+(X-fx)*.386,ad=fd+(D-fd)*.39,az=fz+.428*(y-fz);
   const t=(open?.023:.04)+rnd()*.028;
   beam(fx,fd,fz-(middle?0:i%3)*.219,ax,ad,az,t,bark,'bark');
   beam(ax,ad,az,X,D,y,t*.655,bark,'bark');
   if(open){
     const b=a-.621;
     beam(ax,ad,az,X-.465*Math.cos(b),D-.465*Math.sin(b),y+.127,t*.49,bark,'bark');
     part('twig',X,D,y-.088,a,.891,1.124,.671+rnd()*.691);
     part('twig',X-.465*Math.cos(b),D-.465*Math.sin(b),y,b,.969,.991,.853);
     if(middle||i%3)continue
   }
   for(let v=0;v<(open?2:3);v++){
     const b=a+2.034*v;
     const u=X+Math.cos(b)*span*.343,e=D+Math.sin(b)*span*.341;
     const z=y+rnd()*.463-.152,rad=span*(open?.274:.999);
     if(v<2)beam(X,D,y,u,e,z,.019,'#6e6152','bark');
     part((j+v)%4===0?'olive':'crown',u,e,z,rnd()*PI,
       rad*(1.071+rnd()*.418),rad*(.906+rnd()*.485),rad*(.812+rnd()*.592))
   }
 }
}
function hedgeBeds(k,s){
 const {face,part}=k;
 const spans=[[s*17.79,14.86,s*17.79,21.71],[s*17.79,28.53,s*17.79,40.813],[s*(s>0?9.557:6.01),14.493,s*17.933,14.493]];
 for(const v of spans){
   const {q,w,pt}=face(...v);
   q(w/2,0,.398,w,.747,.558,'#b5b8ad','walkway');
   q(w/2,0,.687,w+.044,.823,.122,'#dde0d3','stone');
   q(w/2,0,.762,w-.128,.599,.051,'#5a5032','bark');
   split(0,w,Math.round(w/.401),(u,b,i)=>{
     part('hedge',...pt(u,0),.947,i*2.492,b*1.911,.768,.491)
   });
 }
}
export function garden(k){
 const {box,part,shade,slab,beam,cylinder}=k;
 const rng=random(73);
 const floor=(l,r,f,b)=>slab(l,r,f,b,L.garden,.126,paving,'walkway');
 floor(-L.inner,L.inner,L.stairEnd,L.back);
 floor(-L.sideGate,L.sideGate,L.back,L.backRail);
 for(const s of sides){
   floor(s<0?-L.inner:L.core,s<0?-L.core:L.inner,L.rail,L.stairEnd);
   const b=(L.first+L.last)/2,w=L.last-L.first,p=(L.inner-L.low)/L.flights;
   for(let i=0;i<L.flights;i++){
     const h=(L.floor-L.garden)*(i+1)/L.flights;
     const x=s*(L.low+(i+.5)*p);
     box(x,b,L.garden+h/2,p,w,h,'#aaa99d','stone');
     box(x-s*(p/2-.027),b,L.garden+h-.015,.077,w+.014,.032,coping,'stone');
     for(const f of [L.first,L.last]){
       box(x,f,L.garden+h/2+.085,p+.008,.164,h+.169,'#cdd0c4','skin');
       box(x,f,L.garden+h+.193,p+.014,.219,.049,coping,'stone')
     }
   }
   for(const x of [24.238,28.71]){
     cylinder(s*x,46.912,L.garden+.008,.354,.354,.016,'#777b72','metal');
     cylinder(s*x,46.912,L.garden+.018,.302,.302,.01,'#999e94','walkway')
   }
   for(const d of [21.199,28.864,40.667])box(s*18.644,d,.454,.138,.704,.613,stone,'skin');
   hedgeBeds(k,s);grille(k,s)
 }
 serviceBed(k);
 const span=L.sideGate-rearGate.pier/2;
 split(-span,span,22,(x,b,i)=>{
   box(x,L.backRail,.266,b,.234,.335,'#aaa99d','stone');
   box(x,L.backRail,1.306,b-.133,.084,1.779,'#a9d6cf','frost');
   box(x,L.backRail,2.211,b+.076,.177,.13,'#4e5854','metal');
   if(i===0)return;
   box(x-b*.5,L.backRail,1.231,.147,.169,2.192,iron,'metal');
   if(i%4===0){
     box(x-b*.5,L.backRail,1.175,.369,.399,2.22,'#c5c6be','skin');
     box(x-b*.5,L.backRail,2.312,.428,.458,.094,'#878c87','stone')
   }
 });
 islands.forEach((ring,i)=>planting(k,ring,i,rng));
 trees.forEach(([x,d,h],i)=>canopy(k,x,d,h,i,rng));
 // P02, P07 and P10: the trees in the parking strip rise just behind
 // the green glass screen, leaving the brick service path completely clear.
 for(const [i,x] of [-29.17,-25.08,-20.19,-15.67,-11.203,-6.087,-.544,5.16,10.57,15.552,20.691,25.728,30.648].entries()){
   canopy(k,x,L.backRail+1.598+rng()*.725,4.483+rng()*1.671,i,rng,true)
 }
 for(const [x,d] of parasols){
   part('shadeTable',x,d,L.garden,PI/8);
   shade(x,d,3.24,3.391,L.garden+.007,.52)
 }
 for(const [x,d] of benches){
   part('bench',x,d,L.garden,Math.sign(x)*H);
   shade(x,d,1.115,2.934,L.garden+.009,.437)
 }
}
