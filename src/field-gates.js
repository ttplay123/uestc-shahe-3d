import {gates,offset} from './north-grid.js';
import {passage,barrels,grade,fences,teamSeats} from './field-plan.js';

export function fieldGates(kit){
 const {draw,rod,rail,bars,fine,stainless,glass,clear,posts,stone,glowing,label,sheet,quad,pt,matte}=kit;
 const steel='#9fa8aa',milk='#e7e5da',dark='#243d3b';
 for(const {f,kind,base:y,h} of fences){
  const q=draw(f),w=f.len,x=w/2;
  const green=kind==='chain',color=green?dark:kind==='low'?'#e8e8dd':'#dfdfd5';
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
 for(const {f,x} of barrels){
  const q=draw(f),m='#9fa6a7';
  q(x,0,grade+.528,.265,1.056,.638,m);
  q(x,0,grade+.071,.305,.142,.668,'#485158');
  q(x,0,grade+1.064,.273,.062,.645,'#455762');
  for(const s of [-1,1]){
   q(x,s*.327,grade+.818,.169,.186,.022,'#153038');
   q(x,s*.34,grade+.829,.072,.05,.014,'#51d5ab',glowing);
   q(x,.217*s,grade+1.108,.176,.052,.138,'#233b4a')
  }
  // Retracted tripod arms stay against the casing during free walking.
  rod(f,[x+.141,-.14,grade+.71],[x+.161,.28,grade+.35],.037,steel,stainless)
 }
 const {A,B,C,F}=gates;
 for(const f of [A,B,C,F]){
  const q=draw(f),g=f===F?0:grade;
  for(const sign of [-1,1]){
   const a=f.half*sign;
   q(a,0,g+1.311,.126,2.622,.131,f===F?dark:milk);
   if(f===A){
    rail(f,a,.48,a,-2.18,grade,grade-.07,1);
    continue
   }
   if(f===C)continue;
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
   q(-2.515,-.58+1.62*i,grade+1.68,.077,1.6,.07,'#39434b');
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
  q(-1.66,0,grade+1.73,1.07,.78,.091,'#476787');
  label('入场须知',C.at(-1.66,.052),C.az,.94,.203,grade+1.942,'#eef6fa','#326087');
  for(let i=0;i<5;i++)q(-1.65,.054,grade+1.755-i*.069,.82,.018,.018,milk,bars)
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
}
