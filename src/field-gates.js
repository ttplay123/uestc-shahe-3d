import * as T from 'three';
import {gates,offset,limit} from './north-grid.js';
import {passage,barrels,grade,fences,teamSeats} from './field-plan.js';

export function fieldGates(kit){
 const {draw,rod,rail,bars,fine,stainless,glass,clear,posts,stone,glowing,label,sheet,quad,pt,matte}=kit;
 const steel='#9fa8aa',milk='#e7e5da',dark='#243d3b';
 for(const {f,kind,base:y,h} of fences){
  const q=draw(f),w=f.len,x=w/2;
  if(kind==='sliding'){
    // The white lattice uprights carry the gate outside the stair.
    // The rollers sit on the pavement rather than on a concrete kerb.
    for(const sign of [-1,1]){
      const u=sign*(x-.229);
      for(const side of [-1,1])q(u+side*.182,0,1.465,.061,2.866,.076,steel);
      for(let j=0;j<4;j++){
        const y=.094+j*.69;
        q(u,0,y,.39,.052,.067,steel);
        for(const side of [-1,1])rod(f,[u+side*.18,0,y],[u-side*.18,0,y+.69],.042,milk)
      }
      q(u,0,2.882,.459,.066,.173,milk);
      q(u,0,.107,.481,.152,.227,steel);
      q(u-sign*.446,0,.124,.147,.131,.123,'#525758')
    }
    for(const y of [.191,h-.112])q(0,0,y,w-.753,.068,.065,milk);
    const count=Math.ceil((w-.812)/.165);
    for(let j=0;j<=count;j++)q((w-.812)*(j/count-.5),0,(h+.079)/2,.027,h-.313,.035,milk,bars);
    continue
  }
  const green=kind==='chain',color=green?dark:kind==='low'?'#e8e8dd':kind==='belowStair'?'#747d79':'#dfdfd5';
  const step=green?3.62:kind==='low'?1.88:kind==='stop'?2.1:2.81;
  const n=Math.ceil(w/step);
  for(let i=0;i<=n;i++){
   const u=-x+i*w/n,d=green?.097:.079;
   q(u,0,y+h/2,d,h+.015,d,color,bars);
   if(!green)q(u,0,y+h+.025,.108,.069,.108,milk,bars)
  }
  for(const t of green?[.11,h*.56,h]:[.171,h-.14,h-.022])
   q(0,0,y+t,w,.06,.064,color,bars);
  if(green){
   sheet(f,0,0,y+.082,w,h-.10,'#223e36',.12);
   continue
  }
  if(kind==='pool'||kind==='basket'||kind==='stop')q(0,0,y+.072,w,.155,.205,'#929698',stone);
  const k=Math.ceil(w/(kind==='stop'?.111:.145));
  // The pickets must remain visible even for an overview; avoid drawing
  // individual sub-pixel lines beyond the player's immediate surroundings.
  for(let i=1;i<k;i++)q(-x+i*w/k,0,y+h/2+.019,.026,h-.205,.037,color,i%3===0||kind==='stop'?bars:fine);
  if(kind==='basket')q(0,0,y+.97,w,.071,.058,'#477898',bars)
 }
 for(const {f,x,k} of barrels){
  if(k==='C')continue;
  const base=grade,q=draw(f),m='#9fa6a7';
  q(x,0,base+.528,.265,1.056,.638,m);
  q(x,0,base+.071,.305,.142,.668,'#485158');
  q(x,0,base+1.064,.273,.062,.645,'#455762');
  for(const s of [-1,1]){
   q(x,s*.327,base+.818,.169,.186,.022,'#153038');
   q(x,s*.34,base+.829,.072,.05,.014,'#51d5ab',glowing);
   q(x,.217*s,base+1.108,.176,.052,.138,'#233b4a')
  }
  // Retracted tripod arms stay against the casing during free walking.
  rod(f,[x+.141,-.14,base+.71],[x+.161,.28,base+.35],.037,steel,stainless)
 }
 const {A,B,C,F}=gates;
 for(const f of [A,B,C,F]){
  const q=draw(f),g=f===F?0:f===C?.042:grade;
  for(const sign of [-1,1]){
   const a=f.half*sign;
   q(a,0,g+1.311,.126,2.622,.131,f===F?dark:milk);
   if(f===A){
    rail(f,a,.48,a,-2.18,grade,grade-.07,1);
    continue
   }
   if(f===C){
    // Short returns flank the parked sliding panels.
    q(a,0,1.32,.106,2.54,.585,milk,bars);
    const panel=offset(C,sign*(C.half+1.68),-.224),s=draw(panel);
    for(const y of [.139,2.58])s(0,0,y,3.34,.071,.065,milk);
    for(let j=-10;j<=10;j++)s(.164*j,0,1.361,j%10?.029:.066,2.431,.053,milk,bars);
    for(const u of [-1.53,1.53])s(u,0,.093,.094,.143,.066,'#484c48');
    continue
   }
   const open=offset(f,a,0,-sign*Math.PI*.48);
   const w=f.half*.914,d=draw(open),co=f===F?'#395349':milk;
   for(const y of [.18,1.22,2.52])d(-sign*w/2,0,g+y,w,.062,.06,co);
   d(-sign*w,0,g+1.34,.062,2.413,.059,co);
   if(f===F)sheet(open,-sign*w/2,0,.19,w,2.34,co);
   else for(let i=1;i<8;i++)d(-sign*w*i/8,0,g+1.34,.033,2.36,.032,co)
  }
 }
 // Entry A — guard tent, glazed kiosk, notice case with arched blue hood.
 {
  const q=draw(A),fabric='#434256';
  const tent=(x,z,w,d,h)=>{
   const a=[[x-w,z-d],[x+w,z-d],[x+w,z+d],[x-w,z+d]];
   const peak=pt(A.at(x,z),h+1.13);
   for(const [i,[u,v]] of a.entries()){
    q(u,v,(h+grade)/2,.061,h-grade,.064,'#676f77');
    const b=pt(A.at(u,v),h),c=pt(A.at(...a[(i+1)%4]),h);
    kit.tri(b,c,peak,i%2?'#535165':fabric)
   }
   for(const s of [-1,1]){
    q(x,z+s*d,h-.125,w*2,.25,.049,fabric);
    q(x+s*w,z,h-.125,.05,.25,2*d,fabric)
   }
  };
  tent(0,0,2.38,1.69,grade+2.65);
  label('电子科技大学 保卫处',A.at(0,-1.727),A.az+Math.PI,2.93,.211,grade+2.52,'#fcf8f2',null);
  q(-4.1,-.58,grade+.46,3.16,.923,3.32,'#6f7369');
  q(-4.1,-.58,grade+1.682,3.13,1.56,3.31,'#717e79',kit.lobby);
  q(-4.1,-.58,grade+2.536,3.47,.19,3.64,'#3d4650');
  for(let i=-1;i<=1;i++){
   q(-2.512,-.58+1.634*i,grade+1.68,.077,1.6,.07,'#39434b');
   q(-4.1+i*1.52,-2.244,grade+1.68,.067,1.6,.077,'#39434b')
  }
  const b=offset(A,3.41,-5.62,-Math.PI/2),casework=draw(b);
  const y=grade*.76;
  casework(0,0,y+1.6,4.26,1.7,.203,'#5b6466');
  casework(0,.11,y+1.59,4.08,1.53,.026,'#d2d3c7');
  casework(0,.14,y+1.59,4.15,1.58,.02,'#9caeaa',clear);
  for(let i=-5;i<6;i++)for(const x of [-1.36,0,1.36])casework(x,.134,y+1.6+i*.096,1.14,.024,.01,'#78827f',fine);
  for(const x of [-2.02,2.02])casework(x,0,y+1.51,.073,3.26,.073,'#596763',posts);
  for(let i=0;i<8;i++){
   const at=(x,j)=>pt(b.at(x,.59*Math.cos(j*Math.PI/8)),y+3+.28*Math.sin(j*Math.PI/8));
   quad(at(-2.3,i),at(2.3,i),at(2.3,i+1),at(-2.3,i+1),'#2d749c')
  }
 }
 {
  const q=draw(C);
  for(const [u,w] of [[-2.87,1.55],[3.36,1.16]]){
    q(u,-.302,1.853,w,.817,.078,'#315377');
    q(u,-.349,1.853,w-.068,.733,.023,'#e4e6de');
    label('入场须知',C.at(u,-.368),C.az+Math.PI,.526,.117,2.113,'#203653',null);
    for(let i=0;i<7;i++)q(u,-.369,1.996-i*.074,w-.18-i%3*.071,.014,.015,'#414b56',fine)
  }
 }
 // The open-sided canopy behind the goals replaces a footprint which
 // formerly sealed the passage. It does not create a fifth playing field.
 {
  const f=passage,q=draw(f),length=f.len+.6;
  for(let i=-5;i<=5;i++){
   q(i*7.9,-2.42,1.72,.15,3.44,.15,dark);
   rod(f,[i*7.9,-2.4,2.45],[i*7.9,.22,3.34],.101,dark);
   q(i*7.9,-.42,3.396,.122,.119,4.58,dark,bars)
  }
  q(0,-.44,3.525,length,.124,4.57,'#578486');
  q(0,1.796,3.49,length,.207,.11,'#264e58');
  for(let x=-40;x<40;x+=.45)q(x,-.44,3.604,.057,.042,4.57,'#85a6a8',fine);
  for(const x of teamSeats){
   kit.bench(f,x,-1.87,0,3.63,true)
  }
 }
 return turnstiles(kit,C)
}

// Each comb turns about its own column. The third, narrower passage
// is fixed and open. A trailing camera keeps the nearest comb clear.
function turnstiles({scene,draw,glowing,matte,rod,stainless},gate){
 const q=draw(gate),combs=[],metal='#a1a7a3';
 const tube=new T.CylinderGeometry(.019,.019,gate.arm-.046,10);
 tube.rotateZ(Math.PI/2);tube.translate(-(gate.arm+.046)/2,0,0);
 const material=new T.MeshPhongMaterial({color:'#9ca4a5',specular:'#707777',shininess:58});
 for(const [i,x] of gate.posts.entries()){
  q(x,0,.972,.16,1.856,.578,metal,matte);
  q(x,0,1.903,.181,.05,.601,'#c6ccca');
  q(x,0,.091,.174,.089,.597,'#40464b');
  for(const d of [-1,1]){
    q(x,d*.298,1.641,.117,.153,.021,'#152329');
    q(x,d*.311,1.67,.052,.022,.009,'#8cf8ce',glowing);
    q(x,d*.298,1.048,.086,.125,.026,'#293238')
  }
  rod(gate,[x-.058,0,.144],[x-.058,0,1.81],.044,'#5a6363',stainless);
  const m=new T.InstancedMesh(tube,material,6),p=gate.at(x,0);
  m.position.set(p[0],0,-p[1]);m.rotation.y=gate.az;
  for(let j=0;j<6;j++)m.setMatrixAt(j,new T.Matrix4().makeTranslation(0,.245+j*.271,0));
  scene.add(m);combs.push({m,lane:gate.lanes[i]})
 }
 const proximity=(p,x)=>{
  if(!p)return 0;
  const [u,z]=gate.local(p);
  return limit(Math.min((2.76-Math.abs(z))/1.55,(1.03-Math.abs(u-x))/.45))
 };
 return (p,eye)=>{
   for(const {m,lane} of combs){
     const t=Math.max(proximity(p,lane),proximity(eye,lane));
     m.rotation.y=gate.az+t*t*(3-2*t)*Math.PI*.5
   }
 }
}
