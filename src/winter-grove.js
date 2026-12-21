import * as T from 'three';
import {prng} from './architecture.js';
import {south} from './places.js';
import {trees,supports} from './south-layout.js';
import {trunkRadius} from './trees.js';

const {axis}=south;

// Sparse fans are visible against the sky. Use the same small texture for
// every cluster and let individual branches determine its direction.
function fanLeaves(){
 const c=document.createElement('canvas').getContext('2d'),rng=prng(327);
 c.canvas.width=c.canvas.height=160;
 for(let i=0;i<39;i++){
   const a=rng()*6.28,r=68*Math.sqrt(rng());
   const x=80+r*Math.sin(a),y=80+r*Math.cos(a);
   c.save();c.translate(x,y);c.rotate(rng()*5.9);
   c.fillStyle=['#f8ce55','#d39827','#fbd667','#bd8528','#ffdf87'][i%5];
   c.beginPath();c.moveTo(0,0);c.arc(0,0,4+rng()*8,-1.052,1.091);c.fill();c.restore()
 }
 const map=new T.CanvasTexture(c.canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
 return new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.23,emissive:'#493311',emissiveIntensity:.31})
}

function fanPalm(kit,x,z,h,rng){
 const {draw,rod,quad,caps}=kit,q=draw(axis),stem=h-1.11;
 q(x,z,stem*.5,.177,stem,.177,'#594733',caps);
 for(let i=0;i<9;i++)q(x,z,stem-.209-i*.184,.281-i*.009,.17,.281-i*.009,'#604d39',caps);
 // Radial, folded fronds, including the drooping brown skirt.
 for(let i=0;i<22;i++){
   const a=i*2.399,s=Math.sin(a),c=Math.cos(a);
   const dry=i<6,up=i/21,extent=(dry?.531:1.25-.51*up)*(.77+.35*rng());
   const tip=dry?-1.01-rng()*.54:up*1.993-1.11;
   const point=(l,w,t)=>[x+c*l-s*w,z+s*l+c*w,stem+t];
   const elbow=point(extent*.47,0,tip*.4+.359);
   rod(axis,point(0,0,0),elbow,.039,dry?'#6f5738':'#7d824b');
   for(let j=-4;j<=4;j++){
     const w=j*.074,y=tip+Math.abs(j)*.019;
     const col=dry?['#614931','#795d3e']:['#324e32','#4d6c3d'];
     const joint=point(extent*.75,w*.65,y*.69+.34);
     const l=point(extent*.77,w*.65-.047,y*.69+.26);
     const b=point(extent*.77,w*.65+.047,y*.69+.26);
     const end=point(extent+rng()*.18,w,y-rng()*.29);
     quad(axis,elbow,l,end,joint,col[0]);quad(axis,elbow,joint,end,b,col[1])
   }
 }
}

export function winterGrove(kit){
 const {draw,localBatches,rod,caps,low}=kit,q=draw(axis);
 const rng=prng(16718),wood=[],tips=[],crowns=[],o=new T.Object3D();
 const pale='#e6e3d6';
 const limb=(p,b,width,tint)=>rod(axis,p,b,width,tint,width>.052?wood:tips);
 function leaves(x,z,h,size){
   const a=axis.at(x,z);
   o.position.set(a[0],h,-a[1]);o.rotation.set(rng()*2-1,rng()*6.28,rng()*3);
   o.scale.set(size,.84*size,1);o.updateMatrix();
   crowns.push([o.matrix.clone(),new T.Color().setScalar(.62+.42*rng())])
 }
 for(const t of trees){
   const [x,z]=axis.local(t),[,,r,h,kind]=t;
   if(kind==='evergreen')continue;
   const ginkgo=kind==='ginkgo',palm=kind==='palm';
   const w=palm?.187:trunkRadius(t)*2;
   q(x,z,.649,w*1.052,1.253,w*1.052,pale,caps);
   if(palm){fanPalm(kit,x,z,h,rng);continue}
   const tone=ginkgo?'#594838':'#716354',bark=ginkgo?'#514031':'#635141';
   const slope=rng()*6.28,n=ginkgo?20:13;
   const start=y=>[x+Math.sin(slope)*.028*(y-1.25),z+Math.cos(slope)*.028*(y-1.25),y];
   let pt=start(1.25);
   for(const b of [.35,.56,.72,.86,.995]){
     const v=start(h*b);
     limb(pt,v,w*(1.42-1.33*b),bark);pt=v
   }
   for(let j=0;j<n;j++){
     const a=slope+j*2.4+.36*rng(),u=j/n;
     const y=(ginkgo?.27:.22)*h+u*.58*h;
     const base=start(y),span=r*(1-.51*u)*(.82+.46*rng());
     const lift=Math.min(h-y,h*(.112+rng()*.237));
     const off=(a,d,k)=>[base[0]+Math.cos(a)*d*span,base[1]+Math.sin(a)*d*span,y+k*lift];
     const p=off(a,.49,.27+.26*rng()),end=off(a+.207,.934,.94);
     limb(base,p,w*(.301-.19*u),tone);limb(p,end,.064-.027*u,bark);
     for(const s of [-1,1]){
       const angle=a+s*(.16+.44*rng());
       const b=off(angle,.74+.39*rng(),.64+.39*rng());
       limb(p,b,.037,tone);
       const k=off(angle+s*.08,1.12,1.025);
       limb(b,k,.018,tone);
       if(!low)limb(b,off(angle-s*.11,1.076,.866),.016,bark);
       if(ginkgo&&rng()>.46)for(let i=0;i<4;i++)
         leaves(k[0]+rng()*.52-.268,k[1]+rng()*.54-.27,k[2]+rng()*.84-.6,.496+.434*rng())
     }
     limb(end,off(a+.295,1.205,1.139),.025,bark);
     limb(end,off(a+.023,1.124,1.075),.019,tone)
   }
 }
 for(const [x,z] of supports){
   for(let i=0;i<3;i++){
     const a=i*2.0944+.37;
     rod(axis,[x+.906*Math.cos(a),z+.906*Math.sin(a),.04],[x+.132*Math.cos(a),z+.132*Math.sin(a),1.762],.077,'#76614b')
   }
   q(x,z,1.69,.428,.126,.428,'#403934',caps)
 }
 const mat=new T.MeshLambertMaterial();
 localBatches(wood,new T.CylinderGeometry(.343,.5,1,low?5:8,1,true),mat,true,96);
 localBatches(tips,new T.CylinderGeometry(.16,.5,1,4,1,true),mat,false,103);
 localBatches(crowns,new T.PlaneGeometry(),fanLeaves(),false,117)
}
