import * as T from 'three';
import {pavementMaterial} from './paving.js';
import {apron,bays,cycads,outdoorSeats,pots,forecourt,outline} from './gui-terrace.js';

const {facade,wing,start,end,corner,bevel,depth,height,left,right,run,count}=apron;
const ink='#293437',iron='#727977',slate='#5e6868',silver='#bac1bb',warm='#f4e5b9';
const sides=[-1,1];

export function guiGallery(scene,{draw,rod,posts,glowing,low,label,segment}){
 const main=draw(facade),canopy=4.611;
 // A single mitred polygon avoids a crack or overlapping floors at the fold.
 const floor=d=>[...outline(0),...outline(d).reverse()];
 function sheet(points,h,material,thickness=0){
   const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
   const geo=thickness?new T.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:false}):new T.ShapeGeometry(shape);
   if(!thickness){
     const p=geo.attributes.position,uv=geo.attributes.uv;
     for(let i=0;i<p.count;i++){
       const [x,z]=facade.local([p.getX(i),p.getY(i)]);
       uv.setXY(i,x/4.8,-z/4.8)
     }
   }
   geo.rotateX(-Math.PI/2);
   const m=new T.Mesh(geo,material);
   m.castShadow=!!thickness;m.receiveShadow=true;m.position.y=h;scene.add(m)
 }
 const pavement=pavementMaterial('slabs');
 sheet(forecourt,.026,pavement);
 sheet(floor(depth),.003,new T.MeshLambertMaterial({color:'#b5ad9b'}),height-.014);
 sheet(floor(depth),height,pavement);
 sheet(floor(depth+.25),canopy,new T.MeshLambertMaterial({color:'#424e51'}),.111);
 // Four stone treads, a clear break in the rails, two potted sago palms.
 const mid=(left+right)/2;
 for(let i=0;i<count;i++){
   const v=depth+run*(i+.5),z=height*(1-i/count);
   main(mid,v,z/2,right-left,z,run,'#c8bda7');
   main(mid,v+.127,z+.003,right-left-.03,.009,.023,'#786854');
   main(mid,v+run*.5+.01,z-height/count*.47,1.081,.134,.023,'#b12835');
   if(!low)label('小心台阶',facade.at(mid,v+run*.5+.028),facade.az,.68,.111,z-.079,'#fff8df',null,'sans','B09')
 }
 for(const x of cycads){
   const z=depth+.66;
   main(x,z,.332,.738,.562,.738,'#2d3533',posts);
   main(x,z,.599,.856,.14,.856,'#39413d',posts);
   main(x,z,.914,.212,.72,.212,'#6b5540',posts);
   const n=low?9:18;
   for(let i=0;i<n;i++){
     const a=6.283*i/n,r=.955+.16*Math.sin(49*i);
     const point=(d,y)=>[x+Math.cos(a)*r*d,z+Math.sin(a)*r*d,y];
     const h=1.338+.149*(i%3);
     rod(facade,point(0,1.053),point(.55,h),.112,'#345235',.146);
     rod(facade,point(.55,h),point(1,h-.33),.096,'#274834',.123)
   }
 }
 for(const {face,lo,hi,posts:columns} of bays){
   const q=draw(face),len=hi-lo,center=(lo+hi)/2;
   const from=face===wing?start:corner+bevel*(depth+.23);
   const last=face===wing?-bevel*(depth+.23):end;
   const w=last-from;
   q((from+last)/2,depth+.188,canopy-.012,w,.23,.138,ink);
   q((from+last)/2,depth-.152,canopy-.124,w,.17,.129,'#2f3d42');
   for(const x of columns)q(x,depth-.17,(height+canopy)/2,.153,canopy-height,.167,ink);
   const ribs=Math.ceil(w/1.59);
   for(let i=0;i<ribs;i++){
     const u=from+w*(i+.5)/ribs;
     q(u,2.179,canopy-.063,.076,.137,4.061,'#33444b');
     if(i%2===1&&u<15)q(u,2.01,canopy-.158,1.742,.052,.082,face===wing?warm:'#e2ebfa',glowing)
   }
   q(center,depth-.116,height+1.076,len,.058,.062,silver);
   for(const z of [.17,.867])q(center,depth-.116,height+z,len,.039,.047,iron);
   const pickets=Math.ceil(len/.24);
   for(let i=0;i<=pickets;i++){
     const x=lo+len*i/pickets,wide=i%6===0;
     q(x,depth-.108,height+(wide?.546:.518),wide?.044:.021,wide?1.079:.701,wide?.055:.029,wide?silver:iron)
   }
   // The two short ends connect to the wall, so the raised path cannot be
   // entered from a sheer side with no steps.
   const cap=face===wing?start:end;
   for(const h of [.16,1.045])q(cap,depth*.481,height+h,.077,.057,depth*.972,iron);
   for(let j=0;j<16;j++)q(cap,j*.243,height+.567,.036,1.031,.037,iron)
 }
 // Long lit strips above the doors and a shallow steel framework underneath.
 main(.169,2.995,4.395,4.991,.068,.084,ink);
 for(const x of [-1.463,1.698])main(x,2.994,4.336,.372,.06,.191,'#d8edff',glowing);
 for(const [f,u,v,color] of outdoorSeats){
   const q=draw(f),y=height;
   q(u,v,y+.713,1.52,.065,.786,'#8a6b46');
   q(u,v,y+.768,1.543,.058,.807,'#d6b57b');
   q(u,v,y+.409,.091,.639,.091,slate);
   q(u,v,y+.094,.896,.065,.426,iron);
   for(const a of sides)for(const b of sides){
     const x=u+a*.404,z=v+b*.632;
     q(x,z,y+.453,.422,.057,.41,color);
     q(x,z+b*.208,y+.72,.432,.281,.049,color);
     for(const s of sides){
       q(x+s*.172,z+b*.187,y+.371,.033,.693,.032,ink);
       if(!low)q(x+s*.168,z-b*.14,y+.233,.029,.448,.032,ink)
     }
   }
 }
 const foliage=['#6b8046','#829150','#526c45','#736e40','#405f3f'];
 for(const [i,x] of pots.entries()){
   const z=depth+.376;
   main(x,z,.251,1.347,.393,.483,'#704e38');
   for(const y of [.099,.455])main(x,z,y,1.401,.064,.527,'#523f32');
   if(!low)for(let k=-4;k<=4;k++)main(x+k*.142,z+.244,.262,.031,.312,.017,'#907451');
   for(let j=-2;j<=2;j++){
     const y=.532+.121*Math.sin(j*43+i*31);
     main(x+j*.249,z,y,.265,.231,.296,foliage[(2+i+j)%5]);
     if(!low&&(i+j)%3)main(x+j*.259,z+.034,y+.164,.082,.091,.069,j%2?'#d67987':'#e4b16e')
   }
 }
 const pergola=draw(wing);
 for(let i=0;i<5;i++)pergola(start+i*.915,2.21,3.947,.088,.117,4.89,'#76817c');
 pergola(start+1.842,4.65,3.864,3.81,.166,.119,'#76817c');
 for(const x of [start,start+3.62])pergola(x,4.663,1.966,.097,3.924,.097,iron);
 for(let j=0;j<58;j++){
   const x=start+3.746*(Math.sin(j*73)+1)*.5;
   const z=4.27+Math.cos(27*j)*.461;
   pergola(x,z,4.116+.326*Math.sin(41*j),.581,.462,.501,foliage[j%5])
 }
 for(const x of [start+.16,start+3.42])for(let j=0;j<7;j++){
   pergola(x+Math.sin(13*j)*.077,4.612+.047*Math.cos(j*3),3.868-j*.429,.47,.52,.403,foliage[j%5])
 }
 for(const [a,b] of [[-3.09,-.84],[.84,2.86]]){
   segment(facade.at(a,depth+.02),facade.at(b,depth+.02),height-.028,.031,.066,iron)
 }
}
