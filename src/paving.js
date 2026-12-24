import * as T from 'three';
import {prng} from './architecture.js';

const facings={forecourt:[2.4,'#66655d'],grass:[9.6,'#808555'],court:[3.2,'#403934'],asphalt:[4,'#585957'],brick:[3.2,'#544b42'],slabs:[4.8,'#858379'],concrete:[9,'#aba89f'],garden:[2.4,'#9d776b'],terracotta:[2.4,'#744e40'],plaza:[4.8,'#777a79']};
function pavingMap(type){
 const [size,bg]=facings[type],rand=prng(5395+type.length);
 const c=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
 c.canvas.width=c.canvas.height=type==='concrete'?1024:768;
 const k=c.canvas.width/size;c.scale(k,k);c.fillStyle=bg;c.fillRect(0,0,size,size);
 if(type==='grass'){
   for(let i=0;i<390;i++){
     const x=rand()*size,z=rand()*size,r=.16+rand()*.96;
     const stain=c.createRadialGradient(x,z,.01,x,z,r);
     stain.addColorStop(0,i%2?'#c9b77d50':'#37452053');stain.addColorStop(1,'#81754700');
     c.fillStyle=stain;c.fillRect(x-r,z-r,r*2,r*2)
   }
   for(let i=0;i<42000;i++){
     const x=rand()*size,y=rand()*size;
     c.fillStyle=['#bfa7778a','#d5c481a8','#434b318e','#5c6525a5'][i%4];
     c.fillRect(x,y,.008+rand()*.025,.005+rand()*.064)
   }
 }else if(type==='forecourt'){
   // One whole 2.4 m repeat per texture. Keep full mipmaps for the
   // stippled non-slip surface and the thin dark joints between blocks.
   const w=size/14;
   for(let i=0;i<14;i++)for(let j=0;j<14;j++){
     const corner=i+j===0,band=!i||!j,edge=i===1||j===1||i===13||j===13;
     const x=i*w,y=j*w;
     const v=Math.round((corner?196:band?106:edge?164:195)+rand()*14);
     c.fillStyle='rgb('+v+','+(v-1)+','+(v-(band?10:13))+')';
     c.fillRect(x+.002,y+.002,w-.004,w-.004);
     if(band||edge)continue;
     for(const u of [.284,.718])for(const z of [.284,.718]){
       c.fillStyle='#706f63';c.beginPath();c.arc(x+u*w,y+z*w,.0071,0,2*Math.PI);c.fill();
       c.fillStyle='#ebebdd';c.fillRect(x+u*w-.006,y+z*w+.005,.012,.0037)
     }
   }
 }else if(type==='court'){
   // Worn interlocking blocks run in long rows between the dorms. A
   // shared edge across offsets keeps the joints seamless at tile borders.
   for(let j=-1;j<=20;j++)for(let i=-1;i<=16;i++){
     const x=i*.2,z=j*.16;
     const top=(j%2===0?.012:-.012),bottom=-top;
     c.beginPath();
     for(const [a,b] of [[0,0],[.052,0],[.065,top],[.135,top],[.148,0],[.2,0],
       [.2,.16],[.148,.16],[.135,.16+bottom],[.065,.16+bottom],[.052,.16],[0,.16]])
       c.lineTo(x+a,z+b);
     c.closePath();
     const v=rand();
     c.fillStyle=v<.09?'#756f60':v<.3?'#73625c':v<.56?'#886b61':v<.75?'#845f53':v<.93?'#856057':'#9b7362';
     c.fill();c.lineWidth=.008;c.strokeStyle='#c9b99d59';c.stroke();
     c.strokeStyle='#413734';c.lineWidth=.0037;c.stroke()
   }
   for(let j=0;j<130;j++){
     const x=rand()*size,y=rand()*size,r=.015+rand()**3*.391;
     const cloud=c.createRadialGradient(x,y,0,x,y,r);
     cloud.addColorStop(0,j%3?'#18191232':'#cfba8b44');cloud.addColorStop(1,'#91827a00');
     c.fillStyle=cloud;c.fillRect(x-r,y-r,r*2,r*2)
   }
   for(let i=0;i<1190;i++){
     c.fillStyle=i%2?'#ba9c7780':'#1b180e63';
     c.fillRect(rand()*size,rand()*size,.004+rand()*.014,.007)
   }
 }else if(type==='brick'){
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
 }else if(type==='garden'){
   for(let i=0;i<8;i++)for(let j=0;j<8;j++){
     const x=i*.3,z=j*.3,v=rand();
     c.fillStyle=v<.22?'#c7b389':v<.55?'#d1c19b':v<.74?'#c8b78e':'#cebd95';
     c.fillRect(x+.002,z+.002,.296,.296);
     c.fillStyle='#ffe9c855';c.fillRect(x+.004,z+.002,.291,.004)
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
 const amp=type==='asphalt'?61:type==='court'?54:32;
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
export function pavement(group,type,x0,z0,x1,z1,level=.042,holes=[]){
 const mat=pavementMaterial(type);
 const w=x1-x0,h=z1-z0,size=facings[type][0];
 let g;
 if(holes.length){
   const corners=([l,t,r,b])=>[[l,t],[r,t],[r,b],[l,b]].map(([x,z])=>new T.Vector2(x-x0,h+z0-z));
   const outer=corners([x0,z0,x1,z1]),cuts=holes.map(corners),points=[outer,...cuts].flat();
   g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(p=>[p.x-w/2,p.y-h/2,0]),3));
   g.setAttribute('uv',new T.Float32BufferAttribute(points.flatMap(p=>[p.x/size,p.y/size]),2));
   g.setIndex(T.ShapeUtils.triangulateShape(outer,cuts).flat());g.computeVertexNormals()
 }else{
   g=new T.PlaneGeometry(w,h);
   const uv=g.attributes.uv;
   for(let j=0;j<4;j++)uv.setXY(j,uv.getX(j)*w/size,uv.getY(j)*h/size)
 }
 const m=new T.Mesh(g,mat);
 m.rotation.x=-Math.PI/2;m.position.set(x0+w/2,level,z0+h/2);m.receiveShadow=true;
 group.add(m)
}
