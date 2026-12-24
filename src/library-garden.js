import {L,sides,trees,benches,islands,parasols} from './library-furniture.js';
import {PI,H,split,random} from './library-kit.js';

const stone='#c6c7be',coping='#d9dad4',iron='#263438';
const paving='#b3b5ad';
function grille(k,s){
 const f=k.face(s*L.sideGate,L.back-.22,s*L.sideGate,L.backRail);
 const {w,q,rod}=f;
 const start=L.garden;
 for(const j of [0,.5,1]){
   const x=j*w;
   q(x,0,1.188,.094,.122,2.211,iron,'metal');
   q(x,0,2.317,.156,.146,.092,'#66726f','metal');
   q(x,0,.202,.196,.232,.218,iron)
 }
 for(const h of [.094,.354,1.378,1.702,2.025])q(w*.5,0,h+start,w,.057,.065,iron,'metal');
 split(0,w,24,(x,r,i)=>{
   q(x,0,1.193,.029,.034,1.961,iron,'metal');
   if(i%2)return;
   for(const y of [.357,1.546,1.998]){
     for(const a of sides){
       rod(x+r*.51,0,y-.113,x+r*.51+a*.143,0,y,.011,iron,'metal',1);
       rod(x+r*.51,0,y+.113,x+r*.51+a*.143,0,y,.011,iron,'metal',1)
     }
   }
 });
 q(w*.5,.046,1.071,.337,.055,.183,'#454c4a','metal');
 k.box(s*(L.sideGate+32)/2,L.back-.22,1.141,.781,.22,2.16,'#c1c5c2','skin');
 k.box(s*L.sideGate,L.backRail,1.253,.485,.511,2.359,'#d0d3cc','skin')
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
function trellis(k,s){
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
   for(let u=.47;u<w-.72;u+=2.228){
     for(const j of [0,.858])q(u+j,.02,1.777,.059,.063,2.184,'#ecede1','metal');
     for(let j=0;j<5;j++)q(u+.429,.02,1.214+j*.392,.895,.072,.039,'#ebeadf','metal')
   }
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
       box(x,f,L.garden+h/2+.085,p,.164,h+.169,'#cdd0c4','skin');
       box(x,f,L.garden+h+.193,p+.014,.219,.049,coping,'stone')
     }
   }
   for(const x of [24.238,28.71]){
     cylinder(s*x,46.912,L.garden+.008,.354,.354,.016,'#777b72','metal');
     cylinder(s*x,46.912,L.garden+.018,.302,.302,.01,'#999e94','walkway')
   }
   for(const d of [21.199,28.864,40.667])box(s*18.644,d,.454,.138,.704,.613,stone,'skin');
   trellis(k,s);grille(k,s)
 }
 split(-L.sideGate,L.sideGate,22,(x,b,i)=>{
   box(x,L.backRail,.266,b,.234,.335,'#aaa99d','stone');
   box(x,L.backRail,1.306,b-.133,.084,1.779,'#a9d6cf','frost');
   box(x,L.backRail,2.211,b+.076,.177,.13,'#4e5854','metal');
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
