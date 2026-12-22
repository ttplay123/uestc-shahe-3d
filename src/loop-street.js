import * as T from 'three';
import {at,az,rails,bins,boards,mirrors,lamps,bollards,bus,courtLights} from './loop-layout.js';
import {roadArrows} from './north-land-plan.js';
import {streetOrigin,rearOffset} from './loop-layout.js';
import {basis} from './places.js';

const white='#f5f4ed',stripe='#edebdf',iron='#535b5e',stone='#aaaead',yellow='#ebb73b',charcoal='#353e41';

export function loopStreet(scene,kit){
 const {plane,posts,lights,glowing,label,low,reflection,finishBatch,boxes,lobby}=kit;
 const q=plane(streetOrigin,az);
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
 for(const x of [129.03,137.02]){
   rule(x,-395,x,-330.87);
   curb(x+(x<130?-.25:.25),-395,x+(x<130?-.25:.25),-330.87)
 }
 fromTo(-392,-330,6.45,v=>rule(133.05,v,133.05,v+2.85,.14,yellow));
 rule(-58.26,-297.75,128.63,-297.75);
 for(const x of [-2.46,5.32])rule(x,-290.36,x,-233.7);
 rule(-58.26,-290.66,-2.53,-290.66);rule(5.33,-290.66,128.78,-290.66);
 curb(5.07,-290.39,128.8,-290.39);curb(-58.7,-290.39,-2.7,-290.39);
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
 for(const [a,b] of [[-59,-2.88],[5.71,28.94],[38.17,128.34],[137.49,220.95],[230.17,253.83]]){
   for(const z of [-233.54,-223.45])curb(a,z,b,z);
   for(const z of [-233.11,-223.88])rule(a,z,b,z);
   rule(a,-228.47,b,-228.47,.14,yellow);
   fromTo(a+4,b-2,21,x=>drain(x,-232.83))
 }
 for(const x of [124.32,143.85]){
   rule(x,-232.98,x,-224.01,.39);
   for(let i=0;i<24;i++)q(x+.64,-232.82+i*.38,.085,.27,.081,.37,i%2?'#232729':'#deb34b')
 }
 for(const [x,z,t] of roadArrows)arrow(x,z,t);
 for(const x of [128.65,136.04])rule(x,-222.73,x,-147.21);
 for(const z of [-220.93,-184.32,-160.46])drain(135.77,z,1);
 for(const z of [-146.69,-138.17])rule(38,z,128,z);
 for(const z of [-146.94,-137.97])curb(37.67,z,128.6,z);
 rule(37.67,-142.52,128,-142.52,.141,yellow);
 // The east run passes the side storefronts. The gap at the rear crossing is kept clear.
 for(const z of [-107.43,-100.71])rule(-137,z,28.79,z);
 // The bend beyond this run is marked in the east gate frame.
 for(const z of [13.51,6.64])rule(-61,z,20,z);
 fromTo(-60,17.6,6.4,x=>rule(x,10,x+2.49,10,.141,yellow));
 for(const [a,b] of [[-133,-70.88],[-60.27,28.7]])fromTo(a,b-2.5,6.33,x=>rule(x,-104,x+2.5,-104,.145,yellow));
 for(const [a,b] of [[-219,-149],[-136,-109],[-99,-22.6]]){
   for(const x of [29.58,37.17])rule(x,a,x,b);
   for(const x of [29.29,37.4])curb(x,a,x,b);
   fromTo(a,b-2.8,6.56,z=>rule(33.3,z,33.3,z+2.7,.141,yellow))
 }
 for(const z of [-219,-187,-161,-118,-64,-22])drain(29.85,z,1);

 stripeAcross(rearOffset,10.07,7.14,1);
 // Granite bands end flush with the kerbs.
 for(const z of [-81.19,-81.51,-92.8]){
   rule(-59.93,z,25.62,z,.115,'#717672',.052);
   rule(-134,z,-72.2,z,.117,'#717672',.052)
 }
 for(const {center,angle,length:l} of rails){
   const panel=plane(center,angle),n=Math.ceil(l/.94);
   for(let i=0;i<n;i++){
     const t=l*(i+.5)/n-l/2;
     panel(t,0,.349,l/n,.66+Math.sin(t)*.065,.7,i%3?'#364b34':'#4e5633')
   }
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
   const face=az+(i?2.134:Math.PI),draw=plane(p,face);
   draw(0,0,1.25,.077,2.45,.077,i?'#c0c5bb':'#eb6b27',posts);
   if(i){
     draw(0,0,.113,.24,.18,.194,'#7d8682',posts);
     for(let j=0;j<11;j++){
       const a=(j-5)*.214;
       draw(.525*Math.sin(a),.19,2.43+.52*Math.cos(a),.117,.086,.318,'#d66026')
     }
   }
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
 // Parked at the far kerb opposite the Fourth Teaching Building.
 // x is the long axis, with the windscreen looking back to the west gate.
 const coach=plane(at(...bus),az),wf=basis(at(...bus),az);
 const enamel='#e9e9dd',seal='#182329',sideGlass='#31444f',rose='#9a4051';
 coach(0,0,.48,10.87,.27,2.14,'#303235');
 coach(0,0,1.17,11.28,1.3,2.493,enamel);
 coach(-.06,0,2.348,11.05,1.242,2.45,seal);
 coach(-.083,0,3.017,11.02,.197,2.43,enamel);
 coach(-.085,0,3.165,10.86,.142,2.32,'#c7cbc0');
 coach(-.63,0,3.311,3.51,.202,1.423,'#d0d3ce');
 for(let j=0;j<7;j++)coach(-1.97+j*.227,0,3.416,.095,.022,1.075,'#868b89');
 const cylinder=(x,z,y,r,width,tint)=>{
   const [a,b]=wf(x,z);
   o.position.set(a,y,-b);o.rotation.set(Math.PI/2,az,0,'YXZ');o.scale.set(r,width,r);o.updateMatrix();
   wheels.push([o.matrix.clone(),new T.Color(tint)])
 };
 for(const s of [-1,1]){
   coach(0,s*1.249,1.322,11.21,.34,.036,rose);
   coach(0,s*1.255,1.055,11.23,.066,.038,'#c5966b');
   coach(0,s*1.26,1.586,11.28,.051,.036,'#632f36');
   coach(-.05,s*1.249,2.32,10.957,1.365,.07,seal);
   coach(-.06,s*1.266,2.367,10.875,1.127,.051,sideGlass);
   for(let j=0;j<9;j++){
     const x=4.64-j*1.18;
     coach(x,s*1.303,2.339,.064,1.221,.041,seal);
     if(!low)coach(x-.133,s*1.297,2.437,.135,.906,.021,j%3?'#594554':'#615065')
   }
   coach(-.05,s*1.301,2.754,10.866,.035,.027,'#19292e');
   for(let j=-2;j<=2;j++){
     coach(j*1.4,s*1.273,1.049,.023,.989,.021,'#828682');
     coach(j*1.4+.22,s*1.279,1.427,.163,.054,.021,'#495051')
   }
   for(const sign of [-1,1]){
     const x=sign>0?3.49:-3.65;
     cylinder(x,1.14*s,.557,.522,.334,'#202426');
     cylinder(x,1.31*s,.557,.339,.028,'#a8aaa7');
     cylinder(x,1.332*s,.557,.157,.046,'#575f63');
     if(!low)for(let j=0;j<8;j++){
       const a=j*Math.PI/4;
       cylinder(x+.239*Math.cos(a),1.331*s,.557+.239*Math.sin(a),.044,.051,'#393c3c')
     }
   }
   coach(-4.962,s*1.27,2.22,1.17,1.779,.067,enamel);
   for(let j=0;j<5;j++)coach(-4.953,s*1.311,1.46+j*.097,.966,.041,.023,'#4e5450');
   // Slim side mirrors, front lamps and lamps recessed into the rear.
   coach(5.44,s*1.325,2.814,.23,.072,.385,seal);
   coach(5.53,s*1.47,2.598,.208,.44,.134,seal);
   coach(5.643,s*.915,.958,.09,.293,.478,seal);
   coach(5.7,s*.936,.981,.033,.119,.31,'#d9e1db');
   coach(5.7,s*1.121,.976,.046,.103,.061,'#e2a43d');
   coach(-5.644,s*1.015,1.19,.073,.718,.25,'#912a32');
   coach(-5.69,s*1.015,1.211,.033,.071,.242,'#eebe76');
   coach(s*5.636,0,.588,.119,.234,2.352,'#bdbeb7');
   coach(s*5.709,0,.802,.033,.196,.572,'#b7a75c')
 }
 coach(5.481,0,2.199,.238,1.432,2.413,seal);
 coach(5.605,0,2.21,.045,1.268,2.284,'#2d424a');
 coach(5.637,0,2.736,.038,.157,2.188,'#22333e');
 coach(5.657,0,1.65,.067,.04,2.128,'#111d21');
 coach(5.632,0,1.302,.138,.138,2.306,rose);
 for(let j=0;j<3;j++)coach(5.686,0,1.013+.071*j,.056,.03,1.233,'#4b504e');
 coach(-5.601,0,2.312,.101,1.16,2.211,sideGlass);
 coach(-5.654,0,2.928,.051,.054,1.258,'#812a26');
 for(let j=0;j<5;j++)coach(-5.683,0,1.006+.082*j,.058,.035,1.482,'#676969');
 coach(4.806,1.289,1.669,1.093,2.359,.093,seal);
 for(const x of [4.551,5.059])coach(x,1.348,1.766,.428,1.946,.044,sideGlass);
 coach(4.806,1.358,.63,1.122,.087,.069,'#9e9f99');
 finishBatch(wheels,new T.CylinderGeometry(1,1,1,16),new T.MeshLambertMaterial());
 for(const x of courtLights){
   q(x,-135.35,7.04,.157,14.1,.157,'#848786',posts);
   q(x,-135.35,13.81,1.97,.814,.11,iron);
   for(const i of [-1,0,1])q(x+i*.623,-135.25,13.81,.571,.684,.105,'#fff8e5',glowing)
 }
}
