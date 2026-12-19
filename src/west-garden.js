import * as T from 'three';
import {prng} from './architecture.js';
import {west,gateTrees,nameWall,gardenStart,gardenEnd} from './west-layout.js';
import {trunkRadius} from './trees.js';

// Ragged leaf clusters on volume-distributed branch tips. The dark inner
// canopy hides gaps from below and casts one inexpensive shadow per tree.
function leaves(gold){
 const c=document.createElement('canvas').getContext('2d');
 c.canvas.width=c.canvas.height=256;
 const rand=prng(gold?151:301);
 function leaf(x,y,a,l){
   c.save();c.translate(x,y);c.rotate(a);
   const v=Math.floor(137+rand()*117);
   c.fillStyle='rgb('+v+','+(v+2)+','+Math.round(v*.87)+')';
   c.beginPath();c.moveTo(0,0);
   if(gold){
     c.arc(0,0,l,-.86,-.12);c.lineTo(l*.76,0);c.arc(0,0,l,.13,.89)
   }else{
     c.quadraticCurveTo(l*.28,-l*.49,l,0);c.quadraticCurveTo(l*.314,l*.49,0,0)
   }
   c.closePath();c.fill();c.restore()
 }
 for(let i=0;i<34;i++){
   const a=i*2.412+rand()*.5,len=52+54*rand();
   const dx=Math.cos(a),dy=Math.sin(a);
   c.beginPath();c.moveTo(128,128);c.lineTo(128+dx*len,128+dy*len);
   c.strokeStyle='#715c40';c.lineWidth=1;c.stroke();
   for(let j=0;j<16;j++){
     const r=len*(.23+.81*rand());
     leaf(128+dx*r,128+dy*r,a+(j%2?1:-1)*(.29+rand()*1.286),9+rand()*14)
   }
 }
 const map=new T.CanvasTexture(c.canvas);map.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.46});
 mat.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',
    '#include <normal_fragment_maps>\nnormal=normalize(normal*.44+mat3(viewMatrix)*vec3(.06,.78,.14));')
 };
 return mat
}
export function vergeTrees(kit){
 const {rod,oval,low,shrubs,detailBatches,posts,draw}=kit,f=draw(west);
 const rand=prng(7235),leavesByKind=[kit.sprays,[]],o=new T.Object3D(),cores=[];
 for(const tree of gateTrees){
   const [x,z]=west.local(tree),[, ,r,h,kind]=tree;
   const gold=kind!=='evergreen',bark=gold?'#695443':'#4d4136',radius=trunkRadius(tree);
   const trunk=radius*2,lean=rand()*.46-.33;
   f(x,z,.621,trunk+.043,1.24,trunk+.043,'#d9d5c6',posts);
   rod(west,[x,z,1.12],[x+lean,z,h*.312],trunk,bark);
   rod(west,[x+lean,z,h*.29],[x+lean*.36,z,h*.82],trunk*.66,bark);
   const tint=gold?'#dda321':'#375539';
   const levels=gold?24:19;
   const cluster=gold?.88:1.35;
   const crownRadius=gold?.59:.728;
   oval(west,x,z,h*.678,r*crownRadius,h*.262,r*crownRadius,new T.Color(tint).multiplyScalar(.61),cores);
   for(let i=0;i<levels;i++){
     const a=i*2.392+rand()*.542,k=(i+rand())/levels;
     const u=Math.cos(a),v=Math.sin(a),y=h*(.449+.491*k);
     const l=r*(gold?.802:.973)*(.81+rand()*.24)*Math.sqrt(1-Math.pow((k-.29)/.726,2));
     const end=[x+u*l,z+v*l,y];
     const joint=[x+u*l*.578+lean*.46,z+v*l*.426,y-h*(.046+rand()*.043)];
     rod(west,[x+lean*.72,z,h*(.243+.438*k)],joint,trunk*(.339-.18*k),bark);
     rod(west,joint,end,trunk*(.246-.146*k),bark);
     for(const s of [-1,1]){
       const arm=u*l*.819-v*s*r*.249,across=v*l*.819+u*s*r*.249;
       const cx=x+arm,cz=z+across,cy=y+h*(rand()-.52)*.103;
       const scale=cluster*(.741+rand()*.49);
       const colour=new T.Color(tint).multiplyScalar(.58+.46*k+.32*rand());
       rod(west,joint,[cx,cz,cy],trunk*.087,bark);
       oval(west,cx,cz,cy,scale*1.04,scale*.84,scale,colour,shrubs);
       const n=low?10:22;
       for(let j=0;j<n;j++){
         const angle=j*2.399+rand()*.49,up=(2*j+1)/n-1;
         const len=Math.sqrt(1-up*up)*scale*(.94+rand()*.167);
         const [px,py]=west.at(cx+len*Math.cos(angle),cz+len*Math.sin(angle));
         o.position.set(px,cy+up*scale*.83,-py);
         o.rotation.set(-Math.asin(up)*.81+rand()*.41,west.az+Math.PI/2-angle,(rand()-.5)*1.92,'YXZ');
         const size=(low?1.54:1.06)*scale*(.69+.43*rand());
         o.scale.set(size,size*.9,1);o.updateMatrix();
         leavesByKind[+gold].push([o.matrix.clone(),colour.clone().multiplyScalar(1.28+rand()*.88)])
       }
     }
   }
 }
 const geo=new T.PlaneGeometry(1,1);
 for(let i=0;i<2;i++)detailBatches(leavesByKind[i],geo,leaves(!!i),low?34:57,low?69:102);
 kit.finishBatch(cores,new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial());
 // The wall border in the December photographs is almost continuous red,
 // with lower dark leaves in the outer row and taller round shrubs at the ends.
 const shades=['#c81438','#ec2544','#e8363a','#da182f','#c31032','#f14832'];
 for(let i=0;i<(low?425:1030);i++){
   const x=gardenStart+1.35+(gardenEnd-gardenStart-3.82)*rand(),z=.436+rand()*1.089;
   const y=.94-.18*(z-.5)**2+.053*Math.sin(x*2.541)+rand()*.096;
   const r=(.042+rand()*.039)*(low?1.26:1);
   oval(nameWall,x,z,y,r,r*.753,r*.894,shades[(rand()*shades.length)|0],low?kit.sprigs:kit.blooms)
 }
}
