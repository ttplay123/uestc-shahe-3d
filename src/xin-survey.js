import {market,marketRing} from './market-plan.js';

// December walk-through. Keep the imported map intact on disk; all consumers
// (including the building catalogue and 2D fallback) see the same corrections.
export function survey(data,basis,lerp){
 const block=Object.fromEntries(data.buildings.map(b=>[b.id,b]));
 // The side and front views from the tunnel meet at these two context
 // footprints. The red residential block has no mapped floor count.
 const streetBlocks=data.context.blocks.filter(([,r,id])=>[733459024,846885149].includes(id));
 for(const b of streetBlocks)if(b[0]==null&&b[2]===846885149)b[0]=6;
 // Only the skyline is visible above the brick building. Reuse a mapped
 // background footprint. The height is an estimate from the gate panorama.
 const skyline=data.context.blocks.find(([,r,id])=>id===1342679339);
 if(skyline)skyline[0]??=23;
 const net=data.network,{nodes,anchors,edges}=net;
 const point=p=>nodes.push(p)-1;
 const join=(a,b,k='xinPath',id=0)=>edges.push([a,b,k,id]);
 const split=(a,b,t)=>{
   const edge=edges.find(e=>e[0]===a&&e[1]===b||e[0]===b&&e[1]===a);
   const i=point(lerp(nodes[a],nodes[b],t));
   join(i,edge[1],edge[2],edge[3]);edge[1]=i;return i
 };
 const project=(p,a,b)=>{
   const [x,y]=nodes[a],dx=nodes[b][0]-x,dy=nodes[b][1]-y;
   return ((p[0]-x)*dx+(p[1]-y)*dy)/(dx*dx+dy*dy)
 };
 const ring=(at,w,d)=>[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([s,t])=>at(s*w/2,t*d/2));
 // Keep both ends of the mapped courtyard frontage and the street door.
 // The centre of the old straight segment put the entrance halfway along
 // the glazed dining bay. Align it with the bend opposite the road corner.
 const restaurant=block.B09,food=data.edits.gui,door=food.court;
 const facade=frame(basis(door.center,door.az)(-9.1,0),door.az);
 const outline=restaurant.rings[0][0],hinge=facade.at(-3.05,0);
 outline.splice(9,2,hinge);
 const wing=frame(hinge,Math.atan2(hinge[1]-outline[0][1],hinge[0]-outline[0][0]));
 // The west service strip in the old footprint includes the covered alley,
 // plant and the recess behind the side exit. Stop the hall at its brick wall.
 const axis=Math.atan2(food.street.center[1]-facade.center[1],food.street.center[0]-facade.center[0]);
 const hall=frame(facade.center,axis),sideX=-20.15,sideT=7.45;
 outline[0]=outline[outline.length-1]=wing.at((sideX-hall.local(hinge)[1])/Math.cos(wing.az-axis+Math.PI/2),0);
 outline[1]=hall.at(18.95,sideX);
 outline[2]=hall.at(20.08,-17.62);
 const side=frame(hall.at(sideT,sideX),axis+Math.PI);
 food.side={id:'L21',center:side.center,az:side.az,width:3.58,depth:.74,
   ring:ring(side.at,3.58,.74),wall:[outline[0],outline[1]]};
 data.landmarks.L21=['桂苑餐厅侧门',side.center,'生活'];
 restaurant.flags.push('院内折角和侧门巷道据实拍估计');
 food.source='据桂苑一楼实拍、墙上平面示意和现场说明校准，门宽、餐桌位置、通廊长度为估计。';
 restaurant.area=Math.round(Math.abs(outline.slice(1).reduce((v,p,i)=>v+outline[i][0]*p[1]-outline[i][1]*p[0],0))*.5);
 for(const part of data.solid)if(data.buildings[part[0]]===restaurant)part[2]=restaurant.rings;
 Object.assign(door,{center:facade.center,wall:[hinge,outline[8]],ring:ring(facade.at,door.width,door.depth)});
 nodes[food.inner]=door.center;
 // The short drive ends at the outbuilding beside the last restaurant bay.
 // The two service walls continue back to the older, recessed footprint.
 const serviceYard={door:32.44,front:.71,right:37.17,
   ring:[outline[7],facade.at(37.17,-13.86),facade.at(37.17,.71),facade.at(23.5,.71)]};
 nodes[81]=facade.at(serviceYard.door,13.528);
 nodes[288]=facade.at(serviceYard.door,2.08);
 // The recorded footpath now follows the outer rail, not the tables.
 for(const [i,u,v] of [[289,23.61,8.92],[290,19.54,7.48],[291,11.73,7.22],
   [anchors.B09,.44,7.14],[292,-10.9,10.1],[293,-17.69,12.92],[294,-18.85,13.54],
   [295,-19.34,14.59],[296,-18.65,15.58],[297,-14.16,16.13],[298,-11.59,9.04],[299,-10.13,11.71]]){
   nodes[i]=facade.at(u,v)
 }
 const roadside=frame(food.street.center,food.street.az);
 // Leave a level turning area beyond the street doorway and the bridge approach.
 const streetLimit=8.9;
 const guiFront={serviceYard,facade,wing,hall,side,sideX,sideT,roadside,streetLimit,corner:-3.05,end:facade.local(outline[8])[0],start:wing.local(outline[0])[0]};
 const crossing=split(food.inner,food.outer,sideT/Math.hypot(...hall.local(food.street.center)));
 const sideDoor=point(side.center),lane=point(side.at(0,2.08));
 anchors.L21=lane;
 const turn=point(hall.at(-7.78,sideX-2.08)),walkOut=point(hall.at(-11.26,-22.23));
 join(crossing,sideDoor,'guiSide');join(sideDoor,lane,'guiSide');
 join(lane,turn);join(turn,walkOut);join(walkOut,295);
 // Right out of the street door, along the tactile strip towards Xin gate.
 // The north stub used to continue off-site beyond the foot of the bridge.
 nodes[449]=roadside.at(streetLimit-1.25,9.26);
 const pavement=point(roadside.at(-37.6,5.04)),gateEnd=point(roadside.at(-48.5,5.04));
 join(anchors.L11,pavement,'guiWalk');join(pavement,gateEnd,'guiWalk');
 Object.assign(food,{crossing,sideDoor,lane,turn,walkOut,pavement,gateEnd});
 function frame(center,az){
   const c=Math.cos(az),s=Math.sin(az);
   return {center,az,at:basis(center,az),local:([x,y])=>[(x-center[0])*c+(y-center[1])*s,(x-center[0])*s-(y-center[1])*c]}
 }
 function wall(id,side,t,out){
   const r=block[id].rings[0][0],a=r[side],b=r[side+1],p=lerp(a,b,t);
   const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
   return frame(p,angle+(frame(p,angle).local(out)[1]<0?Math.PI:0))
 }
 // The old two overlapping polygons covered the same dorm and the college.
 const separate=(id,r,xy,levels)=>{
   const b=block[id];r.push(r[0]);
   b.rings=[[r]];b.xy=xy;b.partlevels=[levels];
   b.area=Math.abs(r.slice(1).reduce((a,p,i)=>a+r[i][0]*p[1]-r[i][1]*p[0],0))/2;
   b.flags=['现场对位，分界估计'];
   data.solid.push([data.buildings.indexOf(b),levels,b.rings])
 };
 data.solid=data.solid.filter(([i])=>!['B12','B13'].includes(data.buildings[i].id));
 separate('B12',[[-311.85,-159.76],[-349.01,-168.21],[-345.47,-183.67],[-308.26,-175.21]],[-328.9,-171.7],4);
 separate('B13',[[-292.58,-197.56],[-301.45,-159.7],[-307.62,-161.1],[-308.11,-158.91],[-311.85,-159.76],[-308.26,-175.21],[-302.34,-199.87]],[-302,-179],4);
 const yard=wall('B05',8,.5,nodes[90]);
 const home=wall('B06',3,.485,nodes[404]);
 // Each brick court has a glazed end door, separate from the numbered
 // residence entrances. Xin 1 and 2 face each other across the same path.
 const two=wall('B07',4,.495,nodes[405]),one=wall('B10',0,.505,nodes[405]);
 const ends=[wall('B08',2,.5,nodes[133]),wall('B11',2,.5,nodes[134])];
 const backs=[wall('B07',2,.5,nodes[404]),wall('B10',4,.5,nodes[407])];
 const courtAxis=lerp(one.center,two.center,.5);
 nodes[405]=courtAxis;
 const courtEntries={};
 for(const [id,f] of [['B10',one],['B07',two]]){
   anchors[id]=point(f.at(0,5.52));join(405,anchors[id]);
   courtEntries[id]=anchors[id]
 }
 // Only the single-storey round bay of the original B16 outline is the
 // activity room. Retain the staff apartments and the covered walk behind.
 const club=wall('B16',18,.54,nodes[80]);
 const clubRing=data.solid.find(([idx,levels])=>data.buildings[idx]===block.B16&&levels===1)[2][0][0];
 const staffParts=data.solid.filter(([idx,levels])=>data.buildings[idx]===block.B16&&levels>1)
   .flatMap(([,levels,polys])=>polys.map(([ring])=>({ring,levels})));
 const customClubWall=(part,p,q)=>{
   if(part===1)return true;
   const [x,v]=club.local(p),[u,z]=club.local(q);
   return Math.abs(v)<.13&&Math.abs(z)<.13||
     part===2&&Math.abs(x-2)<.15&&Math.abs(u-2)<.15
 };
 const clubJunction=split(79,80,project(club.center,79,80));
 const clubPoint=club.at(-1.28,-3.53);
 data.landmarks.L20=['欣苑活动室',clubPoint,'生活'];
 anchors.L20=point(club.at(0,3.9));join(clubJunction,anchors.L20);
 const court=[
   wall('B05',11,.53,nodes[91]),yard,wall('B05',5,.52,nodes[91])
 ];
 const six=wall('B18',2,.406,nodes[300]);
 const platform=wall('B18',3,.47,nodes[77]);
 const college=wall('B13',0,.555,nodes[82]);
 const reform=wall('B12',0,.48,nodes[78]);
 const storefront=wall('B05',4,.48,nodes[78]);
 const store=frame(storefront.at(market.offset,0),storefront.az);
 const tea=wall('B05',12,.52,nodes[132]);
 const sign=wall('B05',3,.835,nodes[87]);
 const marketFacade=(a,b)=>[store,sign].some(f=>Math.abs(f.local(a)[1])<.025&&Math.abs(f.local(b)[1])<.025);
 const screen=wall('B05',11,.81,nodes[91]);
 const courtyardStore=wall('B05',5,.173,nodes[91]);
 const dorms={B06:home,B05:yard,B18:six,B13:college,B12:reform,B10:one,B07:two};
 const shops=data.edits.shops;
 function updateShop(id,ref,width,depth,detail){
   const {center,az,at}=ref;
   Object.assign(shops.find(s=>s.id===id),{center,az,width,depth,ring:ring(at,width,depth),doorway:detail});
   data.landmarks[id][1]=center
 }
 updateShop('L02',frame(store.at((market.left+market.right)/2,market.back/2),store.az),market.right-market.left,-market.back,'欣5靠桂苑一翼的底层，蓝棚朝院内道路。');
 shops.find(s=>s.id==='L02').ring=marketRing(store);
 const parcel=frame([-344,-227.92],Math.atan2(18.26,72.51)+Math.PI);
 updateShop('L06',parcel,6.06,2.44,'从大门沿欣6走到底，右转前左手靠围墙。服务窗朝向暂估。');
 const south=split(432,300,project(parcel.center,432,300));
 anchors.L06=south;
 anchors.B18=split(432,south,project(six.center,432,south));
 const storeJunction=split(78,90,project(store.center,78,90));
 const landing=point(store.at(0,8.24)),entrance=point(store.at(0,1.79));
 join(storeJunction,landing);join(landing,entrance);
 anchors.L02=entrance;
 // Follow the orange sign, round the corner of Xin 5 and approach the blue
 // canopy from the side. A straight line here would enter the shop wall.
 const marketPath=[walkOut,point(sign.at(-3,4)),point(storefront.at(10.76,5.44)),point(store.at(2.86,8.24)),landing];
 for(let i=1;i<marketPath.length;i++)join(marketPath[i-1],marketPath[i]);
 food.marketPath=marketPath;
 const facultyJunction=split(82,83,project(college.center,82,83));
 anchors.B13=point(college.at(0,5.19));join(facultyJunction,anchors.B13);
 // Separate from the through road that runs behind the college.
 const dormApproach=point(reform.at(0,4.9));join(89,dormApproach);
 anchors.B12=dormApproach;
 const bend=split(77,81,.26),lead=point([-269,-196.6]);
 join(anchors.T01,lead);join(lead,bend);
 // A visit ends out on the viewing terrace. Only the approach to the
 // head of the stairs is recorded on the source map.
 const end=nodes[286],spur=nodes[287];
 const lookout=frame(end,Math.atan2(end[1]-spur[1],end[0]-spur[0])-Math.PI/2);
 anchors.B04=point(lookout.at(0,-14.6));
 join(286,anchors.B04);
 // A gate viewed from inside: u increases towards the outbound lane.
 const gateData=data.edits.gates.find(g=>g.id==='G04'),gate=frame(gateData.center,gateData.az);
 // The parking lane is inside the wall behind the planted strip. The
 // old parcel polygon traced the kerb in front of the parking bays.
 const gardenEdge=frame(gate.at(9.46,2.2),gate.az-Math.PI/2-.016);
 // The same wall continues behind the second bank of nose-out bays.
 const wallEnd=104.68,boundary=data.campus[1][0];
 boundary.splice(16,1,gardenEdge.at(106.73,.076),gardenEdge.at(wallEnd,-5.03),
   gardenEdge.at(0,-5.03),gardenEdge.at(-1.46,-5.03));
 gateData.width=11.72;gateData.ring=ring(gate.at,11.72,3.6);
 const outside=447,inside=anchors.G04;
 nodes[inside]=gate.at(0,5.9);
 const street=edges.find(e=>e[0]===inside&&e[1]===outside||e[1]===inside&&e[0]===outside);
 const apron=point(gate.at(0,-5.7));
 join(gateEnd,apron,'guiWalk');
 street[0]=outside;street[1]=apron;
 for(const side of [-1,1]){
   const a=point(gate.at(side*4.34,-2.25)),b=point(gate.at(side*4.34,2.25));
   const path=side<0?[apron,a,b,inside]:[inside,b,a,apron];
   for(let i=1;i<path.length;i++)join(path[i-1],path[i],side<0?'gateIn':'gateOut',543815810)
 }
 // The road past Xin 3 wraps around the palm lawn. The two blue door
 // plates are on opposite sides of the bend, not on the through road.
 const row=frame(lookout.center,lookout.az+.033);
 const international=wall('B03',1,.793,nodes[279]),four=wall('B02',2,.092,nodes[281]);
 const at=row.at;
 // The service road ends at a masonry return, flush with the fence
 // behind Xin 4. Its far corner starts the ironwork beside the water tank.
 const blindStart=at(-66.79,33.94);
 boundary[8]=at(-66.79,-20.48);
 boundary[9]=at(-66.79,48.16);
 boundary[10]=at(-45.99,49.52);
 const courtEnd=wall('B01',4,.5,nodes[279]);
 const palmEnd=wall('B03',2,.5,nodes[287]);
 const leftWing=wall('B03',4,.5,lookout.center);
 const rightWing=wall('B05',13,.5,lookout.center),teaEnd=wall('B05',12,.5,nodes[132]);
 Object.assign(dorms,{B02:four,B03:international});
 for(const [i,x,z] of [[403,-24.38,17.94],[280,-30.48,18.85],[402,-34.64,25.31],
   [281,-34.99,30.47],[282,-35.28,34.88],[283,-41.35,41.23],
   [284,-48.19,41.77],[285,-64.96,41.77],[279,-30.48,5.65]])nodes[i]=at(x,z);
 // Short tangent sections keep both the route and the paint on the asphalt.
 const arc=(i,j,x,z)=>{
   const e=edges.find(([a,b])=>a===i&&b===j||a===j&&b===i);
   const k=point(at(x,z));join(k,e[1],e[2],e[3]);e[1]=k;return k
 };
 const arc1=arc(282,283,-36.37,38.17),arc2=arc(arc1,283,-38.44,40.28);
 const drive=[287,403,arc(403,280,-27.68,17.77),280,arc(280,402,-33.25,21.43),
   402,281,282,arc1,arc2,283,284,285];
 // Only the lane carries vehicles. The court and the stair approach are stone.
 for(const e of edges){
   const [i,j]=e;
   const from=Math.min(i,j),to=Math.max(i,j);
   if(from===279&&to===280||from===286&&to===287)e[2]='xinPath'
 }
 anchors.B03=point(international.at(0,2.51));
 anchors.B02=point(four.at(0,2.52));
 join(279,anchors.B03);join(281,anchors.B02);
 // The long banded block across the road is already on the base map.
 // Its storey count is missing there. Keep the footprint, using the view
 // from the landings to estimate the roofline and the number of strips.
 const opposite=data.context.blocks.find(([,r,id])=>id===842355641);
 if(opposite)opposite[0]??=6;
 const north={row,blindStart,opposite,international,four,courtEnd,palmEnd,leftWing,rightWing,teaEnd,drive};
 return {north,frame,wall,wallEnd,gardenEdge,home,one,two,ends,backs,club,clubRing,staffParts,customClubWall,clubJunction,courtEntries,court,yard,dorms,six,platform,college,reform,store,marketFacade,tea,screen,sign,courtyardStore,parcel,gate,storeJunction,bend,lead,facultyJunction,streetBlocks,skyline,guiFront,lookout}
}
