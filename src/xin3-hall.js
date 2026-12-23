import {F} from './xin3-kit.js';
import {lobbyGates,plan as P,ends,wcWindow,gaps,rooms,hallwayItems} from './xin3-plan.js';

const {left:L,right:R,top:U,bottom:V,back:B,axis:Z,ceiling:H,rise:h}=P;
const white='#efece3',alum='#dcded9',silver='#a8adac',rubber='#494f50',ink='#2a3538',plinth='#928974',edge='#b1a995';
const pi=Math.PI;

// A horizontal run in the local plan, or a vertical one when cross=true.
// Positive depth is toward the viewer in the plan (right for a cross wall).
function wall(draw,cross,v){
 const b=(x,d,y,w,height,t,col,type=F.wall)=>cross?
  draw.box(v+d,x,y,t,height,w,col,type):draw.box(x,v+d,y,w,height,t,col,type);
 const sign=(id,x,d,y,w,height,s=1)=>draw.panel(id,cross?v+d:x,cross?x:v+d,y,w,height,cross?s*pi/2:s===1?0:pi);
 return {b,sign,draw}
}

// Separate sashes, reveals and glass. A glass pane is never a walkable
// portal. The far skin is switched off when a floor's interior is present.
function windowFrame(q,x,w,y0,y1,n,style,mesh=false){
 const {b}=q,y=(y0+y1)/2;
 if(style==='slide'){
   // Opening at the trough. The frosted sliding leaf parks behind the
   // fixed half. There is air above the low rail, not glass across the gap.
   const top=wcWindow.rail,side=q.side,c=x+side*w*.25;
   b(x,0,(top+y0)*.5,w-.05,top-y0-.03,.018,'#c0d3d4',F.privacy);
   b(x,0,top,w,.055,.154,white,F.metal);
   b(c,0,(top+y1)*.5,w*.5-.035,y1-top-.034,.018,'#98afb2',F.privacy);
   for(const a of [y0,y1]){
     b(x,0,a,w+.044,.068,.204,white,F.metal);
     if(a===y0)b(x,0,a-.047,w+.096,.069,.318,'#dfded6',F.stucco)
   }
   for(const s of [-1,1])b(x+s*w*.5,0,y,.063,y1-y0,.186,white,F.metal);
   for(const s of [0,1]){
     const p=x-side*s*.063;
     b(p,-side*(s-.5)*.061,(top+y1)*.5,.049,y1-top,.06,alum,F.metal);
     if(s)b(p-side*.022,-side*.084,1.751,.026,.162,.05,rubber,F.metal)
   }
   return
 }
 const privacy=style==='frost';
 b(x,0,y,w-.038,y1-y0-.043,.018,privacy?'#b3c4c7':'#cee1e6',privacy?F.privacy:'glass');
 for(const z of [y0,y1])b(x,0,z,w+.042,.069,.194,white,F.metal);
 b(x,0,y0-.044,w+.126,.067,.29,'#d9d6cb',F.stucco);
 for(let i=0;i<=n;i++){
   const p=x-w/2+w*i/n;
   b(p,0,y,.052,y1-y0,.172,white,F.metal);
   if(i===0||i===n)continue;
   b(p+.037,-.021,y,.023,y1-y0-.03,.113,silver,F.metal);
   b(p-.044,0,y-.095,.022,.125,.155,rubber,F.metal)
 }
 if(style==='high'||style==='fans'||style==='frost'){
   const height=y1-(style==='fans'?.42:.335);
   b(x,0,height,w,.042,.125,alum,F.metal)
 }
 if(mesh){
   const x0=x-w*.5,x1=x+w*.5,A=y0+.03,C=y1-.03;
   for(let j=-13;j<=13;j++)for(const s of [-1,1]){
     const start=A+j*.18;
     const a=Math.max(0,(A-start)),t=Math.min(w,C-start);
     if(t<=a)continue;
     const anchor=s===1?x0:x1;
     q.draw.rod([q.edge+q.side*.081,anchor+s*a,start+a],[q.edge+q.side*.081,anchor+s*t,start+t],.009,'#536461',F.plain,true)
   }
 }
}
function frameWall(q,a,b,windows,f){
 const bottom=f===1?-.64:0;
 const span=(lo,hi,y0,y1)=>{
   if(hi-lo>.001&&y1>y0)q.b((lo+hi)*.5,0,(y0+y1)*.5,hi-lo,y1-y0,.155,'#e6e5de',F.stucco)
 };
 let from=a;
 for(const [x,w,y0,y1,n,style,mesh] of windows){
   span(from,x-w/2,bottom,h);
   span(x-w/2,x+w/2,bottom,y0);
   span(x-w/2,x+w/2,y1,h);
   if(style!=='door')windowFrame(q,x,w,y0,y1,n,style,mesh);
   from=x+w/2
 }
 span(from,b,bottom,h)
}
export function outerWalls(d,f,far){
 for(const e of ends){
   const q=wall(d,true,e.outer);
   q.edge=e.outer;q.side=-e.s;
   const a=wall(d,false,B);
   const width=e.left?P.wing-L:P.wc;
   frameWall(q,B+.077,-.002,[
    [Z,1.49,.79,2.36,2,'clear',f===2],
    [wcWindow.center,wcWindow.width,wcWindow.sill,wcWindow.head,2,'slide']
   ],f);
   // The corridor and washroom lights face the exterior, with a separate
   // upper transom and two fan holes in the shower room.
   const out=[e.X(.0),e.X(P.bath)].sort((x,y)=>x-y);
   const glass=[[e.X(1.724),1.631,.973,2.391,2,'high'],[e.X(4.83),1.535,.971,2.448,2,'fans']];
   frameWall(a,...out,glass.sort((p,q)=>p[0]-q[0]),f);
   if(f===1){
     q.b((U+B)/2,-e.s*.092,-.31,U-B,.613,.062,'#746e67',F.stucco);
     q.b((V-.12)/2,-e.s*.092,-.31,-V-.12,.613,.062,'#746e67',F.stucco)
   }
   const cap=wall(d,false,0);
   if(e.left)cap.b(L+width/2,-.038,1.52,width,3.2,.11,'#e0ddd3',F.wall);
   // Back panels are only needed at overview scale.
   far.box(e.outer+e.s*.171,wcWindow.center,1.74,.06,1.42,2.05,'#637175',F.privacy);
   far.box(e.outer+e.s*.171,Z,1.63,.06,1.8,1.76,'#51666b',F.privacy);
   far.box(e.X(3.18),B+.167,1.623,6.36,1.85,.066,'#43575a',F.privacy)
 }
 const w=wall(d,true,P.windows);
 const bays=Array.from({length:5},(_,j)=>[(j+.5)*3.652,3.148,.793,2.386,4,f===1?'frost':'clear']);
 if(f===1)bays[2]=[P.side,2.83,-.478,2.229,3,'door'];
 frameWall(w,0,18.297,bays,f);
 far.box(P.windows-.19,9.145,1.596,.055,1.92,18.2,'#455862',F.privacy);
 for(let i=0;i<=5;i++)w.b(i*3.65,.103,1.542,.079,3.09,.087,'#bfb9ac',F.stucco);
 if(f===1){
   w.b(9.15,.717,2.371,4.683,.46,1.42,'#896f5c',F.stucco);
   for(const s of [-1,1]){
     w.b(P.side+s*1.601,.12,.862,.358,2.731,.37,'#907563',F.stucco);
     w.b(P.side+s*5.67,.101,-.37,6.8,.544,.114,'#756f68',F.stucco)
   }
   w.b(P.side,0,.872,2.826,2.706,.066,'#768888',F.privacy);
   for(const z of [-1.402,-.305,.8,1.406])w.b(P.side+z,0,.872,.068,2.724,.192,white,F.metal);
   for(const y of [-.459,1.521,2.216])w.b(P.side,0,y,2.846,.061,.193,white,F.metal);
   for(const z of [-.4,-.21])w.b(P.side+z,0,.621,.046,.291,.27,silver,F.metal);
   w.sign('emergency',P.side,.104,1.645,.525,.124);
   w.sign('access',P.side+2.78,.127,.24,.721,.239);
   w.sign('exitD',P.side,-.122,2.395,.51,.168,-1);
   w.b(P.side,-.092,.046,2.797,.101,.14,plinth,F.stone);
   far.box(0,-.14,1.24,2.395,2.47,.055,'#394d54',F.privacy)
 }
}

// Shallowly recessed painted steel doors with a real jamb on all sides.
// Door numbers are drawn with a single atlas batch.
function door(q,d,f){
 const x=d.door,s=d.wall==='front'?-1:1,{b,sign}=q;
 const w=1.003,h=2.136;
 for(const k of [-1,1]){
   b(x+k*(w/2+.06),-.115*s,h/2,.122,h,.399,'#dedcd4');
   b(x+k*.482,-.182*s,h/2,.061,h-.014,.135,'#9b9a92',F.metal);
   b(x+k*.449,-.168*s,1.066,.014,2.068,.031,ink,F.plain)
 }
 b(x,-.115*s,h+.057,w+.248,.114,.399,white);
 b(x,-.181*s,h-.043,.962,.084,.124,'#94958b',F.metal);
 b(x,-.214*s,1.034,.914,2.068,.056,'#b4b4a8',F.metal);
 b(x,-.083*s,.015,w+.042,.03,.469,'#857e70',F.stone);
 const latch=d.no===116||d.no%100===3?1:(d.no%4<2?-1:1)*s;
 for(const t of [0,.049,.098]){
   const groove=d.no%100===3?1:-latch;
   b(x+groove*(.214+t),-.18*s,1.028,.013,1.998,.022,'#85877e',F.plain);
   b(x+groove*(.226+t),-.166*s,1.028,.009,1.998,.017,'#ceccc1',F.metal)
 }
 for(const y of [.241,1.749])b(x-latch*.434,-.136*s,y,.022,.103,.046,ink,F.metal);
 b(x+latch*.374,-.173*s,1.039,.046,.249,.031,rubber,F.metal);
 b(x+latch*.313,-.117*s,1.087,.166,.029,.095,silver,F.metal);
 sign(d.no,x,-.179*s,1.916,.229,.112,s);
 if(d.use||f!==1&&(d.no%5===3||d.no%9===7)){
   b(x,-.173*s,1.613,.287,.135,.021,'#203f5d',F.plain);
   sign(d.use||'notice',x,-.156*s,1.614,.271,.12,s)
 }
}
function row(d,from,to,v,f,area,open=[]){
 const cross=area==='wing',q=wall(d,cross,v),s=area==='front'?-1:1;
 const bays=rooms[f-1].filter(r=>r.wall===area);
 const cuts=[...bays.map(r=>[r.door,1.22]),...open];
 for(const [a,b] of gaps(from,to,cuts)){
   const m=(a+b)/2,w=b-a;
   q.b(m,0,H/2,w,H,.152,white);
   q.b(m,s*.083,.054,w,.11,.025,plinth,F.stone);
   q.b(m,s*.087,.111,w,.012,.03,edge,F.metal)
 }
 for(const [x,w] of cuts)q.b(x,0,(H+2.186)/2,w,H-2.186,.152,white);
 for(const r of bays){
   door(q,r,f);
   if(cross)d.shade(v+.114,r.door,.398,1.599,.012);
   else d.shade(r.door,v+.126*s,1.55,.495,.011)
 }
}
function lamp(d,x,z,on=true){
 const {box}=d;
 box(x,z,H-.034,.601,.064,.601,'#6d7171',F.metal);
 box(x,z,H-.071,.548,.031,.549,on?'#f7ffff':'#b3b6b2',on?F.lamp:F.metal);
 for(let i=-2;i<=2;i++){
   box(x+i*.106,z,H-.095,.009,.028,.548,'#9dabae',F.metal);
   if(i!==0)box(x,z+i*.099,H-.094,.542,.021,.008,'#97a5aa',F.metal)
 }
}
function exitSign(d,x,z,y,az,tag){
 d.box(x,z,y,.46,.182,.054,'#13271e',F.metal,az);
 for(const k of [-1,1]){
   const u=x+k*.159*Math.cos(az),v=z-k*.159*Math.sin(az);
   d.rod([u,v,y+.086],[u,v,H],.011,'#68685e')
 }
 for(const a of [az,az+pi])d.panel(a===az||tag!=='exit' ?tag:'exitR',x+Math.sin(a)*.03,z+Math.cos(a)*.03,y,.434,.146,a)
}
function hallway(d,f){
 const b=d.box;
 b((L+R)/2,Z,-.083,R-L,.166,V-U,'#e2dac9',F.porcelain);
 b((L+R)/2,Z,H+.055,R-L,.11,V-U,'#e1e2da',F.lid);
 // Flank the main tile field without covering the thresholds with steps.
 for(const [v,s] of [[U,1],[V,-1]]){
   const openings=v===U?ends.flatMap(e=>[[e.stairs,3.294],[e.wash,P.throat]]):
     [[(P.wing+P.windows)/2,P.windows-P.wing],...ends.map(e=>[e.wash,P.throat]),...(f===1?[[0,3.24]]:[])];
   for(const [a,t] of gaps(L+.104,R-.104,openings)){
     b((a+t)/2,v+s*.164,.004,t-a,.008,.183,'#9e9681',F.stone)
   }
   b((L+R)/2,v+s*.146,2.51,R-L,.35,.171,'#e4e3dc',F.wall);
   b((L+R)/2,v+s*.199,2.335,R-L,.035,.12,'#e1dfd1');
   for(const k of [0,1]){
     d.rod([L+.103,v+s*(.268+.055*k),2.542],[R-.103,v+s*(.268+.055*k),2.542],.043,k?'#ccccbe':'#878c86',F.plain)
   }
   for(let i=-10;i<9;i++){
     const x=i*3.43;
     b(x,v+s*.28,2.55,.034,.072,.152,'#737973',F.metal);
     b(x,v+s*.285,2.62,.02,.135,.019,'#656f6a',F.metal)
   }
 }
 for(let i=-10;i<8;i++)lamp(d,i*3.6,Z,i%2===0);
 for(const e of ends){
   const x=e.stairs;
   exitSign(d,x,Z,2.402,-pi/2,'exit');
   const k=wall(d,false,V);
   const pos=e.left?x-.684:x-2.036;
   k.b(pos,-.096,1.864,.834,.158,.042,'#18384b',F.plain);
   k.sign('floor'+f,pos,-.124,1.864,.826,.143,-1);
   d.rod([pos+.477,V-.096,1.31],[pos+.477,V-.096,2.33],.016,'#bfbdb3',F.plain);
   k.b(pos+.478,-.1,1.297,.094,.103,.043,'#d1d0c6',F.metal);
   k.b(pos+.479,-.129,1.301,.052,.058,.022,'#c2c0b8',F.plain);
   for(const [z,s,name] of [[U,1,'洗漱间'],[V,-1,'卫生间']]){
     const door=e.wash;
     for(const t of [-1,1])b(door+t*.691,z,1.109,.068,2.22,.194,'#dad6c9',F.tile);
     b(door,z,2.19,1.41,.043,.21,'#dcd8cc',F.tile);
     b(door,z,.017,1.393,.034,.237,'#353735',F.stone);
     d.panel(name,door,z+.1*s,2.27,.373,.124,s>0?0:pi)
   }
   // Wall equipment and red extinguisher box below the end window.
   b(e.X(.491),V-.187,.289,.627,.556,.212,'#8f3325');
   d.shade(e.X(.491),V-.186,.94,.437);
   d.panel('fire',e.X(.49),V-.297,.303,.243,.358,pi);
   b(e.X(.49),V-.165,1.68,.542,.693,.155,'#404741',F.metal);
   b(e.X(.49),V-.254,1.684,.488,.636,.045,'#262f32');
   for(const k of [0,1,2,3])b(e.X(.49),V-.279,1.51+k*.084,.392,.011,.008,'#586365',F.metal);
   for(const t of [0,1]){
     d.rod([e.X(.465+t*.14),V-.18,1.39],[e.X(.465+t*.14),V-.18,1.04],.016,'#434941');
     b(e.X(.472+t*.14),V-.14,1.12,.091,.137,.077,alum)
   }
   d.panel('rules',e.X(5.976),U+.088,1.697,.595,.787)
 }
}
function corridorObjects(d,f){
 for(const {x,v,name,w,t} of hallwayItems[f-1]){
   if(name==='water'){
     d.shade(x,v,w+.31,t+.21);
     d.box(x,v,.074,w,.145,t,'#344e78');
     for(let i=0;i<6;i++)for(let j=0;j<4;j++){
       const u=x+(i-2.5)*.067,z=v+(j-1.5)*.067;
       d.rod([u,z,.14],[u,z,.204],.062,'#718899',F.metal);
       d.rod([u,z,.204],[u,z,.229],.034,'#486798',F.plain);
       if(!j)d.box(u,v-.139,.093,.036,.016,.004,'#96afc2')
     }
   }else{
     d.rod([x,v+.04,1.365],[x,v+.04,2.318],.017,'#525c60');
     d.box(x,v+.078,1.348,.093,.127,.073,'#c8c9c5',F.metal);
     d.rod([x-w/2,v,1.903],[x+w/2,v,1.903],.021,silver);
     for(const s of [-1,1])d.rod([x+s*.205,v,1.9],[x+s*.205,V-.044,1.9],.025,ink);
     for(let j=-2;j<=2;j++){
       const u=x+j*.102,y=1.756+.017*Math.sin(j*19);
       d.hoop(u,v,1.875,.065,ink,0,F.plain);
       d.rod([u,v,y-.132],[u,v,1.886],.016,rubber,F.plain);
       for(let k=-1;k<=1;k++)d.box(u+.022*k,v,y,.052,.201,.095,
         ['#202832','#303945','#17232d'][k+1],F.fabric,0,.07*j,k*.184);
       d.box(u,v,y-.016,.112,.026,.106,'#323b45')
     }
   }
 }
}
function lobby(d){
 const b=d.box;
 b(0,V/2,-.082,3.362,.164,-V,'#e4dac8',F.porcelain);
 b(0,V/2,H+.056,3.351,.116,-V,'#e3e4d9',F.lid);
 for(const s of [-1,1]){
   b(s*1.62,V/2,1.34,.154,2.69,-V,'#f3efe3',F.wall);
   b(s*1.531,V/2,.054,.029,.107,-V,plinth,F.stone);
   b(s*1.37,.047,1.21,.47,2.423,.33,'#d6d1bf',F.tile);
   b(s*1.142,.24,1.17,.069,2.36,.51,silver,F.metal);
   b(s*1.104,.876,1.104,.031,2.124,1.066,'#d4e4e8','glass');
   for(const z of [.362,1.397])b(s*1.106,z,1.123,.072,2.204,.052,silver,F.metal);
   for(const y of [.082,1.039,2.181])b(s*1.104,.88,y,.073,.07,1.06,silver,F.metal);
   b(s*.998,1.236,1.055,.056,.475,.041,'#b7b9b8',F.metal);
   for(const y of [.845,1.262])b(s*1.051,1.234,y,.123,.026,.041,silver,F.metal);
 }
 const gate=lobbyGates;
 for(const x of gate.centres){
   const z=gate.v;
   d.shade(x,z,.55,1.92);
   b(x,z,.478,gate.w-.01,.951,gate.t-.054,'#9ea9a8',F.metal);
   b(x,z,.962,gate.w,.096,gate.t-.044,'#252f31',F.metal);
   for(const dz of [-1,1]){
     b(x,z+.687*dz,.659,.169,.206,.015,'#203131');
     for(const k of [-1,1])b(x+k*.029,z+.7*dz,.68,.081,.022,.012,'#61eda5',F.lamp,0,0,-.67*k);
     b(x,z+.687*dz,.064,gate.w-.01,.092,.014,ink);
     b(x,z+dz*.442,1.025,.164,.044,.265,'#38484e',F.metal);
     b(x,z+dz*.442,1.051,.121,.008,.143,'#579c9a',F.lamp)
   }
   b(x,z,1.216,.039,.451,.062,ink,F.metal);
   b(x,z,1.423,.18,.26,.067,ink,F.metal);
   b(x,z+.04,1.423,.144,.21,.014,'#396583',F.lamp);
   b(x,z+.053,1.366,.122,.029,.009,'#cce6dc',F.lamp)
 }
 b(0,.131,2.422,2.418,.398,.376,'#d2d1c6',F.wall);
 b(0,.137,.027,2.277,.054,.479,'#918576',F.stone);
 b(0,-4.71,2.405,3.278,.495,.313,'#dfdfd6',F.wall);
 b(0,-4.919,2.206,3.259,.086,.365,'#b4b9b3',F.metal);
 lamp(d,0,-1.217);lamp(d,0,-3.609);
 b(-1.646,U+.116,1.495,1.91,1.173,.045,'#a89b7c',F.metal);
 d.panel('plan',-1.646,U+.145,1.495,1.881,1.142);
 b(1.45,U+.103,1.273,1.614,1.912,.056,'#919b95',F.metal);
 b(1.45,U+.139,1.273,1.575,1.877,.022,'#667a79',F.privacy);
 for(const y of [2.356,2.402])d.rod([-2.52,U+.113,y],[2.49,U+.113,y],.028,'#8b8f82');
 exitSign(d,0,-5.45,2.39,pi,'exitD')
}
function wing(d,f){
 const {wing:a,windows:t,side}=P,b=d.box,m=(a+t)/2;
 b(m,(V+23.38)/2,-.083,t-a+.09,.166,23.38-V,'#e0d8c6',F.porcelain);
 b(m,(V+23.38)/2,H+.055,t-a+.09,.11,23.38-V,'#deddd4',F.lid);
 for(const x of [a+.152,t-.155]){
   b(x,(V+23.38)/2,.005,.16,.01,23.38-V,'#aea289',F.stone);
   d.rod([x,V,2.512],[x,23.3,2.512],.055,'#858985');
   b(x,(V+23.38)/2,2.559,.196,.243,23.38-V,'#dad9cc',F.wall)
 }
 b(t,-2.44,1.345,.152,2.69,4.92,white,F.wall);
 b(a,-2.44,1.345,.152,2.69,4.92,white,F.wall);
 row(d,0,18.25,a,f,'wing');
 for(let k=0;k<7;k++)lamp(d,m,-1.8+k*3.6,k%2===0);
 // A short, visible return beyond the walk limit keeps the connection
 // legible. The invisible stop is after the last Xin 3 door, on every floor.
 for(const x of [a,t])b(x,20.938,1.345,.163,2.69,5.38,white,F.wall);
 b(m,23.35,1.345,t-a,.2+H,.15,'#d7d6c4',F.wall);
 for(const k of [-1,1])b(m+k*.456,23.245,1.024,.887,2.061,.083,'#8c968f');
 b(m,18.16,2.462,t-a,.427,.159,'#c9c9be',F.wall);
 d.panel('exitD',m,18.074,2.405,.484,.16,pi);
 b(t-.087,side,2.512,.037,.264,2.366,'#c6c5bb',F.wall);
 if(f>1)b(t-.077,9.123,.063,.031,.126,18.04,plinth,F.stone)
}
export function circulation(d,f){
 row(d,L,R,U,f,'back',ends.flatMap(e=>[[e.wash,P.throat],[e.stairs,3.294]]));
 row(d,L,R,V,f,'front',[...ends.map(e=>[e.wash,P.throat]),[(P.wing+P.windows)/2,P.windows-P.wing],...(f===1?[[0,3.24]]:[])]);
 hallway(d,f);wing(d,f);corridorObjects(d,f);
 if(f===1)lobby(d);
}
