import * as T from 'three';
import {windows} from './windows.js';
import {streetGeometry} from './street-mesh.js';
import {fittings,serviceLOD,paneCount} from './frontage-details.js';

// The far skin uses the original projected window pitch. Near the eye
// the glass is recessed behind a profiled sill, seal and frame. A thin
// virtual curtain behind the pane shifts with the observer, without
// turning a closed room into a transparent opening.
function coatedGlass(){
 const m=new T.MeshPhongMaterial({specular:0x677988,shininess:54,emissive:0xffffff,emissiveIntensity:0});
 m.onBeforeCompile=s=>{
   const header='varying vec4 room;varying vec3 toViewer;\n';
   s.vertexShader=header+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     vec3 wpos=(instanceMatrix*vec4(position,1.)).xyz;
     vec3 ray=cameraPosition-wpos;
     vec3 along=normalize(instanceMatrix[0].xyz);
     toViewer=vec3(dot(ray,along),ray.y,dot(ray,instanceMatrix[2].xyz));
     vec3 t=instanceMatrix[3].xyz;
     vec3 rnd=fract(t.zxy*vec3(.1327,.1943,.2295));
     room=vec4(uv,fract(dot(rnd,rnd.yzx+vec3(6.71))),
                fract(dot(rnd,rnd.zxy+vec3(5.37,7.51,4.17))));
   `);
   s.fragmentShader=header+s.fragmentShader
    .replace('#include <color_fragment>',`
     #include <color_fragment>
     vec3 eye=normalize(toViewer);
     vec2 aperture=room.xy;
     vec2 fabric=aperture-.062*eye.xy/max(.27,eye.z);
     float t=room.z<.48?fabric.x:1.-fabric.x;
     float edge=room.w*.434+.051;
     float drape=(1.-smoothstep(edge-.016,edge+.003,t))*smoothstep(.14,.31,room.w);
     float nearPane=1.-smoothstep(12.,46.,length(toViewer));
     float fold=sin(t*119.+room.z*53.)*.117*nearPane;
     vec3 cloth=mix(vec3(.217,.273,.293),vec3(.342,.317,.247),room.z);
     float closed=1.-smoothstep(.12,.19,room.z);
     drape=max(drape,closed*.82);
     float frameDist=min(min(aperture.x,1.-aperture.x),min(aperture.y,1.-aperture.y));
     float shadow=.692+.308*smoothstep(.025,.078,frameDist);
     float skyline=smoothstep(-.095,.515,-eye.y);
     float glint=.03+.27*pow(1.-clamp(eye.z,0.,1.),3.);
     vec3 sky=mix(vec3(.12,.156,.162),vec3(.469,.581,.662),skyline);
     vec3 roomLight=diffuseColor.rgb*mix(.73,1.075,aperture.y);
     roomLight=mix(roomLight,cloth*(.93+fold),.66*drape);
     diffuseColor.rgb=mix(roomLight,sky,glint+.095*skyline)*shadow;
    `)
    .replace('#include <emissivemap_fragment>',`
     #include <emissivemap_fragment>
     totalEmissiveRadiance*=vColor.rgb*shadow*(1.-.43*drape);
    `)
 };
 return m
}

const tones=['#495e64','#3f5260','#62767d','#485b67','#384d58'].map(c=>new T.Color(c));
const lights=['#232a30','#f9ce90','#aec5ca'].map(c=>new T.Color(c));

export function glazing(scene,low){
 const panes=coatedGlass(),trim=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const o=new T.Object3D(),ink=new T.Color();
 const details=fittings(windows);
 const groups=[];
 for(const k of [2,3,4]){
   const list=windows.filter(({style,id})=>style!=='limestone'&&style!=='court'&&style!=='curtain'&&paneCount(style,id)===k);
   if(!list.length)continue;
   const frames=new T.InstancedMesh(streetGeometry('sash'+k),trim,list.length);
   const glass=new T.InstancedMesh(new T.PlaneGeometry(1,1).translate(0,0,.068),panes,list.length);
   frames.name='Elevation · sash'+k;glass.name='Elevation · glass'+k;
   glass.setColorAt(0,ink);glass.instanceColor.setUsage(T.DynamicDrawUsage);
   for(const m of [frames,glass]){
     m.count=0;m.instanceMatrix.setUsage(T.DynamicDrawUsage);
     m.receiveShadow=true;m.frustumCulled=false;scene.add(m)
   }
   const bays=list.map(({center:[x,y],az,w,h,y:level})=>{
     o.position.set(x,level,-y);o.rotation.set(0,az,0);o.scale.set(w,h,1);o.updateMatrix();
     const seed=Math.abs(Math.round(35*x+29*y+67*level));
     return {x,z:-y,y:level,dx:Math.sin(az),dz:Math.cos(az),matrix:o.matrix.clone(),
       tint:tones[seed%5],light:lights[seed%3===1?1:seed%7===2?2:0]}
   });
   groups.push({bays,frames,glass})
 }
 const last=new T.Vector3(1e4,0,0);
 let night=0,hardware;
 function dirty(attribute,n){
   attribute.clearUpdateRanges();attribute.addUpdateRange(0,n*attribute.itemSize);
   attribute.needsUpdate=true
 }
 function update(camera){
   if(camera.position.distanceToSquared(last)<3.61)return;
   last.copy(camera.position);
   // Hand-placed equipment is registered by each district during setup.
   hardware??=serviceLOD(scene,low,details);
   hardware(last);
   const d=(low?55:89)**2;
   for(const {bays,frames,glass} of groups){
     let n=0;
     for(const b of bays){
       const x=last.x-b.x,z=last.z-b.z;
       if(x*x+z*z+(b.y-last.y)**2>d||x*b.dx+z*b.dz< -2.6)continue;
       frames.setMatrixAt(n,b.matrix);glass.setMatrixAt(n,b.matrix);
       glass.setColorAt(n,ink.copy(b.tint).lerp(b.light,night));n++
     }
     for(const m of [frames,glass]){
       m.count=n;m.visible=n>0;
       if(n)dirty(m.instanceMatrix,n)
     }
     if(n)dirty(glass.instanceColor,n)
   }
 }
 return {fittings:details,update,light(v){night=v;panes.emissiveIntensity=v*.86;last.set(1e4,0,0)}}
}
