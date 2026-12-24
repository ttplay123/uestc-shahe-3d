import * as T from 'three';
import atlas from './art/entry-views.json' with {type:'json'};

// Cylindrical reflections taken from the game, just outside each door.
// Each local image is indexed by the glass, never by the previous camera.
// This also works when the first view of a session is a remote entrance.
export function glassKey(m){
 const e=m.elements;
 return [e[12],e[13],e[14]].map(v=>Math.round(v*100)).join('/')
}
export async function entryGlass(scene,list){
 const plane=new T.PlaneGeometry(1,1).translate(0,0,.5);
 const mat=new T.MeshPhongMaterial({shininess:64,specular:'#748487'});
 const mesh=new T.InstancedMesh(plane,mat,list.length);
 mesh.name='Entry glass';
 const offsets=new Float32Array(2*list.length);
 for(const [i,[m,c]] of list.entries()){
   mesh.setMatrixAt(i,m);mesh.setColorAt(i,c);
   const pos=atlas.keys.indexOf(glassKey(m));
   offsets[i*2]=pos<0?-1:pos%atlas.cols;
   offsets[i*2+1]=Math.floor(pos/atlas.cols)
 }
 mesh.receiveShadow=true;
 scene.add(mesh);
 if(!atlas.data)return;
 plane.setAttribute('tile',new T.InstancedBufferAttribute(offsets,2));
 const env=await new T.TextureLoader().loadAsync('data:image/webp;base64,'+atlas.data);
 env.colorSpace=T.SRGBColorSpace;env.anisotropy=2;
 mat.onBeforeCompile=s=>{
   s.uniforms.doorAtlas={value:env};
   s.uniforms.tileSize={value:new T.Vector2(1/atlas.cols,1/atlas.rows)};
   const shared='varying vec2 panelUV;varying vec2 tileID;varying vec3 facing;\n';
   s.vertexShader=shared+'attribute vec2 tile;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     panelUV=uv;tileID=tile;
     vec3 ray=cameraPosition-(instanceMatrix*vec4(position,1.)).xyz;
     float dx=dot(ray,normalize(instanceMatrix[0].xyz));
     float dz=dot(ray,normalize(instanceMatrix[2].xyz));
     vec2 aperture=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
     facing=vec3(vec2(dx,ray.y)-(uv-.5)*aperture*dz*.064,dz);
   `);
   s.fragmentShader=shared+'uniform sampler2D doorAtlas;uniform vec2 tileSize;\n'+
     s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec3 eye=normalize(facing);
       float yaw=atan(eye.x,max(.006,eye.z));
       float dip=asin(clamp(eye.y,-.999,.999));
       vec2 tileUV=vec2(.5+yaw/3.14159265,.5+dip/1.18682389);
       vec2 uvDoor=(tileID+clamp(tileUV,vec2(.025,.049),vec2(.975,.951)))*tileSize;
       vec3 place=texture2D(doorAtlas,vec2(uvDoor.x,1.-uvDoor.y)).rgb;
       float farAngle=smoothstep(.37,.591,abs(dip));
       vec3 ambient=mix(vec3(.414,.491,.534),vec3(.171,.164,.147),smoothstep(-.41,.27,dip));
       place=mix(place,ambient,max(farAngle,smoothstep(1.3,1.557,abs(yaw))));
       if(tileID.x<0.)place=ambient;
       float reflection=.255+.242*pow(1.-clamp(eye.z,0.,1.),2.);
       float border=min(min(panelUV.x,1.-panelUV.x),min(panelUV.y,1.-panelUV.y));
       diffuseColor.rgb=mix(diffuseColor.rgb*mix(.64,1.,panelUV.y),place,reflection);
       diffuseColor.rgb*=.673+.327*smoothstep(.013,.054,border);
     `)
 }
}
