import * as T from 'three';
import {limit,offset} from './north-grid.js';
import {roomBoxes,parcel,feng} from './video-rooms.js';

// One local decal atlas for each district. Downsampled lettering replaces
// dozens of individual meshes and avoids small coplanar label rectangles.
export function plaques(k,side=1024){
 const c=document.createElement('canvas').getContext('2d');
 c.canvas.width=c.canvas.height=side;
 const positions=[],texcoords=[];
 let sx=0,sy=0,line=0,parts=0;
 const paint=(s,x,y,h,ink,width,font='"Microsoft YaHei", "PingFang SC", sans-serif')=>{
   c.font='bold '+h+'px '+font;c.fillStyle=ink;
   c.textBaseline='middle';c.textAlign='center';c.fillText(s,x,y,width)
 };
 function flush(){
   if(!positions.length)return;
   const cv=document.createElement('canvas');cv.width=side;cv.height=side;
   cv.getContext('2d').drawImage(c.canvas,0,0);
   const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(texcoords,2));
   const obj=new T.Mesh(g,new T.MeshBasicMaterial({map,alphaTest:.32}));
   obj.userData.campusStatic=true;k.scene.add(obj);parts++;
   positions.length=texcoords.length=0;sx=sy=line=0;c.clearRect(0,0,side,side)
 }
 function face(f,x,z,y,w,h,draw,density=84){
   const W=Math.max(40,Math.round(Math.min(w*density,side*.97))),H=Math.max(32,Math.round(Math.min(h*density,side*.89)));
   if(sx+W+9>side){sy+=line;sx=0;line=0}
   if(sy+H+9>side)flush();
   const l=sx+4,t=sy+4;
   c.save();c.translate(l,t);c.beginPath();c.rect(0,0,W,H);c.clip();
   draw(c,W,H,paint);c.restore();
   const a=f.at(x-w/2,z),b=f.at(x+w/2,z);
   for(const [i,j] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
     positions.push(...k.pt(i?b:a,y+h*(j-.5)));
     texcoords.push((l+i*W)/side,1-(t+(1-j)*H)/side)
   }
   line=Math.max(line,H+9);sx+=W+9
 }
 function sign(f,x,z,y,w,h,title,ink='#f9f7ed',bg,density,sub,font){
   face(f,x,z,y,w,h,(ctx,W,H,t)=>{
     if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)}
     t(title,W*.5,H*(sub?.37:.54),H*(sub?.54:.81),ink,W*.937,font);
     if(sub)t(sub,W*.5,H*.83,H*.21,ink,W*.91,'Arial, sans-serif')
   },density)
 }
 return {face,sign,flush}
}

// A locally baked occlusion field keeps objects grounded under the
// fluorescent ceiling at any hour, without hundreds of point lights.
export function interiorBatch(k,kind){
 const isF=kind==='feng',f=isF?feng:parcel;
 const [u0,v0]=isF?[128.45,127]:[0,0],w=isF?60:26,d=isF?44:8;
 const floor=isF?.396:.119,high=isF?4.26:3.019;
 const ctx=document.createElement('canvas').getContext('2d');
 ctx.canvas.width=512;ctx.canvas.height=isF?384:160;
 ctx.fillStyle='#fff';ctx.fillRect(0,0,512,ctx.canvas.height);
 ctx.scale(512/w,ctx.canvas.height/d);
 for(const [u,v,l,h] of roomBoxes[kind]){
   for(const [pad,opacity] of [[.39,.038],[.216,.081],[.079,.135],[-.04,.18]]){
     ctx.fillStyle='rgba(0,0,0,'+opacity+')';
     ctx.fillRect(u-u0-l/2-pad,v-v0-h/2-pad,l+2*pad,h+2*pad)
   }
 }
 const contact=new T.CanvasTexture(ctx.canvas);contact.flipY=false;
 const trims=[],props=[],mat=new T.MeshBasicMaterial();
 mat.customProgramCacheKey=()=>'indoor-grid-'+kind;
 mat.onBeforeCompile=s=>{
   const vary='varying vec3 interiorP; varying vec3 interiorN;\n';
   s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec3 world=(instanceMatrix*vec4(position,1.)).xyz;
    vec2 U=vec2(${Math.cos(f.az)},${-Math.sin(f.az)});
    vec2 offsetP=world.xz-vec2(${f.center[0]},${-f.center[1]});
    interiorP=vec3(dot(U,offsetP),world.y,dot(vec2(U.y,-U.x),offsetP));
    interiorN=normalize(mat3(instanceMatrix)*normal);`);
   s.uniforms.contactMap={value:contact};
   s.fragmentShader=vary+'uniform sampler2D contactMap;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 xz=interiorP.xz;
    float py=interiorP.y;
    vec3 N=interiorN;
    float AO=.687+.174*N.y+.111*N.x+.154*N.z+.041*min(py,3.);
    float tile=0.;
    if(N.y>.95&&abs(py-${floor})<.004){
      AO=.92*texture2D(contactMap,xz/vec2(${w}.0,${d}.0)).r;
      AO*=.935+.04*cos(1.54*xz.x)*cos(1.91*xz.y);
      tile=${isF?'1.25':'1.667'};
    }
    if(N.y<-.95&&abs(py-${high})<.008){
      tile=${isF?'6.25':'1.667'};
      AO=.864+.076*cos(xz.x*1.45)*cos(xz.y*1.88);
    }
    vec2 cell=xz*tile;
    vec2 deriv=max(fwidth(cell),vec2(.00001));
    vec2 seam=abs(fract(cell+.5)-.5)/deriv;
    if(tile>0.){
      float mask=1.-smoothstep(.09,.79,min(seam.x,seam.y));
      AO*=1.-mask*(1.-smoothstep(.14,.64,max(deriv.x,deriv.y)))*(N.y<0.?.473:.126);
    }
    diffuseColor.rgb*=max(.27,AO);`)
 };
 function finish(){
   const cube=new T.BoxGeometry();
   k.localBatches(props,cube,mat,false,32);
   k.detailBatches(trims,cube,new T.MeshBasicMaterial(),k.low?10:17,k.low?18:28)
 }
 return {props,trims,finish}
}

// Open the photographed entrance leaves before a shoulder or a trailing
// camera reaches the header. The glass remains visible at the jambs.
export function movingDoors(k){
 const g=new T.BoxGeometry(),frameMat=new T.MeshLambertMaterial({color:'#b8c2be'}),
   handle=new T.MeshLambertMaterial({color:'#eadeba'}),
   glass=new T.MeshPhongMaterial({transparent:true,opacity:.216,color:'#a6ccd6',side:T.DoubleSide,depthWrite:false,shininess:52,envMap:k.reflection,combine:T.MixOperation,reflectivity:.22});
 const leaves=[];
 function door(f,w,base,h,type='glass'){
   const curtain=type==='curtain',n=curtain?10:w>5?6:2;
   const door=new T.Group(),parts=[];
   door.rotation.y=f.az;door.position.set(f.center[0],base,-f.center[1]);k.scene.add(door);
   for(let i=0;i<n;i++){
     const sign=i<n/2?-1:1,x=(i+.5-n/2)*w/n,leaf=new T.Group(),a=w/n;
     function b(x,y,z,w,h,d,m){
       const node=new T.Mesh(g,m);node.scale.set(w,h,d);node.position.set(x,y,z);leaf.add(node)
     }
     b(0,h/2,0,a-.011,h-.027,.019,glass);
     for(const dir of [-1,1]){
       b(0,h/2+dir*(h/2-.033),0,a-.005,curtain?.019:.065,.04,frameMat);
       if(!curtain)b(dir*(a/2-.021),h/2,0,.038,h,.046,frameMat)
     }
     if(!curtain){
       b(0,1.354,0,a-.079,.083,.03,handle);
       if(Math.abs(x)<a)for(const dir of [-1,1])b(-sign*(a/2-.143),1.132,dir*.055,.035,.608,.078,frameMat)
     }else b(a/2-.012,h/2,0,.012,h-.05,.019,frameMat);
     leaf.position.x=x;parts.push({leaf,x,sign});door.add(leaf)
   }
   let last=-1;
   function near(p){
     if(!p)return 0;
     const [x,z]=f.local(p);
     const r=limit(Math.min((3.27-Math.abs(z))/1.89,(w/2+1.65-Math.abs(x))/1.36));
     return r*r*(3-2*r)
   }
   leaves.push((p,eye)=>{
     const t=Math.max(near(p),near(eye));
     if(t===last)return;
     last=t;
     for(const {leaf,x,sign} of parts){
       const d=sign*(w*.5-(w/2-Math.abs(x))*(curtain?.066:.085));
       leaf.position.x=x+(d-x)*t;
       leaf.position.z=(.11+Math.abs(x)*.076)*t;
       leaf.rotation.y=sign*t*(curtain?1.323:1.481)
     }
   })
 }
 return {door,update:(p,eye)=>{for(const open of leaves)open(p,eye)}}
}
