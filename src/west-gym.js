import * as T from 'three';
import {prng} from './architecture.js';
import {gymFace as gym,monument,sideGate,gardenWall,glassLine,run} from './west-layout.js';
import {buildInscription} from './west-monument.js';
import letters from './art/gym-letters.json' with {type:'json'};
import inscription from './art/west-letters.json' with {type:'json'};

const name=letters.slice(0,6),sport=letters.slice(6),white='#e3e4e0',charcoal='#222727',aluminium='#adb5b5';
const pair=[-1,1];
export function contours(letters,spacing,h,y){
 const shapes=[];
 for(const [j,[width,height,pieces]] of letters.entries()){
   const x=(j-(letters.length-1)*.5)*spacing,s=h/height;
   const path=p=>{
     const points=[];
     for(let i=0;i<p.length;i+=2)points.push(new T.Vector2(x+(p[i]-width*.5)*s,y+(.5*height-p[i+1])*s));
     return points
   };
   for(const [outer,...holes] of pieces){
     const a=new T.Shape(path(outer));
     for(const hole of holes)a.holes.push(new T.Path(path(hole)));
     shapes.push(a)
   }
 }
 return shapes
}
function place(scene,f,x,z,h,mesh){
 const p=f.at(x,z);mesh.position.set(p[0],h,-p[1]);mesh.rotation.y=f.az;
 mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);return mesh
}
export function lettering(scene,f,x,z,h,shapes,depth,color,rim){
 const mesh=new T.ExtrudeGeometry(shapes,{depth,bevelEnabled:false});
 place(scene,f,x,z,h,new T.Mesh(mesh,[new T.MeshPhongMaterial({color:new T.Color(color).multiplyScalar(1.05),shininess:32,specular:'#928371'}),
   new T.MeshLambertMaterial({color:rim})]))
}
// The carved name and the gilded lettering on the glass are separate tracings.
export const schoolName=()=>contours(inscription,monument.len*.097,1.103,1.397);
function glassRun({draw,stone,clear,signs},wall){
 const f=draw(wall),length=wall.len,start=-length/2,n=Math.max(1,Math.round(length/3.59)),step=length/n;
 for(let i=0;i<n;i++){
   const x=start+step*i;
   for(const s of pair){
     f(x+s*.226,-.048,1.599,.136,3.15,.339,'#252d2d');
     for(const y of [2.49,2.694])f(x+s*.172,.154,y,.25,.041,.061,aluminium)
   }
   f(x,0,1.59,.324,3.15,.326,'#818b8e',stone);
   f(x,.09,3.147,.273,.21,.307,'#747d7c');
   signs.put(wall,x,.169,2.885,.276,.263,'post');
   f(x+step/2,.033,1.729,step-.53,2.518,.047,'#9aaead',clear);
   for(const y of [.46,3.004])f(x+step/2,.034,y,step-.53,.047,.069,'#515e60');
   f(x+step/2,.031,.236,step-.51,.42,.31,'#c5c0b4',stone)
 }
}
function schoolWall(kit){
 const {draw,stone,glass,hitBox,posts}=kit;
 buildInscription(kit,schoolName());
 for(let i=1;i<glassLine.length;i++)glassRun(kit,run(glassLine[i-1],glassLine[i]));
 const gate=draw(sideGate);
 for(const sign of pair){
   gate(sign*2.39,0,1.637,.588,3.25,.89,'#c8c6b9',stone);
   gate(sign*2.39,.02,3.29,.634,.115,.945,'#8c9290');
   gate(sign*2.39,.48,1.645,.362,1.935,.071,'#3d484b',glass);
   gate(sign*1.96,1.52,.131,.682,.22,.686,'#a29e92',posts);
   kit.oval(sideGate,sign*1.96,1.52,.494,.336,.337,.336,'#b6b1a4')
 }
 const back=draw(gardenWall);
 back(0,0,.289,gardenWall.len,.51,.292,'#a8a497',stone);
 for(let x=-gardenWall.len/2;x<gardenWall.len/2;x+=2.38){
   back(x,0,1.293,.142,2.549,.177,charcoal);
   const w=Math.min(2.38,gardenWall.len/2-x);
   for(let i=.15;i<w;i+=.156)back(x+i,0,1.483,.036,1.903,.039,'#3c4846');
   for(const y of [.69,2.27])back(x+w/2,0,y,w,.07,.06,charcoal)
 }
 for(const s of pair)hitBox('G05',sideGate.at(s*2.39,0),sideGate.az,.635,3.26,.911,1.63)
}

// Silver screen over a dark recessed façade. One repeat contains a pair
// of diagonal trusses and four finer rosettes. Use a cut-out surface so
// oblique and distant views use mipmaps instead of sub-pixel metal rods.
function screenMaterial(){
 const c=document.createElement('canvas').getContext('2d');
 c.canvas.width=c.canvas.height=256;c.lineCap='round';c.lineJoin='round';
 const line=(x,y,u,v,w)=>{
   c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.stroke()
 };
 for(const [tint,w] of [['#838d93',9],['#d5ddde',4.2]]){
   c.strokeStyle=tint;
   for(let i=0;i<=256;i+=128)for(let j=0;j<=256;j+=128){
     for(const s of pair)line(i,j,i+128,j+s*128,w+2);
     line(i-46,j,i+46,j,w*.56);line(i,j-46,i,j+46,w*.56);
     for(let n=0;n<8;n++){
       const a=n*Math.PI/4,b=a+Math.PI*.25;
       line(i+Math.cos(a)*57,j+Math.sin(a)*57,i+Math.cos(b)*57,j+Math.sin(b)*57,w*.72)
     }
     line(i+64,j+9,i+64,j+119,w*.76);
     line(i+9,j+64,i+119,j+64,w*.76)
   }
 }
 const map=new T.CanvasTexture(c.canvas);map.colorSpace=T.SRGBColorSpace;
 map.anisotropy=6;map.wrapS=map.wrapT=T.RepeatWrapping;
 return new T.MeshLambertMaterial({map,alphaTest:.32})
}
function screens(kit){
 const {scene,draw,rod,boxes,stone}=kit,f=draw(gym),screen=screenMaterial();
 const light=new T.MeshLambertMaterial({color:'#b2b7b8'});
 for(const s of pair){
   const inner=s>0?12.69:10.52,end=32.31;
   const curve=(outer,inset=0)=>{
     const y=(outer?16.825:12.576)+(outer?-inset:inset),r=(outer?3.25:2.05)+(outer?-inset:inset);
     const x=(outer?end:28.59)+(outer?-inset:inset);
     const pts=[[s*inner,y]];
     for(let i=0;i<=16;i++){
       const a=i*Math.PI/32;
       pts.push([s*(x-r+r*Math.sin(a)),y-r+r*Math.cos(a)])
     }
     pts.push([s*(x-1.25),4.046]);return pts
   };
   const path=off=>new T.Shape([...curve(true,off),...curve(false,off).reverse()].map(([x,y])=>new T.Vector2(x,y)));
   const structure=new T.ExtrudeGeometry(path(0),{depth:2.66,bevelEnabled:false});
   place(scene,gym,0,-1.65,0,new T.Mesh(structure,light));
   const sheet=off=>{
     const geometry=new T.ShapeGeometry(path(off));
     const {position:p,uv}=geometry.attributes;
     for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/1.867,p.getY(i)/1.867);
     return geometry
   };
   place(scene,gym,0,1.019,0,new T.Mesh(sheet(.194),new T.MeshLambertMaterial({color:'#30393f'})));
   place(scene,gym,0,1.047,0,new T.Mesh(sheet(.207),screen));
   f(s*(inner+28.34)/2,.446,8.247,28.34-inner+.46,8.53,.167,'#202429');
   for(const outer of [true,false]){
     const p=curve(outer,0);
     for(let i=1;i<p.length;i++){
       const [x,y]=p[i-1],[u,v]=p[i];
       rod(gym,[x,1.046,y],[u,1.046,v],.077,'#c8d0ce');
       if(i===1||!(i%4))rod(gym,[u,1.042,v],[u,-1.67,v],.027,'#777f80',boxes)
     }
   }
   for(let i=inner+.99;i<28.4;i+=1.071){
     for(const y of [16.74,12.663])f(s*i,1.027,y,.02,.179,.025,'#626b70')
   }
   for(let i=inner+.36;i<31.9;i+=2.44)
     f(s*i,.476,2.067,.506,4.146,.761,'#d3d4ce',stone)
 }
}
// Vertical rain marks are strongest at the curved crown. Map by world
// height, keeping the outside, front and short return at one texel scale.
function renderFinish(){
 const rand=prng(37085),c=document.createElement('canvas').getContext('2d');
 const w=384,h=768;
 c.canvas.width=w;c.canvas.height=h;
 const wash=c.createLinearGradient(0,0,0,h);
 for(const [p,col] of [[0,'#b0b3b2'],[.075,'#d4d7d7'],[.35,'#dcdfdf'],[.823,'#d6dbda'],[1,'#adb1ac']])wash.addColorStop(p,col);
 c.fillStyle=wash;c.fillRect(0,0,w,h);
 for(let i=0;i<445;i++){
   const x=rand()*w,fall=36+rand()**3*366,wide=.3+rand()**3*6;
   const trace=c.createLinearGradient(0,0,0,fall);
   trace.addColorStop(0,i%4?'#25313611':'#fafafa29');trace.addColorStop(1,'#43443b00');
   c.fillStyle=trace;c.fillRect(x,0,wide,fall)
 }
 for(let k=0;k<8200;k++){
   c.fillStyle=k%2?'#454e5012':'#fafafa2a';c.fillRect(rand()*w,rand()*h,1+rand(),.6+rand()*2)
 }
 const map=new T.CanvasTexture(c.canvas);map.wrapS=T.RepeatWrapping;
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return new T.MeshLambertMaterial({map})
}
function wings(kit){
 const {draw,scene,glass,stone,clear,boxes,rod,incline,hitBox}=kit,b=draw(gym),finish=renderFinish();
 // Two exceptionally tall curved cheeks flank the glass wall. Each is
 // curved in plan, with a vertical strip of opening lights at the end.
 for(const s of pair){
   const right=s>0,start=right?8.28:6.34,w=right?5.03:4.64;
   const pts=[];
   for(let i=0;i<=16;i++){
     const t=i/16;pts.push([s*(start+w*t),.72+3.64*t-.98*t*t+(right?.17:0)])
   }
   pts.push([s*(start+w),-2.35],[s*start,-.54]);
   const wall=new T.Shape(pts.map(([x,z])=>new T.Vector2(x,-z)));
   const height=right?20.25:19.62;
   const shape=new T.ExtrudeGeometry(wall,{depth:height,bevelEnabled:false});
   shape.rotateX(-Math.PI/2);
   const {position,normal,uv}=shape.attributes;
   for(let i=0;i<position.count;i++){
     const side=Math.abs(normal.getX(i))>.95;
     uv.setXY(i,(side?position.getZ(i):position.getX(i))*.147,position.getY(i)/height)
   }
   place(scene,gym,0,0,0,new T.Mesh(shape,finish));
   const edge=start+w;
   for(let j=0;j<5;j++){
     const y=3.345+j*3.147;
     b(s*(edge+.03),1.81,y,.103,.019+2.624,.853,'#2c3231');
     b(s*(edge+.08),1.81,y,.049,2.469,.756,'#28434c',glass);
     b(s*(edge+.131),1.81,y-.547,.183,.081,.81,aluminium);
     rod(gym,[s*(edge+.136),1.81,y-.587],[s*(edge+.441),1.81,y-1.24],.056,'#678187',boxes,.777)
   }
   const base=right?6.35:8.92,landing=right?20.01:18.56,outer=right?24.11:23.16;
   const length=landing-base,mid=s*(base+landing)/2,depth=right?4.64:4.725,front=right?9.98:10.24;
   const [a,c,y,Y]=right?[base,landing,0,4.32]:[-landing,-base,4.32,0];
   incline(gym,a,c,front-depth/2,y-.15,Y-.15,.41,depth,'#a6aca9');
   for(let j=0;j<27;j++){
     const u=base+length*(j+.5)/27,h=(j+1)*.16;
     b(s*u,front-depth/2,h-.109,length/27-.001,.218,depth-.094,'#cbccc7',stone)
   }
   for(const v of [front,front-depth]){
     incline(gym,a,c,v,y-.19,Y-.19,1.035,.15,white,stone);
     incline(gym,a,c,v,y+.657,Y+.657,.71,.037,'#8faeb5',clear);
     rod(gym,[a,v,y+1.036],[c,v,Y+1.036],.064,charcoal);
     for(let i=0;i<10;i++)b(a+i*length/10,v,y+i*(Y-y)/10+.682,.042,.686,.052,aluminium)
   }
   const x=s*(landing+outer)/2,dx=outer-landing;
   b(x,front/2,3.832,dx,1.004,front,white,stone);
   for(let j=0;j<=3;j++)b(x+dx*(j/3-.5),front,4.849,.052,1.053,.049,aluminium);
   b(x,front,4.86,dx,1.03,.037,'#a6b8bf',clear);
   b(x,front,5.334,dx,.072,.073,charcoal);
   b(s*outer,front/2,4.847,.042,1.048,front,'#99acb5',clear);
   b(s*outer,front/2,5.334,.082,.072,front,charcoal);
   for(let i=0;i<5;i++){
     b(s*outer,front*(i+.5)/5,4.874,.048,.971,.055,aluminium);
     if(i%2===0)b(x,front*(i+.48)/5,1.777,.44,3.54,.44,'#646b6b')
   }
   hitBox('A38',gym.at(mid,front-depth/2),gym.az,length,2.69,depth,2.257)
 }
}
export function gymFront(kit){
 const {draw,glass,stone,rod,scene,hitBox}=kit,b=draw(gym);
 schoolWall(kit);screens(kit);wings(kit);
 b(1,.237,11.87,15.273,8.625,.784,'#354c54');
 // The small openings are tipped out at the foot of the turquoise curtain.
 for(let j=0;j<5;j++)for(let i=0;i<14;i++){
   const x=1+(i-6.5)*1.062,h=8.48+j*1.701;
   const shade=['#579aac','#5296a4','#649dac','#65a9b1','#5097a8','#68abb6'][(i*3+j*5+i%5)%6];
   b(x,.678,h,1.038,1.68,.069,j?shade:'#416570',glass);
   if((j===0&&[2,6,11].includes(i))||(j===1&&[4,9].includes(i))){
     b(x,.804,h-.453,1.037,.753,.136,'#385e62',glass);
     b(x,.846,h-.837,1.051,.042,.182,'#1b343d')
   }
 }
 b(1,.549,16.192,15.3,.136,.47,white);
 lettering(scene,gym,1,.724,13.31,[...contours(name,1.974,1.128,1.144),...contours(sport,2.609,1.664,-1.225)],.114,'#f5d68e','#62482e');
 b(.928,.386,5.906,15.119,3.451,1.074,'#e0e3df',stone);
 b(1,.851,7.654,15.161,.142,.268,'#959e9c');
 b(1,.362,2.185,14.919,4.359,.426,'#14282b');
 for(let i=0;i<12;i++){
   const x=1+(i-5.5)*1.221;
   b(x,.592,2.093,1.17,3.993,.067,'#354a50',glass);
   b(x,.65,3.285,1.223,.056,.081,'#919da1');
   if(i%3===0)b(x-.631,.57,2.11,.325,4.223,.596,'#3f5352');
   if(i>3&&i<8)rod(gym,[x-.433,.771,1.138],[x-.433,.771,1.957],.042,aluminium)
 }
 hitBox('A38',gym.at(1,.47),gym.az,15.3,16.2,.824,8.1)
}
