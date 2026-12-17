import * as T from 'three';
import {prng} from './architecture.js';

const facings={asphalt:[4,'#585957'],brick:[3.2,'#544b42'],slabs:[4.8,'#858379'],concrete:[9,'#aba89f'],terracotta:[2.4,'#744e40'],plaza:[4.8,'#777a79']};
function pavingMap(type){
 const [size,bg]=facings[type],rand=prng(5395+type.length);
 const c=document.createElement('canvas').getContext('2d');
 c.canvas.width=c.canvas.height=type==='concrete'?1024:768;
 const k=c.canvas.width/size;c.scale(k,k);c.fillStyle=bg;c.fillRect(0,0,size,size);
 if(type==='brick'){
   for(let i=0;i<16;i++)for(let j=0;j<16;j++){
     c.save();c.translate(i*.2+.1,j*.2+.1);if((i+j)%2)c.rotate(Math.PI/2);
     for(const offset of [-.05,.05]){
       const v=rand();
       c.fillStyle=v<.09?'#776862':v<.28?'#976d60':v<.54?'#986557':v<.76?'#956052':'#aa7761';
       c.fillRect(-.096,offset-.047,.192,.094);
       c.fillStyle='#ffefd030';c.fillRect(-.096,offset-.047,.192,.005)
     }
     c.restore()
   }
 }else if(type==='terracotta'){
   for(let i=0;i<8;i++)for(let j=0;j<8;j++){
     c.save();c.translate(i*.3,j*.3);
     c.fillStyle=j===0?'#d3a347':['#a66853','#ac7061','#b57960','#a2715c'][(rand()*4)|0];
     c.fillRect(.002,.002,.295,.295);
     c.lineWidth=.006;
     for(const d of [.004,0]){
       c.strokeStyle=d?'#ffdc9c63':'#382c287c';
       c.beginPath();
       for(let n=0;n<4;n++){
         c.save();c.translate(.15,.15);c.rotate(n*Math.PI/2);c.translate(-.15,-.15);
         for(const r of [.041,.083,.123]){c.moveTo(r,d);c.arc(0,d,r,0,Math.PI*.5)}
         c.moveTo(.15,d);c.quadraticCurveTo(.08,.15,.15,.15+d);
         c.quadraticCurveTo(.22,.15,.15,d);c.restore()
       }
       c.stroke()
     }
     c.restore()
   }
 }else if(type==='slabs'||type==='plaza'){
   const wide=type==='plaza',w=wide?1.2:.4,h=wide?.6:.8;
   for(let x=0;x<size-.001;x+=w)for(let z=0;z<size-.001;z+=h){
     const t=(wide?160:178)+Math.floor(rand()*16);
     c.fillStyle='rgb('+t+','+(t+1)+','+(t-3)+')';c.fillRect(x+.005,z+.006,w-.01,h-.012);
     c.fillStyle='#ffffff59';c.fillRect(x+.006,z+.005,w-.01,.005)
   }
 }else if(type==='concrete'){
   for(let i=0;i<220;i++){
     const x=rand()*size,y=rand()*size,r=.033+rand()**3*.95;
     c.fillStyle=i%3?'#453d3516':'#ece6da2d';
     c.beginPath();
     for(let j=0;j<=26;j++){
       const a=j*Math.PI/13,t=r*(.62+rand()*.4);
       c.lineTo(x+t*Math.cos(a),y+t*Math.sin(a)*.7)
     }
     c.fill()
   }
   c.strokeStyle='#433d378a';
   for(let i=0;i<11;i++){
     let x=rand()*size,y=rand()*size,a=rand()*Math.PI*2;
     c.beginPath();c.moveTo(x,y);c.lineWidth=.007+rand()*.009;
     for(let j=0;j<34;j++){
       const b=a+(rand()-.5)*1.98;
       x+=Math.cos(b)*.059;y+=Math.sin(b)*.059;c.lineTo(x,y)
     }
     c.stroke()
   }
   c.fillStyle='#56544a7b';c.fillRect(0,0,.021,size);c.fillRect(0,0,size,.021)
 }
 const image=c.getImageData(0,0,c.canvas.width,c.canvas.height);
 const amp=type==='asphalt'?61:32;
 for(let i=0;i<image.data.length;i+=4){
   const d=(rand()-.5)*amp;
   for(let j=0;j<3;j++)image.data[i+j]+=d
 }
 c.putImageData(image,0,0);
 const map=new T.CanvasTexture(c.canvas);
 map.anisotropy=8;map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;
 return new T.MeshLambertMaterial({map})
}
const materials=new Map();
export function pavementMaterial(type){
 if(!materials.has(type))materials.set(type,pavingMap(type));
 return materials.get(type)
}
export function pavement(group,type,x0,z0,x1,z1,level=.042){
 const mat=pavementMaterial(type);
 const w=x1-x0,h=z1-z0,g=new T.PlaneGeometry(w,h),uv=g.attributes.uv,size=facings[type][0];
 for(let j=0;j<4;j++)uv.setXY(j,uv.getX(j)*w/size,uv.getY(j)*h/size);
 const m=new T.Mesh(g,mat);
 m.rotation.x=-Math.PI/2;m.position.set(x0+w/2,level,z0+h/2);m.receiveShadow=true;
 group.add(m)
}
