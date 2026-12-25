import * as T from 'three';
import {kitForWest} from './west-kit.js';
import {span} from './north-grid.js';

// Vertical, metre-scaled mesh sheets. Geometry for the thin wire strands
// would shimmer at a distance and cost more than the whole stadium.
function weave(){
 const c=document.createElement('canvas').getContext('2d');
 c.canvas.width=c.canvas.height=128;c.strokeStyle='#f6fbef';c.lineWidth=3.2;
 for(const i of [-128,0,128]){
  for(const j of [-1,1]){
   c.beginPath();c.moveTo(i,j>0?0:128);c.lineTo(i+128,j>0?128:0);c.stroke()
  }
 }
 const m=new T.CanvasTexture(c.canvas);
 m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=4;
 return new T.MeshLambertMaterial({map:m,side:T.DoubleSide,transparent:true,forceSinglePass:true,depthWrite:false})
}
export function northKit(source){
 const kit=kitForWest(source);
 const {scene,draw,rod,localBatches,low,detailBatches,finishBatch}=kit;
 const surfaces=[],bars=[],fine=[],stainless=[],cables=[],nets=[],neon=[],matte=[],soft=[];
 const pt=(p,y)=>[p[0],y,-p[1]];
 const color=new T.Color();
 const tri=(a,b,c,co)=>{
  color.set(co);
  for(const p of [a,b,c])surfaces.push(...p,color.r,color.g,color.b)
 };
 function quad(a,b,c,d,co){tri(a,b,d,co);tri(b,c,d,co)}
 function patch(ring,y,co){
  const r=ring.map(p=>new T.Vector2(p[0],p[1]));
  for(const t of T.ShapeUtils.triangulateShape(r,[])){
   const points=t.map(i=>pt(ring[i],Array.isArray(y)?y[i]:y));
   tri(...points,co)
  }
 }
 function sheet(f,x,z,y,w,h,co,pitch=.12){
  const a=f.at(x-w/2,z),b=f.at(x+w/2,z);
  color.set(co);
  for(const [p,u,v] of [[a,0,0],[b,1,0],[a,0,1],[b,1,0],[b,1,1],[a,0,1]]){
   nets.push(...pt(p,y+h*v),color.r,color.g,color.b,u*w/pitch,v*h/pitch)
  }
 }
 // One continuous rail top. Subpixel pickets are batched separately.
 function rail(f,x,z,X,Z,y,Y=y,h=1.075,tint='#a2a7a1',step=.144){
  const n=Math.ceil(Math.hypot(X-x,Z-z)/1.42);
  const a=(l,t=0)=>[x+(X-x)*l,z+(Z-z)*l,y+(Y-y)*l+t];
  for(const d of [.15,h-.13,h])rod(f,a(0,d),a(1,d),d===h?.053:.031,tint,stainless);
  for(let j=0;j<=n;j++)rod(f,a(j/n),a(j/n,h),.058,tint,stainless);
  const k=Math.ceil(Math.hypot(X-x,Z-z)/step);
  for(let j=1;j<k;j++)rod(f,a(j/k,.144),a(j/k,h-.126),.026,tint,fine)
 }
 function reveal(f,x,z,w,b,h,pane=kit.glass,ink='#466374',subdiv=1,trim='#bcc5c7'){
  const q=draw(f);
  q(x,z,b+h/2,w,h,.081,ink,pane);
  for(const t of [b+.03,b+h-.026])q(x,z+.061,t,w+.078,.071,.099,trim);
  for(let i=0;i<=subdiv;i++)q(x-w/2+i*w/subdiv,z+.061,b+h/2,.069,h,.112,trim)
 }
 function bench(f,x,z,base=0,length=3,back=false){
  const q=draw(f);
  for(const sign of [-1,1]){
   q(x+length*.368*sign,z,base+.211,.23,.414,.49,'#8e8980',kit.stone);
   if(back)q(x+length*.368*sign,z-.24,base+.566,.068,.552,.069,'#2e3c41')
  }
  for(let i=-2;i<=2;i++)q(x,z+i*.112,base+.429,length,.057,.104,i%2?'#845134':'#996747');
  if(back)for(let i=0;i<3;i++)q(x,z-.212,base+.58+i*.114,length,.104,.067,'#8b5634')
 }
 function finish(){
  // The indexed world uses y north, whereas Three uses -z north.
  function mesh(arr,stride,mat,cast=false){
   if(!arr.length)return;
   const g=new T.BufferGeometry(),buf=new T.InterleavedBuffer(new Float32Array(arr),stride);
   g.setAttribute('position',new T.InterleavedBufferAttribute(buf,3,0));
   g.setAttribute('color',new T.InterleavedBufferAttribute(buf,3,3));
   if(stride===8)g.setAttribute('uv',new T.InterleavedBufferAttribute(buf,2,6));
   g.computeVertexNormals();mat.vertexColors=true;
   const m=new T.Mesh(g,mat);m.receiveShadow=true;m.castShadow=cast;
   scene.add(m);arr.length=0
  }
  mesh(surfaces,6,new T.MeshLambertMaterial({side:T.DoubleSide}));
  mesh(nets,8,weave());
  const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(.5,.5,1,low?5:8,1,true);
  localBatches(bars,cube,new T.MeshLambertMaterial(),false,90);
  const inox=new T.MeshPhongMaterial({specular:'#50514f',shininess:26});
  localBatches(stainless,tube,inox,false,82);
  detailBatches(fine,cube,new T.MeshLambertMaterial(),low?27:45,low?44:72);
  detailBatches(cables,tube,new T.MeshLambertMaterial(),low?41:69,low?69:116);
  finishBatch(neon,cube,new T.MeshBasicMaterial(),false);
  const satin=new T.MeshLambertMaterial({emissive:0xfde8c8,emissiveIntensity:.04});
  localBatches(matte,cube,satin,false,88);
  localBatches(soft,tube,satin,false,88);
  kit.finish();
  return {update:kit.update,apply:n=>{satin.emissiveIntensity=.035+n*.174}}
 }
 return {...kit,patch,pt,tri,quad,sheet,bars,fine,stainless,cables,neon,matte,soft,rail,reveal,bench,finish}
}
