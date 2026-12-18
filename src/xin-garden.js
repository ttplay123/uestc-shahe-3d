import * as T from 'three';
import {xin} from './places.js';
import {lawn,hedges,palms,plantFront,cycadsByTank,homeBushes} from './xin-layout.js';
import {surfaceSheet} from './gui-surfaces.js';
import {pavementMaterial} from './paving.js';

const {reform:r,club:k,guiFront:{hall}}=xin;
const greens=['#536831','#607642','#536539','#486333','#425b39','#395039'];
const bark='#796455',slate='#525c56',silver='#848980';
export function gardens(scene,kit){
 const {draw,segment,posts,rod,low,finishBatch,plant,glowing,label}=kit;
 const shrubs=[],leaves=[],blades=[],vine=[];
 let state=2177;
 const rand=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
 const add=(list,f,x,z,h,w,a,d,color,tilt=0)=>{
   const [u,v]=f.at(x,z);
   const matrix=new T.Matrix4().makeRotationY(f.az+rand()*Math.PI*2);
   if(tilt)matrix.multiply(new T.Matrix4().makeRotationZ(tilt));
   matrix.scale(new T.Vector3(w,a,d));matrix.setPosition(u,h,-v);
   list.push([matrix,new T.Color(color).multiplyScalar(.825+rand()*.28)])
 };
 function bush(f,x,v,h,r,color){
   add(shrubs,f,x,v,h,r,.587*r,r*.926,color);
   for(let j=0;j<(low?5:12);j++){
     const a=j*2.4;
     add(shrubs,f,x+.63*r*Math.cos(a),v+.64*r*Math.sin(a),h+r*rand()*.17,r*.466,r*.365,r*.451,color)
   }
 }
 // A plump frond with two staggered rows of folded leaflets, reused at each azimuth.
 function fern(){
   const pos=[],colors=[];
   const point=(x,z,up=0)=>[x,Math.sin(x*2.6)*.43-.332*x-.44*Math.abs(z)+up,z];
   const tri=(a,b,c,t)=>{
     pos.push(...a,...b,...c);
     for(let i=0;i<3;i++)colors.push(t,t,t)
   };
   const count=low?10:18;
   for(let i=0;i<count;i++){
     const x=i/count,X=x+1/count,w=.127*Math.sin((x+.012)*3.052);
     for(const sign of [-1,1]){
       const a=point(x,0),b=point(X,0),c=point(x+.3/count,.036*sign);
       tri(a,b,c,.89);
       const end=point(x+.076,w*sign,-.078);
       tri(a,end,point(x+.7/count,.007*sign,.022),.67+.33*(i%3)/2);
       tri(b,end,point(x+.7/count,.007*sign,.022),.63+.13*(i%3))
     }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   g.computeVertexNormals();return g
 }
 function palm(f,x,v,h,size=1){
   const q=draw(f),small=h<2;
   if(!small){
     q(x,v,.779,.453,1.554,.453,'#e7e5d8',posts);
     q(x,v,h/2+.718,.422,h-1.41,.422,bark,posts);
     for(let i=1.62;i<h;i+=.265)q(x,v,i,.445,.068,.445,i%1<.5?'#6e5642':'#9d8974',posts);
     for(let j=0;j<12;j++){
       const a=j*2.39;
       rod(f,[x,v,h-.1],[x+.383*Math.cos(a),v+.383*Math.sin(a),h-1.18-rand()*.915],.15,j%2?'#816243':'#64533a',.129)
     }
   }else q(x,v,h*.55,.393,h*.84,.399,bark,posts);
   for(let j=0;j<(low?16:28);j++){
     const w=size*(.86+rand()*.32);
     add(leaves,f,x,v,h+rand()*.206,w,w,w,greens[j%6],(j%8-3)*.151)
   }
 }
 function tuft(){
   const pos=[],colors=[];
   for(let i=0;i<(low?7:14);i++){
     const v=i*2.4,d=.58+.365*Math.sin(i*4.54),end=.37+.27*Math.cos(i*9.31);
     const point=(r,y,w)=>[Math.cos(v)*r+Math.sin(v)*w,y,Math.sin(v)*r-Math.cos(v)*w];
     const a=point(0,0,-.085),b=point(0,0,.085),c=point(.51*d,.997,-.086),
           e=point(.51*d,.997,.086),tip=point(d,end,.007);
     pos.push(...a,...b,...c,...c,...b,...e,...c,...e,...tip);
     for(const t of [.42,.44,.89,.89,.44,1,.89,1,.68])colors.push(t,t,t)
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   g.computeVertexNormals();return g
 }
 function bed(f,outline,level=.117,color='#677447'){
   const ring=outline.map(([x,v])=>f.at(x,v));
   surfaceSheet(scene,ring,level,new T.MeshLambertMaterial({color}));
   for(let i=0;i<ring.length;i++)segment(ring[i],ring[(i+1)%ring.length],level*.56,.159,level*1.21,'#b2b1a1')
 }
 function light(f,x,v){
   const q=draw(f);
   q(x,v,1.766,.087,3.48,.087,slate,posts);
   q(x,v,.415,.146,.796,.146,slate,posts);
   q(x,v,3.63,.214,.412,.214,'#f9eccf',glowing);
   q(x,v,3.868,.39,.075,.392,slate);
   q(x,v,3.936,.223,.081,.234,slate);
   for(const a of [-1,1])for(const b of [-1,1])q(x+a*.118,v+b*.118,3.63,.019,.405,.019,slate)
 }
 bed(r,lawn,.128,'#9b9a55');
 const rr=draw(r);
 for(const [i,[x,v,radius]] of hedges.entries()){
   rr(x,v,.43,.093,.652,.096,bark,posts);
   bush(r,x,v,.826,radius,[1,2,4,6].includes(i)?'#664043':'#60733d')
 }
 light(r,3.92,6.21);light(r,14.54,7.311);
 rr(-5.24,6.81,1.579,.087,3.153,.087,silver,posts);
 for(const [i,text] of ['学生公寓','继续教育学院','校园超市'].entries()){
   const s=i===0?-1:1;
   rr(-5.24+s*.521,6.81,2.97-i*.319,1.15,.247,.06,'#28668b');
   label(text,r.at(-5.24+s*.517,6.852),r.az,1.04,.189,2.97-i*.319,'#fcfaf4')
 }
 // The planting bed follows the rounded corner without widening into the lane.
 const palmBed=[[-1.97,.09],[-1.96,1.919],[-7.83,1.88],[-9.38,1.17],[-10.04,-.56],[-9.87,-3.01],[-3.43,-27.82],[-1.21,-27.86],[-1.21,-8.93],[-5.84,-5.07],[-5.08,-1.795]];
 bed(k,palmBed,.131,'#465331');
 for(const [i,[u,v]] of palms.entries())palm(k,u,v,5.55+.8*Math.cos(4*i),2.57);
 for(let j=0;j<62;j++){
   const v=-j*.436;
   const x=-9.41+j*.109;
   if(j%2===0)bush(k,x+.48,v,.391,.649,greens[j%5]);
   for(let a=0;a<(low?3:6);a++)add(blades,k,x+rand()*1.51,v+rand()*.42,.132,.463,.212+rand()*.176,.417,greens[a%6],.22)
 }
 for(let i=0;i<16;i++)bush(k,-2.61-i*.41,.92,.374,.623,greens[i%5]);
 plant.tank(plantFront,9,3,4.3);
 for(const v of [2.512,2.793])plant.pipe(plantFront,[[-5,v,.216],[-4.66,v,.637],[3.5,v,.637],[4.32,v,1.1],[4.32,v,2.17]],.128);
 plant.pipe(k,[[-17.53,-6.21,.663],[-17.53,-1.83,.663],[-18.23,-.571,.612],[-25.86,-.571,.612]],.119);
 const q=draw(k);
 for(let i=0;i<5;i++)q(-18.52-i*1.74,-.58,.331,.153,.608,.41,'#8c8175');
 for(const [x,v,h,size] of cycadsByTank)palm(k,x,v,h,size);
 // Evergreen edge and low cycads at the alley mouth, against the orange grocery fascia.
 palm(hall,-7.668,-27.88,4.882,1.982);
 for(let i=0;i<4;i++)palm(hall,-8.24,-27.21+i*.908,.926,1.369);
 for(let i=0;i<9;i++)bush(hall,-8.431,-27.644+.441*i,.667,.676,greens[i%5]);
 // Trailing ivy at the lattice end, with smaller pots opposite the side door.
 for(let i=0;i<12;i++){
   const u=-8.981+rand()*4.48,v=-24.13+rand()*3.748;
   const n=low?5:10;
   for(let j=0;j<n;j++){
     const z=v+.26*Math.cos(j*1.73),x=u+.27*Math.sin(j*1.71);
     const y=3.87-(j/n)**2*(.226+.74*(i%4===1));
     add(vine,hall,x,z,y,.219,.078,.128,i%3===1?'#748d37':greens[i%5],.49*Math.cos(j));
     if(!low)add(vine,hall,x-.17,z+.087,y+.047,.189,.071,.092,greens[j%5],-.44)
   }
 }
 // Ivy drapes down the restaurant-side post and curls along the crossbeam.
 // The centre of the passage stays clear at head height.
 for(let i=0;i<(low?16:30);i++){
   const start=-20.19-rand()**2*3.56,sag=.19+rand()*(start> -20.87?2.86:.69);
   const length=Math.ceil(sag/.119),stem=-8.92+rand()*.38;
   for(let j=0;j<length;j++){
     const y=3.917-j*.119,z=start+.123*Math.sin(i+j*.87),x=stem+.109*Math.sin(j*.9);
     if(!low)rod(hall,[x,z,y],[stem+.109*Math.sin(j*.9+.9),start+.123*Math.sin(i+j*.87+.87),y-.119],.018,'#746039');
     add(vine,hall,x-.116,z,y,.179,.064,.133,greens[(i+j)%6],.44);
     add(vine,hall,x+.061,z+.138,y+.055,.177,.079,.138,(i+j)%4?'#58762e':'#8c9a39',-.674);
     if((i*9+j)%27===1)add(vine,hall,x-.237,z,y+.068,.069,.04,.066,'#b53b65',.58)
   }
 }
 for(let j=0;j<11;j++){
   const z=-20.304+.075*Math.sin(j*3.816),x=-8.972+rand()*.29;
   const y=3.756-j*.219;
   rod(hall,[x,z,y],[x+.05,z,y-.294],.034,'#655e39');
   for(let i=0;i<4;i++)add(vine,hall,x+rand()*.394,z+rand()*.256,y+rand()*.144,.19,.082,.133,greens[(i+j)%6],.64)
 }
 for(let j=0;j<4;j++)for(let i=0;i<6;i++){
   const x=3.929+i*.532,v=-23.818,h=.618+.585+j*.621;
   for(let n=0;n<(low?3:6);n++)add(vine,hall,x+.169*Math.sin(n*2.43),v+Math.cos(n*2.43)*.171,h+rand()*.155,.121,.062,.108,greens[(n+j)%6],.69);
   if((i+j)%4===1)for(let n=0;n<6;n++)add(vine,hall,x+.079*Math.cos(n*1.71),v+.389,h-n*.118,.111,.057,.087,greens[n%6],-.49)
 }
 for(const x of homeBushes)bush(xin.home,x,15.419,.606,.873,'#5a7538');
 const sphere=new T.IcosahedronGeometry(1,1),position=sphere.attributes.position;
 for(let i=0;i<position.count;i++){
   const x=position.getX(i),y=position.getY(i),z=position.getZ(i),s=1+.1*Math.sin(81*x+212*y-49*z);
   position.setXYZ(i,x*s,y*s,z*s)
 }
 sphere.computeVertexNormals();
 finishBatch(shrubs,sphere,new T.MeshLambertMaterial());
 finishBatch(vine,new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial(),false);
 finishBatch(blades,tuft(),new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),false);
 finishBatch(leaves,fern(),new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
}
