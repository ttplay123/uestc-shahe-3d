import {treeWells} from './tree-wells.js';
import {trees as grove} from './trees.js';
import * as T from 'three';
import {south,main,angle} from './places.js';
import {surface} from './xin-ground.js';
import {southSurfaces} from './south-surface-plan.js';
import {trees,cycles,mopeds,gateBallX,gateGlass,secondGate,avenue as a,grates,studs,poles} from './south-layout.js';

const {axis}=south;
const white='#e7e4d5',yellow='#e4bc69',curb='#b4b4ac';
function contact(){
 const c=document.createElement('canvas').getContext('2d'),span=512;
 c.canvas.width=c.canvas.height=1536;
 c.fillStyle='white';c.fillRect(0,0,1536,1536);c.scale(3,3);c.translate(110,433);
 function mark([x,y],w,d,opacity,az=angle){
   c.save();c.translate(x,y);c.rotate(az);c.scale(w,d);
   const g=c.createRadialGradient(0,0,0,0,0,1);
   g.addColorStop(0,'rgba(0,0,0,'+opacity+')');
   g.addColorStop(.41,'rgba(0,0,0,'+opacity*.65+')');g.addColorStop(1,'#00000000');
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 for(const t of trees){mark(t,t[2]*1.88,t[2]*1.41,.31);mark(t,1.26,1.26,.57)}
 for(const {p,az} of [...cycles,...mopeds])mark(p,1.22,.46,.65,az);
 for(const p of poles)mark(p.center,.87,.87,.56);
 for(const x of gateBallX)mark(main(x,78.5),.64,.55,.81);
 for(const {x,z,up} of studs)if(up)mark(main(x,z),.58,.52,.86);
 for(const [x,z,w,d] of [[0,4.6,32,4.7],[.94,71.31,7.65,2.33],[17,73.7,8.62,6.94],[-15,74.2,8.39,6.61],
    [28.14,75.25,8.41,4.21],[149,-2.4,10,2.5],[163.77,9.4,2.78,11.3],[139.39,51.96,4.12,14.01]])
   mark(main(x,z),w,d,.59);
 for(const s of [-1,1])for(let i=0;i<6;i++)mark(main(s*(35+9*i),-.68),13.44,2.02,.43);
 mark(south.front.at(0,.48),9.5,4.32,.78,south.front.az);
 const map=new T.CanvasTexture(c.canvas);map.channel=1;map.userData={origin:[110,433],span};return map
}

function markings(kit){
 const {draw,segment,stone}=kit,q=draw(axis),{west,east,half,z,corner,square}=a;
 // Markings stop at every paving joint. Cross roads are cut to the same
 // rounded curb as the asphalt, with no underlying square corner.
 function line(x,v,u,w,width,tint){
   segment(main(x,v),main(u,w),.044,width,.012,tint,kit.boxes)
 }
 for(const [x,r] of [[west,3.58],[east,4.64]]){
   for(const sx of x===west?[1]:[-1,1])for(const sz of [-1,1]){
     const cx=x+sx*(r+corner),cz=z+sz*(half+corner);
     const end=x===east&&sx===1?211.2:x<0?-square:square;
     {
       const radius=corner+.216,w=.133,tint=white;
       const pt=k=>[cx-sx*radius*Math.cos(k),cz-sz*radius*Math.sin(k)];
       for(let j=0;j<12;j++)line(...pt(Math.PI*j/24),...pt(Math.PI*(j+1)/24),w,tint);
       const [tx,tz]=pt(Math.PI/2),[bx,bz]=pt(0);
       line(tx,tz,end,tz,w,tint);
       const exit=x===east?sz<0?-53:secondGate.z:sz<0?-62:69.02;
       if(x===east&&sx>0){
         // Drop the curb at the steps and the footway into either recess.
         const cuts=sz<0?[[bz,-22.84],[-29,-53]]:[[bz,45.48],[58.6,exit]];
         for(const [lo,hi] of cuts)line(bx,lo,bx,hi,w,tint)
       }else line(bx,bz,bx,exit,w,tint)
     }
   }
 }
 for(const [z0,z1] of [[-62,-50.2],[-22.21,2.98],[7.5,69]]){
   line(west-3.37,z0,west-3.37,z1,.129,white);
 }
 for(const x of [west,east])for(let t=-50;t<68;t+=6.64){
   if(Math.abs(t-z)<6.4)continue;
   line(x,t-1.28,x,t+1.28,.145,yellow)
 }
 for(let x=145.5;x<210;x+=6.64)line(x-1.28,z,x+1.28,z,.142,yellow);
 // A single stop line across the closed end at South Gate 2.
 line(east-4.38,secondGate.z-2.52,east+4.38,secondGate.z-2.52,.215,white);
 // Northbound arrow, with a left turn off the cross street.
 for(const [x,v,k] of [[east-2.3,10,1],[east+2.3,38,-1]]){
   line(x,v-1.76*k,x,v+1.51*k,.22,white);
   for(const s of [-1,1])line(x,v+1.57*k,x+s*.52,v+.4*k,.23,white);
   line(x,v-.76*k,x+.97*k,v-.46*k,.18,white);
   for(const s of [-1,1])line(x+.98*k,v-.46*k,x+.52*k,v-.47*k+s*.36,.179,white)
 }
 for(const [x,v] of grates){
   const f=Math.abs(x)>125?draw(south.face(x,v,Math.PI/2)):draw(south.face(x,v));
   f(0,0,.048,.715,.014,.347,'#222527');
   for(let j=-6;j<=6;j++)f(j*.052,0,.057,.024,.009,.339,'#55534c')
 }

}

function outside(kit){
 const {draw,segment,rod,stone}=kit,q=draw(axis);
 for(const z of [85.04,104.22])q(0,z,.044,337,.012,.131,white);
 for(const z of [88.37,91.53,97.77,100.96])for(let n=-16;n<17;n++){
   if(n>=-1&&n<=5)continue;
   q(n*9.78,z,.044,4.83,.013,.142,white)
 }
 for(let j=0;j<19;j++)q(24.43,85.63+j*1.019,.045,6.34,.014,.498,'#d4d2c9');
 for(let j=0;j<6;j++)q(-8.55+j*.91,82.22,.045,.44,.014,4.49,'#e9e5d5');
 for(const x of [19.1,29.54])q(x,94.58,.045,.39,.015,18.28,white);
 // Cross-hatched keep-clear markings, clipped to the carriageway.
 for(const [l,r] of [[-4.81,17.64],[31.51,46.08]]){
   const z=84.95,d=9.17,w=r-l;
   for(const u of [l,r])q(u,z+d/2,.047,.097,.012,d,yellow);
   for(const v of [z,z+d])q((l+r)/2,v,.047,w,.012,.102,yellow);
   for(let k=-2;k<8;k++){
     const intercept=k*4.71,start=Math.max(0,intercept),end=Math.min(w,intercept+d);
     if(start>=end-.05)continue;
     for(const side of [0,1])segment(main(l+start,z+(side?d-start+intercept:start-intercept)),
       main(l+end,z+(side?d-end+intercept:end-intercept)),side?.05:.047,.081,.012,'#c7b27a')
   }
 }
 for(const [lo,hi] of [[-138,-12.45],[1.52,15.43],[54.18,149.25]]){
   const x=(lo+hi)/2,w=hi-lo;
   q(x,94.64,.22,w,.363,.51,'#a9a8a1',stone);
   for(const y of [.51,1.1])q(x,94.64,y,w,.053,.071,'#41494c');
   for(let u=lo;u<hi;u+=.245)q(u,94.64,.769,.027,.693,.031,'#52585c');
   for(let u=lo;u<hi;u+=3.43)q(u,94.64,.75,.091,.962,.093,'#383f41')
 }
 for(const [x,z] of [[20.27,81.57],[29.35,106.86],[-14.67,81.54]]){
   q(x,z,2.28,.121,4.46,.121,'#3d4444',kit.posts);
   q(x,z,3.24,.464,1.06,.344,'#252c32');
   q(x,z+.18,3.47,.258,.3,.029,'#f53a35',kit.glowing);
   q(x,z+.14,3.72,.514,.041,.489,'#2b3336')
 }
 for(const x of [15.82,-12.87]){
   q(x,94.6,.724,.432,1.38,.56,'#e1dfda');
   for(let i=0;i<4;i++)q(x,94.6,.223+i*.324,.452,.151,.579,'#a94a3d');
   q(x,94.6,1.66,.56,.584,.074,'#1558a0');
   rod(axis,[x-.151,94.651,1.819],[x+.149,94.651,1.523],.063,white);
   q(x+.118,94.665,1.607,.042,.197,.034,white);q(x+.057,94.665,1.53,.192,.042,.032,white)
 }
 for(const [l,r,v] of gateGlass){
   for(let x=l+3;x<r-2.3;x+=12.2)for(let j=-3;j<=3;j++)
     kit.tuft(axis,x+j*.579,v-.477,.456,.505,.433,.341,j%3?'#355434':'#485b33')
 }
}

// Mark the two fire-lane aprons in the paving material itself. Raised
// kerbs, the grade at each joint and the wear on the stone stay intact.
// No nearly coplanar decals at the intersections of the yellow stripes.
function keepClear(mat,size){
 const coords=south.arcades.map((f,i)=>{
   const depth=i?2.361:5.772;
   const [x,z]=axis.local(f.at(0,f.depth+.21+depth/2));
   const half=(f.width-.316)/2;
   const pair=([u,v])=>'vec2('+[u,v].map(s=>s.toFixed(4)).join(',')+')';
   return 'fireBox(localP-'+pair([x,z])+','+pair(i?[half,depth/2]:[depth/2,half])+')'
 });
 mat.customProgramCacheKey=()=>'south-fire-aprons';
 mat.onBeforeCompile=s=>{
   s.fragmentShader=`
     float fireBox(vec2 uv, vec2 extent){
       vec2 edge=extent-abs(uv);
       float e=min(edge.x,edge.y);
       float fw=max(.001,fwidth(e));
       vec2 diag=vec2(uv.x+uv.y,uv.x-uv.y)/2.21;
       vec2 aa=max(fwidth(diag),vec2(.001));
       vec2 gap=abs(fract(diag+.5)-.5);
       vec2 stroke=(1.-smoothstep(.039-.5*aa,.039+.5*aa,gap))*min(.078/aa,1.);
       float rim=1.-smoothstep(.123-.5*fw,.123+.5*fw,e);
       return smoothstep(-.5*fw,.5*fw,e)*max(rim,max(stroke.x,stroke.y));
     }
   `+s.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     vec2 localP=vMapUv*vec2(${size},-${size});
     float line=max(${coords.join(',')});
     float wear=clamp(.21+1.35*diffuseColor.g,.46,.88);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.848,.596,.137),wear*line);
   `)
 }
}

export function southGround(kit){
 const ao=contact();
 for(const [key,type,size,tint] of [
   ['asphalt','asphalt',4,'#b1b8c4'],['slabs','slabs',4.8,'#fafafa'],['plaza','plaza',6.4,'#fffbed'],
   ['bands','plaza',6.4,'#989b9e'],['lawn','lawn',1,'#ffffff'],['beds','grass',5.5,'#857567']
 ]){
   const mesh=surface(kit.scene,southSurfaces[key],type,axis,size,ao,.036);
   mesh.material.color.set(tint);mesh.name='south-'+key;
   if(key==='slabs')keepClear(mesh.material,size)
 }
 treeWells(kit.scene,southSurfaces.beds,grove,axis.az,.71,.036);
 markings(kit);outside(kit)
}
