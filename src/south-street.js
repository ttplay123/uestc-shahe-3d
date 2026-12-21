import * as T from 'three';
import {basis,angle,south} from './places.js';
import {prng} from './architecture.js';
import {parkedScooters} from './xin-details.js';
import {flags,poles,mopeds,bins,cones,wayfinders,studs,shrubRows} from './south-layout.js';

const {axis,face}=south;
const both=[-1,1],aluminium='#b9c1c0',white='#ece8d9',dark='#383d41';

function lightsAndGuides(kit){
 const {draw,rod,put,lights,glowing,caps}=kit;
 for(const f of poles){
   const [x,z]=axis.local(f.center),flagged=flags.includes(f),square=Math.abs(x)<37;
   const q=draw(f),h=square?9.33:6.236,arm=square?.729:2.071;
   q(0,0,.187,.269,.31,.269,'#898e8b',caps);
   q(0,0,h/2,.154,h,.154,'#c4c7bf');
   q(0,0,.739,.224,1.131,.224,'#bec2bc');
   q(0,0,h,.201,.079,.2,aluminium);
   for(const s of square?both:[1]){
     const v=s*arm;
     q(0,v*.5,h-.25,.102,.12,arm+.105,aluminium);
     rod(f,[0,0,h-.889],[0,v*.699,h-.279],.059,'#d9d9cf');
     q(0,v,h-.325,.393,.142,.69,'#6d7978');
     q(0,v,h-.41,.341,.04,.576,'#fff4db',glowing);
     lights.push(f.at(0,v))
   }
   if(!flagged)continue;
   const out=face(x,z,f.az-angle+Math.PI/2),p=draw(out);
   for(const y of [1.918,4.099])p(0,0,y,1.657,.046,.056,'#525956');
   for(const s of both){
     p(s*.432,0,3.012,.636,2.135,.034,'#223259');
     for(const side of both){
       const frame=side>0?out:face(x,z,out.az-angle+Math.PI);
       const i=s>0?2:(x<0?1:0);
       put('flag'+i,frame,s*side*.432,.023,3.012,.63,2.121)
     }
   }
 }
 for(const f of wayfinders){
   const q=draw(f),[x,z]=axis.local(f.center),back=face(x,z,f.az-angle+Math.PI);
   q(0,0,1.337,.789,2.601,.145,'#0c3451');
   q(0,0,2.442,.794,.391,.157,'#d88738');
   for(const front of [f,back]){
     const directory=x>0&&x<50&&front===f;
     if(directory)put('directory',front,0,.087,1.339,.783,2.572);
     else put('smallGuide',front,0,.09,1.695,.787,1.855);
     put('seal',front,0,.097,2.645,.266,.266)
   }
 }
}

function kerbside(kit){
 const {draw,caps,tiny,glowing}=kit,q=draw(axis);
 const colours=['#2469a6','#b44235','#2c7653','#292f32'];
 for(const f of bins){
   const p=draw(f);
   p(0,0,.533,2.037,.972,.566,'#293333');
   p(0,0,1.022,2.092,.06,.601,'#384040');
   for(let i=0;i<4;i++){
     const x=(i-1.5)*.498;
     for(const s of both){
       p(x,.288*s,.497,.475,.817,.044,colours[i]);
       p(x,.315*s,.842,.343,.092,.021,'#151f26');
       p(x,.315*s,.602,.086,.108,.018,'#e2e0d4',tiny);
       p(x,.315*s,.466,.229,.022,.017,'#e2e0d4',tiny)
     }
   }
 }
 for(const {x,z,up} of studs){
   q(x,z,.05,.459,.027,.459,'#636865',caps);
   q(x,z,.069,.359,.019,.359,'#adb2a8',caps);
   q(x,z,.083,.279,.023,.279,aluminium,caps);
   if(!up)continue;
   q(x,z,.443,.235,.769,.235,'#969d9c',caps);
   for(const [y,tint] of [[.599,'#b33d31'],[.711,'#dfb652']])q(x,z,y,.242,.067,.242,tint,caps);
   q(x,z,.832,.261,.069,.261,'#435151',caps);
   q(x,z,.861,.232,.037,.232,'#ffcb6a',glowing)
 }
 const conesBatch=[];
 for(const [x,z] of cones){
   q(x,z,.078,.39,.083,.39,'#303434');
   for(let j=0;j<5;j++){
     const a=.29-.047*j;
     q(x,z,.176+.122*j,a,.127,a,j%2?'#e6e3d8':'#c94738',conesBatch)
   }
 }
 kit.finishBatch(conesBatch,new T.CylinderGeometry(.407,.5,1,10),new T.MeshLambertMaterial());
 const scooters=parkedScooters({draw,posts:caps,low:kit.low,localBatches:kit.localBatches,
   rod:(f,p,r,w,t,d=w,list)=>kit.rod(f,p,r,w,t,list,d)});
 const paint=['#c4ccc5','#50525a','#2f5053','#ece9d6','#293239','#607882'];
 for(const {p,az,type} of mopeds)scooters.add({center:p,az,at:basis(p,az)},type,paint[type],.048);
 scooters.finish()
}

function plantings({draw,tuft,stone}){
 const q=draw(axis),rng=prng(80234);
 for(const {x,z,w,d,h} of shrubRows){
   const wide=w>d,depth=wide?d:w,length=wide?w:d,count=Math.ceil(length/.709);
   q(x,z,.092,w+.08,.188,d+.08,'#b1ab9e',stone);
   q(x,z,.178,w-.116,.062,d-.117,'#645b45');
   for(let j=0;j<count;j++){
     const u=((j+.5)/count-.5)*length,k=.86+.16*rng();
     const r=.65*length/count,t=depth*(.372+.133*rng());
     tuft(axis,x+(wide?u:0),z+(wide?0:u),.15+.382*h,wide?r:t,.561*h*k,wide?t:r,
       ['#395134','#445730','#526332','#445937'][j%4],j%4?null:['#b05d62','#bb6261'])
   }
 }
}

export function avenueDetails(kit){
 lightsAndGuides(kit);kerbside(kit);plantings(kit)
}
