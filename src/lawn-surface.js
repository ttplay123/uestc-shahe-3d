import * as T from 'three';
import {atlasHeight,atlasWidth} from './lawn-grid.js';

// A wrapping tile stores fine fibres, broad changes in vigour and a few
// sun-bleached tips in separate channels. The channels are read at different
// world scales. No photographed repeat, time uniform or screen-space noise.
let grass;
export function sward(){
 if(grass)return grass;
 const n=512,edge=n-1,data=new Uint8ClampedArray(n*n*4);
 let state=16827;
 const rand=()=>((state=Math.imul(state,1664525)+1013904223)>>>0)/4294967296;
 const grid=size=>{
   const row=Float32Array.from({length:size*size},rand);
   const get=(x,y)=>row[(y%size)*size+x%size];
   return (u,v)=>{
     u*=size;v*=size;
     const a=u|0,b=v|0;
     let x=u-a,y=v-b;
     x*=x*(3-2*x);y*=y*(3-2*y);
     return (1-y)*((1-x)*get(a,b)+x*get(a+1,b))+y*((1-x)*get(a,b+1)+x*get(a+1,b+1))
   }
 };
 const broad=grid(5),spots=grid(13),small=grid(32),wisps=grid(64);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const u=i/n,v=j/n,k=4*(j*n+i);
   data[k]=46+rand()*96;
   data[k+1]=broad(u,v)*113+spots(u,v)*73+small(u,v)*49+wisps(u,v)*20;
   data[k+3]=255
 }
 // Short tapered strokes overlap the darker thatch. Write through both
 // edges, including the one-pixel contact shadow along each fibre.
 for(let i=0;i<38700;i++){
   let x=rand()*n,y=rand()*n;
   const a=rand()*5.6+spots(x/n,y/n)*3.8,len=4+(rand()*13|0);
   const dx=Math.cos(a),dy=Math.sin(a),tone=80+rand()*138,straw=rand()<.075?rand()*227:0;
   for(let j=0;j<len;j++,x+=dx,y+=dy){
     const u=Math.floor(x),v=Math.floor(y);
     const k=4*((v&edge)*n+(u&edge)),side=4*(((v+1)&edge)*n+((u+1)&edge));
     const h=j/len;
     data[side]*=.73;
     data[k]=tone*(.54+h*.81);
     data[k+2]=straw*(.63+h*.37)
   }
 }
 grass=new T.DataTexture(new Uint8Array(data.buffer),n,n);
 grass.wrapS=grass.wrapT=T.RepeatWrapping;grass.anisotropy=4;
 grass.generateMipmaps=true;grass.minFilter=T.LinearMipmapLinearFilter;
 grass.magFilter=T.LinearFilter;grass.needsUpdate=true;
 return grass
}

// Share the contact position within one scene, never between previews.
// The third component is pressure, fading out on takeoff or camera cut.
const contacts=new WeakMap();
export function grassContact(scene){
 if(!contacts.has(scene))contacts.set(scene,{value:new T.Vector3()});
 return contacts.get(scene)
}

const tint=`
uniform sampler2D turfDetail;
uniform vec3 grassStep;
vec3 lawnColour(vec2 p){
 vec3 large=texture2D(turfDetail,p*.0236).rgb;
 vec3 fine=texture2D(turfDetail,p*.387).rgb;
 vec3 crossing=texture2D(turfDetail,mat2(.8,-.6,.6,.8)*p*.61).rgb;
 float dry=smoothstep(.255,.79,large.g*.74+fine.g*.26);
 vec3 grass=mix(vec3(.068,.151,.041),vec3(.233,.269,.085),dry);
 float fibre=(fine.r-.48)*1.05+(crossing.r-.48)*.67;
 grass*=max(.32,.99+fibre+(crossing.g-.5)*.39);
 float weight=grassStep.z*(1.-smoothstep(.07,.46,distance(vec2(p.x,-p.y),grassStep.xy)));
 return mix(grass,vec3(.41,.342,.132),min(1.,fine.b*.73+crossing.b*.44))*(1.-.51*weight);
}
`;

// All measured plots share the same metre coordinates, independent of
// paving orientation or occlusion UVs. Keep the planted beds' own tint.
export function lawnFinish(scene,material,beds=false){
 material.onBeforeCompile=s=>{
   s.uniforms.turfDetail={value:sward()};s.uniforms.grassStep=grassContact(scene);
   s.vertexShader='varying vec2 lawnPoint;\n'+s.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\nlawnPoint=vec2(position.x,-position.z);');
   const pigment=beds?'mix(vec3(.46),lawnColour(lawnPoint)*vec3(2.9,2.44,4.1),.67)':'lawnColour(lawnPoint)';
   s.fragmentShader=tint+'varying vec2 lawnPoint;\n'+s.fragmentShader.replace('#include <map_fragment>',
      'diffuseColor.rgb*='+pigment+';')
 };
 material.customProgramCacheKey=()=>beds?'raised-lawn':'natural-lawn';
 return material
}

export function groundLawn(scene,mask){
 const tex=new T.DataTexture(mask,atlasWidth,atlasHeight,T.RedFormat);
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;
 tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
 return shader=>{
   shader.uniforms.grassStep=grassContact(scene);
   shader.uniforms.turfDetail={value:sward()};shader.uniforms.greenMask={value:tex};
   shader.fragmentShader=tint+'uniform sampler2D greenMask;\n'+shader.fragmentShader
     .replace('/* mapped lawns */',`
     vec2 atGreen=m/detailSpan*vec2(1.,-1.)+.5;
     float allowed=texture2D(greenMask,atGreen).r;
     float reach=1.-smoothstep(165.,290.,vViewPosition.z);
     float natural=smoothstep(.22,.93,allowed)*reach;
     diffuseColor.rgb=mix(diffuseColor.rgb,lawnColour(m),natural);
     `)
 }
}
