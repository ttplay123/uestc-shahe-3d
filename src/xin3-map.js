import {lobbyGates,partitions,home,plan as P,rooms,ends,insideDorm,dormLocation,floorOf,fittings,stalls,showers} from './xin3-plan.js';
import {panelLines} from './xin3-panels.js';

const {left:L,right:R,back:B,top:U,bottom:V,axis:Z,wing:W,windows:A}=P;
const ink='#23463f',paper='#fffef9',teal='#00735f',blue='#096fb1',light='#f4f7f1',sand='#f8ead3',wash='#c1e6dd',bath='#cfe5ef',wc='#e4e0ed',stair='#eadbbc',line='#6a8b81';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hall=[ [L,B],[R,B],[R,0],[A,0],[A,18.25],[L,18.25] ];
function paint(n,rect){
 for(const r of rooms[n-1]){
   if(r.wall==='wing')rect(L,r.a,W,r.b,light);
   else if(r.wall==='back')rect(r.a,B,r.b,U,light);
   else rect(r.a,V,r.b,0,light)
 }
 for(const {X,left} of ends){
   rect(X(0),B,X(P.wash),U,wash);
   rect(X(P.wash),B,X(P.bath),U,bath);
   rect(X(P.bath),B,X(P.stairEnd),U,stair);
   rect(X(0),V,left?W:X(P.wc),0,wc)
 }
}
// The overview and detail use the same local axes as the reviewed plan.
export function miniDorm(ctx,w,h,p,yaw){
 if(!insideDorm(p))return false;
 const n=Math.max(1,floorOf(p)),[x,v]=home.local(p);
 const z=h>86?21:16,top=5;
 const scale=Math.min((w-10)/(R-L),(h-z-5)/(18.25-B));
 ctx.fillStyle='#ecf3ed';ctx.fillRect(0,0,w,h);
 ctx.save();ctx.translate(w/2-scale*(R+L)/2,top-B*scale);ctx.scale(scale,scale);
 ctx.beginPath();for(const a of hall)ctx.lineTo(...a);
 ctx.closePath();ctx.fillStyle=paper;ctx.fill();
 paint(n,(a,b,c,d,color)=>{
   ctx.fillStyle=color===light?'#d0ded7':color===stair?'#d6a455':color===wash?'#60b99f':color===bath?'#64a6c3':'#afa9c1';
   ctx.fillRect(a,b,c-a,d-b);
   ctx.lineWidth=.27/scale;ctx.strokeStyle='#95aaa0';ctx.strokeRect(a,b,c-a,d-b)
 });
 ctx.lineWidth=1/scale;ctx.strokeStyle=ink;ctx.stroke();
 if(n===1){ctx.fillStyle=teal;ctx.fillRect(-1.5,-.51,3,1.106)}
 ctx.translate(x,v);ctx.rotate(yaw+home.az);ctx.scale(1/scale,1/scale);
 ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,13,-2.11,-1.03);ctx.closePath();
 ctx.fillStyle='#1376c054';ctx.fill();
 ctx.beginPath();ctx.arc(0,0,3.75,0,Math.PI*2);ctx.fillStyle=blue;ctx.fill();
 ctx.lineWidth=1.35;ctx.strokeStyle='#fff';ctx.stroke();ctx.restore();
 ctx.save();ctx.fillStyle=ink;ctx.textAlign='right';ctx.font='bold '+(w>108?14:12)+'px sans-serif';
 ctx.fillText(n+'F',w-7,h-7);ctx.restore();
 return true
}
const text=(x,y,msg,s=14,c=ink,anchor='middle',weight=600)=>
 '<text x="'+x+'" y="'+(y+s*.351)+'" fill="'+c+'" font-size="'+s+'" font-weight="'+weight+'" text-anchor="'+anchor+'">'+msg+'</text>';
const box=(x,y,w,h,c,edge='none',radius=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+radius+'" stroke="'+edge+'" fill="'+c+'"/>';
const stroke=(x,y,X,Y,c=ink,width=1)=>'<path d="M'+x+' '+y+'L'+X+' '+Y+'" fill="none" stroke="'+c+'" stroke-width="'+width+'"/>';
function pointer(x,y,yaw,size=1){
 return '<g transform="translate('+x+' '+y+') rotate('+((yaw+home.az)*180/Math.PI)+') scale('+size+')">'+
   '<path d="M-13 -20L0 -14 13 -20 0 3Z" fill="'+blue+'" opacity=".24"/>'+
   '<path d="M0 -17L5 -7Q0 -9 -5 -7Z" stroke="white" fill="'+blue+'"/>'+
   '<circle r="6" fill="'+blue+'" stroke="white" stroke-width="2"/></g>'
}
function floorView(x,v,n,yaw){
 const s=7.38,X=u=>21+(u-L)*s,Y=z=>23+(z-B)*s;
 const map=hall.map(([a,b])=>X(a)+','+Y(b)).join(' ');
 let svg='<polygon points="'+map+'" fill="'+paper+'" stroke="'+ink+'" stroke-width="2"/>';
 paint(n,(a,b,c,d,color)=>{
   svg+=box(X(Math.min(a,c)),Y(b),Math.abs(c-a)*s,(d-b)*s,color,'#9cb4ac')
 });
 for(const {X:u,left:l} of ends){
   const t=(B+U)/2;
   svg+=text(X(u(1.68)),Y(t),'洗',13,teal)+text(X(u(4.81)),Y(t),'浴',13,'#235879')+
     text(X(u(P.stair)),Y(t),'梯',13,'#73552e')+text(X(u(l?2.23:1.96)),Y(V/2),'厕',13,'#584f7c')
 }
 for(const [r,title] of [[-14.8,'32 – '+n+'18'],[9.38,'14 – '+n+'02']]){
    svg+=text(X(r),Y((B+U)/2),n+title,13)
 }
 for(const [r,title] of [[-16.38,'35 – '+n+'19'],[13.4,'17 – '+n+'01']]){
    svg+=text(X(r),Y(V/2),n+title,13)
 }
 if(n===1){
   svg+=stroke(X(-1.6),Y(0),X(1.6),Y(0),teal,3)+text(X(0),Y(1.73),'正门',13,teal)
 }
 svg+=text(X(0),Y((B+U)/2),n+'16',12);
 for(const r of rooms[n-1].filter(a=>a.wall==='wing'))svg+=text(X((W+L)/2),Y(r.door),r.no,13);
 svg+=stroke(X(W),Y(P.stop),X(A),Y(P.stop),'#b55e49',3)+text(X((L+A)/2),Y(P.stop)+20,'至欣2',13,'#95513b');
 svg+=pointer(X(x),Y(v),yaw,.93);
 return svg
}
function nearby(point,yaw){
 const [x,v]=home.local(point),n=Math.max(1,floorOf(point));
 const wing=v>V&&x>=W&&x<=A;
 const side=wing?null:ends.find(e=>e.D(x)<12.7);
 const span=side?16.2:wing?17.4:22.2,s=390/span;
 const a=side?(side.left?L:R-span):wing?L:clamp(x-span/2,L,R-span);
 const b=wing?clamp(v-4.89,V,18.25-10.13):B;
 const X=u=>113+(u-a)*s,Y=z=>215+(z-b)*s;
 let svg=box(99,163,420,351,paper,'#d8e6de',13);
 const title=wing?'单侧连廊':side?(side.left?'左端':'右端')+'公共区':'主走廊';
 const part=dormLocation(point).replace('欣3 · ','');
 svg+=text(117,188,title,18,teal,'start')+text(499,188,part,16,ink,'end');
 const depth=wing?10.13:-B,h=depth*s;
 svg+='<defs><clipPath id="dormFocus"><rect x="113" y="215" width="390" height="'+h+'"/></clipPath></defs><g clip-path="url(#dormFocus)">';
 svg+=box(113,215,390,h,paper);
 const rect=(a,b,c,d,color)=>{svg+=box(X(Math.min(a,c)),Y(b),Math.abs(c-a)*s,(d-b)*s,color,line)};
 paint(n,rect);
 const layerRooms=rooms[n-1];
 for(const r of layerRooms){
   const front=r.wall==='front',inWing=r.wall==='wing';
   const u=inWing?(L+W)/2:r.door,z=inWing?r.door:front?V/2:(U+B)/2;
   if(X(u)<127||X(u)>489||Y(z)<228||Y(z)>215+h-12)continue;
   svg+=text(X(u),Y(z)-(r.use?8:0),r.no,side?15:16);
   if(r.use)svg+=text(X(u),Y(z)+10,r.use,13,'#65746f');
   if(inWing)svg+=stroke(X(W),Y(r.door-.47),X(W),Y(r.door+.47),teal,3);
   else svg+=stroke(X(u-.48),Y(front?V:U),X(u+.48),Y(front?V:U),teal,3)
 }
 for(const e of ends){
   const u=d=>X(e.X(d));
   if(u(5)<105||u(5)>511)continue;
   const mid=Y((B+U)/2),opts=fittings(n,e);
   for(const y of [U,V])svg+=stroke(u(.91),Y(y),u(2.27),Y(y),paper,4);
   svg+=stroke(u(3.3),Y(P.curtain-.656),u(3.3),Y(P.curtain+.656),paper,4);
   for(const d of opts.washers)svg+=box(u(d)-.318*s,Y(-11.71),.637*s,.63*s,'#f8ffff',line,2);
   for(const [d,z,t] of [[.449,-11.481,4.203],[2.855,-11.517,2.664]])svg+=box(u(d)-.311*s,Y(z),.622*s,s*t,'#65968c','none',2);
   for(const z of showers)svg+=box(u(5.52)-.69*s,Y(z-1.17),1.38*s,1.17*s,'#ebf7fe','#7f9ca8');
   for(const z of stalls)svg+=box(u(3.211)-.64*s,Y(z),1.28*s,.931*s,'#fbfaff','#9e94bb');
   for(const item of partitions[n-1][e.left?0:1]){
     for(const [a,b,c,d] of panelLines(item))svg+=stroke(u(a),Y(b),u(c),Y(d),item.open?teal:'#84623f',2.4)
   }
   for(let k=0;k<9;k++)svg+=stroke(u(P.bath+.22),Y(-10+.31*k),u(P.stairEnd-.22),Y(-10+.31*k),'#bea981');
   svg+=stroke(u(P.stair),Y(-10.11),u(P.stair),Y(-7.244),'#ae8a57',2);
   for(const [d,y,title,c] of [[1.65,mid,'洗漱间',teal],[4.21,mid,'淋浴室','#255d79'],[1.43,Y(V/2),'卫生间','#5a5176']]){
     for(const [i,ch] of [...title].entries())svg+=text(u(d),y+(i-1)*18,ch,15,c)
   }
   svg+=text(u(P.stair),Y(-10.99),floorOf(point)===0?'消防门':'平台',14,'#73552e')+
       text(u(P.stair),Y(-8.562),'楼梯',15,'#72542c')
 }
 if(wing){
   for(let j=0;j<5;j++){
     const door=j===2&&n===1;
     svg+=stroke(X(A),Y(.37+j*3.65),X(A),Y(3.24+j*3.65),door?'#b55e49':'#4d9dbc',4);
     svg+=text(X(A)+13,Y(1.83+j*3.65),door?'侧门关闭':'窗',15,door?'#95513b':'#377e9a','start')
   }
   svg+=stroke(X(W),Y(P.stop),X(A),Y(P.stop),'#b55e49',5)
   const start=Math.max(270,Y(0)+21);
   svg+=text(383,start,n+'37 – '+n+'45',19,teal)+
     text(383,start+33,'往连廊尽头走',15,ink)+
     text(383,start+56,'宿舍在右，窗在左',15,ink)+
     text(383,474,n===1?'院道侧门平时关闭':'窗外是红砖院道',14,'#546d66','middle',500)
 }
 if(n===1&&X(0)>143&&X(0)<473){
   svg+=text(X(0),Y(-3.69),'大厅',15,teal)+stroke(X(-1.38),Y(-.066),X(1.38),Y(-.066),teal,5);
   for(const t of lobbyGates.centres)svg+=box(X(t)-s*lobbyGates.w/2,Y(lobbyGates.v-lobbyGates.t/2),s*lobbyGates.w,s*lobbyGates.t,'#536e75','none',1.4)
 }
 svg+='</g>'+pointer(X(x),Y(v),yaw,1.08);
 if(!side&&!wing){
   svg+=text(118,455,n===1?'从大厅进来，左右两端都有楼梯。':'两端楼梯相通，房号沿走廊顺排。',16,ink,'start',500)+
      text(118,484,'门旁短线标出各房间的位置。',15,'#507167','start',500)
 }
 return svg
}
export function dormDiagram(point,yaw){
 if(!insideDorm(point)||!Number.isFinite(yaw))return '';
 const [x,v]=home.local(point),n=Math.max(1,floorOf(point));
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 538 552" role="img" aria-label="'+dormLocation(point)+'，蓝点为当前位置">'+
   floorView(x,v,n,yaw)+text(105,137,'●  当前位置',15,blue,'start')+nearby(point,yaw)+
   text(268,535,'公共区域漫游示意图  ·  连廊尽头暂未开放',15,'#546d66','middle',500)+'</svg>'
}
