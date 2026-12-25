import * as T from 'three';
import {xin} from './places.js';
import {terrace,flights,flightLevel} from './xin-north-plan.js';

const {lookout:f}=xin;
const {left,right,front,edge,h,width,top,steps,tread}=terrace;
const steel='#aeb9bb',slate='#6f7778',stone='#b5afa2',cream='#d6d0c3';
const sides=[-1,1];

// One unbroken piece of roof. New pale grid tiles run out from the
// staircase, flanked by old asphalt and a mottled strip at the parapet.
function roofFinish(scene,low){
 const canvas=document.createElement('canvas'),n=low?448:768;
 canvas.width=canvas.height=n;
 const c=canvas.getContext('2d'),img=c.createImageData(n,n);
 let seed=371;
 const rnd=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
 const fields=Array.from({length:5},(_,k)=>Float32Array.from({length:(7<<k)**2},rnd));
 function noise(x,y,k){
   const a=7<<k,u=x*(a-1),v=y*(a-1),i=Math.floor(u),j=Math.floor(v),m=i+a*j;
   const r=(u-i)**2*(3-2*(u-i)),s=(v-j)**2*(3-2*(v-j)),g=fields[k];
   return (g[m]*(1-r)+r*g[m+1])*(1-s)+s*(g[m+a]*(1-r)+r*g[m+a+1])
 }
 const W=20.4,D=17.24;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const x=i/n,y=j/n,u=x*W-8.95,v=y*D+front-D;
   const rough=noise(x,y,0)*.4+noise(x,y,1)*.19+noise(x,y,2)*.18+noise(x,y,3)*.14+noise(x,y,4)*.09;
   const paving=Math.abs(u)<3.6&&v>front-12.6;
   let k;
   if(paving){
     const a=(u+3.6)/.6,b=(front-v)/.6;
     const seam=Math.min(Math.abs(a-Math.round(a)),Math.abs(b-Math.round(b)));
     k=187+20*rough+4*Math.sin(Math.floor(a)*71+Math.floor(b)*47)-61*Math.max(0,Math.min(1,(.022-seam)*n/20+.5))
   }else if(u< -3.6&&v>front-10.8){
     k=64+rough*21
   }else k=58+Math.min(107,Math.max(0,860*(rough-.394)));
   const shade=1-.47*Math.exp(-1.95*Math.abs(v-edge))-.32*Math.exp(-2*Math.abs(u+8.4))-.37*Math.exp(-2*Math.abs(u-10.64));
   const m=(i+n*j)*4,t=k*shade+(rnd()-.5)*(paving?10:23);
   img.data[m]=t;img.data[m+1]=t+.5;img.data[m+2]=t-(paving?4:1);img.data[m+3]=255
 }
 c.putImageData(img,0,0);
 const map=new T.CanvasTexture(canvas);
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=low?2:4;
 const mesh=new T.Mesh(new T.PlaneGeometry(W,D),new T.MeshLambertMaterial({map}));
 const [x,z]=f.at(W*.5-8.95,front-D*.5);
 mesh.position.set(x,h+.005,-z);
 mesh.rotation.set(-Math.PI/2,f.az,0,'YXZ');
 mesh.receiveShadow=true;mesh.name='欣苑 · 临街平台';scene.add(mesh)
}

export function lookoutDeck(scene,kit,area){
 const {draw,rod,posts,low,glowing,rough,lobby}=kit,q=draw(f);
 roofFinish(scene,low);
 const half=width/2,railX=half-.094;
 q(1.25,front-8.62,h-.158,20.4,.316,17.24,'#b3ac9f');
 // The lower apron beside the tree leads under the roof, not up this stair.
 function pad(a,b,y){
   q(0,(a+b)/2,y/2,width,y,b-a,stone);
   area(f,'slabs',-half,a,half,b,y+.005)
 }
 pad(front,top,h);
 pad(flights[1].start,flights[0].end,h*.5);
 for(const {start,base} of flights){
   for(let i=0;i<steps;i++){
     const v=start-tread*(i+.5),z=base+h*(i+1)/(steps*2);
     q(0,v,(z-.022)/2,width-.029,z-.022,tread,stone,rough);
     q(0,v,z-.011,width,.023,tread+.002,i%3?'#a7a6a1':'#a09d96');
     q(0,v+tread*.476,z-.008,width+.023,.029,.032,'#d1cdc2');
     if(!low)for(let j=-3;j<=3;j++)q(j*.553,v-.013,z+.001,.006,.004,tread-.041,slate);
     for(const s of sides)q(s*railX,v,z+.123,.197,.261,tread,'#9c9991')
   }
 }
 function rail(u,v,x,z,raked=false){
   const y0=flightLevel(v),y1=flightLevel(z);
   const length=Math.hypot(u-x,v-z),count=Math.ceil(length/1.48);
   const bar=(a,width,color)=>rod(f,[u,v,y0+a],[x,z,y1+a],width,color,width,posts);
   if(raked)bar(.225,.19,'#ada99f');
   for(const y of [.331,.655,1.008])bar(y,y>.9?.079:.044,steel);
   for(let i=0;i<count;i++){
     const t=i/count;
     q(u+t*(x-u),v+t*(z-v),y0+(y1-y0)*t+.553,.072,.971,.072,slate,posts)
   }
 }
 for(const s of sides){
   const u=s*railX;
   for(const {start,end} of flights)rail(u,start,u,end,true);
   for(const [a,b] of [[top,front],[flights[0].end,flights[1].start]]){
     q(u,(a+b)/2,flightLevel(a)+.109,.197,.221,a-b,cream);
     rail(u,a,u,b)
   }
   const end=s<0?left-.93:right+.28;
   q((u+end)/2,front,h+.117,Math.abs(u-end),.237,.218,cream);
   rail(u,front,end,front);
   q(end,front,h+.501,.084,1.04,.084,steel,posts);
   q(s*railX,flights[0].start,.182,.185,.349,.177,stone)
 }
 // Keep the whole middle open. A solid low wall and a horizontal guard
 // run along the street edge only. Service cables sag along its inner face.
 q(1.2,edge,h+.412,19.61,.828,.31,'#867e72',rough);
 q(1.2,edge,h+.84,19.66,.078,.371,'#a19c8c');
 q(1.2,edge,h+1.086,19.7,.128,.187,'#dbdacf');
 for(let j=0;j<10;j++){
   const x=-8.17+j*2.05;
   q(x,edge,h+.972,.105,.211,.141,cream);
   for(let i=0;i<5;i++)q(x+.22+i*.35,edge,h+.946,.029,.211,.027,slate)
 }
 for(const s of sides)for(let i=0;i<24;i++){
   const wire=k=>[-8.32+k*.791,edge+.194+.024*s,h+.405+.087*s+.176*Math.cos(k*.91+s)];
   rod(f,wire(i),wire(i+1),.028,'#343939')
 }
 for(const [x,w] of [[-7.99,1.39],[10.64,1.01]]){
   q(x,-11.32,h+.113,w,.221,16.13,'#898b84');
   q(x,-11.32,h+.242,w+.04,.064,16.17,stone)
 }
 // Garage. Real depth behind a closed, see-through sectional grille.
 // Its car is drawn with the other campus cars, behind the collision line.
 const door=-5.93,z=front-.12;
 q(1.19,z,3.206,19.3,.778,.252,'#c2b8a9',rough);
 q(1.19,front+.03,2.823,19.34,.062,.328,cream);
 q(3.4,z,1.39,14.65,2.819,.25,'#ac9e8c',rough);
 for(const x of [-8.06,-3.832]){
   q(x,-9.082,1.724,.242,3.448,11.76,'#6f706b');
   q(x,z,1.42,.288,2.829,.284,cream)
 }
 q(door,-14.91,1.697,4.51,3.41,.396,'#64665e');
 q(-5.54,-14.701,1.671,2.896,2.133,.042,'#b5b4ac',lobby);
 for(const s of [-1,0,1])q(-5.54+s*1.133,-14.637,1.671,.076,2.201,.097,slate);
 q(door,-9.06,.018,4.26,.053,12.05,'#68685f');
 q(door,-9.02,3.018,4.215,.074,11.89,'#474a47');
 for(const a of [-4.8,-8.5,-12.75]){
   q(-4.62,a,2.951,.322,.069,1.37,'#fff0bc',glowing);
   q(-4.31,a,1.55,.319,2.69,.349,'#b7ae94',lobby)
 }
 for(let j=0;j<=25;j++){
   const y=.126+j*.102;
   q(door,front-.028,y,4.04,.024,.037,j%2?'#9da5a6':'#848e8f')
 }
 for(let j=-5;j<=5;j++)q(door+j*.354,front-.063,1.361,.021,2.65,.021,slate);
 q(door,front-.043,.094,4.025,.128,.123,slate);
 q(door,front+.015,2.746,4.237,.194,.197,'#8a8c89');
 q(-2.764,front+.02,1.697,1.491,1.927,.101,'#eddba5',glowing);
 // Lit guard window, with a tiled return and a ledge below the grille.
 for(const x of [-3.66,-1.84])q(x,front+.193,1.499,.267,2.554,.353,'#d2cbb5',lobby);
 for(let j=0;j<6;j++)q(-2.76,front+.151,.083+j*.1,1.566,.089,.156,'#b6b09d',lobby);
 for(let j=-5;j<=5;j++)q(-2.786+j*.146,front+.088,1.682,.03,1.988,.047,'#5a635e');
 q(-2.77,front+.124,.681,1.756,.092,.388,stone);
 q(-2.82,front+.181,.354,.805,.609,.41,'#53544d');
 q(-1.942,front+.149,1.381,.091,2.744,.089,cream,posts);
 for(const p of [5.48,8.73]){
   q(p,front+.024,1.618,2.4,1.427,.073,'#576260');
   for(let j=-4;j<=4;j++)q(p+j*.276,front+.071,1.618,.048,1.447,.06,'#a29681')
 }
}
