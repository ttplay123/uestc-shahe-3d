import {gymFace,sideGate} from './west-layout.js';
import {gymSides,gymFlights,rearGym,gymRise,smallDoor,sideReaders} from './gym-plan.js';
import {offset,span} from './north-grid.js';

const trim='#c4c9c6',shell='#dddeda',steel='#353d41',ice='#98bec8',blue='#1b4079';
const signs=[-1,1];
function stair(k,l){
 const {f,edge,width,s,length,end,mid,landing,top,x,level,breaks}=l;
 const {draw,incline,rod,stone,stainless,fine,clear,glass}=k;
 const q=draw(f),inner=edge-width;
 // The 15 + 12 steps share a rest with a level handrail and level nosing.
 for(const [lo,hi,m,n] of breaks){
   const first=x(lo),last=x(hi),a=Math.min(first,last),b=Math.max(first,last);
   const h=(first<last?m:n)*.16,H=(first<last?n:m)*.16;
   // The slab supports the treads. It cannot peek above the nosings,
   // and the level rest has a single exposed top and front edge.
   const inset=m===n?.182:.014;
   incline(f,a,b,mid,h-inset-.178,H-inset-.178,.356,width-.22,'#9ca19b',stone);
   for(let j=0;j<Math.max(n-m,1);j++){
     const d=(hi-lo)/Math.max(n-m,1),u=x(lo+d*(j+.5)),y=(n===m?m:m+j+1)*.16;
     q(u,mid,y-.091,d,.182,width-.14,j%3?'#b6b8b4':'#babbb7',stone);
     q(u-Math.sign(last-first)*(.5*d-.049),mid,y+.003,.041,.006,width-.27,'#747771',fine)
   }
   for(const v of [inner,edge]){
     incline(f,a,b,v,h-.187,H-.187,1.187,.181,shell,stone);
     incline(f,a,b,v,h+.696,H+.696,.596,.038,ice,clear);
     rod(f,[a,v,h+1.02],[b,v,H+1.02],.062,steel,stainless);
     const count=Math.ceil((hi-lo)/1.44);
     for(let i=0;i<count;i++){
       const u=lo+i*(hi-lo)/count;
       q(x(u),v,level(u)+.702,.044,.635,.06,steel)
     }
   }
 }
 const h=gymRise,dx=Math.abs(end-top);
 q(landing,edge*.5,h-.436,dx, .872,edge,shell,stone);
 q(landing,edge*.5,h-.014,dx-.1,.036,edge-.112,'#a0a4a1',stone);
 for(const [u,v,U,V] of [[s*top,edge,s*end,edge],[s*end,edge,s*end,.74],[s*top,inner,s*top,.74]]){
   const w=span(f.at(u,v),f.at(U,V)),b=draw(w);
   b(0,0,h+.506,w.len,.96,.04,ice,clear);
   b(0,0,h+.173,w.len,.346,.18,shell,stone);
   b(0,0,h+1.013,w.len+.035,.07,.073,steel);
   const count=Math.ceil(w.len/1.27);
   for(let i=0;i<=count;i++)b((i/count-.5)*w.len,0,h+.646,.049,.733,.054,steel)
 }
 for(const z of [1.49,edge-.722])for(const a of [-1,1])q(landing+a*(dx/2-.6),z,1.737,.433,3.476,.54,'#c5c9c2',stone);
 for(let i=0;i<=12;i++)q(landing-dx/2+i*dx/12,edge-.872,1.206,.05,2.34,.057,steel,fine);
 for(const y of [.248,2.19])q(landing,edge-.872,y,dx,.056,.068,steel);
 // Glazed landing is accessible, the doors to level two remain shut.
 q(landing,.755,5.735,3.607,2.886,.11,steel);
 for(let i=0;i<4;i++)q(landing+(i-1.5)*.816,.829,5.691,.772,2.609,.062,'#6a989c',i===1||i===2?k.lobby:glass);
 for(const a of signs)q(landing+a*.112,.935,5.535,.047,.765,.052,trim);
 q(landing,.858,7.237,3.621,.175,.371,trim);
 q(landing,.971,7.131,1.955,.045,.175,'#e4f7ef',k.neon);
 k.hitBox('A38',f.at(x(length*.5),mid),f.az,length,2.69,width,2.257)
}
function balcony(k,f){
 const {draw,pt,quad,glass,stone}=k,q=draw(f);
 // Continuous radiused overhang with its slit windows return on both ends.
 const points=[[-6.21,1.272],[-4.18,3.47],[.91,4.04],[5.89,3.71],[8.231,1.817]];
 for(let i=1;i<points.length;i++){
   const [a,b]=points[i-1],[u,v]=points[i],wall=span(f.at(a,b),f.at(u,v)),r=draw(wall);
   const w=wall.len;
   r(0,-.112,7.768,w+.086,1.723,.243,'#d1d3cb',stone);
   r(0,-.118,7.002,w+.08,.109,.345,'#a0a198');
   r(0,-.081,6.553,w+.06,.821,.044,'#273335',glass);
   for(let j=0;j<Math.ceil(w/1.15);j++)r(-w/2+w*j/Math.ceil(w/1.15),-.029,6.553,.062,.818,.07,trim);
   const vertex=(x,z,j)=>{
     const t=j*Math.PI/20;
     return pt(f.at(x,1.02+(z-1.02)*Math.sin(t)),6.175-2.824*Math.cos(t))
   };
   for(let j=0;j<10;j++)quad(vertex(a,b,j),vertex(u,v,j),vertex(u,v,j+1),vertex(a,b,j+1),'#c9ceca');
   for(const y of [6.173,8.616])k.patch([f.at(a,.61),f.at(u,.61),f.at(u,v),f.at(a,b)],y,'#aab3b4')
 }
 q(1,.775,3.382,14.83,.13,1.11,'#979b95');
 q(1,1.16,8.019,14.23,1.19,1.06,shell);
 for(const s of signs){
   q(s*5.049+.91,1.016,1.657,.523,3.328,.5,'#a4a69e',stone);
   q(s*4.688+.91,.957,.441,1.03,.701,.63,trim);
   q(s*4.688+.91,1.291,.445,.723,.561,.049,'#7e8681');
   for(let i=0;i<6;i++)q(s*4.688+.91,1.319,.231+i*.085,.696,.027,.02,trim,k.fine)
 }
 for(const s of signs){
   const lo=s<0?10.91:13.26,hi=28.97;
   const count=Math.ceil((hi-lo)/1.3);
   for(let j=0;j<count;j++){
     const x=s*(lo+(j+.5)*(hi-lo)/count),w=(hi-lo)/count;
     q(x,.532,9.767,w-.057,5.697,.076,j%3?'#28373d':'#2b3b42',glass);
     for(const y of [7.191,10.657,12.37])q(x,.585,y,w,.056,.072,'#6a7477');
     q(x+s*w/2,.579,8.456,.055,8.255,.107,'#869397');
     q(x,.545,5.708,w-.071,2.671,.084,'#35545c',j%5?k.glass:k.litPanes)
   }
   q(s*(hi+lo)/2,.588,4.139,hi-lo,.367,.413,'#c1c9c6',stone)
 }
}
function spine(k){
 const {draw,glass,stone,rod,bars,stainless,pt,quad}=k;
 const q=draw(gymFace);
 q(.08,-25.05,7.92,63.498,15.896,50.06,'#ccd0cf');
 q(.08,-25.04,15.99,63.773,.359,50.15,'#a6afb0');
 // Barrel roof. Draw a continuous sheet across each rib.
 const rib=(i,t)=>[t,Math.sin(i*Math.PI/28)*16.51-25.04,16.042+Math.cos(i*Math.PI/28)*1.078];
 for(let i=-14;i<14;i++){
   const p=(j,t)=>{const [x,z,h]=rib(j,t);return pt(gymFace.at(x,z),h)};
   quad(p(i,-30),p(i,30),p(i+1,30),p(i+1,-30),'#b0b8ba')
 }
 for(const f of gymSides){
   const b=draw(f);
   b(0,-.08,8.05,49.92,16.1,.6,'#b9c2c4');
   b(0,.303,1.771,43.4,3.452,.703,'#222f31',glass);
   b(0,.592,.386,43.79,.735,.654,'#c6c5ba',stone);
   for(const y of [2.061,3.371])b(0,.676,y,43.65,.068,.093,steel);
   b(0,.628,4.133,43.64,1.43,.683,'#d5d9d9',stone);
   b(0,.485,6.405,43.03,3.116,.548,'#4b5556',glass);
   b(0,.817,11.448,43.22,6.917,.26,'#354550',glass);
   b(0,.682,15.715,50.27,1.962,.933,'#bcc6c8');
   for(const s of signs){
     b(s*23.372,.517,7.616,3.403,15.232,1.241,'#bcc7ca');
     for(let j=0;j<8;j++)b(s*23.372,1.148,1.706+j*1.84,3.417,.022,.034,'#748185',bars);
     // Smooth reveal of the four corners of the aluminium portal.
     for(let j=0;j<12;j++){
       const arc=i=>[s*(18.21+3.47*Math.cos(i*Math.PI/24)),1.158,11.32+3.47*Math.sin(i*Math.PI/24)];
       const pos=(i,cap)=>{const [x,z,y]=arc(i);return pt(f.at(x,z),cap?14.839:y)};
       quad(pos(j,0),pos(j+1,0),pos(j+1,1),pos(j,1),'#c2cbcd');
       rod(f,arc(j),arc(j+1),.067,trim,stainless)
     }
   }
   for(let j=0;j<=28;j++){
     const x=(j-14)*1.53;
     b(x,.992,11.398,.059,6.799,.113,'#b7c5c9');
     b(x,.676,2.019,.066,2.676,.058,'#7b878a',bars);
     b(x,1.162,15.719,.025,1.832,.028,'#7b878a',bars);
     if(j%4===0){
       b(x,.773,4.491,.383,7.644,.696,'#596365',stone);
       b(x,.71,8.055,.355,.175,.824,trim)
     }
   }
   for(let j=0;j<6;j++)b(0,.984,8.039+j*1.318,42.956,.041,.072,'#b1bec1',bars);
   for(let j=-3;j<=3;j++){
     const x=j*6.12;
     b(x,.806,7.882,5.75,.274,.493,'#b6b6af');
     b(x,.968,7.696,1.136,.068,.14,'#fcfee5',k.glowing);
     for(let m=0;m<5;m++)b(x,.781,5.38+m*.38,5.767,.024,.039,'#c4c6c1',k.fine)
   }
 }
}
function backDoor(k){
 const f=rearGym,q=k.draw(f),x=smallDoor;
 for(let j=0;j<4;j++){
   const z=3.8-(j+.5)*.385,h=(j+1)*.14;
   q(x,z,h/2,3.307,h,.385,'#bdbdb8',k.stone);
   q(x,z+.132,h+.006,3.17,.012,.033,'#6e706a')
 }
 q(x,1.419,.28,3.34,.56,1.7,'#b3b6b3',k.stone);
 for(const s of signs){
   q(x+1.747*s,2.381,.402,.176,.825,2.783,shell,k.stone);
   q(x+1.507*s,1.156,2.053,.19,3.418,.441,shell,k.stone);
   q(x+.705*s,1.185,1.851,1.375,2.488,.073,'#7ca8ad',k.lobby);
   q(x+.069*s,1.243,1.854,.031,2.457,.049,steel);
   q(x+.174*s,1.271,1.755,.053,.667,.044,steel);
   q(x+.704*s,1.264,1.64,1.344,.116,.021,blue)
 }
 q(x,1.167,3.281,2.938,.354,.133,'#93b6bc',k.lobby);
 q(x,1.277,3.087,3.025,.075,.107,trim);
 q(x,1.712,3.61,3.41,.166,1.817,trim);
 q(x,2.038,3.497,1.165,.057,.157,'#ecfafa',k.neon);
 // Poster under the curved overhang, facing the little tree-lined lane.
 for(const s of signs)q(.68+s*2.742,3.72,1.422,.088,2.793,.11,steel);
 q(.68,3.744,1.686,5.59,1.812,.136,steel);
 q(.68,3.759,2.602,5.85,.124,.752,steel);
 q(.68,3.852,1.713,5.476,1.689,.086,'#2860a2');
 for(let j=0;j<13;j++)q(-1.841+.414*j,3.91,1.017+.096*Math.sin(j),.388,.217,.017,['#8ebacf','#d4d461','#dd8e43'][j%3],k.bars);
 k.label('电子科技大学体育馆',f.at(.68,3.92),f.az,4.367,.502,1.835,'#fdf3dd',null,'kai')
}
function staffGate(k){
 const {draw,rod,pt,tri,clear,glass,stone,label,stainless}=k,g=draw(sideGate),f=offset(sideGate,0,0,Math.PI);
 for(const s of signs){
   g(s*2.369,0,1.653,.392,3.317,3.21,'#8b969a',stone);
   g(s*2.409,0,3.363,.414,.135,3.289,'#85939b');
   g(0,s*1.48,3.056,5.111,.723,.297,'#818d95',stone);
   g(0,s*1.532,2.698,4.723,.034,.363,'#b3bfc3');
   g(-1.567,s*1.39,1.644,1.118,1.98,.072,'#83a7b7',glass);
   g(-1.567,s*1.44,.412,1.135,.712,.128,'#bbc0c3',stone);
   // Open leaves folded along the sides of the two pedestrian lanes.
   for(const u of [-.771,2.095]){
     g(u,s*1.771,1.34,.044,2.646,.923,ice,clear);
     g(u,s*1.771,1.198,.054,.154,.923,blue);
     for(const z of [1.312,2.221])g(u,s*z,1.34,.053,2.682,.047,trim);
     g(u+.033,s*2.053,1.328,.044,.557,.047,steel)
   }
 }
 g(0,0,2.985,4.91,.552,3.123,'#acb6bf');
 g(-.851,0,1.334,.073,2.642,2.745,ice,glass);
 g(.67,0,2.661,2.152,.071,.219,'#f0ffff',k.neon);
 for(const x of sideReaders){
   g(x,0,.538,.221,1.039,1.65,'#abb9c0',k.matte);
   g(x,0,1.077,.236,.085,1.565,steel);
   g(x,0,1.128,.189,.042,1.134,'#577584');
   for(const s of signs){
     g(x,.836*s,.677,.172,.667,.028,blue);
     g(x,.866*s,.87,.083,.054,.025,'#58f6c4',k.neon);
     g(x,.577*s,1.263,.052,.415,.049,trim);
     g(x,.58*s,1.532,.163,.228,.061,'#121e23');
     g(x,.619*s,1.553,.088,.146,.017,'#578b95',k.neon)
   }
 }
 // The blue canopy is inside the campus. Its desk is to one side of the
 // gates, leaving a straight line through both sets of glass doors.
 const b=draw(f),canopy='#194582',x=1.146,z=2.742;
 const ring=[[-.584,1.66],[2.876,1.66],[2.876,3.81],[-.584,3.81]];
 const apex=pt(f.at(x,z),3.762);
 for(let i=0;i<4;i++){
   const [a,c]=ring[i],[u,v]=ring[(i+1)%4];
   const A=pt(f.at(a,c),2.699),B=pt(f.at(u,v),2.699);
   tri(A,B,apex,i%2?'#183e70':canopy);
   rod(f,[a,c,.03],[a,c,2.679],.046,steel,stainless);
   const cover=span(f.at(a,c),f.at(u,v));
   draw(cover)(0,0,2.51,cover.len+.023,.384,.051,canopy)
 }
 b(1.717,2.346,.889,1.415,.087,.734,steel);
 for(const s of signs)b(1.717+s*.639,2.346,.481,.045,.962,.628,'#6b777a');
 b(1.756,2.462,1.077,.498,.264,.206,'#38454a');
 label('电子科技大学 党委保卫部（保卫处）',f.at(x,3.85),f.az,3.433,.251,2.519,'#f5f8ff',null,'sans','G05');
 b(-.585,3.837,.969,.309,1.445,.077,blue);
 label('师生员工通道',f.at(-.585,3.89),f.az,.232,1.284,.982,'#faffff',null,'vertical');
 k.hitBox('G05',sideGate.center,sideGate.az,5.07,3.49,3.21,1.74)
}
export function gymDetails(k){
 spine(k);
 for(const f of [gymFace,rearGym])balcony(k,f);
 for(const l of gymFlights)stair(k,l);
 backDoor(k);staffGate(k)
}
