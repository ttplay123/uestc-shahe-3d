import * as T from 'three';
import {prng} from './architecture.js';
import {room,food,fittings} from './food-plan.js';

function canvasTexture(w,h,paint){
 const c=document.createElement('canvas').getContext('2d');
 c.canvas.width=w;c.canvas.height=h;paint(c);
 const tex=new T.CanvasTexture(c.canvas);
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
function menu(){
 return canvasTexture(1280,256,c=>{
  c.fillStyle='#fffbf0';c.fillRect(0,0,1280,256);
  c.fillStyle='#95313c';c.fillRect(0,0,1280,5);c.fillRect(0,105,1280,4);
  const txt=(s,x,y,sz,col='#433931')=>{
   c.fillStyle=col;c.font='700 '+sz+'px "Microsoft YaHei",sans-serif';c.textAlign='center';c.fillText(s,x,y)
  };
  c.fillStyle='#b62839';c.beginPath();c.roundRect(243,18,177,77,12);c.fill();
  txt('张 家 川',332,66,38,'white');txt('ZHANGJIACHUAN',332,85,12,'white');
  txt('兰 州 牛 肉 拉 面',724,65,56);txt('地 / 道 / 牛 / 肉 / 面     中 / 国 / 张 / 家 / 川',724,92,17);
  const groups=['牛肉拉面','大盘鸡','刀削面','炒面','特色牛肉面'];
  for(let i=0;i<5;i++){
   const x=256*i;
   c.fillStyle=i%2?'#128d43':'#129e4a';c.fillRect(x+1,111,252,73);
   txt(groups[i],x+126,154,24,'#fffbd0');
   c.fillStyle='#ddf1e8';c.fillRect(x+1,185,252,67);
   for(let j=0;j<3;j++){
    c.fillStyle='#6a8983';c.fillRect(x+13,200+18*j,86,4);c.fillRect(x+111,200+18*j,23,4)
   }
   c.fillStyle='#fff9ef';c.beginPath();c.ellipse(x+191,218,44,26,0,0,7);c.fill();
   c.fillStyle='#d89948';c.beginPath();c.ellipse(x+191,218,39,20,0,0,7);c.fill();
   for(let j=0;j<25;j++){
    c.fillStyle=['#64883c','#93321b','#ba6a35','#f1c66d'][j%4];
    c.fillRect(x+191+29*Math.cos(j*7),218+Math.sin(j*4)*13,7,4)
   }
  }
 })
}
function dapple(c,w,h,rand,scale=31){
 const img=c.getImageData(0,0,w,h);
 for(let i=0;i<img.data.length;i+=4){
  const y=rand()-.5,d=y*scale-(rand()>.993?rand()*53:0);
  for(let j=0;j<3;j++)img.data[i+j]+=d
 }
 c.putImageData(img,0,0)
}
function plaster(wood,rng){
 const mat=new T.MeshPhongMaterial({shininess:wood?59:39,specular:wood?'#724f35':'#5b5442',emissive:'#ffffff',emissiveIntensity:wood?.21:.32});
 mat.map=canvasTexture(512,512,c=>{
  c.fillStyle=wood?'#713823':'#eee0ba';c.fillRect(0,0,512,512);
  if(wood){
   for(let j=0;j<310;j++){
    c.beginPath();c.moveTo(0,j*1.7);
    for(let i=0;i<13;i++)c.lineTo(i*43,j*1.7+6*Math.sin(j*.07+i*.77)+rng()*2.4);
    c.lineWidth=.22+rng()*1.82;c.strokeStyle=j%2?'#c782432a':'#34160b35';c.stroke()
   }
  }else{
   for(let i=0;i<134;i++){
    let x=rng()*525,y=rng()*610-75;
    c.lineWidth=.34+rng()*2;c.strokeStyle=i%3?'#74592f37':'#fffbe777';c.beginPath();c.moveTo(x,y);
    for(let j=0;j<35;j++){x+=rng()*16-7;y+=rng()*11;c.lineTo(x,y)}
    c.stroke()
   }
  }
  dapple(c,512,512,rng,wood?14:34)
 });
 mat.map.wrapS=mat.map.wrapT=T.RepeatWrapping;
 mat.emissiveMap=mat.map;return mat
}
export function foodMaterials(k){
 const {scene,finishBatch}=k;
 const wood=[],marble=[],rng=prng(17028);
 const floor=canvasTexture(1024,1280,c=>{
  const sx=1024/room.w,sy=1280/room.d;
  c.fillStyle='#d4c7aa';c.fillRect(0,0,1024,1280);
  for(let x=0;x<17;x++)for(let z=0;z<20;z++){
   c.fillStyle=['#e7d9ba','#dfd1b3','#e6dcbd','#ded4bb'][(rng()*4)|0];
   c.fillRect(x*64+1,z*64+1,62.9,62.9)
  }
  for(const {x,z,w,d} of fittings){
   for(const [pad,strength] of [[.46,.042],[.29,.074],[.14,.151],[.04,.152],[0,.18]]){
    c.fillStyle='rgba(53,24,10,'+strength+')';
    c.fillRect((x-w/2-pad)*sx,(z+room.d/2-d/2-pad)*sy,(w+pad*2)*sx,(d+pad*2)*sy)
   }
  }
  dapple(c,1024,1280,rng,48)
 });
 const mat=new T.MeshPhongMaterial({map:floor,shininess:67,specular:'#544839',emissiveMap:floor,emissive:'#ffffff',emissiveIntensity:.37});
 const geom=new T.BufferGeometry(),vertices=[],uv=[],faces=[];
 const slab=(l,t,r,b)=>{
  const n=vertices.length/3;
  for(const [x,z] of [[l,t],[l,b],[r,b],[r,t]]){
   vertices.push(x-room.w/2,0,z);uv.push(x/room.w,.5-z/room.d)
  }
  faces.push(n,n+1,n+2,n,n+2,n+3)
 };
 slab(0,-room.d/2,room.threshold,room.d/2);
 slab(room.threshold,-room.d/2,room.w,room.entry-room.half);
 slab(room.threshold,room.entry+room.half,room.w,room.d/2);
 geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(faces);geom.computeVertexNormals();
 const plate=new T.Mesh(geom,mat);
 const [x,v]=food.at(room.w/2,0);
 plate.position.set(x,room.floor+.004,-v);plate.rotation.y=food.az;plate.receiveShadow=true;scene.add(plate);
 function poster(f,x,z,y,w,h,tex){
  const a=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));
  const [u,v]=f.at(x,z);a.rotation.y=f.az;a.position.set(u,y,-v);scene.add(a)
 }
 poster(food,5.89,-5.939,room.floor+2.48,5.49,1.038,menu());
 const mesh=canvasTexture(96,96,c=>{
  c.fillStyle='#ceac63';c.fillRect(0,0,96,96);c.strokeStyle='#67412e';c.lineWidth=6;
  for(let i=-1;i<=1;i++){
   c.beginPath();c.moveTo(i*96,0);c.lineTo(i*96+96,96);
   c.moveTo(i*96,96);c.lineTo(i*96+96,0);c.stroke()
  }
 });
 mesh.wrapS=mesh.wrapT=T.RepeatWrapping;mesh.repeat.set(36,5);
 poster(food,5.87,-5.901,room.floor+.486,5.48,.886,mesh);
 return {wood,marble,finish(){
  const unit=new T.BoxGeometry();
  finishBatch(wood,unit,plaster(true,rng),false);
  finishBatch(marble,unit,plaster(false,rng),false)
 }}
}
