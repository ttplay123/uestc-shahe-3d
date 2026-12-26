import {wanRise,wanyou as w,wanPoint} from './activity.js';
import {fork,branch,frame} from './north-grid.js';
import {foodStairs,turnStair} from './food-plan.js';

const honey='#dfb064',cream='#e5c690',ochre='#c99952',steel='#a5a7a2',grey='#94938b',silver='#d3d2bf';
// An oblique tread is a quadrilateral between consecutive centreline
// samples. Its side faces follow exactly the same curve as the collision.
function tread(k,f,x,X,z,Z,half,h,depth,color){
 const p=(u,v,y)=>k.pt(f.at(u,v),y);
 const a=(s,y)=>p(x+s*half,z,y),b=(s,y)=>p(X+s*half,Z,y);
 k.quad(a(-1,h),a(1,h),b(1,h),b(-1,h),color);
 for(const fn of [a,b])k.quad(fn(-1,h),fn(1,h),fn(1,h-depth),fn(-1,h-depth),'#878178');
 for(const s of [-1,1])k.quad(a(s,h),b(s,h),b(s,h-depth),a(s,h-depth),'#aca599');
 k.quad(a(-1,h-depth),a(1,h-depth),b(1,h-depth),b(-1,h-depth),'#bbb6ac')
}
function cheek(k,f,at,n,lo,hi,color,base=.88){
 for(let i=0;i<n;i++){
  const a=at(i/n),b=at((i+1)/n);
  // The cheek end covers part of the first and last risers. Carry it
  // past both vertical faces, including the flared foot of the Y.
  const overhang=.016*Math.sign(b[1]-a[1]);
  if(!i)a[1]-=overhang;
  if(i===n-1)b[1]+=overhang;
  const p=(v,dx,dy)=>k.pt(f.at(v[0]+dx,v[1]),Math.max(.04,v[2]+dy));
  for(const s of [-.106,.106])k.quad(p(a,s,lo),p(b,s,lo),p(b,s,hi),p(a,s,hi),color);
  k.quad(p(a,-.106,hi),p(b,-.106,hi),p(b,.106,hi),p(a,.106,hi),cream);
  k.quad(p(a,-.106,lo),p(b,-.106,lo),p(b,.106,lo),p(a,.106,lo),ochre);
  for(const v of i===0?[a]:i===n-1?[b]:[])k.quad(p(v,-.106,hi),p(v,.106,hi),p(v,.106,lo),p(v,-.106,lo),color);
  const crown=([x,z,h])=>[x,z,h+hi+.036];
  k.rod(f,crown(a),crown(b),.069,silver,k.stainless)
 }
}
function yellow(k){
 const f=frame(w.origin,w.az),q=k.draw(f);
 const {merge,split,end,mid,half,lowerSteps,upperSteps}=fork;
 const {top,rise,width}=w;
 q(0,top/2,rise-.205,width,.41,top,honey);
 q(0,(merge+split)/2,mid-.2195,5.951,.439,split-merge,grey,k.stone);
 q(0,(merge+split)/2,(mid-.439)/2,.96,mid-.439,1.64,'#d0cbb9');
 for(const s of [-1,1]){
  for(let i=0;i<lowerSteps;i++){
   const z=split+i*(end-split)/lowerSteps,Z=split+(i+1)*(end-split)/lowerSteps;
   tread(k,f,s*branch(z),s*branch(Z),z,Z,half,wanRise(z),.362,grey);
   q(s*branch(z+.05),z+.046,wanRise(z)+.005,2*half-.168,.009,.038,'#6a6a62',k.fine)
  }
  for(const side of [-1,1])cheek(k,f,t=>{
   const v=split+t*(end-split);return [s*branch(v)+side*half,v,wanRise(v)]
  },24,-.43,.938,honey);
  cheek(k,f,t=>[s*width/2,top+t*(merge-top),wanRise(top+t*(merge-top))],2,-.528,.947,honey);
  q(s*width/2,top/2,rise+.211,.218,1.473,top,honey);
  q(s*3.08,(merge+split)/2,mid+.272,.209,1.422,split-merge,honey);
  q(s*2.54,merge,mid+.282,1.079,1.33,.183,honey);
  q(s*1.744,.24,rise+1.5,.49,3.03,.47,honey);
  q(s*.725,.26,rise+1.32,1.43,2.65,.15,'#374d56',k.lobby);
  for(const i of [0,1])q(s*(.044+1.38*i),.39,rise+1.32,.08,2.67,.08,steel);
  q(s*.189,.44,rise+1.24,.048,.64,.07,silver)
 }
 for(let i=0;i<upperSteps;i++){
  const step=(merge-top)/upperSteps,z=top+i*step,h=wanRise(z);
  q(0,z+step/2,h-.195,width,.39,step,grey,k.stone);
  q(0,z+step*.8,h+.005,width-.176,.009,.028,'#696659',k.fine)
 }
 q(0,.306,rise+2.98,3.2,.677,.37,'#6f4432');
 k.label('万友餐厅',wanPoint(0,.52),w.az,2.61,.529,rise+2.98,'#f4d496',null,'kai','L13');
 q(0,.41,rise+3.42,4.52,.19,1.31,silver);
 k.hitBox('L13',wanPoint(0,split*.5),w.az,width+.39,rise+.98,split,rise/2+.49)
}
function sideFlights(k){
 const {draw,pt,quad,rod,stainless,stone}=k;
 for(const {f,width,a,b,end,steps,rise} of foodStairs){
  const q=draw(f),turn=f===turnStair,step=(b-a)/steps;
  for(const s of turn?[-1,1]:[0]){
   const x=s*width/2,l=s===0?width:width*.5;
   const at=z=>rise*(s<0?(z-a)/(b-a):1-(z-a)/(b-a)+(s===1?1:0));
   for(let i=0;i<steps;i++){
    const z=a+step*(i+.5),h=at(z)+rise/(2*steps);
    q(x,z,h-.172,l*2,.344,step,turn?'#b9ad9b':'#606965',stone);
    q(x,z,h+.003,l*2-.15,.009,.028,turn?'#8b887e':'#d5b552',k.fine)
   }
   for(const side of [-1,1]){
    if(s===1&&side===-1)continue;
    cheek(k,f,t=>[x+l*side,a+t*(b-a),at(a+t*(b-a))],2,-.442,.886,turn?ochre:'#d2bb86')
   }
   q(x,a/2,at(a)-.166,l*2,.332,a,turn?ochre:'#beb186');
   if(s>=0)q(x+l,a/2,at(a)+.42,.151,.892,a,turn?ochre:honey)
  }
  if(turn){
   q(0,(b+end)/2,rise-.237,2*width,.474,end-b,ochre);
   q(0,end,rise+.327,2*width,.122+1.13,.18,ochre);
   for(const s of [-1,1])q(s*width,(b+end)/2,rise+.245,.195,1.317,end-b,ochre);
   q(0,(b+end)/2,(rise-.474)/2,.74,rise-.474,.73,'#ddd6c2');
   q(-width*.512,a/2,.056,width,.112,a,grey);
   q(0,a/2,rise+.316,.152,2*rise+.94,a,honey);
   k.reveal(f,width/2,.22,2.21,4.76,2.62,k.glass,'#526773',2);
   for(const s of [-1,1])q(s*1.16,b+.19,1.245,.181,2.431,.184,cream)
  }else{
   q(0,(b+end)/2,.066,width*2,.132,end-b,grey);
   for(const s of [-1,1]){
    q(s*width,(b+end)/2,.522,.18,1.043,end-b,cream);
    q(s*width,a/2,rise/2,.192,rise+1.72,a,cream)
   }
   k.reveal(f,0,.136,2.76,rise,2.56,k.glass,'#5c747e',2);
   q(0,a/2,rise-.423,2*width,.182,a,'#a08d65');
   for(const [l,r,H,J,n] of [[0,a,rise,rise,1],[a,b,rise,0,7],[b,end,0,0,2]]){
    const crown=(i,x)=>[x*Math.cos(Math.PI*i/14),x*.336*Math.sin(Math.PI*i/14)];
    const arc=(i,z,y)=>{
     const [x,h]=crown(i,width+.06);return [x,z,h+2.313+y]
    };
    for(let i=0;i<14;i++){
     const p=(j,z,y)=>{const [x,v,h]=arc(j,z,y);return pt(f.at(x,v),h)};
     quad(p(i,l,H),p(i+1,l,H),p(i+1,r,J),p(i,r,J),i%2?'#3f839e':'#4089a7');
     for(let k=0;k<=n;k++){
      const z=l+(r-l)*k/n,y=H+(J-H)*k/n;
      rod(f,arc(i,z,y),arc(i+1,z,y),.047,silver,stainless)
     }
    }
    for(const s of [-1,1]){
     const u=width*s;
     quad(pt(f.at(u,l),H+.86),pt(f.at(u,l),H+2.333),pt(f.at(u,r),J+2.333),pt(f.at(u,r),J+.86),'#c7b480');
     rod(f,[u,l,H+2.32],[u,r,J+2.32],.067,steel,stainless)
    }
   }
  }
 }
}
export function mealFronts(k){sideFlights(k);yellow(k)}
