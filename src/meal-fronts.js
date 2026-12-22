import {wanRise,wanyou as w,wanPoint} from './activity.js';
import {fork,branch,frame,offset,span,grid,site} from './north-grid.js';
import {foodStairs,turnStair,escalator,fengDoor,serviceSide,serviceBridge,serviceAnnex} from './food-plan.js';
import {data} from './places.js';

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
// Facing the single café doorway, on the far side of the street. The
// loading platform and enclosed duct are below a continuous eave.
function serviceWing(k){
 const {draw,bars,stone,stainless,fine,glass,rod,rail,reveal,glowing,litPanes}=k;
 const f=serviceSide,q=draw(f),sand='#d4b881',sill='#887a62',greyBlue='#879da1';
 for(const x of [-21.7,-18.9,-16.12,-12.99,-9.44,-6.41,-3.31]){
   q(x,.52,6.895,.263,4.23,.388,'#dec393');
   if(x< -9.7)q(x,-.675,9.982,.316,1.083,.315,'#837e74',stainless)
 }
 for(const y of [5.75,7.35,8.59])q(-12.5,.464,y,21.37,.029,.06,'#aa956a',fine);
 q(-12.49,.827,9.05,21.54,.367,1.021,'#c9b185');
 q(-12.49,1.366,9.23,21.62,.121,.104,'#8c7857',bars);
 q(-12.492,.613,3.747,21.47,.797,.284,'#957446');
 for(let j=0;j<111;j++)q(-23.09+j*.193,.759,3.75,.043,.781,.062,'#b08955',fine);
 // Patterned kitchen windows, set back from the ribbed cladding.
 for(const [x,w] of [[-20.54,4.96],[-5.87,7.02]]){
   reveal(f,x,.536,w,1.097,1.984,glass,greyBlue,4,'#61635f');
   k.sheet(f,x,.607,1.142,w-.08,1.88,'#a5bdb4',.179);
   q(x,.564,1.079,w+.19,.071,.275,sill,stone)
 }
 q(-16.17,.856,1.624,3.62,3.19,.817,'#806a48');
 reveal(f,-16.17,1.298,3.14,.116,2.814,k.lobby,'#8fa6c3',2,'#d8d7c5');
 for(const s of [-1,1])q(-16.17+s*.106,1.378,1.387,.044,.288,.068,'#393b36',stainless);
 q(-8.227,1.136,.446,12.41,.809,2.13,'#aca595',stone);
 q(-8.227,1.13,.876,12.49,.101,2.26,'#d2c7ae',stone);
 q(-8.25,1.25,3.373,12.89,.199,2.537,'#ac996f');
 for(const x of [-14.49,-9.98,-5.5,-2]){
   q(x,2.162,2.104,.139,2.473,.149,'#d2cbb5');
   q(x,2.149,3.186,.236,.227,.231,sill)
 }
 for(const h of [1.067,1.362,1.656,1.943])q(-8.244,2.178,h,12.35,.043,.052,'#cbc9b6',stainless);
 for(let j=1;j<9;j++)q(-14.428+1.363*j,2.168,1.434,.052,1.087,.064,'#b8b8ad',stainless);
 q(-12.33,.996,6.551,1.775,5.756,1.149,'#53565a',glass);
 for(const x of [-13.25,-11.41])q(x,1.587,6.57,.098,5.815,.128,'#434747',bars);
 for(let j=0;j<=5;j++)q(-12.33,1.624,3.83+1.08*j,1.863,.069,.091,'#51504d',bars);
 k.sheet(f,-12.33,1.684,3.94,1.761,5.27,'#535c5c',.198);
 for(const x of [-13.44,-6.51])q(x,1.404,3.217,1.216,.069,.237,'#ffedc0',glowing);
 // Concrete access stair seen in profile over the loading ledge.
 for(let i=0;i<13;i++){
   const d=i*.323;
   q(-8.86+d,1.365,3.522+i*.153,.337,.476,1.632,'#ad9369');
   q(-8.86+d,2.124,3.92+i*.153,.337,.726,.166,sand)
 }
 rod(f,[-9.018,2.133,4.32],[-4.679,2.133,6.35],.068,silver,stainless);
 q(-9.946,1.36,3.504,1.91,.486,1.644,sand);
 q(-3.27,1.36,5.365,2.985,.473,1.65,sand);
 rail(f,-10.87,2.125,-9.016,2.125,3.75,3.75,.59,steel,.266);
 rail(f,-4.69,2.125,-1.91,2.125,5.58,5.58,.826,steel,.266);
 // Behind the dining room the service lane goes UNDER the stair bridge,
 // not through the rectangular utility block at the print shop.
 const annex=serviceAnnex,b=draw(annex);
 b(0,0,4.696,8.26,9.368,8.41,'#d7c18c');
 b(0,0,9.375,8.396,.246,8.56,'#cec5ae',stone);
 for(let i=1;i<6;i++)b(0,4.223,1.617*i,8.236,.025,.04,'#9d8c6a',fine);
 for(const x of [1.59,2.95]){
   b(x,4.521,1.91,1.14,.921,.657,'#88877d',stone);
   for(let y=0;y<6;y++)b(x,4.855,1.61+y*.111,.988,.046,.023,'#484b4a',fine)
 }
 const kitchen=grid(136.28,173.508,Math.PI),wall=draw(kitchen);
 reveal(kitchen,5.127,.114,4.365,1.236,2.455,litPanes,'#93a8a1',5,'#b8b5a4');
 wall(5.127,.225,3.058,4.444,.054,.112,'#716e5f',bars);
 for(const x of [3.9,5.127,6.357])wall(x,.198,3.385,.86,.078,.074,'#e9e8cb',glowing);
 for(const x of [-6.37,-3.06])for(const h of [.87,5.12])
   reveal(kitchen,x,.126,2.8,h,2.313,glass,'#697b7c',3);
 for(const x of [-7.89,-4.627,-1.41])wall(x,.186,4.54,.167,8.96,.171,'#b5b19e');
 for(const x of [-6.34,-3.01]){
   wall(x,.391,4.144,.998,.581,.527,'#c1bfb1',stone);
   for(let j=0;j<=3;j++)wall(x,.666,3.997+j*.086,.88,.032,.035,'#6d736e',fine)
 }
 const crossing=serviceBridge,p=draw(crossing);
 for(const [z,length,y] of [[.76,1.64,4.446],[6.077,1.752,5.821]]){
   p(0,z,y,2.702,.324,length,'#b9a57b',stone);
   for(const x of [-1.292,1.292])p(x,z,y+.423,.157,.824,length,'#ddc397')
 }
 for(let j=0;j<10;j++)p(0,1.752+j*.364,4.538+.14*j,2.487,.291,.374,'#b5986d',stone);
 for(const s of [-1,1]){
   const x=s*1.292;
   cheek(k,crossing,t=>[x,1.58+3.62*t,4.56+t*1.38],1,-.32,.695,sand);
   for(const z of [.327,6.497])p(x,z,7.354,.067,3.368,.064,'#646c69',bars);
   p(x,3.46,8.93,.067,.108,7.139,'#72777a',bars)
 }
 for(let i=0;i<8;i++)p(0,-.081+i*.976,8.957,3.863,.057,.063,'#646a72',bars);
 p(0,3.406,9.044,3.982,.08,7.167,'#408daf');
 p(.852,3.51,3.815,.153,.151,7.136,'#666c66',bars);
 const back=grid(157.316,170.106,Math.PI),r=draw(back);
 for(let i=-3;i<=3;i++){
   const x=i*3.659;
   for(const h of [.87,5.177]){
     reveal(back,x,.168,2.67,h,2.463,h<1&&i===3?litPanes:glass,'#5f7270',3);
     r(x,0,h-.401,3.615,.74,.48,'#c0ae89')
   }
   r(x+1.793,.065,4.426,.232,8.88,.281,'#cabc9f');
   if(i%2)r(x+.732,.392,4.217,1.073,.641,.55,'#9f9d94',stone)
 }
 r(0,.583,8.826,26.25,.18,1.95,'#beab86');
}

function block(k){
 const {draw,stone,bars,glass,litPanes,reveal}=k;
 const ring=data.buildings.find(b=>b.id==='A12').rings[0][0];
 const front=span(ring[1],ring[2]),q=draw(front);
 q(0,-21.352,4.624,front.len-.85,9.246,42.77,'#d6b879');
 for(const [u,v,w,d] of [[136.28,171.19,15.54,4.618],[178.58,171.22,15.95,4.636]]){
   const back=draw(grid(u,v));
   back(0,0,4.59,w,9.17,d,'#d1bd93');
   back(0,0,9.438,w+.286,.519,d+.304,'#c5b396')
 }
 const street=span(ring[0],ring[1]);
 draw(street)(0,-.806,4.588,street.len,9.158,2.02,'#c7a469');
 for(const f of [front,street]){
  const p=draw(f),side=f===street,L=f.len;
  p(0,.313,9.33,L+1.63,.33,2.11,'#ebd9a8');
  p(0,.881,8.985,L+1.52,.827,.311,'#e1be7b');
  p(0,.211,4.39,L+1.012,1.246,1.32,'#dcaf66');
  p(0,.134,.424,L-.076,.778,.627,'#857965',stone);
  const n=Math.round(L/3.675);
  for(let i=0;i<n;i++){
   const x=(i+.5)*L/n-L/2;
   const back=side&&i<9;
   if(back){
    p(x,.322,6.73,L/n-.04,3.56,.229,'#e4c994');
    p(x-L/(2*n),.52,6.69,.347,4.06,.33,'#ccaf7f');
    if(i>=6)reveal(f,x,.267,L/n-.128,1.24,1.673,glass,'#7e8d8f',2);
    p(x,.44,3.15,L/n,.41,.409,'#9e774a')
   }else{
    reveal(f,x,.29,L/n-.095,4.998,3.632,litPanes,i%2?'#58757b':'#637981',3,'#62675e');
    if(!side&&Math.abs(x+3.32)<3.32)continue;
    reveal(f,x,.29,L/n-.125,.763,3.02,litPanes,i%2?'#637b82':'#60777b',3,'#61675f');
    p(x,.405,2.975,L/n,.077,.128,'#777b71',bars)
   }
   if(back)continue;
   for(const h of [3.38,8.05]){
    for(const dir of [-1,1])p(x+dir*.791,.433,h,1.052,.093,.04,'#ede6c9',k.glowing);
    p(x,.405,h-.33,L/n,.066,.09,'#676f6a',bars)
   }
  }
 }
 // The wide shallow approach sits under the window wall, without a
 // second fictional entrance portico covering it.
 const door=fengDoor;
 draw(door)(0,.44,.198,17.7,.396,.881,grey,stone);
 for(let i=0;i<3;i++)draw(door)(0,1.07+.42*i,.066*(3-i),17.7+1.36*i,.132*(3-i),.436,grey,stone);
 k.reveal(door,0,.47,7.27,.39,3.37,k.lobby,'#46616a',6,'#bebfb1');
 for(let i=0;i<4;i++)draw(door)(-2.09+1.397*i,.585,1.625,.052,.828,.069,silver);
 q(0,-21.323,9.563,front.len+.29,.314,43.55,'#d3c8a8');
 k.hitBox('A12',front.at(0,-22.63),front.az,front.len,9.64,46.26,4.82);
 serviceWing(k)
}
export function mealFronts(k){block(k);sideFlights(k);yellow(k)}
