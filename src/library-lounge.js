import {room,L,queue,interior,sides,recessX} from './library-furniture.js';
import {H,PI,chrome,trim,lamp,split,floorShade} from './library-kit.js';

// Two different end elevations in V03 f1098, f1137 and P63. A short
// angled window connects the original front to the recessed roller shades.
function recess(k,s){
 const {box,beam}=k;
 const {end,alcove,wall}=room;
 const f=s===1?k.face(end,wall,end,alcove):k.face(-end,alcove,-end,wall);
 const {w,q}=f;
 q(w/2,0,1.837,w,.196,3.674,'#e8e6df','wall');
 q(w/2,.108,.073,w,.055,.146,'#4f4a44','stone');
 if(s>0){
   const u=wall-.478;
   q(u,.103,1.224,1.557,.055,2.446,'#242329','metal');
   q(u,.146,1.108,1.308,.049,2.164,'#384045','pane');
   for(const a of sides)q(u+.67*a,.164,1.133,.059,.052,2.261,'#252627','metal');
   q(u,.194,1.039,.043,.03,.348,chrome,'metal');
   q(u,.192,2.349,1.532,.027,.234,'#272931','metal');
   for(const a of sides)q(u+.677*a,.211,2.366,.046,.013,.046,'#d9d9c9')
 }
 const line=(a,b)=>s>0?k.face(b,alcove,a,alcove):k.face(-a,alcove,-b,alcove);
 const win=line(recessX,24.536);
 win.q(win.w/2,0,1.857,win.w,.114,3.714,'#a4b8bd','pane');
 win.q(win.w/2,.062,1.798,win.w,.051,1.965,'#d9dad5','mat');
 win.q(win.w/2,.099,.819,win.w-.032,.064,.048,chrome,'metal');
 for(const h of [.13,2.84,3.415])win.q(win.w/2,.089,h,win.w,.089,.064,'#6d7879','metal');
 split(0,win.w,5,(u,b)=>win.q(u-b/2,.095,1.76,.037,.063,3.497,chrome,'metal'));
 for(const a of [recessX,22.501,24.452]){
   box(s*a,alcove+.098,1.848,.132,.205,3.696,'#805d42','wood')
 }
 // The narrow closed leaf by the end wall is separate from the door
 // on the reading-room side. It must not become a route to the plaza.
 const t=line(24.536,end),u=t.w*.485;
 t.q(t.w/2,0,1.843,t.w,.138,3.686,'#ebeae5','wall');
 t.q(u,.079,1.109,.961,.038,2.218,'#523828','wood');
 t.q(u,.107,1.074,.847,.032,2.148,'#78543d','wood');
 t.q(u+.318,.154,1.031,.052,.074,.147,chrome,'metal');
 t.q(u+.261,.191,1.036,.145,.027,.026,chrome,'metal');
 for(let j=0;j<32;j++){
   const d=wall-.083-j*.173;
   const a=d<room.cornerD?L.corner+(room.cornerD-d)*(recessX-L.corner)/(room.cornerD-alcove):L.corner;
   box((end+a)/2*s,d,3.601,end-a,.043,.121,'#a68d6f','wood')
 }
 for(const u of [17.867,20.764,23.783,25.459]){
   lamp(k,s*u,1.64,3.545,1.285,.187);
   if(u>19)lamp(k,s*u,-.738,3.545,1.179,.193)
 }
 // A shallow rail on the wall beside the roller.
 beam(s*24.453,alcove+.165,1.077,s*24.453,alcove+.165,2.841,.009,trim)
}
function exhibit(k,item){
 const {x,d,b,w}=item,s=Math.sign(x);
 const f=s===1?k.face(x,d+b/2,x,d-b/2):k.face(x,d-b/2,x,d+b/2);
 f.model(s>0?'blueStand':'wineStand',b/2,0,0);
 if(s<0){
   for(let j=0;j<7;j++){
     const u=.149+j*.235;
     for(const v of [-.223,.227]){
       f.q(u,v,.981,.171,.05,.259,'#e4dcca','paper');
       f.sign(u,v+.028,.981,.165,.25,String((j+(v>0?1:4))%9),'#e8d8ba','#904534','','cover')
     }
   }
 }else{
   for(let i=-2;i<=2;i++){
     f.model('books',b/2+i*.303,.136,.849,.015*i,.94,1,.993);
     if(i<1)f.model('books',b/2+i*.34,-.111,.849,-.047,1.053,1,1.126)
   }
   // A small freestanding book display behind the near row.
   f.q(.942,-.299,.866,.731,.109,.028,'#363948','mat');
   for(const a of [-.249,.249])f.rod(.942+a,-.312,.859,.942+a,-.312,1.18,.009,chrome);
   f.q(.942,-.311,1.239,.845,.034,.182,'#393f49','mat');
   f.sign(.942,-.289,1.239,.822,.167,'新书推荐','#393f49','#edece6');
   f.q(.18,-.32,1.073,.281,.048,.44,'#e4e2da','paper');
   f.sign(.18,-.293,1.073,.267,.422,'5','#e8ddc4','#405789','','cover')
 }
 floorShade(k,x,d,w,b)
}
export function lounges(k){
 const {tables}=interior[1];
 for(const item of tables){
   const {kind,x,d,az,model}=item;
   if(kind==='display')exhibit(k,item);
   if(kind==='tea'){
     k.part('tea',x,d);
     if(Math.abs(x)<16)k.part('volumes',x+.048,d,.544,.384,.703);
     if(Math.abs(x)>17&&d<1.2)k.part('cup',x-.106,d+.033,.543);
     k.shade(x,d,.91,.91)
   }
   if(kind==='wing'){
     k.part(model,x,d,0,az);
     k.shade(x,d,1.083,1.079,.007,.391,az)
   }
 }
 for(const s of sides){
   recess(k,s);
   const x=s*8.573,text=s<0?'报刊阅览区':'新书推荐';
   k.box(x,2.253,2.786,.064,1.892,.337,'#394571','metal');
   for(const u of [-.684,.684])k.beam(x,2.253+u,2.913,x,2.253+u,3.55,.009,trim);
   for(const dir of sides)k.label(x+.036*dir,2.253,2.786,1.866,.324,H*dir,text,'#394571','#f7e6ba','Foyer, 1F')
 }
 // Only the blue-cloth display is roped off in V03/V04.
 const [x,a,b]=queue;
 for(const d of [a,b])k.part('stanchion',x,d);
 k.box(x,(a+b)/2,.899,.013,b-a,.065,'#a12631','mat');
 k.shade(x,(a+b)/2,.4,b-a+.246)
}
