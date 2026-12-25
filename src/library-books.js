import {L,interior,sides} from './library-furniture.js';
import {H,PI,lamp,split} from './library-kit.js';
const steel='#c4c4ba',edge='#8a8e89';
// Solid shelves, not just a book photograph. Each bay gets its own
// procedurally typeset book spines, back panel, rails and end plates.
function bay(k,x,d,len,dep,az,style='open',faces=sides,id=0){
 const {box,shade}=k;
 const low=style==='low',wood=low;
 const unit=wood?'#704a33':steel;
 const levels=low?3:6;
 const pitch=low?.304:.354;
 const b=.146,h=pitch*levels+b;
 const w=dep*.5;
 const count=Math.max(1,Math.round(len/(wood?1.071:.911)));
 const face=s=>k.face(x-s*len*.5*Math.cos(az),d-s*len*.5*Math.sin(az),x+s*len*.5*Math.cos(az),d+s*len*.5*Math.sin(az));
 const f=face(1);
 f.q(len/2,0,.072,len,dep,.136,wood?'#573926':'#aaada7');
 f.q(len/2,0,.094+h*.5,len,.05,h-.142,wood?'#3d2c22':'#596364');
 for(let j=0;j<=levels;j++)f.q(len/2,0,b+j*pitch,len,dep+.016,.035,unit,wood?'wood':'metal');
 for(let j=0;j<=count;j++){
   f.q(len*j/count,0,(h+b)/2,.039,dep+.038,h-b+.037,unit,wood?'wood':'metal');
   if(!wood&&j>0&&j<count)f.q(len*j/count,0,.115,.061,dep+.07,.22,edge,'metal')
 }
 for(const s of faces){
   const ff=face(s);
   split(0,len,Math.max(1,Math.round(len/3.3)),(u,bayWidth,i)=>{
     const color=wood?'#604534':'#39464a';
     // Recess the shadow board behind the spines. A few millimetres
     // used to collapse on grazing views from the end of a long aisle.
     ff.q(u,w*.318,b+(h-b)/2,bayWidth-.072,.461*w,h-b-.047,color);
     ff.sign(u,w*.791,b+(h-b)*.5,bayWidth-.055,h-b,String((id*17+i*3+1+s)%7),'#4b4643','#d9d7cf','',low?'periodicals':'books')
   })
 }
 shade(x,d,len+.322,dep+.324,.008,.36,az)
}
function compact(k,r){
 const {x,d,w,b,s,j}=r,{box,part,shade,label}=k;
 const h=2.481;
 const open=[];
 if(j===0||j===4||j===17)open.push(1);
 if(j===25||j===3||j===16)open.push(-1);
 if(open.length){
   bay(k,x,d,w-.072,b-.046,0,'open',open,j);
   box(x,d,h-.126,w,.749,.191,steel,'metal')
 }else box(x,d,h*.505,w-.047,b-.023,h-.051,'#b6b8b1','metal');
 const u=s*(Math.abs(x)-w*.5);
 box(x,d,.049,w+.017,b,.096,'#5f6361','metal');
 box(u,d,1.27,.098,b-.012,2.436,'#d8d7ca','metal');
 for(const v of [-1,1])box(u-.047*s,d+v*(b/2-.022),1.268,.013,.019,2.428,'#adb0a7','metal');
 box(u-.054*s,d,1.393,.074,b-.021,.458,'#404754','metal');
 box(u-.063*s,d,1.834,.073,.54,.317,'#b8bbb3','metal');
 const a=-s*H;
 label(u-.104*s,d,1.828,.497,.278,a,String(j),'#efefe8','#373b3a','','index');
 label(u-.096*s,d,1.43,.262,.201,a,'轻推慢行','#414853','#faf2ec','','heart');
 part('crank',u-.078*s,d,.936,a);
 shade(u,d,.748,.974,.01,.312)
}
export function stacks(k){
 const {part,box,n,side:s,label,shade}=k;
 for(const r of interior[n].shelves){
   if(Math.sign(r.x)!==s||r.kind==='low'||r.d<5)continue;
   const {x,d,w,b,kind,j}=r;
   if(kind==='compact'){compact(k,r);continue}
   const along=b>w;
   bay(k,x,d,along?b:w,along?w:b,along?H:0,kind,kind==='show'?[1]:sides,j||1);
   if(kind==='open'||kind==='end'){
     for(const a of sides){
       const z=d+a*b*.5;
       box(x,z,1.172,w+.029,.055,2.31,'#c5c6bd','metal');
       label(x,z+a*.039,1.74,w*.696,.369,a===-1?0:PI,String(j??0),'#f1f0e9','#393e40','','index')
     }
   }
 }
 if(n===1){
   for(const idx of [0,4,17,25]){
     const d=interior[1].shelves.find(a=>a.s===s&&a.j===idx).d-.41;
     for(const x of [25.227,27.63,30.21])box(s*x,d+.167,.014,.073,1.776,.028,edge,'metal')
   }
 }else{
   for(const x of [23.45,25.669,28.47,30.484]){
     box(x*s,12.281,.011,1.724,.294,.022,'#d4d4ca','metal')
   }
 }
 for(const x of n===1?[22.972,26.228,29.91]:[21.961,24.166,26.031,27.895,29.759]){
   for(let j=0;j<8;j++)lamp(k,x*s,13.462+3.097*j,L.lid,1.211,.31,H)
 }
 box(24.447*s,11.056,.29,.475,.349,.589,'#ae3532','metal');
 label(24.447*s,10.872,.437,.362,.199,0,'灭火器箱','#a93a32','#f7f0da','FIRE');
 if(n===2){
   box(21.292*s,14.561,.844,.389,.731,1.66,'#b3b1a4','metal');
   label(21.5*s,14.561,1.272,.653,.762,H*s,'阅览须知','#e9e7d7','#22554e','','notice')
 }
}
// Only the lounge side of the wall has book spines. V04 f108 shows
// isolated groups separated by long spans of empty dark timber.
function displayShelves(k,r,index){
 const {x,d,w,b,kind}=r,s=Math.sign(x),high=kind==='foyer';
 const f=high?k.face(x-w/2,d,x+w/2,d):k.face(x,d+s*b/2,x,d-s*b/2);
 const dep=high?b:w,c='#483428',rail='#68503d';
 const count=high?Math.round(f.w/1.208):Math.round(f.w/.88);
 const levels=high?8:kind==='periodicals'?4:3,pitch=high?.391:.34,foot=.147;
 const h=pitch*levels+foot;
 f.q(f.w/2,0,(foot-.016)/2,f.w,dep-.028,foot-.016,c,'wood');
 f.q(f.w/2,-dep*.427,h/2,f.w-.035,.036,h,'#33271f','wood');
 for(let j=0;j<=levels;j++)f.q(f.w/2,0,foot+pitch*j,f.w,dep,.032,rail,'wood');
 for(let j=0;j<=count;j++)f.q(f.w*j/count,0,(h+foot)*.5,.035,dep+.015,h-foot+.026,c,'wood');
 split(0,f.w,count,(u,width,i)=>{
   for(let j=0;j<levels;j++){
     const v=(j*5+i*2+index*3)%11;
     if(v===2||j===0&&high||v===8&&high)continue;
     const span=(v%4)*.12+.76;
     f.model('books',u+(v%3-1)*width*.182,.023,foot+pitch*j+.017,0,span,1,.89+.046*(v%5));
     if(v===4||!high&&v%2===1)
       f.model('books',u+(v%3===2?-1:1)*width*.287,.016,foot+pitch*j+.017,0,.739,1,.957)
   }
 });
 k.shade(x,d,w+.313,b+.327,.008,.473)
}
export function bookWalls(k){
 const {n,side:s}=k;
 if(n===2)bay(k,s*5.51,10.971,2.99,.435,0,'low',[1],4);
 else interior[1].shelves.filter(r=>r.d<4&&Math.sign(r.x)===s).forEach((r,i)=>displayShelves(k,r,i))
}
