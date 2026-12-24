import * as T from 'three';
import {earthLift} from './ground-contact.js';
import {streetGeometry} from './street-mesh.js';
import {bindTrail,trailShader} from './turf-trail.js';
import {cell,atlasWidth,atlasHeight,texels} from './lawn-grid.js';

// Never use a screen-space seed. Overlapping camera neighbourhoods must
// generate exactly the same roots, angles, colours and fade distances.
function hash(u,v,tier){
 let n=Math.imul(u,0x8173ab1d)^Math.imul(v,0x2c1b3c6d)^tier;
 n=Math.imul(n^(n>>>16),0x7feb352d);
 n=Math.imul(n^(n>>>15),0x846ca68b);
 return (n^(n>>>16))>>>0
}

const halfW=atlasWidth/(2*texels)-1,halfH=atlasHeight/(2*texels)-1;
export function groundForBlade(atlas,x,y){
 if(Math.abs(x)>halfW||Math.abs(y)>halfH)return -1;
 const i=cell(x,y),v=atlas[i];
 if(!v)return -1;
 // Erode the field by a texel next to another finish. Even the longest
 // leaning blade stays inside the surveyed kerb and clear of door sills.
 const w=atlasWidth;
 if(atlas[i-1]!==v||atlas[i+1]!==v||atlas[i-w]!==v||atlas[i+w]!==v||
    atlas[i-w-1]!==v||atlas[i+w-1]!==v||atlas[i-w+1]!==v||atlas[i+w+1]!==v)return -1;
 return v===255?0:v*.001
}

// Stream the near and far clumps through one draw buffer. Small blocks
// share the campus frustum and wall tests, including when turning in place.
// A one-metre margin covers a half-cell diagonal between recentres.
export function neighbourhood(atlas,low){
 const tiers=low?[[7,5,7],[3,8,10]]:[[10,5,8],[4,10,14]];
 const half=far=>Math.ceil((far+1)/2);
 const capacity=tiers.reduce((n,[rate,,far])=>n+(4*half(far)*rate)**2,0);
 const roots=new Float32Array(capacity*4),visible=new Float32Array(roots.length);
 const blocks=[];
 let count=0,x0,y0,dirty=true;
 function sample(cx,cy){
   x0=cx;y0=cy;dirty=true;
   let cursor=0;
   count=0;
   for(const [rate,near,far] of tiers){
     const radius=half(far)*2;
     for(let y=cy-radius;y<cy+radius;y+=2)for(let x=cx-radius;x<cx+radius;x+=2){
       if((x+1-cx)**2+(y+1-cy)**2>(far+2.42)**2)continue;
       const begin=cursor;
       for(let v=y*rate;v<(y+2)*rate;v++)for(let u=x*rate;u<(x+2)*rate;u++){
         const salt=hash(u,v,rate);
         const X=(u+.04+(salt&1023)*.0009)/rate,Y=(v+.04+((salt>>>10)&1023)*.0009)/rate;
         const reach=near+(far-near)*(salt>>>20)/4096;
         if((X-cx)**2+(Y-cy)**2>(reach+1)**2)continue;
         const level=groundForBlade(atlas,X,Y);
         if(level<0)continue;
         roots[cursor++]=X;roots[cursor++]=level+earthLift(X,Y);roots[cursor++]=-Y;roots[cursor++]=reach
       }
       if(cursor===begin)continue;
       // Include the bend at the tips and the tops of raised beds.
       const block=blocks[count]??={y:.213,a:1.13,b:.261,e:1.13};
       block.x=x+1;block.z=-y-1;block.begin=begin;block.end=cursor;
       count++
     }
   }
 }
 function select(x,y,test){
   const cx=Math.round(x),cy=Math.round(y);
   if(cx!==x0||cy!==y0)sample(cx,cy);
   for(let i=0;i<count;i++){
     const box=blocks[i],show=test(box);
     if(box.show!==show){box.show=show;dirty=true}
   }
   if(!dirty)return;
   dirty=false;
   let j=0;
   for(let i=0;i<count;i++){
     const {begin,end,show}=blocks[i];
     if(!show)continue;
     visible.set(roots.subarray(begin,end),j);
     j+=end-begin
   }
   return j/4
 }
 return {roots:visible,select}
}

function tuft(low){
 const geo=new T.InstancedBufferGeometry(),blade=streetGeometry(low?'sprig':'tuft');
 for(const key of ['position','normal','color'])geo.setAttribute(key,blade.getAttribute(key));
 return geo
}

export function shortGrass(scene,atlas,low){
 const {roots,select}=neighbourhood(atlas,low),geometry=tuft(low);
 const root=new T.InstancedBufferAttribute(roots,4).setUsage(T.DynamicDrawUsage);
 geometry.setAttribute('root',root);geometry.instanceCount=0;
 const material=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
 material.onBeforeCompile=shader=>{
   bindTrail(scene,shader);
   shader.vertexShader='attribute vec4 root;\n'+trailShader+shader.vertexShader.replace('#include <begin_vertex>',`
     float phase=fract(root.w*31.65);
     float phi=phase*6.2831853;
     float len=.58+fract(root.w*57.32)*.79;
     // In a high chase view, measure the range chiefly along the
     // ground. Overhead views still fade as they approach the cutoff.
     float heightFade=smoothstep(3.,${low?'9.9':'13.9'},cameraPosition.y);
     float range=length(root.xz-cameraPosition.xz);
     float fade=(1.-smoothstep(root.w*.64,root.w,range))*(1.-heightFade);
     vec3 press=traceAt(root.xz);
     float pressed=press.x;
     vec2 point=mat2(cos(phi),sin(phi),-sin(phi),cos(phi))*position.xz;
     point+=position.y*len*1.08*press.yz;
     vec3 transformed=root.xyz+vec3(point.x,position.y*len*1.064*(1.-.845*pressed),point.y)*fade;
     float dry=fract(root.w*153.32);
     vColor.rgb*=vec3(.71+.77*dry,.86+.18*dry,.79+.20*dry)*(.82+.38*phase);
     vColor.rgb=mix(vColor.rgb,vec3(.132,.203,.055),smoothstep(3.,10.5,range)*.85);
     vColor.rgb*=1.-.38*pressed;
   `);
   // Both sides of a blade scatter light. Avoid alternating dark backs
   // as a trail is approached from the reverse direction.
   shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',
     '#include <normal_fragment_begin>\nnormal *= faceDirection;')
 };
 const mesh=new T.Mesh(geometry,material);
 mesh.name='Grass near the camera';mesh.frustumCulled=false;mesh.receiveShadow=true;
 mesh.visible=false;scene.add(mesh);
 // At dusk a transparent lamp pool is drawn just above the pavement.
 // Draw blades after opaque scenery, and allow the same pool to reach
 // the tips. Depth testing still keeps them behind kerbs and shoes.
 mesh.renderOrder=1;
 return (camera,test,lit=false)=>{
   material.depthWrite=!lit;
   const {x,y,z}=camera.position;
   if(y>=(low?10:14)||y<-.4){mesh.visible=false;return}
   const count=select(x,-z,test);
   if(count!==undefined){
     geometry.instanceCount=count;
     if(count){
       root.clearUpdateRanges();root.addUpdateRange(0,count*4);root.needsUpdate=true
     }
   }
   mesh.visible=geometry.instanceCount!==0
 }
}
