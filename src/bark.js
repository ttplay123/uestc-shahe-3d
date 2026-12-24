import * as T from 'three';

// A single seamless tile shared by the avenue trees. Channel R gives
// longitudinal fissures, G the broad mottling under the limewash. Work
// in local metres, so the grain stays put when the crown changes LOD.
let fibres;
function barkMap(){
 if(fibres)return fibres;
 const n=256,data=new Uint8Array(n*n*4);
 let z=5297;
 const random=()=>((z=Math.imul(1664525,z)+1013904223)>>>0)/4294967296;
 function grid(nx,ny){
   const a=Float32Array.from({length:nx*ny},random);
   const get=(x,y)=>a[(x&(nx-1))+(y&(ny-1))*nx];
   return (u,v)=>{
     const x=Math.floor(u*=nx),y=Math.floor(v*=ny);
     u-=x;v-=y;u=u*u*(3-2*u);v=v*v*(3-2*v);
     return ((1-u)*get(x,y)+u*get(x+1,y))*(1-v)+((1-u)*get(x,y+1)+u*get(x+1,y+1))*v
   }
 }
 const wind=grid(8,4),grain=grid(64,8),fine=grid(128,16),cloud=grid(8,8),spots=grid(32,32);
 for(let i=0;i<n*n;i++){
   const u=i%n/n,v=(i/n|0)/n,j=i*4;
   const k=u+.048*wind(u,v)+.009*cloud(u,v);
   const g=grain(k,v)*.69+fine(k,v)*.31;
   data[j]=Math.max(0,Math.min(255,g*218+random()*37-91*Math.exp(-((g-.305)**2)*1416)));
   data[j+1]=cloud(u,v)*142+spots(u,v)*91+random()*21;
   data[j+2]=random()*255;data[j+3]=255
 }
 const t=new T.DataTexture(data,n,n);
 t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.anisotropy=4;
 t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;
 return fibres=t
}
export function barkFinish(painted){
 const mat=new T.MeshLambertMaterial({vertexColors:painted,side:painted?T.DoubleSide:T.FrontSide});
 mat.customProgramCacheKey=()=>painted?'bark-wash':'bark-shaft';
 mat.onBeforeCompile=s=>{
   s.uniforms.bark={value:barkMap()};
   const head='varying vec3 grainCoord;\n';
   s.vertexShader=head+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float along=position.y*length(instanceMatrix[1].xyz)+instanceMatrix[3].y;
     grainCoord=vec3(position.xz,along);
   `);
   s.fragmentShader=head+'uniform sampler2D bark;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 wood=texture2D(bark,vec2(grainCoord.x*.393+grainCoord.y*.143,grainCoord.z*1.02)).rgb;
     vec3 patina=texture2D(bark,vec2(grainCoord.y*.47-grainCoord.x*.11,grainCoord.z*.736)).rgb;
     float f=.61*wood.r+.39*patina.r;
     float spots=smoothstep(.45,.581,.56*wood.g+.44*patina.g)-.55;
     float grain=(f-.443)*${painted?'.882':'1.56'}+spots*${painted?'.071':'.23'}+(wood.b-.5)*.121;
     vec3 tone=max(.28,1.+grain)*vec3(1.+.045*spots,1.,1.-.055*spots);
     diffuseColor.rgb*=tone*mix(.63,1.,smoothstep(.024,.376,grainCoord.z));
   `)
 };
 return mat
}
