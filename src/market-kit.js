import {chairInstance} from './chair-rig.js';
import * as T from 'three';
import {xin} from './places.js';
import {market} from './market-plan.js';

// Everything is expressed in entrance coordinates, including the baked
// shelf bands. Each material is drawn once for the whole shop, not per item.
export const tile={
 fresh:[0,1280,512,96],staff:[512,1280,512,96],queue:[1024,1280,512,96],
 spring:[0,1376,512,80],red:[512,1376,512,80],ice:[1024,1376,512,80],
 mural:[0,1456,272,80],header:[273,1456,103,80],guide:[377,1456,103,80],
 wood:[482,1456,302,80],noSmoking:[786,1456,78,80],print:[866,1456,158,80],in:[1024,1456,512,80],blue:[1536,1280,256,256]
};
export function decals(map){
 const vertices=[],uv=[],rgb=[],indices=[];
 function quad(id,points,box=[0,0,1,1],tint=1){
   const [a,b,w,h]=tile[id]||[id%7*256,Math.floor(id/7)*320,256,320];
   const [u,v,s,t]=box,off=vertices.length/3;
   for(let i=0;i<4;i++){
     const [x,y,z]=points[i],c=typeof tint==='number'?tint:tint[i];
     vertices.push(x,y,z);rgb.push(c,c,c);
     uv.push((a+2+(i===1||i===2?s:u)*(w-4))/1792,1-(b+2+(i<2?t:v)*(h-4))/1536)
   }
   indices.push(off,off+1,off+2,off,off+2,off+3)
 }
 function disc(id,x,z,y,r,steps){
   const [a,b,w,h]=tile[id],off=vertices.length/3;
   const put=(u,v)=>{
     vertices.push(x+u*r,y,z+v*r);rgb.push(1,1,1);
     uv.push((a+w*(.5+u*.473))/1792,1-(b+h*(.5+v*.463))/1536)
   };
   put(0,0);
   for(let i=0;i<steps;i++){
     const angle=i*2*Math.PI/steps;
     put(Math.cos(angle),Math.sin(angle));indices.push(off,off+1+(i+1)%steps,off+1+i)
   }
 }
 function finish(parent){
   if(!indices.length)return;
   const geom=new T.BufferGeometry();
   for(const [key,list,size] of [['position',vertices,3],['color',rgb,3],['uv',uv,2]])
     geom.setAttribute(key,new T.Float32BufferAttribute(list,size));
   geom.setIndex(indices);
   const obj=new T.Mesh(geom,new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide}));
   parent.add(obj);
   vertices.length=uv.length=rgb.length=indices.length=0
 }
 return {quad,disc,finish}
}
function paint(){
 const m=new T.MeshBasicMaterial();
 m.onBeforeCompile=s=>{
   s.vertexShader='varying float shade;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vec3 n=normalize(mat3(instanceMatrix)*normal);
     vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
     shade=.831+.1*n.y+.062*n.z-.053*n.x;
     shade*=mix(.69,1.,smoothstep(0.,.48,p.y));
     shade+=.038*cos(p.x*2.5)*cos(p.z*3.);
     float boundary=min(min(p.x+12.,3.82-p.x),min(-p.z,p.z+(p.x< -7.55?14.24:8.92)));
     shade*=.8+.2*smoothstep(-.08,.58,boundary);
     shade*=1.-.105*smoothstep(2.87,3.13,p.y);
   `);
   s.fragmentShader='varying float shade;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     diffuseColor.rgb*=shade;
   `)
 };
 return m
}
export function buildKit(parent,map,low){
 const boxes=[],round=[],glass=[],bulbs=[],foil=decals(map);
 function frame(x0=0,z0=0,a=0){
   const c=Math.cos(a),s=Math.sin(a);
   const at=(x,z,y)=>[x0+x*c+z*s,y,z0+z*c-x*s];
   const child=(x,z,t=0)=>{const [u,,v]=at(x,z,0);return frame(u,v,a+t)};
   function box(x,z,y,w,h,d,color,list=boxes,tilt=0){
     list.push([...at(x,z,y),a,w,h,d,color,tilt])
   }
   function panel(id,x,z,y,w,h,clip,tint){
     const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2;
     foil.quad(id,[at(l,z,b),at(r,z,b),at(r,z,t),at(l,z,t)],clip,tint)
   }
   function floor(id,x,z,y,w,h,clip,tint){
     const l=x-w/2,r=x+w/2,b=z-h/2,t=z+h/2;
     foil.quad(id,[at(l,t,y),at(r,t,y),at(r,b,y),at(l,b,y)],clip,tint)
   }
   return {at,child,box,panel,floor}
 }
 function chair(p,put){
   const start=boxes.length;
   put();
   for(let j=start;j<boxes.length;j++)boxes[j].chair=p
 }
 function batch(list,geometry,material){
   if(!list.length)return;
   const m=new T.InstancedMesh(geometry,material,list.length);
   const o=new T.Object3D(),col=new T.Color();
   let i=0;
   for(const [x,y,z,az,w,h,d,c,tilt] of list){
     o.position.set(x,y,z);o.rotation.set(tilt,az,0,'YXZ');o.scale.set(w,h,d);
     o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,col.set(c));
     if(list[i].chair)chairInstance(parent,list[i].chair,m,i);
     i++
   }
   list.length=0;parent.add(m)
 }
 const finish=()=>{
   const mat=paint(),cube=new T.BoxGeometry();
   batch(boxes,cube,mat);
   batch(round,new T.CylinderGeometry(.5,.5,1,low?8:12),mat);
   batch(glass,cube,new T.MeshPhongMaterial({transparent:true,opacity:.14,depthWrite:false,shininess:77}));
   batch(bulbs,cube,new T.MeshBasicMaterial());
   foil.finish(parent)
 };
 return {parent,frame,round,glass,bulbs,foil,finish,low,map,chair}
}

// Soft contact shadows and reflections of the actual linear light strips.
// No extra shadow camera, depth target or point lights in the aisles.
export function marketFloor(parent,fixtures,outline){
 const shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)));
 const geom=new T.ShapeGeometry(shape);geom.rotateX(-Math.PI/2);
 const mat=new T.MeshBasicMaterial({color:'#d5cbb5'});
 mat.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 tilePos;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    tilePos=position;
   `);
   s.fragmentShader='varying vec3 tilePos;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 p=tilePos.xz;
    vec2 slab=p/.60,fw=max(fwidth(slab),vec2(.003));
    vec2 dist=abs(fract(slab+.5)-.5);
    vec2 joint=1.-smoothstep(vec2(.001),.004+fw*.74,dist);
    float grain=fract(sin(dot(floor(slab),vec2(1.357,23.18)))*1741.);
    float lum=.89+.04*grain-.32*max(joint.x,joint.y)*(1.-smoothstep(.04,.22,max(fw.x,fw.y)));
    vec3 delta=cameraPosition-vec3(${xin.store.center[0]},${market.level},${-xin.store.center[1]});
    vec2 eye=mat2(${Math.cos(xin.store.az)},${Math.sin(xin.store.az)},${-Math.sin(xin.store.az)},${Math.cos(xin.store.az)})*delta.xz;
    vec2 sky=p+(p-eye)*2.72/max(.55,delta.y);
    vec2 light=abs(fract((sky+vec2(10.8,8.1))/vec2(2.4,1.95)+.5)-.5);
    float halo=.106*(1.-smoothstep(0.,.21,light.y));
    float line=(1.-smoothstep(.007,.024+fwidth(sky.y)*.25,light.y))*(1.-smoothstep(.415,.49,light.x));
    vec3 gleam=vec3(.89,.97,1.)*(halo+.47*line)*smoothstep(-12.2,-8.,sky.y)*(1.-smoothstep(-.6,2.,sky.y));
    diffuseColor.rgb*=lum*(.78+.22*smoothstep(0.,.9,-p.y));
    float limestone=sin(p.x*27.+p.y*10.)*.009+sin(p.x*6.5-p.y*32.)*.006;
    float dust=fract(sin(dot(floor(p*201.),vec2(.71,3.13)))*2729.);
    float scuff=sin(63.*p.x+32.*p.y+2.3*sin(77.*p.y))*.004;
    diffuseColor.rgb*=.91+scuff+.09*smoothstep(.2,1.78,min(p.x+12.,min(3.8-p.x,p.y+(p.x< -7.55?14.24:8.92))));
    diffuseColor.rgb+=(gleam+vec3(limestone+.026*(dust-.5)))*.77;
   `)
 };
 parent.add(new T.Mesh(geom,mat));
 // One small shared gradient lightmap for shelf bases, with a dark contact edge.
 const c=document.createElement('canvas');c.width=64;c.height=64;
 const ctx=c.getContext('2d'),pixels=ctx.createImageData(64,64);
 for(let j=0;j<64;j++)for(let i=0;i<64;i++){
   const dx=Math.max(0,Math.abs(i-31.5)-14),dy=Math.max(0,Math.abs(j-31.5)-14);
   pixels.data[(j*64+i)*4+3]=Math.max(0,1-Math.hypot(dx,dy)/17)**2*174
 }
 ctx.putImageData(pixels,0,0);
 const fade=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false});
 const a=new T.InstancedMesh(new T.PlaneGeometry(),fade,fixtures.length),o=new T.Object3D();
 o.rotation.x=-Math.PI/2;
 fixtures.forEach(({x,v,w,d},i)=>{
   o.position.set(x,.004,v);o.scale.set(w+.93,d+.84,1);o.updateMatrix();a.setMatrixAt(i,o.matrix)
 });
 a.renderOrder=-1;parent.add(a)
}
