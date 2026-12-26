import test from 'node:test';
import assert from 'node:assert/strict';
import {site,uv,gates} from '../src/north-grid.js';
import {data,north,d2,lerpXY,places} from '../src/places.js';
import {canWalk,routeFrom} from '../src/routes.js';
import {canRide,pedestrianZone} from '../src/cycling.js';
import {followCamera,cameraCeiling,groundLevel,indoorAxis} from '../src/walking.js';
import {northDiagram} from '../src/north-locator.js';
import {frontDoors,stripeDoor,diningTables,stalls,parcel,pf,racks,videoRoom,cardWindow,partition} from '../src/video-rooms.js';
import {surveyLocation} from '../src/survey-location.js';
import {standing} from '../src/entrances.js';
import {corner,faceWest,faceSouth,landing,incline,medStone,portalColumns,medicalLevel} from '../src/medical-plan.js';
import {hospital,gateParts,hospitalNotice} from '../src/east-campus-plan.js';
import {surveyedDoors} from '../src/video-districts.js';
import {institute,fieldDoor,linkAxis} from '../src/college-plan.js';
import {gardenHeight,squareBeds} from '../src/garden-plan.js';
import {carParks} from '../src/garage-layout.js';
import {P,whiteGate,gateClosed,gateNotice,settleGate,setLaneLight} from '../src/swim-lane.js';

// Independent control points in campus metres. Shots separated by a cut
// remain separate, including the two stationary pans behind the main hall.
// Densify the segments at test time, with both axles facing down the path.
const paths=[
 ['一教二教之间',true,[
   [[151,-234.7],[168,-234.7],[182,-234.7],[188,-234.7],[201,-234.7],[215,-234.7],[225,-234.7],[235,-234.7],
    [245,-234.7],[255,-234.7],[265,-234.7],[270,-234],[273.5,-231],[274.2,-226],[275.3,-218],[275.6,-212]],
 ]],
 ['逸夫楼广场',true,[
   [[272.5,-210],[272.2,-218],[271,-226],[269.6,-229.7],[267,-231.1],[259,-231.1],[241,-231.1],[221,-231.1],
    [202,-231.1],[194,-230.2],[189.6,-227],[188.3,-218],[188.3,-201],[188.3,-182.7],[188.3,-169],[188.3,-145],
    [188.3,-130],[188.3,-108],[189.5,-102],[193.8,-98.2],[200,-97.9],[221,-97.9],[240,-97.9],[256,-97.9],
    [265.5,-100],[268.4,-107],[266,-116],[263.3,-136],[263,-153],[266.3,-168],[270.6,-181],[272.4,-193],
    [272.8,-201]],
 ]],
 ['医学广场与信软大厦',true,[
   [[265.5,-145],[265.9,-136],[267.5,-120],[269.6,-106],[269.6,-100],[265,-95],[260,-94.3],[236,-94.3],
    [218,-94.3],[198,-94.3],[193,-93],[189,-90],[188.6,-82],[188.6,-76],[188.6,-59],[188.6,-40],[188.6,-30],
    [189,-24],[192.5,-21],[207,-21],[227,-21],[253,-21],[274,-21],[299,-21],[319,-21],[326,-21]],
 ]],
 ['东侧尽头',true,[
   [[337.4,-20],[339.3,-21],[341,-25],[341,-30],[341,-50],[341,-62],[341,-82],[341,-94],[341,-100],[341,-113],
    [341,-133],[341,-142]],
 ]],
 ['三教至主楼后广场',true,[
   [[343.4,-141],[343.4,-124],[343.4,-107],[342.4,-101],[338,-95],[329,-94.4],[316,-94.4],[301,-94.4],[277,-94.4],
    [266,-94.4],[249,-94.4],[228,-94.4],[208,-94.4],[187,-94.4],[165,-94.4],[134,-94.4],[109,-94.4],[93,-94.4],
    [81,-94.4],[70,-94.4],[60,-94.4]],
   [[58,-96],[55,-100],[55,-101]],
 ]],
 ['白楼与新疆菜',true,[
   [[67,-98],[92,-98],[108,-98],[129,-98],[151,-98],[170,-98],[181,-98]],
   [[188.6,-78],[188.6,-59],[188.6,-36],[188.6,-28],[188.6,-17],[188.6,0],[188.6,21],[188.6,33],[188.6,56],
    [188.6,70],[188.6,79],[188.6,88],[188.6,97],[188.6,104],[188.6,110]],
 ]],
 ['风华一楼',false,[
   [[187.7,112],[184.8,110.55],[181.5,110.25],[177.1,110.73],[173.8,113.5],[172,117],[170,118],[169,123],
    [169,128],[169,131],[169,135],[169,139],[168.8,144],[167,145.1],[161,145.1],[156,145.1],[149,145.1]],
   [[140.8,133.5],[140.8,133.3],[141.3,134],[141.9,136],[142,137.5],[142.2,141],[142.5,144],[142.5,147],
    [142.5,153],[142.5,158],[140.62,159.21]],
 ]],
 ['校园卡与东门',false,[
   [[139.93,161.75],[141.15,163.5],[142.4,166.5],[142.4,170.8],[142.4,172.4],[141.9,173],[140,173.8],[135.5,173.8],
    [131.3,173.8],[128.5,173.8],[126.3,173.8],[128.86,174.23],[131.43,175.31],[135.25,180.34],[135.25,186.5],
    [135.3,195.6],[135.6,199.9]],
   [[139.85,200.99],[141.25,201.68],[140.85,201.8],[139.77,201.8],[138.45,201.94]],
 ]],
 ['花园与顺丰',false,[
   [[86,204.8],[85,204.8],[80.6,204.8],[76,204.8],[72,204.8]],
   [[50,231.5],[48,233],[45,234],[42,236],[39,238],[35.7,240],[32,242],[27,244],[23,245.6],[21.6,247.4],
    [21.2,250],[21.2,255.4],[21.2,260]],
   [[24.8,265],[24.8,267],[24.8,270],[24.8,272.4],[24.6,276],[24,278.4]],
   [[24,278.5],[23,281],[21.9,283],[19.9,286.8],[18.3,289.8]],
 ]],
 ['菜鸟驿站',false,[
   [[16.414,302.641],[17.287,302.494],[18.162,301.155],[19.365,299.314],[21.061,296.719],[22.702,294.208],
    [23.099,294.312],[24.13,295.057],[24.345,295.843],[24.077,296.325]],
   [[12.283,310.333],[11.595,310.839],[10.02,310.049],[7.97,308.709],[7.326,308.049]],
 ]],
 ['宿舍巷',false,[
   [[5.7,313],[2,318.5],[-0.5,322],[-4,324.7],[-10,326.3],[-16,327],[-24,327.6],[-28.7,327.7],[-35,327.5],
    [-42,327.3],[-49.5,326],[-58,324]],
   [[-70,320],[-75.5,318.5],[-78.7,318],[-83,323.5],[-88.4,330.3],[-91.2,334.3],[-94,338.4],[-97,344.7],
    [-95.6,348.9],[-96.7,352],[-97,354.5],[-97,355.5]],
 ]],
 ['科技实验大楼与四教',true,[
   [[-93,336],[-90.5,331],[-84.1,321.5],[-78.2,313],[-69,301.2],[-64.6,293.5],[-53.8,279.4],[-42.3,264],
    [-33.6,252.3],[-24,239],[-12.1,223],[-4.5,212.7],[0,206.5],[5.6,205.4],[12.3,205.4],[16.8,205.5],[20.2,204.6],
    [21,202],[21,195],[21,184],[21,164],[21,138],[21,115],[21,95],[21,74],[21,60],[18,57],[10,56.7],[3,56.7],
    [-9,56.7],[-23,56.7],[-44,56.7],[-60.2,56.7],[-70,56.7],[-72.7,55.7]],
   [[-77,39.7],[-77,31],[-77,11],[-77,-5],[-77,-18.4],[-77,-26.7],[-73,-31.9],[-63,-32],[-55.6,-32],[-43.3,-32],
    [-20,-32],[4,-32],[18,-32],[23,-30],[24.6,-23],[24.7,-14],[20,-3],[14.3,2.25],[6,5.3],[-0.85,6.7],[-8.1,8.3],
    [-10.45,10.2],[-10.45,12.15],[-5,12.2],[3,10],[15,8.9],[21,5.6],[21,0],[21,-14],[21,-23.5],[24,-31],
    [32,-32]],
 ]],
 ['主楼背面',true,[
   [[54,-45],[54,-56],[54,-71],[54,-82],[54,-89],[51,-93.6],[43,-94.8],[29,-94.8],[10,-94.8],[-2,-94.8],
    [-6,-95.7],[-7,-102],[-7,-116],[-7,-134],[-7,-148],[-7,-162]],
   [[-7,-172]],
   [[-7,-168]],
 ]],
 ['体育馆至清运院和白门',true,[
   [[-268.2,43],[-268.8,44.6],[-268.6,45.55],[-266.25,46.28],[-257.3,50.05],[-245,55.2],[-232.3,60.53],
    [-219.5,65.9],[-210,69.9],[-202.95,72.91],[-197.6,75.32],[-195.94,77.13],[-196.87,80.2],[-199.5,87.4],
    [-202.1,94.5],[-204.71,101.6],[-207.55,109.42],[-210.25,116.88],[-213.6,126.1],[-216.93,135.18],[-218.86,140.18],
    [-219.36,143],[-218.79,147.8],[-215.7,156.6],[-211.48,168.8],[-206.1,184.16],[-203.44,191.49],[-201.56,195.42],
    [-197.82,197.8],[-191.27,200.13],[-184.78,202.4],[-177.8,204.96],[-173.72,206.27],[-166.23,208.35],
    [-158.85,211.55],[-151.35,214.78],[-143.9,217.93],[-138.43,220.42],[-135.86,223.66],[-133.99,227.5],
    [-134.489,230.572],[-136.823,237.546],[-140.655,248.914],[-143.193,256.409],[-145.589,262.72],[-146.602,266.238],
    [-147.279,269.859],[-148.337,273.755],[-150.677,277.397],[-152.752,282.077],[-155.253,289.042],[-156.576,290.587],
    [-158.894,290.737],[-163.558,289.19],[-170.108,286.748],[-177.088,284.146],[-182.86,281.994],[-186.94,280.228],
    [-188.514,278.467],[-188.287,275.969]],
   [[-188.287,275.969],[-187.918,276.01],[-187.14,276.556],[-186.738,277.453],[-185.872,278.566],[-183.534,279.651],
    [-181.698,280.336],[-177.106,282.047],[-171.409,284.171],[-164.55,286.728],[-160.465,288.252],[-158.068,288.377],
    [-156.135,285.97],[-153.627,279.243],[-150.994,275.272],[-149.621,273.276],[-148.56,270.833],[-147.288,269.568],
    [-145.29,269.448],[-139.615,271.457],[-132.428,274.137],[-121.784,278.105],[-111.064,282.101],[-99.571,286.77],
    [-87.461,291.872],[-81.009,294.577],[-78.65,295.979]],
   [[-78.65,295.979]],
   [[-78.65,295.979],[-84.412,295.058],[-94.102,291.222],[-104.413,286.876],[-115.24,282.711],[-128.546,277.75],
    [-141.045,273.09],[-146.803,270.698],[-149.458,268.833],[-148.828,265.568],[-146.405,258.211],[-142.133,246.036],
    [-138.011,234.093],[-136.127,228.723],[-137.94,225],[-140.21,221.94],[-145.7,219.59],[-151.66,216.98],
    [-160.33,213.22],[-167.6,210.24],[-177.3,207.45],[-187.42,203.79],[-195.66,200.9],[-199.69,199.38],
    [-203.42,196.82],[-205.66,191.78],[-209.2,181.56],[-213.45,169.49],[-216.6,160.38],[-220.91,148.15],
    [-221.6,144.13],[-220.93,139.6],[-218.5,132.99],[-214.9,123.02],[-211.72,114.36],[-208.98,106.93],[-206.71,100.7],
    [-204.87,95.83],[-202.82,90.17],[-200.82,84.59],[-198.49,78.33],[-198.36,77.14],[-202.8,75.39],[-212.08,71.51],
    [-222.01,67.34],[-231.65,63.31],[-241.92,58.98]],
 ]],
];
function checkCamera(p,yaw,name){
 for(const tilt of [-.62,.16,.51]){
   const cam=followCamera(p,yaw,tilt);
   assert.ok(canWalk(cam.pt,true),name+' camera on wrong side of wall');
   assert.ok(cam.y<=cameraCeiling(cam.pt)+1e-6&&cam.y>groundLevel(cam.pt)+.89,name+' bad vertical clearance');
   assert.ok(Number.isFinite(cam.pitch)&&cam.dist>=0&&cam.dist<=4.32,name+' bad follow arm')
 }
}
function trace(points,ride,name){
 let last;
 for(let i=0;i<Math.max(1,points.length-1);i++){
   const a=site(...points[i]),b=site(...(points[i+1]||points[i]));
   const n=Math.ceil(d2(a,b)/.113);
   const yaw=Math.atan2(b[0]-a[0],b[1]-a[1]);
   for(let j=0;j<=n;j++){
     const p=lerpXY(a,b,j/(n||1)),y=groundLevel(p);
     if(!canWalk(p)||ride&&!canRide(p,yaw))assert.fail(name+' blocked at '+uv(p));
     if(last!==undefined&&Math.abs(last-y)>.081)assert.fail(name+' grade discontinuity at '+uv(p));
     if(j===0||j===n)checkCamera(p,yaw,name);
     last=y
   }
 }
}
for(const [name,ride,clips] of paths)test(name+' · '+(ride?'walk and cycle':'pedestrian')+' clearances',()=>{
 for(const path of clips)trace(path,ride,name)
});

test('The front pair, curtain exit and recessed copy shop remain on distinct faces',()=>{
 assert.equal(paths.reduce((n,[,,a])=>n+a.length,0),29);
 assert.equal(diningTables.length,98);
 assert.deepEqual(stalls.map(d=>d.n),[0,9,8,7,6,5,4,3,2,1]);
 for(const {u,w} of frontDoors)for(const sign of [-1,0,1]){
   const x=u+sign*(w/2-.49);
   trace([[x,124.2],[x,127.51]],false,'front doors')
 }
 trace([[stripeDoor.u,168.8],[stripeDoor.u,173.46]],false,'blue awning');
 const inside=site(141,153);
 assert.equal(groundLevel(inside),.396);
 assert.equal(videoRoom(inside),'feng');
 assert.equal(indoorAxis(inside)!==undefined,true);
 assert.ok(pedestrianZone(inside));
 assert.match(northDiagram(inside,0).plan,/帘门 · 蓝棚/);
 assert.equal(canWalk(site(144.5,170.3)),false);
 assert.equal(canWalk(site(135.54,180.41)),true);
 assert.equal(canWalk(site(141.47,186.4)),false);
 assert.equal(canWalk(site(135.54,157.18)),true)
});

test('Station entry faces the aisle, with a return around the racks and a separate cashier exit',()=>{
 for(const x of [1.3,11]){
   for(let i=-10;i<=12;i++)assert.ok(canWalk(pf(x,i/10)),x+' at '+i)
 }
 const cashier=pf(2.46,2.13);
 assert.equal(videoRoom(cashier),'parcel');
 assert.equal(indoorAxis(cashier),parcel.az);
 assert.equal(canRide(cashier,0),false);
 assert.match(northDiagram(cashier,0).plan,/收银门/);
 for(const {x,X,d} of racks)assert.equal(canWalk(pf((x+X)/2,d)),false);
 // Each turn lives in the same room. Crossing through a shelf would
 // pass a simple entrance check, but not this return traverse.
 const aisle=[[11,1.51],[11.1,2.21],[19.94,2.35],[21.36,2.69],[21.33,4.29],[15.85,4.35]];
 trace(aisle.map(a=>uv(pf(...a))),false,'parcel aisle')
});

test('The entrance aisle is the only crossing between checkout and pickup, with two aisles on each side',()=>{
 const {x,open,end,w,back}=partition;
 assert.ok(x>9&&x<10&&w>.1&&back>7.6);
 for(const lens of [false,true]){
   for(let d=0;d<7.77;d+=.035){
     if(d<open||d>end)assert.ok(!canWalk(pf(x,d),lens),'gap at '+d);
     if(d>open+.35&&d<end-.35)assert.ok(canWalk(pf(x,d),lens),'door at '+d)
   }
   for(const u of [4.68,8.04,12.57,15.84,17.04,19.72]){
     let count=0,inside=false;
     for(let d=0;d<7.7;d+=.041){
       const here=canWalk(pf(u,d),lens);
       if(here&&!inside)count++;
       inside=here
     }
     assert.equal(count,2,'aisles at '+u)
   }
 }
 for(const {d,w} of racks.filter(r=>r.d>6.9)){
   assert.ok(Math.abs(7.7-.129/2-(d+w/2))<.035)
 }
 trace([[1.3,-.6],[1.3,1.97],[2.44,1.98],[10.1,2.05],[10.08,5.02],[20.85,5.02],
   [21.21,4.42],[21.35,2.5],[11,2.32],[11,-.72]].map(a=>uv(pf(...a))),false,'two parcel aisles');
 for(const [u,sign] of [[8.85,-1],[10.25,1]]){
   const point=pf(u,5.12),direction=pf(u+sign,5.12);
   const lens=followCamera(point,Math.atan2(direction[0]-point[0],direction[1]-point[1]),.11);
   assert.ok((parcel.local(lens.pt)[0]-x)*sign>0,'camera crossed partition')
 }
});

test('The outdoor stair clears the right main door and the entire Xinjiang storefront',()=>{
 const [axis,v]=uv(data.edits.wanyou.origin);
 const [main,other]=frontDoors;
 assert.ok(axis<main.u-main.w/2-5.9&&axis>other.u+other.w/2+5.9);
 assert.ok(Math.abs(v-127)<.02);
 trace([[169,111.4],[169,124.62],[169,127.4]],false,'front door');
 trace([[180,117.26],[192.98,117.26]],false,'Xinjiang entrance')
});

test('Three reader pedestals and a vehicle stop guard the approach to the closed hospital',()=>{
 const {readers,booth,canopy}=gateParts;
 assert.equal(readers.length,3);
 assert.ok(readers.every(r=>Math.abs(canopy.local(r.center)[0])<1.31));
 for(const {center:p} of [booth,...readers]){
   assert.ok(!canWalk(p)&&!canWalk(p,true))
 }
 const normal=-hospital.az;
 for(let i=-104;i<=104;i++){
   const p=hospital.at(i*.05,0);
   assert.ok(!canWalk(p)&&!canWalk(p,true)&&!canRide(p,normal),'gate at '+i*.05)
 }
 for(const x of [-1.895,-.605,2.65]){
   const a=hospital.at(x,3.95);
   assert.ok(canWalk(a));
   assert.match(hospitalNotice(a).message,/前方是校医院，暂未开放/);
   assert.ok(hospitalNotice(a).priority);
   assert.equal(hospitalNotice(hospital.at(x,6.1)),null);
   assert.equal(hospitalNotice(hospital.at(x,-.6)),null)
 }
 assert.ok(canRide(hospital.at(2.635,3.85),normal));
 assert.ok(!hospitalNotice(site(330,-96.45)))
});

test('Entry schedule is aligned to the observed fronts, gardens and garage thresholds',()=>{
 for(const [id,count] of Object.entries({A54:0,A26:2,A41:1,A22:1,A19:1,A28:2,A35:1,A51:0,A27:3,A33:3})){
   assert.equal(surveyedDoors.filter(d=>d.id===id).length,count,id)
 }
 for(const {f,toe,title} of surveyedDoors){
   const outside=f.at(0,toe-.19);
   assert.equal(canWalk(f.center),false,title);
   assert.equal(canWalk(outside),true,title);
   for(let z=.733;z<toe+1.09;z+=.071)assert.ok(canWalk(f.at(0,z)),title+' approach '+z)
 }
 assert.ok(Math.cos(fieldDoor.az-institute.az)<-.99);
 assert.equal(canWalk(linkAxis.center),true);
 assert.equal(canRide(linkAxis.center,-linkAxis.az),true);
 assert.ok(cameraCeiling(linkAxis.center)>2.8&&cameraCeiling(linkAxis.center)<3.4);
 assert.equal(squareBeds.length,16);
 assert.equal(groundLevel(site(24.61,236.94)),gardenHeight);
 for(const {u,v} of squareBeds)assert.equal(canWalk(site(u,v)),false);
 assert.deepEqual(carParks.map(c=>c.name).sort(),['corner','garden','gym']);
 for(const {f,len} of carParks){
   assert.equal(canWalk(f.at(0,-len*.5)),false);
   assert.equal(canRide(f.at(0,-len*.5),-f.az),false)
 }
});

test('The ginkgo avenue reaches the memorial T and the two distinct approaches to Yifu stay open',()=>{
 // Use the right-hand side independently for each direction of travel.
 const ways=[
   [[106,-32.43],[116,-32.42],[170,-32.25],[177,-32.23],[181.9,-32.57],[183.8,-35.3],[183.8,-47]],
   [[188.76,-52],[188.76,-35.41],[187.55,-29],[184,-27.53],[148,-27.42],[108,-27.6]],
   [[188.47,-143],[188.47,-119],[189.8,-115.76],[194,-114.3],[228,-114.02],[257,-113.77],
     [261,-114.42],[264,-117.6],[264.53,-124]],
   [[264.6,-124],[264.84,-115.6],[262.71,-111.07],[258.1,-110.81],[229,-111.04],
     [194,-111.31],[189.41,-112],[184.21,-115.3],[184.21,-130]],
   [[188.63,-114],[188.63,-104.89],[191.65,-100.21],[195.58,-98.19],[249,-98.21]]
 ];
 for(const path of ways)trace(path,true,'avenue / plaza drive');
 const [u,v]=uv(medStone.center);
 assert.ok(u>196&&u<205&&v< -102&&v> -108);
 assert.ok(uv(medStone.at(0,1))[0]<u-.99);
 assert.equal(canWalk(medStone.center),false);
 assert.equal(surveyLocation(medStone.at(0,4.6)),'医学广场题字石');
 assert.doesNotMatch(surveyLocation(site(206,-30)),/题字石/);
 assert.ok(!canWalk(medStone.at(0,-5)));
 assert.ok(canWalk(medStone.at(0,2.94)))
});

test('Both Medical School doors open onto one wraparound porch with a separate sloping return',()=>{
 const entries=surveyedDoors.filter(d=>d.id==='A28');
 assert.deepEqual(entries.map(d=>d.f),[faceWest,faceSouth]);
 assert.ok(Math.abs(Math.cos(faceWest.az-faceSouth.az))<1e-6);
 for(const {f,toe,n} of entries){
   assert.equal(n,3);
   assert.ok(!canWalk(f.center));
   const heights=new Set();
   for(let i=0;i<82;i++){
     const p=f.at(0,toe-.01-.013*i);
     assert.ok(canWalk(p));
     heights.add(medicalLevel(p,true).toFixed(3))
   }
   assert.deepEqual([...heights],['0.188','0.328','0.468']);
   for(const z of [.95,2,3.49]){
     const p=f.at(0,z);
     assert.ok(Math.abs(groundLevel(p)-landing.height)<.002);
     assert.ok(cameraCeiling(p)<=landing.soffit+.024);
     checkCamera(p,Math.PI-f.az,'porch')
   }
 }
 for(const [x,z] of portalColumns)assert.ok(!canWalk(corner.at(x,z)));
 const arc=[[5.51,7.29],[5.51,1.32],[-1.76,1.32],[-1.76,-5.55],[-6.38,-5.55]].map(p=>uv(corner.at(...p)));
 trace(arc,false,'south to west through the colonnade');
 trace(arc.reverse(),false,'west to south through the colonnade');
 const ramp=x=>corner.at(x,incline.z+incline.width/2);
 const landingRoute=[ramp(incline.end+1.48),ramp(incline.end),ramp(incline.x),ramp(8.42),
   corner.at(8.42,2.59),corner.at(5.51,2.59),corner.at(5.51,1.6)].map(uv);
 trace(landingRoute,false,'ramp to glass door');
 trace(landingRoute.reverse(),false,'glass door to ramp');
 for(let i=0;i<=50;i++){
   const t=i/50,p=ramp(incline.x+t*(incline.end-incline.x));
   assert.ok(canWalk(p));
   assert.ok(Math.abs(groundLevel(p)-(landing.height*(1-t)+landing.base*t))<.012)
 }
});

test('The dark half-gate is independent of the white gate, including at night',()=>{
 try{
   for(const t of [0,1,2]){
     setLaneLight(t);
     assert.equal(gateClosed(),t===2);
     for(const dir of [1,-1]){
       assert.equal(canWalk(P(-1.658,4.2)),false);
       assert.equal(canRide(P(1.49,4.2),dir>0?-.69:Math.PI-.69),true);
       assert.equal(canWalk(whiteGate.at(0,dir*1.5)),true);
       assert.equal(canWalk(whiteGate.at(dir*whiteGate.half,-1.3)),t===2);
       assert.equal(Boolean(gateNotice(whiteGate.at(0,dir*1.6))),t===2);
       assert.equal(canWalk(P(-34,12.375)),false)
     }
     assert.equal(canWalk(whiteGate.center),t!==2);
     assert.equal(canRide(whiteGate.center,-whiteGate.az),t!==2);
     assert.equal(gateNotice(whiteGate.at(0,9)),undefined);
     const way=routeFrom('A05','S04');
     assert.equal(way.length<150,t!==2);
     for(const p of way.points)assert.ok(canWalk(p));
     for(let i=1;i<way.points.length;i++){
       const a=way.points[i-1],b=way.points[i];
       const steps=Math.ceil(d2(a,b)/.14);
       for(let j=0;j<=steps;j++)assert.ok(canWalk(lerpXY(a,b,j/steps)))
     }
   }
 }finally{setLaneLight(0)}
});
test('Changing the time cannot close or fold a gate through a person or bicycle',()=>{
 try{
   const {at,center,half}=whiteGate;
   assert.equal(setLaneLight(2,center),false);
   assert.match(gateNotice(center).message,/即将上锁/);
   assert.equal(gateClosed(),false);
   assert.equal(canWalk(center),true);
   assert.equal(settleGate(at(0,-half)),false);
   assert.equal(settleGate(at(0,-half-1.25)),true);
   assert.equal(gateClosed(),true);
   assert.equal(setLaneLight(0,at(half-.227,-1.2)),false);
   assert.equal(gateClosed(),true);
   assert.match(gateNotice(at(half-.227,-1.2)).message,/开门/);
   assert.equal(settleGate(at(0,1.44)),true);
   assert.equal(gateClosed(),false);
   setLaneLight(2);
   assert.equal(setLaneLight(0,P(73.66,.998)),true);
   assert.equal(gateNotice(P(73.66,.998)),undefined)
 }finally{setLaneLight(0)}
});

test('Night directions keep all campus destinations connected without crossing the lock',()=>{
 try{
   setLaneLight(2);
   const [a,b]=north.poolGate.map(i=>data.network.nodes[i]);
   for(const target of Object.keys(places)){
     if(target==='S04')continue;
     for(const mapped of [true,false]){
       const plan=routeFrom('S04',target,mapped);
       assert.ok(plan&&Number.isFinite(plan.length),target);
       assert.ok(!plan.segments.some(s=>s.from===a&&s.to===b||s.from===b&&s.to===a),target)
     }
   }
 }finally{setLaneLight(0)}
});

test('The service window has six usable steps and a continuous landing after the curtain exit',()=>{
 const point=(x,z)=>uv(cardWindow.at(x,z));
 trace([[142.4,169],[142.4,174.14],point(3.69,4.04),point(3.69,1.544),point(-2.37,1.544)],false,'card service');
 assert.ok(Math.abs(groundLevel(cardWindow.at(-2.37,1.54))-.792)<.001);
 assert.equal(canWalk(cardWindow.at(-2.37,2.1)),false);
 assert.equal(canRide(cardWindow.at(3.6,1.55),0),false);
 assert.equal(surveyLocation(site(142.4,172)),'风华餐厅 · 蓝棚帘门');
 assert.equal(surveyLocation(cardWindow.at(-2.37,1.54)),'校园卡服务窗口');
 assert.equal(surveyLocation(site(135,195)),'文印中心');
});
test('The initial view and names follow the real entrances rather than the centre of a block',()=>{
 const {pos,target}=standing.L01;
 assert.equal(surveyLocation(pos),'菜鸟驿站 · 取件门');
 assert.equal(surveyLocation(pf(30,-3)),'顺丰速运');
 assert.equal(surveyLocation(pf(1,-2)),'菜鸟驿站 · 收银门');
 assert.ok(d2(target,pf(11,0))<.01);
 trace([uv(pos),uv(target),uv(pf(11,1.71))],false,'arrival at pickup');
 const a=standing.A12;
 trace([uv(a.pos),uv(a.target),[169,129.52]],false,'arrival at dining hall');
 assert.equal(surveyLocation(site(11,236)),'宿舍区小花园');
 assert.equal(surveyLocation(linkAxis.center),'四教连廊');
 assert.equal(surveyLocation(P(72,1)),'泳池旁白门');
 assert.equal(surveyLocation(P(-22,23)),'清运小院');
});
test('The chase camera stays below entrance roofs and the sheltered counter on steep tilts',()=>{
 for(const [p,max] of [[gates.B.at(0,-3.65),3.02],[gates.C.at(.061,-.823),2.852],
   [P(18,3.515),3.06],[P(-25,18.24),3.32],[cardWindow.at(3.72,1.494),3.86],
   [site(142.41,172.62),4.121],[site(35,252.008),2.46]]){
   assert.ok(cameraCeiling(p)<max,uv(p).join(','));
   if(canWalk(p))for(let i=0;i<8;i++)checkCamera(p,i*Math.PI/4,'turn under a canopy')
 }
});
// Flood-fill the public side rather than checking only a centreline. A
// missing return at a wall end would let riders slip around the side.
function enclosure([x,y],left,bottom,right,top,blocked){
 const step=.318;
 const w=Math.ceil((right-left)/step),h=Math.ceil((top-bottom)/step);
 const seen=new Uint8Array(w*h);
 const queue=[Math.floor((x-left)/step)+w*Math.floor((y-bottom)/step)];
 let count=0;
 for(let j=0;j<queue.length;j++){
   const i=queue[j];
   if(seen[i])continue;
   seen[i]=1;
   const a=i%w,b=Math.floor(i/w),s=left+a*step,t=bottom+b*step;
   if(blocked(s,t)||!canWalk(P(s,t)))continue;
   count++;
   assert.ok(a>0&&a<w-1&&b>0&&b<h-1,'unexpected route at '+[s,t]);
   for(const k of [i-1,i+1,i+w,i-w])if(!seen[k])queue.push(k)
 }
 return count*step*step
}
test('The half-open iron entrance is the only way out of the yard and the white gate cannot be bypassed',()=>{
 const area=enclosure([.4,11],-43,1,9,32,(s,t)=>s>-.2&&s<3.65&&Math.abs(t-4.2)<.23);
 assert.ok(area>350&&area<570);
 try{
   setLaneLight(2);
   const front=enclosure([73,1],60,-11,84,13,s=>s<62);
   assert.ok(front>110&&front<260)
 }finally{setLaneLight(0)}
});
