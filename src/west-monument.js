import * as T from 'three';
import {prng} from './architecture.js';
import {monument,stoneFace,stoneProfile} from './west-layout.js';

// Keep the flecks at a much finer scale than the rain stains. One
// deterministic texture is reused on the front, sides and lettering cuts.
function granite(){
 const canvas=document.createElement('canvas'),rand=prng(172504);
 const w=canvas.width=2048,h=canvas.height=384;
 const c=canvas.getContext('2d',{willReadFrequently:true});
 c.fillStyle='#c5c2bc';c.fillRect(0,0,w,h);
 for(const [u,r] of [[.063,15],[.295,34],[.383,33],[.781,13],[.94,16]]){
   for(let j=0;j<50;j++){
     const x=(u*w)+(rand()+rand()-1)*r,l=h*(.12+.63*rand()),b=1+rand()*7;
     const tone=c.createLinearGradient(0,0,0,l);
     tone.addColorStop(0,'#302a261b');tone.addColorStop(1,'#49392900');
     c.fillStyle=tone;c.fillRect(x,0,b,l)
   }
 }
 const img=c.getImageData(0,0,w,h),p=img.data;
 for(let j=0;j<p.length;j+=4){
   const grain=(rand()+rand()-1)*55-(rand()<.114?rand()*82:0);
   for(let i=0;i<3;i++)p[j+i]+=grain
 }
 c.putImageData(img,0,0);
 const map=new T.CanvasTexture(canvas);
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return new T.MeshLambertMaterial({map,vertexColors:true})
}

// Cast a soft shadow from the upper edge of each individual brushstroke.
// Bake it once so the depth survives on phones with shadow maps disabled.
function enamel(glyphs,bounds){
 const c=document.createElement('canvas').getContext('2d');
 const w=c.canvas.width=1024,h=c.canvas.height=192;
 const {min,max}=bounds;
 const u=x=>(x-min.x)*w/(max.x-min.x),v=y=>(max.y-y)*h/(max.y-min.y);
 c.fillStyle='#f4fcfd';c.fillRect(0,0,w,h);
 c.beginPath();c.rect(-20,-20,w+40,h+40);
 for(const shape of glyphs)for(const loop of [shape,...shape.holes]){
   for(const [i,p] of loop.getPoints().entries()){
     if(i)c.lineTo(u(p.x),v(p.y));else c.moveTo(u(p.x),v(p.y))
   }
   c.closePath()
 }
 c.fillStyle='#344b54';c.shadowColor='#06131be8';
 c.shadowBlur=8;c.shadowOffsetY=5;c.fill('evenodd');
 const map=new T.CanvasTexture(c.canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return new T.MeshPhongMaterial({map,vertexColors:true,shininess:19,specular:'#1c3538'})
}

// All geometry is in the stone's own vertical section. The rear stays
// upright, leaving the independent glass posts behind the tapered block.
// The calligraphy is recessed into true openings, including the isolated
// islands of stone within the strokes. No sign floats above the surface.
export function inscriptionGeometry(glyphs){
 const {base,top,back,recess}=stoneProfile,w=monument.len;
 const front=new T.Shape();
 front.moveTo(-w/2,base);front.lineTo(w/2,base);front.lineTo(w/2,top);front.lineTo(-w/2,top);front.closePath();
 const faces=[front];
 for(const shape of glyphs){
   front.holes.push(new T.Path(shape.getPoints()));
   for(const hole of shape.holes)faces.push(new T.Shape(hole.getPoints()))
 }
 const granite=new T.ExtrudeGeometry(faces,{depth:1,bevelEnabled:false});
 const {position:p,normal,uv}=granite.attributes,shade=[];
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)?stoneFace(y):back;
   const cut=normal.getZ(i)===0&&Math.abs(x)<w/2-.01&&y>base+.01&&y<top-.01;
   if(cut)shade.push(.009,.041,.052);else shade.push(1,1,1);
   p.setZ(i,z);
   // Keep the grain in metres on the narrow returns and the top ledge.
   const u=Math.abs(normal.getX(i))>.7?.55+(z-back)/w:(x+w/2)/w;
   const v=Math.abs(normal.getY(i))>.7?(z-back)/(top-base):(y-base)/(top-base);
   uv.setXY(i,u,v)
 }
 granite.setAttribute('color',new T.Float32BufferAttribute(shade,3));
 granite.computeVertexNormals();
 const pigment=new T.ShapeGeometry(glyphs);
 const q=pigment.attributes.position,colors=[];
 pigment.computeBoundingBox();
 const bounds=pigment.boundingBox.clone().expandByScalar(.106),{min,max}=bounds;
 for(let i=0;i<q.count;i++){
   const y=q.getY(i),t=T.MathUtils.clamp((1.95-y)*1.06,0,1);
   q.setZ(i,stoneFace(y)-recess);
   pigment.attributes.uv.setXY(i,(q.getX(i)-min.x)/(max.x-min.x),(y-min.y)/(max.y-min.y));
   const c=new T.Color('#265662').lerp(new T.Color('#5097a4'),t);
   colors.push(c.r,c.g,c.b)
 }
 pigment.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 pigment.computeBoundingBox();pigment.computeVertexNormals();
 return {granite,pigment,bounds}
}
export function buildInscription(kit,glyphs){
 const {base,top,back}=stoneProfile;
 const {granite:body,pigment,bounds}=inscriptionGeometry(glyphs);
 for(const mesh of [new T.Mesh(body,granite()),new T.Mesh(pigment,enamel(glyphs,bounds))]){
   mesh.rotation.y=monument.az;
   mesh.position.set(monument.center[0],0,-monument.center[1]);
   mesh.castShadow=mesh.receiveShadow=true;kit.scene.add(mesh)
 }
 const f=kit.draw(monument),mid=(base+top)/2;
 f(0,back-.023,mid,monument.len,top-base,.049,'#bcb5aa',kit.stone);
 const thick=stoneFace(base)-back;
 kit.hitBox('G05',monument.at(0,back+thick/2),monument.az,monument.len,top-base,thick,mid)
}
