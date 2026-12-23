import * as T from 'three';
import {xin,lerpXY,d2} from './places.js';
import {trail,trailAt,clothes,tankFrame,shed} from './xin-north-plan.js';

const {north:{row,four,opposite},lookout}=xin;
const white='#d5dad5',blue='#273f65',chrome='#a9b0ae',iron='#5c6566',cement='#a6a7a0',dark='#363938';

// Taper the actual flagstones into the turn, leaving a joint between them.
// The capture loses its paved surface in the last stretch. A single file of
// broken stones continues into the leaf litter before the hedge closes.
function stoneWalk(scene,low){
 const pos=[],colors=[],normal=[],rng=(()=>{let seed=844;return ()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)})();
 const world=(x,z,h)=>{const [u,v]=row.at(x,z);return [u,h,-v]};
 function face(a,b,c,col){
   const color=new T.Color(col);
   pos.push(...a,...b,...c);
   for(let i=0;i<3;i++){
     colors.push(color.r,color.g,color.b);
     normal.push(0,1,0)
   }
 }
 const patch=(a,b,c,d,color)=>{face(a,b,d,color);face(b,c,d,color)};
 const tiles=['#868073','#978f81','#a7a494','#98998c','#928f85','#a29f8e'];
 const [first]=trail[0],[end]=trail.at(-1);
 function p(z,t,y){
   const [u,r]=trailAt(z);
   return world(u+r*t,z,y)
 }
 for(let i=1;i<trail.length;i++){
   const a=trail[i-1][0],b=trail[i][0],t=a<55?'#554f38':'#4d402e';
   patch(p(a,-1,.043),p(a,1,.043),p(b,1,.043),p(b,-1,.043),t)
 }
 for(let a=first;a<end-.71;){
   const b=a+.575+rng()*.102;
   const n=a<47?5:a<50?4:a<53?3:a<56?2:1;
   for(let j=0;j<n;j++){
     if(a>65&&rng()<.46)continue;
     const left=n===1?-.38+rng()*.147:j*2/n-1+.012;
     const right=n===1?.368+rng()*.097:(j+1)*2/n-1-.013;
     const y=.058+rng()*.012;
     const A=p(a,left,y),B=p(a,right,y),C=p(b-.027,right,y),D=p(b-.027,left,y);
     patch(A,B,C,D,tiles[Math.floor(rng()*tiles.length)]);
     const below=pt=>[pt[0],.041,pt[2]];
     patch(A,B,below(B),below(A),'#605c53');
     patch(D,C,below(C),below(D),'#60574e');
     if(n<3)for(const [u,v] of [[A,D],[B,C]])patch(u,v,below(v),below(u),'#656051')
   }
   a=b
 }
 const palette=['#9e8853','#937342','#665436','#b9a370','#c1a561','#7d7138','#615a30'];
 for(let i=0;i<(low?358:794);i++){
   const z=first+.071+rng()*(end-first-.16),[u,r]=trailAt(z);
   const x=u+(rng()*2-1)*(r-.072),theta=rng()*Math.PI;
   const l=.021+rng()*.063,s=Math.sin(theta)*l,c=Math.cos(theta)*l;
   const y=.078+(i%17)*.00037;
   patch(world(x-c,z-s,y),world(x-s*.456,z+c*.456,y+.008),
     world(x+c,z+s,y),world(x+s*.23,z-c*.23,y+.006),palette[i%palette.length])
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 // Dappled granite chips, lichen and dirt. The overhead canopy
 // affects the entire strip, including the earth visible in the gaps.
 const uv=[];
 for(let i=0;i<pos.length;i+=3)uv.push(pos[i]*.81,pos[i+2]*.81);
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const n=256,rgba=new Uint8Array(n*n*4);
 for(let i=0;i<n*n;i++){
   const x=(i%n)*Math.PI/128,z=Math.floor(i/n)*Math.PI/128;
   const moss=Math.max(0,Math.cos(4*x+Math.cos(7*z))*.44+Math.sin(6*z)*.65-.26);
   const k=146+rng()*86+Math.sin(16*x+11*z)*15+(rng()>.963?36:0);
   rgba.set([k*(1-moss*.46),k*(1-moss*.18),k*(1-moss*.54),255],i*4)
 }
 const map=new T.DataTexture(rgba,n,n);
 map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;
 map.minFilter=T.LinearMipMapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;
 const walk=new T.Mesh(geo,new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide}));
 walk.name='欣苑 · 树下石板路';walk.receiveShadow=true;scene.add(walk)
}

// Service balconies seen above the plants on the left on the way in.
// Terminate before either stair grille or washroom window.
function galleries({draw,rod,posts,litPanes,low}){
 const back=xin.frame(xin.home.at(0,-11.92),xin.home.az+Math.PI),b=draw(back);
 const n=14,left=-18.94,w=3.317;
 for(let j=1;j<6;j++){
   const y=.64+3.12*j;
   b(left+w*7,.657,y-.108,w*n,.199,1.346,'#aaa9a0');
   b(left+w*7,1.231,y+.478,w*n,.976,.155,'#cbc8b9');
   b(left+w*7,1.249,y+.994,w*n,.054,.192,'#a7aaa2');
   for(let i=0;i<n;i++){
     const u=left+(i+.5)*w;
     b(u,.34,y+1.838,w-.095,1.967,.098,'#435055',(i+j*3)%4===0?litPanes:undefined);
     b(u-w/2,.658,y+1.487,.143,3.11,1.308,'#bfbcaf');
     b(u,.879,y+2.647,3.211,.036,.053,chrome);
     b(u+.682,.417,y+1.87,.074,2.079,.089,'#a1aaa7');
     if((i+2*j)%4!==1&&!low){
       const x=u+(i%3-1)*.706;
       b(x,.892,y+2.056,.489,.811,.127,['#565a63','#aeaaa9','#d3d1d3','#687888'][(i+j)%4]);
       for(const s of [-1,1])rod(back,[x,.889,y+2.654],[x+s*.201,.897,y+2.437],.014,iron)
     }
     if(i%3===2)b(u+.743,.823,y+1.276,.739,.49,.409,'#cbccc5')
   }
   b(left+n*w,.658,y+1.487,.139,3.11,1.309,'#bfbcaf')
 }
 for(let i=0;i<=n;i+=2){
   b(left+i*w,1.382,9.588,.106,19.111,.11,'#bab8af',posts)
 }
}

function laundry({draw,rod,posts}){
 const q=draw(clothes);
 for(const s of [-1,1]){
   q(s*1.791,0,.942,.042,1.796,.042,iron,posts);
   q(s*1.791,0,.109,.273,.196,.307,cement)
 }
 q(0,0,1.819,3.716,.043,.048,iron);
 for(const [j,u] of [-1.371,-.81,-.24,.391,1.086].entries()){
   const c=['#eae8df','#99a1a2','#e5ded4','#21262b','#cac8c1'][j];
   const pants=j%3===1;
   for(const s of [-1,1]){
     rod(clothes,[u,0,1.805],[u+s*.236,.014,1.632],.016,chrome);
     if(pants){
       q(u+s*.101,.006,1.096,.18,.733,.066,c);
       q(u+s*.101,.014,.731,.184,.04,.081,'#6b6b64')
     }else rod(clothes,[u+s*.165,.01,1.565],[u+s*.271,.054,1.23],.124,c,.112)
   }
   q(u,0,pants?1.528:1.352,.411,pants?.24:.564,.077,c);
   if(!pants)for(let k=-1;k<=1;k++)q(u+k*.108,.042,1.284,.028,.407,.018,j===3?'#31383c':'#bcbfb9')
 }
}

// The long horizontal strips seen across the road are on an existing
// context footprint. The view between the wings stays open above the rail.
function acrossRoad({draw,litPanes}){
 if(!opposite)return;
 const [n,[poly]]=opposite,a=poly[0],b=poly.at(-2);
 const f=xin.frame(lerpXY(a,b,.5),Math.atan2(b[1]-a[1],b[0]-a[0]));
 const w=d2(a,b),q=draw(f),height=n*3.12;
 q(0,.152,height/2,w,height,.345,'#505866');
 for(let i=0;i<n;i++){
   const y=i*3.12;
   q(0,.55,y+.653,w+.41,1.316,1.16,'#c2c5c2');
   q(0,1.084,y+1.34,w+.49,.134,.327,'#ebece3');
   q(0,.659,y+2.989,w+.42,.253,.963,'#b3b6b6');
   const count=25;
   for(let k=0;k<count;k++){
     const x=(k+.5-count*.5)*w/count;
     q(x,.36,y+2.086,w/count-.039,1.606,.126,(k+i*7)%5===0?'#738291':'#44505e',(k*5+i)%9===2?litPanes:undefined);
     q(x+w/(count*2),.604,y+2.086,.126,1.774,.689,'#9fa6a6')
   }
 }
 q(0,.451,height+.261,w+.91,.573,1.734,'#c2c6c5');
 q(0,.854,height+.574,w+.94,.097,1.114,'#898f91');
 for(const x of [-26.32,-19.15,-7.58,9.4,14.681,28.49])q(x,-3.94,height+.61,2.43,1.22,3.15,cement)
}

export function northAlley(scene,kit){
 const {draw,plant,low,posts,rod,rough,glowing}=kit;
 const q=draw(row);
 acrossRoad(kit);
 stoneWalk(scene,low);
 galleries(kit);
 laundry(kit);
 plant.tank(tankFrame,6,3,3.23,0,false);
 // Pale gable, metal roof and the two ribbed shutters to the left as
 // one walks towards the old wall. Only the fence continues behind it.
 const {x,z,w,d}=shed;
 q(x,z,1.42,w,2.862,d,'#d8d9cf',rough);
 q(x,z,2.894,w+.521,.189,d+.627,iron);
 q(x,z,3.012,w+.503,.072,d+.517,chrome);
 const front=z-d*.5;
 for(const a of [x-2.93,x+2.93]){
   q(a,front-.037,1.356,5.433,2.658,.098,dark);
   for(let i=0;i<25;i++)q(a,front-.105,.113+i*.1,5.314,.096,.107,i%2?'#81878a':'#909490');
   q(a,front-.136,.126,5.41,.126,.158,iron)
 }
 for(let i=-5;i<=5;i++)q(x+w/2+.022,z+i*.29,2.281,.05,1.011,.029,chrome);
 q(x+w/2+.074,front+.18,1.339,.101,2.657,.108,iron,posts);
 for(const a of [-1,1])rod(row,[x+w/2+.042,z+a*1.25,2.147],[x+w/2+.042,z,2.719],.037,chrome);
 // Drain covers in both courts. The conspicuous group of three is
 // visible from the upper corridor, as well as on approach to the stairs.
 for(const [f,list] of [[lookout,[[-5.56,13.48],[-5.24,16.13],[-2.47,16.01],[-5.84,4.92],[-5.63,1.04]]],
     [row,[[-30.15,13.15],[-27.87,12.42],[-29.48,9.274],[-28.38,2.1],[-42.11,32.62]]]]){
   const g=draw(f);
   for(const [a,b] of list){
     g(a,b,.045,.774,.014,.774,'#353537',posts);
     g(a,b,.055,.693,.012,.693,'#494b49',posts);
     for(let j=-3;j<=3;j++){
       const k=Math.sqrt(.095-j*j*.0064);
       g(a,b+j*.08,.063,k*2,.007,.014,'#3a3937')
     }
   }
 }
 const b=draw(lookout);
 b(-5.29,9.419,.061,4.368,.038,.263,dark);
 for(let k=0;k<41;k++)b(-7.49+k*.108,9.417,.084,.044,.015,.246,iron);
 b(-7.08,17.68,.054,.471,.019,.347,dark);
 for(let k=0;k<8;k++)b(-7.291+.061*k,17.68,.069,.021,.016,.34,iron);
 // Utility box, low hedge, sorting bins and plant pots at the two entries.
 q(-10.28,10.64,.751,.911,1.386,.531,'#798582');
 q(-10.28,10.903,.857,.834,1.116,.048,'#b7c0bd');
 q(-10.28,10.937,.871,.013,1.076,.036,iron);
 q(-10.28,10.671,1.482,1.022,.069,.713,chrome);
 for(const s of [-1,1]){
   q(-10.28+s*.051,10.976,.952,.023,.157,.042,dark);
   q(-20.74+s*.258,15.22,.437,.49,.768,.486,s===1?'#2b5e53':'#394c64');
   q(-20.74+s*.258,15.22,.851,.515,.089,.515,dark);
   q(-20.74+s*.258,15.478,.584,.147,.069,.021,white)
 }
 const g=draw(four);
 for(let i=0;i<5;i++){
   g(4.69+i*.78,1.006,.269,.472,.446,.472,['#887358','#8a9294','#a06b4f'][i%3],posts);
   g(4.69+i*.78,1.006,.512,.56,.093,.56,'#a09689',posts)
 }
 g(-1.77,.157,2.528,.284,.15,.194,blue);
 g(.14,-.129,2.718,.55,.024,.089,'#fff3d5',glowing)
}
