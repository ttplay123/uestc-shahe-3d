import * as T from 'three';

// The leaf-only swatch from the hedge opposite Guiyuan is a modulation
// texture. The base colours still come from the individual plants.
export function foliage(map,tree=false,fadeEnd=86){
 const mat=new T.MeshLambertMaterial({map,vertexColors:tree});
 mat.customProgramCacheKey=()=>tree?'xin-canopies-'+fadeEnd:'xin-hedges';
 mat.onBeforeCompile=s=>{
   s.vertexShader='varying vec4 plantDetail;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vec3 origin=instanceMatrix[3].xyz;
     float enabled=${tree?'float(origin.x < -211. && origin.x > -446. && origin.z > 48. && origin.z < 257. || origin.x > -64. && origin.x < 354. && origin.z > 68. && origin.z < 329.)':'1.'};
     vec3 worldPos=(instanceMatrix*vec4(position,1.)).xyz;
     float radius=length(instanceMatrix[0].xyz);
     float reach=distance(cameraPosition,origin);
     float strength=enabled*(1.-smoothstep(29.,${fadeEnd.toFixed(1)},reach));
     vec3 n=normalize(mat3(instanceMatrix)*normal);
     vec2 offset=(origin.xz+origin.yy)*.27;
     vMapUv=uv*clamp(radius*${tree?'.69':'2.68'},.49,4.8)+offset;
     plantDetail=vec4(worldPos.xz+vec2(.69,1.12)*worldPos.y,strength,n.y);
   `);
   s.fragmentShader='varying vec4 plantDetail;\n'+s.fragmentShader.replace('#include <map_fragment>',`
     vec3 leaf=texture2D(map,vMapUv).rgb;
     vec3 sprigs=texture2D(map,plantDetail.xy*.79).rgb;
     vec3 grain=mix(leaf,sprigs,.32);
     vec3 tone=(.13+1.13*grain+1.52*grain*grain)*vec3(.94,.865,1.);
     tone*=.97+.21*plantDetail.w;
     diffuseColor.rgb*=mix(vec3(1.),tone,plantDetail.z);
   `)
 };
 return mat
}
