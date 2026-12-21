import {grade,tables,frames,exercise,lights} from './field-plan.js';

function tableTennis(f,kit){
 const {draw,rod,sheet,bars}=kit;
 const b=grade+.015,q=draw(f);
 const leg=(x,z,X,Z,y,Y)=>rod(f,[x,z,b+y],[X,Z,b+Y],.049,'#283034',bars,.062);
 for(const s of [-1,1]){
  q(.687*s,0,b+.729,1.364,.061,1.525,'#325985');
  q(.687*s,0,b+.763,1.364,.006,.018,'#f0ebe0',bars);
  q(1.36*s,0,b+.763,.018,.006,1.525,'#f0ebe0',bars);
  q(0,.749*s,b+.763,2.728,.006,.018,'#f0ebe0',bars);
  for(const k of [-1,1]){
   const z=.56*k;
   leg(s*1.03,z,s*.38,z,.05,.705);leg(s*.45,z,s*1.03,z,.06,.705);
   q(s*.731,z,b+.047,.73,.048,.069,'#262e35',bars)
  }
  q(.94*s,0,b+.186,.051,.071,1.14,'#1f2f33');
  q(0,s*.792,b+.82,.032,.227,.032,'#222f3f')
 }
 q(0,0,b+.921,.024,.018,1.624,'#f8f7eb',bars);
 const normal={at:(x,z)=>f.at(z,x)};
 sheet(normal,0,0,b+.77,1.57,.15,'#151e2f',.046)
}
function pullUps({f,kind,w,d},kit){
 const q=kit.draw(f),blue='#203e72',yellow='#ffc54b',y=grade+.009;
 const post=(x,z,h)=>{
  q(x,z,y+h/2,.099,h,.099,blue,kit.posts);
  q(x,z,y+.06,.161,.12,.161,blue,kit.posts);
  kit.oval(f,x,z,y+h,.055,.047,.055,yellow)
 };
 const r=(a,b,width=.044,col=yellow)=>kit.rod(f,[a[0],a[1],a[2]+y],[b[0],b[1],b[2]+y],width,col,kit.stainless);
 const cross=(x,X,z,h)=>r([x,z,h],[X,z,h]);
 const half=w*.5;
 if(kind==='wheel'){
  post(0,0,1.12);
  for(const s of [-1,1]){
   r([0,0,.95],[s*.54,0,1.51],.077,blue);
   const p=a=>[s*.54+.341*Math.cos(a),.01+.101*Math.sin(a),1.51+.326*Math.sin(a)];
   for(let j=0;j<20;j++){
    r(p(j*Math.PI/10),p((j+1)*Math.PI/10),.035);
    if(j%5===0)r([s*.54,0,1.51],p(j*Math.PI/10),.029)
   }
  }
 }else if(kind==='step'){
  for(const s of [-1,1]){
   post(s*.71,0,1.44);r([s*.69,0,1.03],[s*.39,0,.19],.053);
   q(s*.33,0,y+.172,.37,.074,.49,yellow)
  }
  cross(-.71,.71,-.005,1.36)
 }else if(kind==='parallel'){
  for(const n of [-1,1]){
   for(const s of [-1,1])post(half*.8*s,.303*n,1.33);
   cross(-half,half,.303*n,1.31)
  }
 }else if(kind==='climb'){
  for(const s of [-1,1]){
   post(s*half,0,2.53);post(s*half*.41,0,2.53);
   cross(s*half,s*half*.41,0,2.48)
  }
  for(let j=0;j<10;j++)cross(-half*.41,half*.41,0,.27+.24*j)
 }else if(kind==='ladder'){
  for(const k of [-.43,.43]){
   for(const s of [-1,1])post(half*s,k,2.3);
   cross(-half,half,k,2.29)
  }
  for(let j=0;j<12;j++){
   const x=w*j/11-half;
   r([x,-.44,2.3],[x,.44,2.3])
  }
 }else{
  const n=Math.max(2,Math.round(w/1.62));
  for(let j=0;j<=n;j++){
   post(w*j/n-half,0,2.11+j*.126);
   if(j<n)cross(w*j/n-half,w*(j+1)/n-half,0,2.07+j*.126)
  }
 }
}
function padelShelter(f,k){
 const {draw,rod,quad,pt,bars,cables,stainless,glowing,lights}=k;
 const q=draw(f),co='#929fa8';
 for(let j=-2;j<3;j++)for(const s of [-1,1]){
  const x=j*5.75,z=s*6.8;
  q(x,z,3.46,.17,6.92,.18,co);
  rod(f,[x,z,5.35],[x,z*.728,7.33],.116,co,stainless);
  q(x,z,6.42,.43,.116,.21,'#c7d1d5',glowing);
  if(j%2===0)lights.push([...f.at(x,z),6.41])
 }
 const roof=z=>6.88+1.4*(1-z*z/48);
 for(let i=0;i<16;i++){
  const z=(i-8)*.89,Z=z+.89;
  const p=(x,t)=>pt(f.at(x,t),roof(t));
  quad(p(-12.21,z),p(12.21,z),p(12.21,Z),p(-12.21,Z),i%2?'#2c4b68':'#355d7a');
  q(0,z,roof(z)-.053,24.42,.075,.078,co,bars);
  for(let j=-2;j<3;j++){
   const x=j*5.75;
   rod(f,[x,z,roof(z)-.08],[x,Z,roof(Z)-.08],.122,co,stainless);
   rod(f,[x,z,roof(z)-.14],[x,Z,6.84],.039,co,cables)
  }
 }
 for(const s of [-1,1]){
  q(s*11.5,0,6.792,.142,.163,13.66,co);
  q(s*12.17,0,7.374,.097,1.148,14.25,'#b6bdc3');
  q(0,s*7.12,6.66,24.35,.44,.082,'#94a6b1')
 }
}
export function athletics(kit){
 for(const f of tables)tableTennis(f,kit);
 for(const f of frames)padelShelter(f,kit);
 for(const r of exercise)pullUps(r,kit);
 for(const {f,h} of lights){
  const q=kit.draw(f);
  q(0,0,grade+h/2,.198,h,.198,'#acaea8',kit.posts);
  q(0,0,grade+1.22,.279,2.46,.279,'#c8cbc5',kit.posts);
  for(const x of [-1.025,-.34,.34,1.025]){
   q(x,0,h,.647,.498,.212,'#48555d');
   q(x,.113,h,.577,.398,.044,'#fffaed',kit.glowing);
   q(x,-.119,h,.54,.302,.067,'#2e3a42',kit.bars)
  }
  q(0,0,h-.32,2.9,.104,.21,'#798683');
  kit.lights.push([...f.center,h])
 }
}
