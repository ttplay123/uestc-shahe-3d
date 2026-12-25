import {site,uv,grid,offset,frame} from './north-grid.js';
import {pf,parcel} from './video-rooms.js';

// Survey supplements in the same metre grid as the signed-off route plates.
// No photograph, device metadata or student information is used at runtime.
export function videoSurvey(data,north){
 const {nodes,edges,anchors}=data.network;
 const add=p=>nodes.push(p)-1,at=(u,v)=>add(site(u,v));
 // Direction hints and recorded-only routes key on the original arrays.
 const set=(id,u,v)=>nodes[id].splice(0,2,...site(u,v));
 function link(ids,kind='plaza'){
   for(let i=1;i<ids.length;i++)edges.push([ids[i-1],ids[i],kind])
 }
 function cut(a,b){
   const i=edges.findIndex(([x,y])=>x===a&&y===b||x===b&&y===a);
   if(i<0)throw Error('Missing survey segment '+a+'–'+b);
   edges.splice(i,1)
 }
 function say(i,j,forward,back){
   const directions=north.directions;
   const put=(a,b,txt)=>{
     if(!directions.has(nodes[a]))directions.set(nodes[a],new Map());
     directions.get(nodes[a]).set(nodes[b],txt)
   };
   put(i,j,forward);if(back)put(j,i,back)
 }
 function box(o,f,w,d){
   const {center,az,at:q}=f,l=w/2,h=d/2;
   Object.assign(o,{center,az,width:w,depth:d,ring:[q(-l,-h),q(l,-h),q(l,h),q(-l,h),q(-l,-h)]})
 }
 function block(id,u,v,U,V){
   const index=data.buildings.findIndex(b=>b.id===id),b=data.buildings[index];
   b.xy=site((u+U)/2,(v+V)/2);
   b.rings=[[[site(u,V),site(u,v),site(U,v),site(U,V),site(u,V)]]];
   b.area=Math.round((U-u)*(V-v));
   data.solid.find(([i])=>i===index)[2]=b.rings
 }
 function shop(id,u,v,width,d=.66){
   const o=data.edits.services.find(s=>s.id===id),f=grid(u,v,-Math.PI/2);
   box(o,f,width,d);o.wall=[f.at(-width/2,0),f.at(width/2,0)];
   o.source='按第 6、7 组录像校正临街小楼和门面。';
   data.landmarks[id][1]=o.center
 }
 // The service drive by the hospital and the east fence both end at
 // retractable gates. No through route can cross the hospital grounds.
 for(const [i,j] of [[160,161],[161,165],[109,161],[108,109],[108,166]])cut(i,j);
 set(160,278.3,-232.9);set(340,272,-244.4);set(108,343.21,-142);
 set(37,343.2,-21.54);set(36,332.11,-19.95);set(273,330.22,-1.19);
 set(232,344.27,-76.58);
 // Use the approach vertices on the inner side of the gates.
 set(109,253.26,-240.49);set(161,207,-244.32);
 set(165,253.26,-232.87);set(166,207,-232.87);
 cut(159,38);cut(393,414);link([159,165,38],'service');link([393,166,414],'service');
 link([165,109]);link([166,161]);
 // Leave clear standing space in front of the window sills at the
 // side walkway and the plate-glass entrance of the upper classroom wing.
 set(212,248.60,3.243);set(271,201.821,11.26);
 set(215,320.98,-86.41);set(216,269.24,-85.18);set(302,294.46,3.73);
 // The small footprint belongs behind the recessed corner of the lobby.
 block('A30',201.02,-78.99,205.72,-67.48);
 set(146,186.32,-75.27);set(332,189.49,-75.27);set(331,199.48,-75.27);
 for(const [id,node,u,v,U,V] of [['A22',375,224.58,-19.4,224.58,-2.13],
  ['A26',377,299.99,-96.45,299.99,-86.83],['A28',379,206.23,-96.43,206.23,-82.11]]){
   set(node,u,v);north.recorded[id]=node;
   anchors[id]=at(U,V);link([node,anchors[id]]);
 }
 anchors.A41=at(265.16,-141.29);north.recorded.A41=389;link([45,anchors.A41]);
 say(45,anchors.A41,'在弧形长廊的石柱之间找到逸夫楼正门','下台阶回到广场');
 say(379,anchors.A28,'从逸夫楼广场一侧过街，沿台阶走到医学院门前','从医学院走向逸夫楼广场路口');
 say(332,331,'从林荫路一侧登上医学院门前的台阶','从医学院门前回到林荫路');
 say(143,50,'从题字石右侧沿广场边的路向逸夫楼走','沿广场边的路经过题字石，回到林荫路');
 say(375,anchors.A22,'从校车停放区过街，走到信软大厦台阶前','从信软大厦走向校车停放区');
 // The path passes in front of the artwork, then behind the bus bays.
 for(const [i,p] of [[207.78,-23.44],[217.05,-24.21],[226.47,-24.57],[227,-34.1],
   [227,-44.56],[227,-56],[236,-56],[248.47,-56],[259,-56],[269,-56],[279,-56],
   [288,-56],[296,-56],[305.61,-51.19],[317.17,-45.42],[326,-41],[331.14,-41.16],
   [334.19,-49.87]].entries())set(i?i+302:301,...p);
 set(213,220.95,32.12);
 cut(149,213);link([149,at(186.15,35.18),at(198.95,35.18),at(207.09,32.12),213],'footway');
 const ends=data.edits.walkEnds;
 for(const [i,id] of ends.entries())if([165,166,215,216,232,331,206,207,210,330].includes(id[0]))ends[i]=[id[0],nodes[id[0]]];
 // The three photos looking around the west rear door are a single
 // stop. Only the two service lanes and the centre walk are connected.
 set(206,-7.007,-188.77);set(207,112.66,-188.334);set(330,55.034,-170.646);
 set(15,55.32,-98.27);set(357,55.30,-136.19);
 set(210,78.71,-86.578);set(211,78.71,-94.798);
 north.recorded.A35=5;anchors.A35=210;
 const optics=data.buildings.find(o=>o.id==='A35');
 optics.osmName??=optics.name;
 optics.name='光电科学与工程学院';
 say(211,210,'走向挂金色院名的门廊','从光电学院门口回到横路');
 say(9,206,'沿树阵旁的车道，经过导览牌，到主楼后门','从导览牌沿草坪回到三系楼前');
 say(15,357,'从石球之间进入主楼后花园','沿步道直走，穿过石球之间的空隙');
 block('A12',128.45,127,187.77,170.1);
 block('A14',194,113,203,126);
 shop('A14',194,117.26,6.12);
 data.edits.services.find(s=>s.id==='A14').facade='A14';
 shop('L12',198.5,84.35,6.59);
 // The cart sits against the front, on the supermarket side of the door.
 box(data.edits.grill,grid(193.08,120.21,-Math.PI/2),2.25,.79);
 set(450,191.77,117.26);set(456,191.77,110.15);
 set(412,193.61,108.5);set(466,203.11,108.45);
 cut(466,467);cut(467,372);cut(450,412);
 set(467,195.61,84.35);
 const market=at(195.61,95.18);
 anchors.A17=market;link([67,market,467]);link([market,at(195.59,108.48),412]);
 data.edits.services.find(o=>o.id==='L12').access=[67,market,467];
 say(67,market,'朝路边一分店的红色店招走','从超市回到路口');
 say(market,467,'沿着超市橱窗到文创店','沿橱窗回到校园超市');
 say(456,450,'沿白色小屋走到新疆菜门前','从新疆菜门口向校园超市走');
 const alley=at(122.13,173.86),inner=at(135.25,180.34),corner=at(131.43,175.31);
 cut(452,453);link([453,alley,452],'service');
 link([alley,at(128.45,173.86),corner,inner,455]);
 say(corner,inner,'沿单车停放带去文印中心','往蓝色顶棚下的巷口走');
 const cardDoor=at(142.4,173.8);
 link([corner,at(135.24,173.81),cardDoor,at(145.09,174.14),at(151.69,174.14),at(154.1,173.35)]);
 const w=data.edits.wanyou;
 const eastCorner=at(180.7,110.51),eastApron=at(176.76,111.28);
 link([151,eastCorner,eastApron,at(171.16,117.9),anchors.A12]);
 link([eastApron,north.diningTurn]);
 say(north.diningTurn,w.approach,'经过风华正门，走向门左边的弧梯','下到广场，沿墙朝右侧正门走');
 north.recorded.A12=124;
 link([456,at(194.78,108.3),market]);
 const st=data.edits.station;
 box(st,offset(parcel,12.6,-3.85),25.2,7.7);
 st.source='第 9 至 11 组实拍。顺丰旁的蓝色铁皮房，有取件门和收银门。';
 data.landmarks.L01[1]=st.center;
 // Keep the dorm walk public. The two doors connect through the room,
 // but never send a cyclist or a through route into its narrow aisles.
 cut(224,225);
 const pickup=add(pf(11,-2.39)),till=add(pf(1.3,-2.39));
 set(126,22.53,283.42);set(224,18.06,291.91);
 link([224,pickup,till,225],'service');anchors.L01=pickup;
 say(224,pickup,'经过顺丰，沿蓝色铁皮房到取件门','沿蓝色外墙经过顺丰回到花园');
 say(till,pickup,'从收银门沿外墙走到取件门','从取件门沿外墙走向收银门');
 say(till,225,'经过车棚往 15 栋方向走','沿车棚前的路走到收银门旁');
 // The covered walk between the fourth teaching building and the
 // laboratory is open below the upper floors. Keep one connected path.
 set(327,-43.874,9.541);set(328,-49.766,9.541);set(378,-40.226,9.571);
 set(320,-17.398,10.211);set(321,-11.47,12.24);
 set(322,-9.431,15.54);set(323,-8.611,20.476);
 set(324,-6.821,13.178);set(325,-2.044,11.249);set(326,6.516,9.011);
 set(277,6.515,4.121);set(278,-17.652,.029);
 set(275,14.581,1.964);set(276,11.54,3.749);
 link([327,328]);say(328,327,'从架空连廊下穿过，进入学院内院','从连廊下穿过，往五人制球场走');
 const exit=at(23.12,5.57),palm=at(13.583,8.912);
 cut(18,19);link([18,exit,19],'service');link([exit,palm,326]);
 say(exit,palm,'沿单车停放带进入科技实验大楼内院','沿浅色铺砖路回到路口');
 say(322,323,'从两座苏铁花台之间上台阶，进入学院门廊','从学院雨棚下到内院');
 const four=at(-56.412,-30.661),steps=at(-56.272,-20.448);
 cut(63,382);link([63,four,382],'residential');link([four,steps,at(-56.247,-16.631)]);
 anchors.A33=steps;
 north.mealStops={cross:exit,four,school:540};
 say(four,steps,'从第四教学楼题字下方进入外廊','从第四教学楼外廊往横路走');
 // Both approaches meet at the same bicycle rank. Take the footpath
 // past the cycad, not a shortcut across the hedges or the blocks.
 cut(126,127);link([126,at(17.58,281.37),at(5.63,283.8),127],'footway');
 cut(55,231);
 const turning=at(-78.67,317.79);
 link([231,at(-75.63,318.44),turning,55],'service');
 cut(55,56);set(56,-91.21,333.26);link([turning,56],'service');
 const at12=at(-97.476,344.86),junction=at(-96.9,355.67),under17=at(-68.122,355.61);
 const at18=at(-28.338,355.61),split=at(-28.716,327.58);
 link([56,at12,junction,under17,at18,at(-28.44,337.28),split],'service');
 cut(363,228);link([363,split,228],'service');
 const under16=at(-117.52,356.065),under15=at(-3.84,324.35);
 cut(225,226);link([225,under15,226],'service');
 link([junction,under16],'service');
 for(const [id,i,u,v] of [
   ['A04',at12,-89.33,343.621],['A02',under17,-68.12,361.13],['A05',under16,-117.52,357.52],
   ['A01',at18,-29.48,359.64],['A03',under15,-3.787,331.66]
 ]){
   const door=at(u,v);
   link([i,door],'footway');anchors[id]=door
 }
 say(split,228,'沿花园外侧，经过红砖宿舍往石球路口走','沿绿篱走到 15 栋与红砖楼之间的路口');
 say(turning,56,'从石球间向右，沿围栏走到白色隔栏旁','沿网球场围栏回到石球路口');
 say(at12,junction,'沿红砖宿舍端墙到车棚前的横巷','沿白色隔栏走到红砖宿舍的山墙');
 say(junction,under17,'沿单车停放带前往 17 栋','穿过宿舍之间的巷道，往车棚走');
 // The path between the tennis and padel courts is also the all-hours
 // alternative to the white gate. The route passes between the bollards.
 set(423,-25.763,241.419);set(54,-68.45,299.1);
 const branch=at(-34.46,252.46);
 cut(423,53);link([423,branch,53],'service');
 link([branch,at(-39.28,251.4),at(-47.78,250.9),at(-66.5,244.14),
   at(-77.54,249.181),at(-128.91,228.49),112],'footway');
 north.poolGate=[361,54];
 // Connect the two existing approach vertices through the open colonnade
 // without sending a visitor through the closed glass or a square pier.
 link([331,at(198.96,-82.11),anchors.A28],'footway');
 say(54,361,'穿过白门，沿网球场围网走','沿网球场往宿舍路走，穿过白门');
 // A recess on the old cadastral outline cut straight across the gate and
 // the turning space. Tie the checked edge back into the two old vertices.
 const rim=data.campus[0][0];
 rim.splice(33,3,...[[-155.53,296.18],[-154.16,296.37],[-148.29,280.6],[-114.09,293.36],[-113.06,290.59]].map(q=>site(...q)));
}
