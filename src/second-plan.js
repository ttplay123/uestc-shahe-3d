// The 45 degree entrance faces straight through the court. Two short
// angled halls join the orthogonal classroom wings. Units here match
// plate 04's grid (origin 144,-47 in the main building frame).
import {level,pi,quarter as Q,turns,shift} from './teaching-grid.js';

export const second=level('A47','二教');
export const southDoorAngle=-pi/4;
export const bPoint=(x,z)=>[x+144,z-47];
export const bHall=(u,d)=>shift(159.54,1.35,southDoorAngle,u,-d);
export const Bfloor=.326,courtY=.086,galleryY=.764;
const y=Bfloor,h=galleryY,C=courtY,H=4.177,top=4.357;
const f=second,A=southDoorAngle;
const P=(u,d)=>{const [x,z]=bHall(u,d);return [x-144,z+47]};
const e='正门大厅',yard='露天天井',side='沿窗支廊',cl='教室外廊',t='白色走廊';
const area=(l,a,r,b,Y,cap,mat,name,kw)=>f.floor(...bPoint(l,a),...bPoint(r,b),Y,cap,mat,name,kw);
const slab=(p,Y,cap,mat,name,kw)=>f.slab(p.map(a=>bPoint(...a)),Y,cap,mat,name,kw);
const edge=(p,k='paint',B=y,U=H,d=.192)=>f.chain(p.map(a=>bPoint(...a)),B,U,k,d);
const item=(kind,x,z,...rest)=>f.item(kind,...bPoint(x,z),...rest);
const trim=(kind,x,z,a,b,w,d,h,variant=0)=>item(kind,x,z,a,b,w,d,h,{variant,decor:true});
const white=(l,a,r,b,name=t)=>area(l,a,r,b,y,H,'chalk',name);
const ramp=(x,z,X,Z,w,Y=0)=>f.stair(...bPoint(x,z),...bPoint(X,Z),w,.052,y,0,4.008,'porch',Y?'一教侧通道':'主楼侧通道',{ramp:true});
const arc='二教 · 角门';
const left='主楼侧通道',right='一教侧通道';
const dist=20.25,W=7.22;
// Entrance apron and blue waist-band glazing, B1 00:00 and 01:48.
f.stair(...bHall(0,-2.668),...bHall(0,0),11.49,.052,y,0,4.613,'porch',arc,{outside:true,ramp:true});
f.door('玻璃正门',...bHall(0,0),A,6.341,y,'blue',{bays:3,leaf:1.018,into:-1});
slab([P(-W,0),P(W,0),P(W,dist),P(-W,dist)],y,4.336,'pearl',e,{turn:A});
for(const s of turns){
 // B1 01:48. The sidelights sit between two dressed piers,
 // clear of the 45° junction with the street-facing windows.
 edge([P(s*3.17,0),P(s*3.95,0)],'granite',y,4.693,.281);
 edge([P(s*3.95,0),P(s*5.314,0)],'entryGlass',y,4.693,.312);
 edge([P(s*5.314,0),P(s*W,0)],'granite',y,4.693,.283);
 edge([P(s*W,0),P(s*W,9.32)],'granite',y,4.447,.22);
 edge([P(s*W,12.85),P(s*W,dist)],'granite',y,4.45,.217);
 f.door(t,...bHall(s*W,11.085),A+s*Q,3.53,y,'dark',{leaf:0,internal:true});
 for(const d of [3.614,16.72])f.item('square',...bHall(4.727*s,d),A,y,.962,.962,4.186,{grey:true});
 f.wall(...bHall(4.081*s,dist),...bHall(W*s,dist),y,4.507,'entryGlass',.274)
}
f.item('goldWall',...bHall(7.023,4.533),A-Q,y,6.776,.068,.76,{decor:true});
f.item('lectern',...bHall(6.383,2.334),A-Q,y,1.395,.632,1.156);
f.item('standee',...bHall(6.432,4.189),A-Q,y,.965,.429,2.066);
f.item('kiosk',...bHall(-6.528,18.789),A+Q,y,1.139,.792,1.968,{variant:0});
for(const [s,d] of [[-1,4.332],[-1,7.296],[1,14.82],[-1,14.618]]){
 const x=s*6.219;
 f.item('tea',...bHall(x,d),A,y,.569,.55,.729,{round:.29});
 for(const dir of turns)f.seat('shell',...bHall(x,d+dir*.794),A+(dir>0?0:pi),y,.57,.556,.447,.729)
}
f.stair(...bHall(0,dist+.874),...bHall(0,dist),8.162,C,y,2,4.456,'greyStone',yard);

// West T. Walk straight through the opened fire door on return. The
// stair room is recessed behind two short returns, not an exit.
slab([[13.85,23.65],[17.15,23.65],[17.15,31.787],P(-W,12.85),P(-W,9.32),[13.85,33.48]],y,H,'chalk',t);
white(.045,27.3,13.85,30.6,side);
edge([[.045,27.3],[13.85,27.3],[13.85,23.65]]);
edge([[.045,30.6],[13.85,30.6],[13.85,33.48],P(-W,9.32)]);
edge([[17.15,23.65],[17.15,27.441]]);
edge([[17.15,30.081],[17.15,31.787],P(-W,12.85)]);
edge([[.045,27.3],[.045,30.6]],'window');
for(const [x,z,a] of [[4.3,27.414,0],[7.45,30.489,pi],[11.211,30.489,pi],[17.037,25.55,-Q]])trim('utility',x,z,a,y,1.122,.073,2.175);
item('recess',19.008,28.761,Q,y,2.64,3.716,2.046);
f.door('防火门',...bPoint(15.5,23.65),pi,3.3,y,'fire',{internal:true,leaf:1.28});
trim('fire',14.18,23.473,pi,y,.558,.18,.631);
// South T and black lift opposite the entrance to the stair.
slab([P(W,9.32),[30.321,49.95],[40.32,49.95],[40.32,46.39],[31.753,46.39],P(W,12.85)],y,H,'chalk',t);
white(33.4,49.95,36.7,63.718,side);
edge([P(W,12.85),[31.753,46.39],[33.723,46.39]]);
edge([[36.403,46.39],[40.32,46.39]]);
edge([P(W,9.32),[30.321,49.95],[33.4,49.95],[33.4,63.718]]);
edge([[36.7,63.718],[36.7,49.95],[40.32,49.95]]);
edge([[33.4,63.718],[36.7,63.718]],'window');
item('lift',31.811,49.786,pi,y,2.156,.216,2.633);
for(const [x,z,a] of [[33.511,54.846,Q],[36.577,59.545,-Q],[36.583,51.094,-Q]])trim('utility',x,z,a,y,1.165,.078,2.176);
item('recess',35.063,44.622,pi,y,2.68,3.536,1.972);
f.door('防火门',...bPoint(40.32,48.17),Q,3.56,y,'fire',{internal:true,leaf:1.359});

// Recessed colonnades. The mapped inner points and columns are kept.
// Open end to end, with a rolled shutter above instead of a window.
ramp(.21,21.09,9.23,21.09,5.34);
ramp(42.45,63.7,42.45,54.84,6.82,1);
f.door(left,...bPoint(9.23,21.09),-Q,4.68,y,'roll',{leaf:0});
f.door(right,...bPoint(42.45,54.84),0,6.084,y,'roll',{leaf:0});
for(const s of turns){
 for(const d of [2.72,8.62])f.collision(...bPoint(9.23-d,21.09+s*2.44),.57,.46);
 for(const d of [2.72,8.46])f.collision(...bPoint(42.45+s*3.18,54.84+d),.46,.57);
 edge([[.21,21.09+2.67*s],[9.23,21.09+2.67*s]],'clear',0,4.042,.218);
 edge([[42.45+3.41*s,54.84],[42.45+3.41*s,63.7]],'clear',0,4.042,.219)
}
// West and south landing corners. The low curved seats turn into the
// court. A two-riser change is visible from the west corner at 01:19.
white(9.23,18.42,19.74,23.65,left);
white(10.25,13.5,19.74,18.42,left);
white(14.5,.091,17.45,13.5,side);
edge([[9.23,18.42],[10.25,18.42],[10.25,13.5],[14.5,13.5],[14.5,.091]]);
edge([[17.45,.091],[17.45,13.5],[50.5,13.5],[50.5,46.7]]);
edge([[14.5,.091],[17.45,.091]],'window');
edge([[9.23,23.76],[13.85,23.76],[13.85,23.65]]);
edge([[17.15,23.65],[19.74,23.65],[19.74,23.912]]);
for(const [x,z,a] of [[17.33,8.3,-Q],[14.615,4.5,Q],[49.936,51.889,pi]])trim('classroom',x,z,a,y,1.419,.087,2.244);
white(38.929,43.1,50.5,46.39,right);
white(40.32,46.39,50.5,52,right);
white(39.04,52,45.86,54.84,right);
white(39.04,49.95,40.32,52,right);
white(50.5,46.7,63.552,49.7,side);
edge([[50.5,46.7],[63.552,46.7]]);
edge([[63.552,49.7],[50.5,49.7],[50.5,52],[45.86,52],[45.86,54.84]]);
edge([[63.552,46.7],[63.552,49.7]],'window');
edge([[39.04,54.84],[39.04,49.95]]);
edge([[40.32,46.39],[38.929,46.39],[38.929,43.1]]);
for(const [x,z,a] of [[54,46.812,0],[59,49.586,pi]])trim('classroom',x,z,a,y,1.445,.081,2.234);

// Classroom galleries, including FOUR separate three-riser changes.
// No hidden ramps across classroom doorways.
white(19.74,13.5,22.376,18.42,cl);
white(41.604,13.5,50.5,18.42,cl);
white(45.43,18.42,50.5,22.46,cl);
white(45.43,41.32,50.5,43.1,cl);
for(const [x,z,X,Z,w] of [[22.376,15.96,24.12,15.96,4.92],[41.604,15.96,39.86,15.96,4.92],
 [47.965,22.46,47.965,24.2,5.07],[47.965,41.32,47.965,39.58,5.07]])
 f.stair(...bPoint(x,z),...bPoint(X,Z),w,y,h,3,top,'chalk',cl);
area(24.12,13.5,39.86,18.42,h,top,'chalk',cl);
area(45.43,24.2,50.5,39.58,h,top,'chalk',cl);
for(const [i,x] of [21.02,31.041,37.343,44.384].entries())trim('classroom',x,13.611,0,i===1||i===2?h:y,1.654,.102,2.384,i+1);
for(const [i,z] of [16.129,26.792,32.419,42.606].entries())trim('classroom',50.392,z,-Q,i===1||i===2?h:y,1.625,.092,2.364,i+5);
for(const x of [26.355,33.832,38.992])trim('classlight',x,13.612,0,h,x>37?1.36:3.574,.11,1.786);
for(const z of [19.54,29.667,36.302])trim('classlight',50.391,z,-Q,z>24?h:y,3.259,.116,1.758);
for(const [x,z,a] of [[49.94,48.58,-Q],[37.714,46.565,0],[13.498,26.943,pi],[16.246,13.767,0]])trim('fire',x,z,a,y,.762,.152,1.185);
for(const [x,z] of [[44.393,44.251],[45.957,25.581],[22.524,17.838],[41.512,17.885],[18.498,23.111]])item('steelBin',x,z,0,y,.444,.444,.712,{round:.232});
item('caution',44.542,45.004,0,y,.369,.41,.651);

// The back of the diagonal bay and both short infills, bounded by
// white columns and a low dark cap rather than solid concrete walls.
const endL=[19.74,23.912],endR=[38.929,43.1];
edge([P(-W,dist),endL], 'granite',y,4.916,.241);
edge([P(W,dist),endR], 'granite',y,4.917,.241);
const cutL=P(-4.081,dist),cutR=P(4.081,dist);
slab([endL,[19.74,23.644],[20.61,23.644],[20.61,20.992],[19.74,20.992],[19.74,18.42],
 [41.535,18.42],[41.535,19.281],[45.425,19.281],[45.425,18.42],[45.43,18.42],
 [45.43,19.8135],[44.565,19.8135],[44.565,22.4865],[45.43,22.4865],[45.43,43.1],
 [42.747,43.1],[42.747,42.236],[39.317,42.236],[39.317,43.1],endR,P(W,dist),cutR,P(4.081,dist+.874),P(-4.081,dist+.874),cutL,P(-W,dist)],C,Infinity,'yard',yard);
f.stair(...bPoint(20.61,22.318),...bPoint(19.74,22.318),2.652,C,y,2,Infinity,'chalk',yard);
f.stair(...bPoint(41.032,42.236),...bPoint(41.032,43.1),3.43,C,y,2,Infinity,'chalk',yard);
f.stair(...bPoint(43.48,19.281),...bPoint(43.48,18.42),3.89,C,y,2,Infinity,'chalk',yard);
f.stair(...bPoint(44.565,21.15),...bPoint(45.43,21.15),2.673,C,y,2,Infinity,'chalk',yard);
edge([[21.84,18.42],[41.563,18.42]],'coping',C,1.285,.401);
edge([[45.43,22.515],[45.43,41.195]],'coping',C,1.283,.409);
for(const [x,z] of [[21.83,18.17],[27.43,18.17],[33.1,18.17],[39.15,18.17],[45.6,24.92],[45.6,30.82],
 [45.6,36.8],[45.6,41.4],[19.9,23.7],[39.5,43.28],[45.566,18.263]]){
 item('courtPost',x,z,0,C,.884,.882,12.336)
}
for(const [x,z,a] of [[21.93,20.61,pi],[43.332,40.776,0]]){
 for(let j=0;j<9;j++){
   const b=a+(j+.5)*Q/9;
   const u=x+Math.sin(b)*2.178,v=z+Math.cos(b)*2.178;
   item('arcStone',u,v,b,C,.397,.579,.711)
 }
}
item('yardStair',41.53,22.321,A,C,4.217,6.747,12.361);
for(const [x,z] of [[24.55,21.58],[30.15,21.58],[42.36,31.67],[42.36,37.25]]){
 item('patioTable',x,z,0,C,.991,.991,.755);
 for(let k=0;k<4;k++){
   const a=Q*k;
   f.seat('patio',...shift(...bPoint(x,z),a,0,-1.126),a,C,.563,.612,.473,.755)
 }
}
