import {axis,site,span,gates,st,standDoor,frame,fork,branch} from './north-grid.js';
import {hall,outerWalk,laneLine,hallRing,standRing,turnWall} from './stand-layout.js';
import {east,printShop} from './east-plan.js';

// Keep the published node numbers for links made in earlier releases.
// Aerial footprints locate a pitch, but they do not imply an entrance.
export function northSurvey(data){
 const {edges,nodes,anchors}=data.network;
 const add=p=>nodes.push(p)-1,at=(u,v)=>add(site(u,v));
 function link(ids,kind='fieldWalk',name){
  for(let i=1;i<ids.length;i++)edges.push([ids[i-1],ids[i],kind,name])
 }
 function cut(a,b){
  const i=edges.findIndex(([x,y])=>x===a&&y===b||x===b&&y===a);
  if(i<0)throw Error('Missing survey segment '+a+'–'+b);
  edges.splice(i,1)
 }
 // White fence between the last rear flight and the garage. The service
 // road on either side remains usable, but never crosses the barrier.
 cut(172,384);
 nodes[384]=site(-173.8326,23.6977);
 nodes[173]=site(-174.9715,26.1355);
 // Reach the front apron from inside campus, without exiting and
 // re-entering through the two campus gates.
 link([58,at(-211,-24.8),344]);
 const recorded={S01:358,S02:359,A23:174,S05:116,A27:anchors.A27,A21:anchors.A21};
 // Reach the gym from the pedestrian gap immediately beyond the gate.
 // The official entrance remains on the straight road to the library.
 const apronTurn=at(-240.35,-31.374),apronPath=at(-240.51,-11.925);
 link([57,apronTurn,apronPath,392]);
 anchors.A38=346;
 anchors.A44=208;
 const school=at(-9.043,55.244);
 anchors.A27=at(-9.09,49.078);
 cut(19,359);link([19,school,359],'service');link([school,anchors.A27]);
 anchors.A12=at(169,122.6);
 // Keep the path across the forecourt south of both curved flights.
 const diningTurn=at(169,111.28);
 link([data.edits.wanyou.approach,diningTurn,anchors.A12],'plaza');
 // Walk around the car-park indicator to reach the mapped kerb point.
 const canopy=data.buildings.find(b=>b.id==='A16').rings[0][0];
 const driveway=span(canopy[0],canopy[2]);
 cut(25,218);link([25,add(driveway.at(1.38,5.291)),218]);
 const {A,B,C,F}=gates;
 nodes[349]=A.at(0,-23.6);nodes[350]=A.center;nodes[351]=A.at(0,6.8);
 const apron=at(-36.5,174.58),bend=at(-53.1,175.9);
 link([351,apron,bend]);
 const corner=at(-49.8,157.1);
 anchors.S02=at(-48.8,148.5);
 link([bend,corner,anchors.S02]);
 anchors.S01=at(-71,198);
 link([bend,at(-58.1,189.5),anchors.S01]);
 const b=add(B.center),rim=add(B.at(0,5.2));
 const whiteOutside=add(B.at(0,-B.approach));
 link([112,whiteOutside,b,rim],'fieldWalk','B');
 link([rim,at(-121.2,207.8),at(-100,213.76),at(-83,209.2),anchors.S01]);
 anchors.A23=add(standDoor);
 const farStand=add(st(98,-9.5));
 link([rim,farStand,add(st(70,-9.5)),add(st(44,-9.5)),anchors.A23]);
 const lane=C.lanes[1],out=add(C.at(lane,-5.82)),through=add(C.at(lane,0)),inside=add(C.at(lane,6.15));
 link([174,out,through,inside],'fieldWalk','C');
 const nearStand=add(st(3,-9.3));
 link([inside,nearStand,add(st(34,-9.4)),anchors.A23]);
 link([corner,at(-58,137),at(-72.8,96),at(-88.4,75.5),at(-110,58.6),at(-136.4,53.83),at(-162,66.1),inside]);
 // Use the same rings in the site database, collision index and map.
 // Both the angled wedge and the opening to its east are significant.
 function footprint(id,rings,center){
   const i=data.buildings.findIndex(b=>b.id===id),b=data.buildings[i];
   b.rings=rings.map(r=>[r]);b.xy=center;
   b.area=Math.round(rings.reduce((sum,r)=>sum+Math.abs(r.slice(1).reduce((v,[x,y],i)=>v+r[i][0]*y-r[i][1]*x,0))/2,0));
   data.solid.find(([index])=>index===i)[2]=b.rings
 }
 footprint('A21',[hallRing],st((hall.near+hall.far)/2,(hall.inner+hall.outer)/2));
 footprint('A23',[standRing,[...turnWall,turnWall[0]]],st(53.2,9.7));
 // The straight approach bends only after the entrance to the club.
 nodes[175]=st(-17.2,laneLine(-17.2));
 nodes[176]=outerWalk[1];
 nodes[374]=outerWalk[4];
 nodes[177]=st(hall.door,45.65);
 cut(176,374);cut(177,360);
 link([176,add(outerWalk[2]),add(outerWalk[3]),374],'service',698906808);
 const poolTurn=add(outerWalk[6]);
 link([177,poolTurn,...outerWalk.slice(7,11).map(add),360],'service',698906808);
 anchors.A21=add(st(hall.door,43.18));
 link([177,anchors.A21]);
 const junction=add(st(20.6,22.98)),exit=add(st(20.6,14.25)),forecourt=add(st(20.6,28.1));
 const alley=add(st(42,22.98)),poolCorner=add(st(94.9,22.98));
 const stair=add(st(2.94,10.02)),under=add(st(5.27,13.42));
 const firstTurn=add(st(3.8,10.88));
 link([out,add(st(-5.16,6.04)),add(st(-4.4,8.1)),add(st(.12,9.32)),stair,
   firstTurn,add(st(4.53,12.92)),under,add(st(19.78,13.42)),exit,junction,forecourt,176]);
 link([junction,alley,poolCorner,360]);
 const behind=at(-177.65,35.36),mouth=at(-169.1,40.7),iron=add(F.center);
 cut(385,381);link([385,behind,381],'service');
 anchors.S05=at(-160.14,35.49);
 const ironOutside=add(F.at(0,-2.15));
 link([behind,mouth,ironOutside,iron,anchors.S05],'fieldWalk','F');
 const pitchTurns=[];
 let prev=anchors.S05;
 for(const {id,center,az} of data.edits.pitches){
  const f=frame(center,az);
  recorded[id]=anchors[id];
  const junction=add(f.at(25.15,5.91));
  link([prev,junction]);
  anchors[id]=add(f.at(17.6,5.91));
  const door=add(f.at(21.6,5.91));
  link([junction,door,anchors[id]]);
  pitchTurns.push([junction,door,id]);
  prev=junction
 }
 // There is a single customer entrance. Move the old thin service sign
 // out to the glass wall, while the kitchen backs onto the original shell.
 // The 5.9 m shoulder east of the dining hall is not a continuous
 // first-floor wall. The independently surveyed single-storey footprint
 // faces the opposite way to the building ring. Recess both in lockstep
 // so neither the rendered windows nor their colliders cut across tables.
 const sun=data.buildings.findIndex(b=>b.id==='A15');
 const bay=[site(107.09,159.7),site(102.42,159.7),site(102.42,176.25),site(106.97,176.25)];
 data.buildings[sun].rings[0][0].splice(4,0,...bay);
 const wing=data.solid.find(([idx,n])=>idx===sun&&n===1)[2][0][0];
 wing.splice(3,0,...bay.slice().reverse());
 const w=data.edits.wanyou;
 w.run=fork.merge-w.top;w.foot=fork.merge;w.steps=fork.upperSteps;
 w.origin=site(155.35,127);w.az=axis;
 const wan=frame(w.origin,w.az);
 nodes[anchors.L13]=wan.at(0,w.top);data.landmarks.L13[1]=wan.at(0,1.16);
 cut(w.approach,w.footNode);
 nodes[w.footNode]=wan.at(0,w.foot);
 nodes[w.approach]=wan.at(-4.25,fork.end+1.9);
 const curve=[w.approach];
 for(let i=5;i>=0;i--){
  const v=fork.split+(fork.end-fork.split)*i/5;
  curve.push(add(wan.at(-branch(v),v)))
 }
 const wanBend=add(wan.at(-.64,8.23));
 link([...curve,wanBend,w.footNode],'plaza');
 const snack=data.edits.services.find(b=>b.id==='L09');
 const wall=frame(site(115.8,168),axis+Math.PI/2);
 Object.assign(snack,{center:wall.center,az:wall.az,width:15.6,depth:12.5,
  ring:[[-7.8,0],[7.8,0],[7.8,-12.5],[-7.8,-12.5],[-7.8,0]].map(p=>wall.at(...p))});
 data.landmarks.L09[1]=site(109.55,168);
 nodes[451]=site(118.7,167);nodes[453]=site(121.38,167);
 const box=(obj,f,w,d)=>{
   const {at,center,az}=f,l=w/2,h=d/2;
   Object.assign(obj,{center,az,width:w,depth:d,ring:[at(-l,-h),at(l,-h),at(l,h),at(-l,h),at(-l,-h)]})
 };
 const print=data.edits.services.find(b=>b.id==='L10');
 box(print,printShop,printShop.width,printShop.depth);
 print.source='依据风华餐厅后巷、文印中心和东门的连续实拍估算。';
 data.landmarks.L10[1]=print.center;
 box(data.edits.gates.find(b=>b.id==='G02'),east,east.edge*2,4.2);
 cut(30,454);
 nodes[452]=site(121.44,196.98);
 nodes[455]=site(135.25,196.98);
 nodes[454]=printShop.at(printShop.door,7.25);
 nodes[29]=site(128.29,203.47);
 nodes[30]=east.at(east.walk,9.63);
 nodes[31]=east.at(east.walk,1.31);
 const printCrossing=at(126.12,196.98);
 const pathTurn=at(126.55,200.41);
 link([29,pathTurn,printCrossing],'plaza');link([452,printCrossing,455],'plaza');
 // Instructions are directed edges. A landmark may be approached from
 // either side, and the return leg must not invite another ascent.
 const directions=new Map();
 function say(a,b,text,back){
   if(!directions.has(nodes[a]))directions.set(nodes[a],new Map());
   directions.get(nodes[a]).set(nodes[b],text);
   if(back)say(b,a,back)
 }
 say(57,apronTurn,'进西门后走向体育馆一侧','沿人行道回到西门');
 say(apronTurn,apronPath,'沿花坛走向体育馆正面','沿花坛走向西门');
 say(347,174,'沿体育馆侧面绕到后方转闸','沿体育馆侧面绕回正门');
 say(174,383,'沿体育馆后墙往白栅栏方向走','沿体育馆后墙回到操场转闸旁');
 say(behind,mouth,'在白栅栏前左转，走树下小路','沿树下小路返回体育馆后门');
 say(ironOutside,iron,'从铁门进入五人制球场','从铁门离开五人制球场');
 say(349,350,'沿小花园旁的砖路上坡，过闸进操场');
 say(350,349,'沿砖路下坡，走向小花园');
 say(351,350,'从乒乓球台旁的闸机离开操场');
 say(351,apron,'经过左侧的乒乓球台');
 say(bend,corner,'沿球场边走向篮球场','沿球场边走往乒乓球台');
 say(whiteOutside,b,'从网球场旁的小白门进入操场');
 say(rim,b,'从网球场旁的小白门离开操场');
 say(out,through,'从体育馆旁的转闸进操场');
 say(inside,through,'从体育馆旁的转闸离开操场');
 say(through,out,'穿过平地转闸走向体育馆');
 say(stair,firstTurn,'从楼梯旁转入看台下檐廊');
 say(exit,junction,'经过力量训练区玻璃门，走出檐廊','从健身俱乐部门口进入檐廊');
 say(junction,alley,'沿落地玻璃旁的小路走向泳池','沿两馆之间的小路回到俱乐部出口');
 say(inside,nearStand,'沿跑道外侧走向看台');
 say(rim,farStand,'沿跑道走向看台白门');
 for(const [i,[junction,door,id]] of pitchTurns.entries()){
   say(junction,door,'从边门进入西起第 '+(i+1)+' 片球场');
   say(anchors[id],door,'穿过边门，沿场边通道走')
 }
 say(175,176,'沿羽毛球馆外侧的路直走','沿羽毛球馆外侧走向体育馆');
 say(177,anchors.A21,'走到羽毛球馆入口');
 say(177,poolTurn,'沿树下小路走向游泳池','沿树下小路走向羽毛球馆');
 say(209,anchors.A44,'从石球步道对面走向三系楼正门');
 say(school,anchors.A27,'从操场一侧走到蓝色横字下的正门','沿台阶回到操场旁的横路');
 say(452,printCrossing,'从绿篱中间的缺口走向文印中心','从绿篱中间的缺口走向餐厅外的路');
 say(455,454,'穿过单车停放带到文印中心门前','穿过绿篱回到餐厅外的路');
 say(29,30,'沿弯道右侧人行道走向东门','沿文印中心旁的人行道回校内');
 say(30,31,'沿白色护栏外侧到东门蓝棚','从东门蓝棚沿人行道走向文印中心');
 say(453,451,'走到西北美食屋的玻璃门前','从西北美食屋走向风华餐厅一侧');
 say(w.approach,curve[1],'沿黄色弧梯上到汇合平台');
 say(w.footNode,wanBend,'从平台走右侧弧梯下楼');
 say(w.approach,368,'沿风华餐厅外墙回到广场');
 const stairLevels=new Map(curve.slice(1).map((node,i)=>[node,fork.mid*i/5]));
 stairLevels.set(w.approach,0);stairLevels.set(wanBend,fork.mid);
 stairLevels.set(w.footNode,fork.mid);stairLevels.set(anchors.L13,w.rise);
 return {recorded,diningTurn,gateNodes:{A:350,B:b,C:through,F:iron},behind,directions,stairLevels}
}
