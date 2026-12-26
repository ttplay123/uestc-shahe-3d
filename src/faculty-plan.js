// Main building. Positions use the portico axis, not geographic north.
// M1 is the complete traverse from the library towards Teaching 2.
// M3/6/7/8 show the cross wings, M4/5/9 the two rear vestibules.
import {level,pi,quarter as Q,turns as pair} from './teaching-grid.js';

export const faculty=level('A51','主楼');
const {floor,wall,stair,item,door,post,seat}=faculty;
export const spine=-9.22,mainY=.9,mainTop=4.26;
const y=mainY,H=mainTop,low=.42;
export const wingInfo=[
 {s:-1,side:'图书馆',x:-57.71,backX:-59.27,z:-.88,back:-17.28,edge:108.68,rear:-55.55,end:9.27,north:-79.95},
 {s:1,side:'二教',x:58.03,backX:58.03,z:-1.13,back:-17.46,edge:109.03,rear:-61.91,end:8.81,north:-80.02}
];
const half=1.51,left=spine-half,right=spine+half;
const lounge=5.26;
const stepName='主楼 · 楼梯厅';
function tea(x,z,across,kind='shell'){
 item('tea',x,z,0,y,.66,.66,.72,{round:.33});
 for(const s of pair)seat(kind,x+(across?.876*s:0),z+(across?0:.876*s),across?-s*Q:s<0?0:pi,y,.577,.564,.45,.72)
}
function hall(){
 const name='中央大厅';
 floor(-11.88,-18.67,11.88,1.58,y,5.196,'honey',name);
 // Two openings inside ONE low segmental arch. The centre is stone.
 for(const s of pair){
   door('广场正门',s*2.125,1.58,0,2.015,y,'bronze',{leaf:.916,into:-1,group:'central'});
   wall(s*3.132,1.58,s*11.88,1.58,y,5.51,'ivory',.29);
   wall(s*11.88,1.58,s*11.88,right,y,5.29,'ivory',.241);
   wall(s*11.88,left,s*11.88,-18.67,y,5.29,'ivory',.241);
   door('一楼长廊',s*11.878,spine,-s*Q,2.589,y,'granite',{leaf:1.03,into:1,internal:true});
   for(const sign of pair)wall(s*11.88,spine+sign*1.292,s*11.88,spine+sign*half,y,5.255,'black',.3);
   for(const x of [2.68,8.015])for(const z of [-6.24,-11.28])
     item('octagon',x*s,z,0,y,1.029,1.029,4.202,{round:.57});
   // The great stone flights are visible but the upper floors are not open.
   item('greatFlight',s*5.824,-15.618,pi,y,3.193,6.976,4.09);
   item('blueVase',s*3.337,-16.615,0,y,.714,.714,2.88,{round:.38});
   for(const z of [-4.866,-2.059]){
     const x=s*9.77;
     item('shortTable',x,z,0,y,.569,.896,.429);
     for(const d of pair)seat('tub',x+d*.984,z,-d*Q,y,.79,.794,.438)
   }
   item('screen',s*11.523,-3.5,-s*Q,y,3.595,.071,1.77,{decor:true})
 }
 wall(-1.117,1.58,1.117,1.58,y,5.47,'ivory',.296);
 wall(-11.88,-18.67,11.88,-18.67,y,5.11,'ivory',.213);
 item('diorama',0,-14.237,0,y,5.88,2.66,.839);
 item('motto',0,-17.77,0,y,8.45,1.013,3.668);
 for(let i=0;i<5;i++){
   item('kiosk',-11.255,-12.351-1.156*i,Q,y,.785,.838,1.972,{variant:i})
 }
 item('directory',11.298,-13.69,-Q,y,1.279,.571,2.182);
 item('bin',11.047,-14.99,-Q,y,.497,.514,.717);
}
hall();
// Never mirror the whole street. The lift always faces the front
// square. The approach to the east lift is noticeably wider and pale.
function spineDoors(s,x,X,off,pale){
 const n=Math.max(1,Math.floor((X-x)/4.427)),run=(X-x)/n;
 for(const side of pair){
   for(let i=0;i<n;i++){
     const u=s*(x+run*(i+(side===1?.364:.597)));
     item('office',u,spine+side*(half-.119),side>0?pi:0,y,1.017,.077,2.226,
        {decor:true,variant:off+i*2+(side>0?1:0),pale});
     if((!pale&&s===1&&side===1)||i%3===1){
       const show=s===1&&side===1&&!pale;
       for(const [j,t] of (show?[i===0?.132:.077,.635,.868]:[side===1?.748:.266]).entries()){
         item('picture',s*(x+run*(i+t)),spine+side*(half-.123),side>0?pi:0,y,show?.849:1.126,.052,1.193,
          {decor:true,variant:show?(3*i+j)%7:off+i,cartoon:show})
       }
     }
   }
 }
}
function sideHall({x,s,side,z,back,backX}){
 const name=side+'侧楼梯厅',l=x-lounge,r=x+lounge;
 const split=back+2.51,toe=left-1.37,foot=toe-1.087;
 floor(l,toe,r,z,y,4.517,'greyStone',name);
 floor(l,back,r,split,low,3.951,'graphite',name+' · 梯后');
 for(const d of pair){
   const v=x+d*3.654;
   floor(v-1.606,split,v+1.606,foot,low,4.262,'graphite',name+' · 后厅');
   stair(v,foot,v,toe,3.212,low,y,3,4.311,'greyStone',stepName);
   const a=x+d*lounge;
   wall(a,back,a,left,low,4.47,'greyWall',.221);
   wall(a,right,a,z,y,4.547,'greyWall',.221);
   wall(x+d*1.32,z,a,z,y,4.46,'greyWall',.24);
   wall(x+d*2.046,split,x+d*2.046,toe+.023,low,1.915,'black',.097);
   tea(x+d*3.967,-5.951,false)
 }
 item('sideFlight',x,(split+toe)/2,pi,y,4.073,toe-split,2.09);
 wall(x-2.046,split,x+2.046,split,low,2.931,'greyWall',.12);
 door(side+'侧小门',x,z,0,2.64,y,'brass',{leaf:1.144});
 floor(x-3.363,z,x+3.363,z+3.616,y,3.72,'porch',name,{outside:true});
 stair(x,z+5.842,x,z+3.616,6.726,0,y,6,Infinity,'porch',name,{outside:true});
 for(const d of pair)post(x+d*2.73,z+3.23,.335);
 // From the hall looking into the garden: the LEFT bay is open
 // at both addresses. The other door remains visible beside it.
 const gap=backX-1.397;
 wall(l,back,gap-1.104,back,low,4.307,'greyWall',.221);
 wall(gap+1.104,back,r,back,low,4.307,'greyWall',.221);
 door(side+'侧后花园门',gap,back,pi,2.208,low,'white',{leaf:.996,group:'garden'});
 item('shutRear',backX+1.397,back,pi,low,2.21,.315,2.611,{decor:true});
 floor(backX-3.135,back-.99,backX+3.135,back,low,Infinity,'porch',name+' · 后门',{outside:true});
 stair(backX,back-2.064,backX,back-.99,6.27,0,low,3,Infinity,'porch',name+' · 后门',{outside:true});
 if(s===1){
   for(let i=0;i<3;i++)seat('ruby',x+1.872+i*.627,z-.641,pi,y,.598,.585,.439);
   item('alliance',x+2.54,z-.137,pi,y,1.684,.067,.993,{decor:true});
   tea(x-3.146,z-1.012,true)
 }else{
   for(const d of pair)tea(x+d*3.22,z-1.096,true)
 }
 for(const d of pair)item('bin',x+d*4.827,right+.45,0,y,.449,.381,.682)
}
function longWing(w){
 const {s,x,side}=w;
 const l=Math.abs(x)-lounge,r=Math.abs(x)+lounge;
 const name='一楼长廊 · '+side+'侧';
 function stretch(a,b,mat,cap=H,wide=half){
   floor(s*a,spine-wide,s*b,spine+wide,y,cap,mat,name);
   for(const k of pair)wall(s*a,spine+wide*k,s*b,spine+wide*k,y,cap,k===1||a!==85.156?'paint':'lift',.183,{pale:mat==='pale'})
 }
 stretch(11.88,l,'greyStone');
 stretch(r,85.156,'greyStone');
 stretch(85.156,90.559,'pale',H,1.889);
 stretch(90.559,97.624,'pale');
 for(const k of pair)for(const a of [85.156,90.559]){
   wall(a*s,spine+half*k,a*s,spine+1.889*k,y,H,'paint',.154)
 }
 item('lift',s*87.922,spine-1.676,0,y,3.789,.218,2.697);
 spineDoors(s,11.88,l,s>0?47:1);
 spineDoors(s,r,85.156,s>0?71:20);
 spineDoors(s,90.559,97.624,s>0?82:34,true);
 sideHall(w)
}
function crossWing(w){
 const {s,side,edge,north,rear,end}=w,x=s*99.23,far=s*edge;
 const inner=s*97.624,outer=s*100.836;
 const name=side+'侧短廊';
 floor(inner,north,outer,end,y,H,'pale',name);
 wall(inner,north,inner,left,y,H);
 wall(inner,right,inner,end,y,H);
 wall(outer,north,outer,rear-3.12,y,H);
 wall(outer,rear+1.52,outer,left,y,H);
 wall(outer,spine+3.217,outer,end,y,H);
 for(const z of [north,end])wall(inner,z,outer,z,y,H,'window',.198);
 for(const [i,z] of [spine,rear].entries()){
   const toward=i?-1:1,top=s*103.742,base=s*104.831,bay=z+2.268*toward;
   const t=z-1.51,b=z+1.51;
   const hall=side+'侧'+(i?'后':'前')+'厅';
   floor(outer,t,top,b,y,H,'pale',hall);
   stair(base,z,top,z,3.02,low,y,3,H,'graphite',hall);
   floor(base,t,far,b,low,3.798,'graphite',hall);
   // The upper and lower runs lie side by side. Upstairs is outside
   // this pass. The white outward-opening door is at the low end.
   const zz=toward>0?b:t,other=toward>0?t:b;
   const last=bay+1.02*toward;
   wall(outer,other,far,other,low,H,'paint');
   wall(top,zz,far,zz,low,H,'paint');
   wall(outer,last,far,last,y,H,'paint');
   floor(outer,zz,s*101.48,last,y,H,'pale',hall);
   wall(far,zz,far,last,low,H,'paint');
   for(const k of pair)wall(far,z+1.05*k,far,z+1.51*k,low,H,'paint',.29);
   item('endFlight',s*(edge+101.42)/2,bay,s*Q,y,1.788,edge-101.42,3.3);
   door(hall,far,z,s*Q,2.10,low,'white',{group:'end',leaf:.957});
   floor(far,z-1.925,far+s*1.13,z+1.925,low,Infinity,'porch',hall,{outside:true});
   stair(far+s*2.189,z,far+s*1.13,z,3.85,0,low,3,Infinity,'porch',hall,{outside:true});
   if(i||s===-1)item('cases',s*(edge-1.784),z+.944*toward,0,low,1.28,.591,.987)
 }
 for(const [k,v] of pair.entries()){
   const X=x+v*1.483,a=-v*Q;
   for(const [j,[lo,hi]] of [[north+.135,rear-3.38],[rear+1.67,left-.08],[spine+3.491,end]].entries()){
     const n=Math.max(1,Math.round((hi-lo)/4.81));
     for(let i=0;i<n;i++){
       const z=lo+(hi-lo)*(i+(k?.58:.39))/n;
       item('office',X,z,a,y,1.071,.056,2.21,{variant:100+i+j*13+k*41,pale:true,decor:true,couplet:s<0&&j===1&&k&&i===n-2});
       if(i%4===1&&k===0)item('fire',X,z+1.591,a,y,.766,.158,1.32,{decor:true})
     }
   }
 }
}
for(const w of wingInfo){longWing(w);crossWing(w)}
