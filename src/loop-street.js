import * as T from 'three';
import {at,az,rails,bins,boards,mirrors,lamps,bollards,garageAt,garage,bus,avenue,corridor,courtLights} from './loop-layout.js';
import {pavement} from './paving.js';
import {streetOrigin,rearOffset} from './loop-layout.js';
import {basis} from './places.js';

const white='#f5f4ed',stripe='#edebdf',iron='#535b5e',stone='#aaaead',yellow='#ebb73b',charcoal='#353e41';

export function loopStreet(scene,kit){
 const {plane,posts,lights,glowing,label,low,reflection,finishBatch,boxes,lobby}=kit;
 const ground=new T.Group();
 ground.rotation.y=az;ground.position.set(streetOrigin[0],0,-streetOrigin[1]);scene.add(ground);
 const q=plane(streetOrigin,az);
 const road=(x,z,u,v,y=.041)=>pavement(ground,'asphalt',x,z,u,v,y);
 const path=(x,z,u,v,y=.057)=>pavement(ground,'slabs',x,z,u,v,y);
 const plaza=(x,z,u,v,y=.047)=>pavement(ground,'plaza',x,z,u,v,y);
 function rule(x,z,u,v,w=.1,tint=stripe,h=.057){
   kit.segment(at(x,z),at(u,v),h,w,.01,tint)
 }
 function curb(x,z,u,v){kit.segment(at(x,z),at(u,v),.038,.19,.073,'#999d9c')}
 function drain(x,z,turn=0){
   const draw=plane(at(x,z),az+turn*Math.PI/2);
   draw(0,0,.054,.75,.019,.412,'#252a2b');
   for(let j=-5;j<=5;j++)draw(j*.064,0,.068,.025,.015,.387,'#666b6d')
 }
 function fromTo(a,b,step,fn){for(let t=a;t<=b;t+=step)fn(t)}
 function stripeAcross(x,z,w,turn){
   const draw=plane(at(x,z),az+turn*Math.PI/2);
   for(let j=-4;j<=4;j++)draw(j*w/9,0,.062,w/18,.014,3.06,stripe)
 }
 function arrow(x,z,turn){
   const draw=plane(at(x,z),az+turn*Math.PI/2);
   draw(0,-.52,.059,.19,.013,2.59,stripe);
   for(let k=0;k<15;k++)draw(0,.75+k*.076,.059,.94-.061*k,.012,.083,stripe)
 }
 // The green work fence occupies the former traffic lane. Both directions now share the paving.
 road(128.74,-398,137.34,-324.37,.042);
 path(125.39,-399,128.72,-323.79);
 for(const x of [129.03,137.02]){
   rule(x,-395,x,-330.87);
   curb(x+(x<130?-.25:.25),-395,x+(x<130?-.25:.25),-330.87)
 }
 fromTo(-392,-330,6.45,v=>rule(133.05,v,133.05,v+2.85,.14,yellow));
 road(131.2,-329.33,168.32,-324.06,.045);
 path(128.93,-324.2,134.48,-297.92,.063);
 path(128.89,-290.35,134.46,-233.33,.063);
 road(32.83,-298.02,134.58,-290.36);
 rule(36.5,-297.75,134.35,-297.75);
 rule(36.5,-290.66,134.35,-290.66);
 for(const z of [-297.99,-290.39])curb(43,z,131.17,z);
 path(80.56,-290.31,129.05,-286.16);
 road(104.42,-321.74,129.01,-298.14,.021);
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){
   const x=109+i*5.74,z=-302.7-j*6.54;
   q(x,z,.036,1.42,.022,1.42,'#343738');
   q(x-.69,z-.76,.061,.22,.021,.22,'#e6dcc0',glowing)
 }
 // Temporary modular offices rising above the corrugated wall.
 for(let i=0;i<8;i++){
   const v=-290.36+i*6.15;
   q(138.3,v,2.51,5.69,5.02,6.1,'#e2e6dc');
   q(138.25,v,5.07,5.99,.18,6.2,'#366a91');
   for(const z of [-1.68,1.68]){
     q(135.4,v+z,3.47,.13,1.38,1.7,'#698691');
     for(const b of [-.73,-.246,.246,.73])q(135.32,v+z+b,3.47,.064,1.45,.058,white)
   }
 }
 label('创新共生',at(138.2,-293.51),az+Math.PI,5.67,.78,4.22,'#206196',null,'sans','C01');
 road(18.22,-233.44,222.98,-223.53);
 path(40.21,-223.36,128.48,-219.62);
 path(38,-237.22,127.36,-233.58);
 for(const [a,b] of [[36.9,128.34],[137.49,221.48]]){
   for(const z of [-233.54,-223.45])curb(a,z,b,z);
   for(const z of [-233.11,-223.88])rule(a,z,b,z);
   rule(a,-228.47,b,-228.47,.14,yellow);
   fromTo(a+4,b-2,21,x=>drain(x,-232.83))
 }
 for(const x of [124.32,143.85]){
   rule(x,-232.98,x,-224.01,.39);
   for(let i=0;i<24;i++)q(x+.64,-232.82+i*.38,.085,.27,.081,.37,i%2?'#232729':'#deb34b')
 }
 arrow(154,-230.85,1);arrow(113.1,-230.74,1);
 road(128.39,-224.06,136.32,-143.32,.044);
 for(const x of [128.65,136.04])rule(x,-222.73,x,-147.21);
 for(const z of [-220.93,-184.32,-160.46])drain(135.77,z,1);
 road(29.37,-146.92,138.12,-137.93,.043);
 road(128.41,-138.03,137.71,-132.37,.041);
 path(118.39,-138.09,128.42,-136.25,.059);
 path(128.36,-132.48,137.63,-128.36,.058);
 path(38.84,-137.89,128.6,-136.11);
 path(39.1,-150.58,128.42,-146.87);
 path(126.34,-222.8,128.43,-147.1);
 for(const z of [-146.69,-138.17])rule(38,z,128,z);
 for(const z of [-146.94,-137.97])curb(37.67,z,128.6,z);
 rule(37.67,-142.52,128,-142.52,.141,yellow);
 // The east run passes the side storefronts. The gap at the rear crossing is kept clear.
 road(29.26,-223.97,37.42,13.47,.045);
 road(-137,-107.74,29.98,-100.38,.042);
 road(-141,6.32,37.36,13.84,.044);
 road(-69.49,-104.11,-62.13,7.35,.045);
 for(const z of [-107.43,-100.71])rule(-137,z,28.79,z);
 for(const x of [-69.14,-62.44])rule(x,-100.37,x,5.48);
 fromTo(-96,5,6.32,z=>rule(-65.75,z,-65.75,z+2.6,.135,yellow));
 for(const [a,b] of [[-133,-70.88],[-60.27,28.7]])fromTo(a,b-2.5,6.33,x=>rule(x,-104,x+2.5,-104,.145,yellow));
 for(const [a,b] of [[-219,-149],[-136,-109],[-99,4]]){
   for(const x of [29.58,37.17])rule(x,a,x,b);
   for(const x of [29.29,37.4])curb(x,a,x,b);
   fromTo(a,b-2.8,6.56,z=>rule(33.3,z,33.3,z+2.7,.141,yellow))
 }
 path(37.48,-222.61,41.8,-149.8);
 path(25.55,-221.9,29.21,-147.06);
 path(25.72,-146.94,29.19,-107.8);
 path(37.45,-137.88,38.86,-29.97);
 path(24.45,-100.28,29.11,5.99);
 for(const z of [-219,-187,-161,-118,-64,-22])drain(29.85,z,1);
 arrow(35.17,-125.67,0);arrow(31.21,-112,2);arrow(31.2,-59.65,2);
 stripeAcross(rearOffset,10.07,7.14,1);
 // The crosswalk and the paved apron lead to the steps of dormitory 13.
 path(rearOffset-4.9,13.88,rearOffset+4.9,21.86);
 path(5.2,51.54,12.97,55.72);
 // Entry terraces of the two dining halls. No continuous slab across their separating road.
 plaza(-61.91,-100.2,25.79,-69.1);
 plaza(-137.49,-100.1,-69.69,-72.16);
 plaza(15.62,-34.1,25.68,5.89);
 plaza(12.26,-68.99,25.7,-34.08);
 plaza(-51,.11,15.65,6.22);
 for(const z of [-81.19,-81.51,-92.8]){
   rule(-59.93,z,25.62,z,.115,'#717672',.052);
   rule(-134,z,-72.2,z,.117,'#717672',.052)
 }
 path(39.95,-205.3,69.22,-193.54);
 for(const [x,z,r,h,kind] of avenue){
   const shade=plane([x,z],az);
   shade(0,0,.067,1.21,.017,1.21,kind==='plane'?'#3d403a':'#393a36');
   for(const s of [-1,1]){
     shade(s*.626,0,.073,.063,.029,1.31,stone);
     shade(0,s*.626,.073,1.2,.028,.064,stone)
   }
 }
 const surf=new T.MeshLambertMaterial({color:'#3a6293'});
 for(const [x0,x1,z0,z1] of [[39.2,101.63,-135.99,-30.13],[101.63,119.73,-135.99,-97.44]]){
   const slab=new T.Mesh(new T.PlaneGeometry(x1-x0,z1-z0),surf);
   slab.rotation.x=-Math.PI/2;slab.position.set((x0+x1)/2,.016,(z0+z1)/2);slab.receiveShadow=true;ground.add(slab)
 }
 for(const {center,angle,length:l,kind} of rails){
   const panel=plane(center,angle),n=Math.ceil(l/(kind==='court'?2.64:3.35));
   if(kind==='hedge'){
     for(let i=0;i<n*4;i++){
       const t=l*(i+.5)/(4*n)-l/2;
       panel(t,0,.349,l/(4*n)+.02,.66+Math.sin(t)*.065,.7,i%3?'#364b34':'#4e5633')
     }
     continue
   }
   if(kind==='mesh'){
     for(let j=0;j<=n;j++)panel(l*(j/n-.5),0,2.65,.12,5.3,.12,'#305248');
     for(const y of [.12,3.96,5.18])panel(0,0,y,l,.068,.064,'#234c41');
     continue
   }
   for(let j=0;j<=n;j++)panel(l*(j/n-.5),0,1.56,.099,3.112,.089,white);
   for(const h of [.12,2.84,3.088])panel(0,0,h,l,.069,.08,white);
   const bars=Math.ceil(l/.158);
   for(let j=0;j<bars;j++)panel(l*((j+.5)/bars-.5),0,1.48,.032,2.69,.044,'#e5e9e6')
 }
 const meshFences=rails.filter(r=>r.kind==='mesh');
 const meshCanvas=document.createElement('canvas');meshCanvas.width=meshCanvas.height=256;
 const ctx=meshCanvas.getContext('2d');ctx.lineWidth=2.7;ctx.strokeStyle='#305345';
 for(let i=-8;i<=16;i++){
   ctx.beginPath();ctx.moveTo(i*32,0);ctx.lineTo(i*32+256,256);ctx.moveTo(i*32,0);ctx.lineTo(i*32-256,256);ctx.stroke()
 }
 const tex=new T.CanvasTexture(meshCanvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
 const mat=new T.MeshLambertMaterial({map:tex,alphaTest:.22,side:T.DoubleSide});
 for(const {center,angle,length:l} of meshFences){
   const geo=new T.PlaneGeometry(l,5.08),uv=geo.attributes.uv;
   for(let i=0;i<4;i++)uv.setXY(i,uv.getX(i)*l/1.12,uv.getY(i)*4.5);
   const mesh=new T.Mesh(geo,mat);mesh.rotation.y=angle;mesh.position.set(center[0],2.63,-center[1]);scene.add(mesh)
 }
 const sphere=new T.SphereGeometry(1,low?12:22,low?8:16);
 const cap=new T.MeshLambertMaterial({color:'#c4c0ac'}),orange=new T.MeshLambertMaterial({color:'#ca5429'});
 const mirrorMat=new T.MeshPhongMaterial({color:'#99a6ab',envMap:reflection,reflectivity:.67,shininess:60});
 for(const p of bollards){
   const post=new T.Mesh(sphere,cap);post.position.set(p[0],.411,-p[1]);post.scale.setScalar(.366);scene.add(post);
   const draw=plane(p,az);
   draw(0,0,.098,.51,.133,.51,stone,posts);
   for(const z of [.386,.47])draw(0,0,z,.747,.041,.747,'#bb583d',posts)
 }
 for(const [i,p] of mirrors.entries()){
   const face=az+(i?0:Math.PI),draw=plane(p,face);
   draw(0,0,1.25,.077,2.45,.077,'#eb6b27',posts);
   for(let k=0;k<2;k++){
     const xy=basis(p,face)(0,k*.081);
     const obj=new T.Mesh(sphere,k?mirrorMat:orange);
     obj.scale.set(.521-.043*k,.521-.043*k,.12);
     obj.position.set(xy[0],2.43,-xy[1]);obj.rotation.y=face;scene.add(obj)
   }
 }
 for(const {p,angle,flag} of lamps){
   const draw=plane(p,angle);
   draw(0,0,3.02,.103,6.1,.103,'#bcc6c8',posts);
   draw(0,.47,6.08,.128,.085,1.13,stone);
   draw(0,.83,6.01,.31,.063,.65,'#fff9df',glowing);lights.push(p);
   if(!flag)continue;
   for(const side of [-1,1]){
     draw(side*.31,0,3.78,.537,1.46,.039,side===1?'#943129':'#244276');
     for(let k=0;k<6;k++)draw(side*.31,.023,4.22-.167*k,.092,.102,.015,'#ddd3ae')
   }
 }
 for(const {p,angle} of boards){
   const draw=plane(p,angle);
   for(const u of [-1.91,1.91])draw(u,0,1.19,.104,2.38,.119,iron);
   draw(0,0,1.593,4.55,1.71,.147,'#193b56');
   draw(0,0,2.51,4.76,.111,.63,'#787d77');
   for(const d of [-1,1]){
     draw(0,d*.08,1.65,4.36,1.36,.035,'#c26132');
     draw(0,d*.106,1.62,2.49,.062,.022,'#e9a862');
     draw(0,d*.105,1.81,1.02,.15,.02,'#e4ac6b')
   }
 }
 for(const {p,angle} of bins){
   const draw=plane(p,angle);
   draw(0,0,.58,1.81,1.05,.56,charcoal);
   for(let i=0;i<4;i++)for(const s of [-1,1]){
     draw((i-1.5)*.44,.29*s,.47,.427,.74,.032,['#267da2','#a63835','#28705e','#767975'][i]);
     draw((i-1.5)*.44,.32*s,.64,.121,.093,.024,white)
   }
 }
 const wheels=[],o=new T.Object3D();
 const coach=plane(at(...bus),az),wf=basis(at(...bus),az);
 coach(0,0,1.78,11.32,2.73,2.5,'#e9e8db');
 coach(0,0,3.19,11.18,.14,2.39,'#c8c6b8');
 coach(0,.02,1.68,11.36,.27,2.55,'#802f23');
 for(const dir of [-1,1]){
   coach(dir*5.67,0,2.2,.12,1.46,2.36,'#274554');
   for(let j=-4;j<=4;j++)coach(j*1.21,dir*1.25,2.32,1.16,1.14,.08,'#253c45');
   coach(0,dir*1.28,1.22,11.3,.097,.054,'#853437');
   for(const k of [-1,1]){
     const [x,y]=wf(3.81*k,1.16*dir);
     o.position.set(x,.538,-y);o.rotation.set(Math.PI/2,az,0,'YXZ');o.scale.set(.48,.31,.48);o.updateMatrix();
     wheels.push([o.matrix.clone(),new T.Color('#252725')]);
     coach(k*5.67,dir*.87,.91,.071,.19,.42,k>0?'#bb3e2b':'#e5dfc9')
   }
 }
 finishBatch(wheels,new T.CylinderGeometry(1,1,1,16),new T.MeshLambertMaterial());
 // White tile and open corridor above the stop at the north end of Fourth Teaching Building.
 const school=plane(at(...corridor),az+Math.PI);
 for(let floor=0;floor<3;floor++){
   const h=floor*3.84;
   school(0,.67,h+.48,36.39,.92,1.64,'#dfded3');
   school(0,.74,h+3.51,36.81,.34,1.88,'#ebeadf');
   for(let j=-4;j<=4;j++){
     school(4.41*j,1.3,h+2.05,.38,3.72,.41,'#efeee6');
     school(4.41*j-1.28,.05,h+2.1,1.76,1.6,.19,'#364749',j%2?lobby:boxes)
   }
 }
 label('第四教学楼',at(100.9,-214.31),az+Math.PI,5.45,.73,4.34,'#203554',null,'sans','A33');
 for(const x of courtLights){
   q(x,-135.35,7.04,.157,14.1,.157,'#848786',posts);
   q(x,-135.35,13.81,1.97,.814,.11,iron);
   for(const i of [-1,0,1])q(x+i*.623,-135.25,13.81,.571,.684,.105,'#fff8e5',glowing)
 }
 loopGarage(kit)
}

function loopGarage({plane,posts,label,lobby,glowing}){
 const draw=plane(at(garage.x,garage.z),garage.angle);
 draw(0,-4.22,.078,9.58,.156,9.31,'#484f50');
 draw(-1.56,-4.77,1.57,6.07,2.92,.19,'#1b252d');
 for(let i=0;i<11;i++){
   draw(-1.56,-4.6+i*.33,.21,6.14,.094,.342,['#232a31','#282d35','#2f3437','#343639','#373d43','#40474a'][Math.floor(i/2)]);
   draw(-1.56,-4.37+i*.33,2.73,6.11,.096,.052,iron)
 }
 for(const x of [-4.58,1.51]){
   draw(x,-3.24,1.41,.15,2.78,6.27,stone);
   draw(x,-3.22,1.94,.16,1.61,6.22,'#718d98',lobby);
   for(let j=0;j<6;j++)draw(x,-j*1.03,1.51,.19,2.9,.07,white)
 }
 draw(-1.55,-3.31,2.93,6.37,.164,6.92,'#a9b5b8');
 draw(-1.55,.05,2.49,6.12,.67,.19,'#254056');
 label('P   入口   限高 2m',garageAt(-1.55,.16),garage.angle,5.39,.566,2.464,white,null,'sans','S01');
 draw(3.52,-1.68,1.46,2.37,2.86,2.54,iron);
 draw(3.52,-1.68,1.83,2.42,1.39,2.6,'#6c888d',lobby);
 draw(3.52,-1.65,2.93,2.71,.17,2.82,stone);
 draw(3.52,-.27,2.71,1.7,.078,.092,white,glowing);
 draw(1.97,.19,.68,.33,1.32,.46,iron);
 for(let i=0;i<12;i++)draw(1.7-i*.426,.25,.976,.426,.149,.14,i%2?'#a4211b':white)
}
