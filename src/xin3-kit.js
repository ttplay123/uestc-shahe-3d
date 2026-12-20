import * as T from 'three';
import {rooms} from './xin3-plan.js';

// Static room numbers, service signs and safety notices share one atlas.
// No names, access-control images or other personal details from photographs.
export function dormAtlas(){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=1536;
 const c=canvas.getContext('2d'),tiles=new Map();
 const face='"Microsoft YaHei","PingFang SC",sans-serif',navy='#19364c',pale='#faf7ec';
 const fill=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 function type(s,x,y,size,ink,width,bold=true){
   c.font=(bold?'bold ':'')+size+'px '+face;c.fillStyle=ink;
   c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,width)
 }
 function tile(id,x,y,w,h,paint){
   tiles.set(id,[x+2,y+2,w-4,h-4]);c.save();c.translate(x,y);
   c.beginPath();c.rect(0,0,w,h);c.clip();paint(w,h);c.restore()
 }
 let i=0;
 for(const storey of rooms)for(const r of storey){
   const col=i%16,row=Math.floor(i/16);
   tile(r.no,col*96,row*48,96,48,()=>type(r.no,48,25,39,'#171c1c',88));
   i++
 }
 function plate(id,text,x,y,w,h,bg,ink,size){
   tile(id,x,y,w,h,()=>{
     if(bg)fill(0,0,w,h,bg);
     type(text,w/2,h*.524,size,ink,w*.91)
   })
 }
 for(let n=1;n<=6;n++){
   tile('floor'+n,(n-1)%3*512,n<=3?730:818,512,84,()=>{
     fill(0,0,512,84,navy);
     type(n+'F',63,44,65,pale,103);
     fill(124,5,2,74,'#ccc9b9');
     type('温  馨  提  示',314,21,24,pale,284);
     type('请尽量保持楼道安静',314,59,30,pale,347)
   })
 }
 plate('exit','← 安全出口',0,910,250,78,'#0b3029','#60ff93',44);
 plate('exitR','安全出口 →',252,910,250,78,'#0b3029','#60ff93',44);
 plate('exitD','↓ 安全出口',504,910,250,78,'#0b3029','#60ff93',44);
 plate('step','小 心 台 阶',756,910,229,78,'#f8f8e3','#283d2f',41);
 plate('access','消防通道',989,910,259,78,'#822c22','#faf5db',42);
 plate('quiet','清净',1252,910,169,78,null,'#ffe8b6',60);
 plate('third','欣 3',1425,910,110,78,navy,pale,42);
 for(const [j,s] of ['洗漱间','淋浴室','卫生间','值班室','值班员','配电房','保洁员','公共浴室'].entries())
   plate(s,s,j*192,994,191,68,navy,'#e4edef',39);
 tile('plan',0,1068,686,425,()=>{
   const red='#a83d22',deep='#791f13',rule='#da8061';
   fill(0,0,686,425,'#fcf7f2');fill(0,114,686,311,red);
   for(const [x,y,w,col] of [[424,71,94,'#a1adc3'],[614,-23,289,'#e5d0d3']]){
     c.beginPath();c.moveTo(x-w/2,114);c.lineTo(x,y);c.lineTo(x+w/2,114);
     c.fillStyle=col;c.fill()
   }
   type('欣3',93,64,78,'#171318',105);type('UESTC',191,29,23,'#231c1d',62);
   type('University of Electronic',283,23,10,'#231c1d',115);
   type('Science and Technology of China',294,35,11,'#231c1d',137);
   type('应急通道示意图',270,64,29,'#231c1d',224);
   type('Fire Evacuation Plans',266,94,19,'#231c1d',212,false);
   const dx=29.49,X=i=>19+dx*i,mid=i=>X(i+.5);
   const vertical=(s,x,y,size,col)=>[...s].forEach((ch,j)=>type(ch,x,y+size*(j-(s.length-1)/2),size,col,dx-2,false));
   const cell=(j,y,r)=>{
     fill(X(j),y,1,65,rule);
     if(r.use)vertical(r.use,mid(j),y+24,14,pale);
     type(r.no,mid(j),y+(r.use?55:33),13,pale,26,false)
   };
   rooms[0].filter(r=>r.wall==='back').forEach((r,j)=>cell(3+j,128,r));
   rooms[0].filter(r=>r.wall==='front').forEach((r,j)=>cell(2+j+Number(j>=9),236,r));
   for(const j of [0,19]){
     const rev=j===19?2:0;
     vertical('洗漱间',mid(j+rev),161,15,pale);
     vertical('浴室',mid(j+1),161,16,pale);
     const u=X(j+2-rev);
     for(let k=0;k<9;k++)fill(u,129+k*7.81,dx,1,rule);
     fill(u+dx/2,128,1,65,rule);
     vertical('厕所',mid(j?21:0),268,15,pale)
   }
   fill(X(0),193,22*dx,43,pale);fill(X(1),236,dx,166,pale);fill(X(11),236,dx,65,pale);
   vertical('通道',mid(1),326,14,deep);vertical('大厅',mid(11),273,16,deep);
   rooms[0].filter(r=>r.wall==='wing').forEach((r,j)=>type(r.no,mid(0),311+20*j,14,pale,27,false));
   type('⬆ 消防通道',143,215,21,deep,126);type('消防通道 ⬆',544,215,21,deep,126);
   type('⬇',mid(11),235,42,deep,39);type('➜',mid(1),360,23,deep,26);
   type('场景复原示意，请以现场指引为准。',532,387,13,pale,250,false)
 });
 tile('red',694,1068,232,303,()=>{
   fill(0,0,232,303,'#aa3328');fill(11,12,210,278,pale);fill(15,17,202,269,'#aa3328');
   type('⇆',116,89,100,pale,151);type('消防通道',116,189,39,pale,191);type('保持通畅',116,242,39,pale,191)
 });
 tile('rules',932,1068,252,342,()=>{
   fill(0,0,252,342,'#f9f6e8');fill(0,0,252,54,'#284969');
   type('文明公约',126,28,30,pale,220);
   for(let j=0;j<14;j++)fill(19,76+17*j,j%4===3?137:212,5,j%4===0?'#87413a':'#65767c')
 });
 tile('fire',1188,1068,158,225,()=>{
   fill(0,0,158,225,'#a73227');type('灭火器',79,83,36,pale,136);type('119',79,149,44,pale,133)
 });
 tile('notice',1353,1068,182,98,()=>{
   fill(0,0,182,98,'#274970');fill(6,6,170,86,'#eceee2');
   type('欣苑学生公寓',91,37,20,navy,151);type('欣 3',91,67,22,navy,143)
 });
 plate('tap','小心烫伤',1353,1172,182,64,'#f6d143','#4b3326',32);
 plate('flush','请随手冲水',1188,1300,348,81,navy,pale,43);
 plate('emergency','紧急出口',690,1419,284,78,'#145d47','#fef9e5',45);
 plate('control','  00:30   ◉  ▣  ◌',976,1419,321,77,'#243848','#b6e3df',37);
 plate('dry','注意防滑',1301,1419,232,77,'#f2cf49','#423623',38);
 plate('head','小心碰头',1353,1241,182,51,'#eff1e6','#343832',34);
 const map=new T.CanvasTexture(canvas);
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return {tiles,material:new T.MeshBasicMaterial({map,alphaTest:.38})}
}

// A small set of physical finishes. The stairwell and corridors stay lit at
// night without a real-time light per fitting. Surface effects use metres in
// the local frame so grooves, tiles and reflected fittings stay in register.
export const F={plain:0,wall:1,porcelain:2,tile:3,wet:4,lid:5,metal:6,stone:7,wood:8,
 lamp:9,privacy:10,concrete:11,shade:12,stucco:13,ceramic:14,fabric:15,plaster:16};
export function roomMaterial(light){
 const m=new T.MeshBasicMaterial();
 const bytes=new Uint8Array(128*128);
 let seed=417;for(let j=0;j<bytes.length;j++){seed=seed*16807%2147483647;bytes[j]=seed%256}
 const tex=new T.DataTexture(bytes,128,128,T.RedFormat);
 tex.generateMipmaps=true;tex.needsUpdate=true;
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
 m.onBeforeCompile=shader=>{
   shader.uniforms.grainTex={value:tex};shader.uniforms.late=light;
   const vary='varying vec3 pt,nn,look; varying float styleId;\n';
   shader.vertexShader='attribute float surfaceId;\n'+vary+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      styleId=surfaceId;
      pt=(instanceMatrix*vec4(position,1.)).xyz;
      nn=normalize(mat3(instanceMatrix)*normal);
      look=(cameraPosition-(modelMatrix*vec4(pt,1.)).xyz)*mat3(modelMatrix);
   `);
   shader.fragmentShader='uniform sampler2D grainTex;uniform float late;\n'+vary+`
     float joint(vec2 a,float gap){
       vec2 fw=max(fwidth(a),vec2(.0001)),delta=abs(fract(a+.5)-.5);
       vec2 ink=1.-smoothstep(vec2(.0),fw+gap,delta);
       return max(ink.x*min(1.,gap*1.7/fw.x),ink.y*min(1.,gap*1.7/fw.y));
     }
     float gaussian(float v){return exp(-v*v);}
   `+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 n=normalize(nn),dir=normalize(look);
    vec2 a=abs(n.y)>.52?pt.xz:vec2(abs(n.z)>.61?pt.x:pt.z,pt.y);
    float fine=texture2D(grainTex,a*.684).r-.5;
    float coarse=texture2D(grainTex,a*.169).r-.5;
    float g=dot(dir,n);
    float fres=pow(1.-clamp(g,0.,1.),3.);
    float wallDist=abs(pt.z+5.98);
    bool inWing=pt.x< -30.93&&pt.z> -4.99;
    float lateral=inWing?abs(pt.x+32.25):wallDist;
    float along=inWing?pt.z:pt.x;
    float cLight=.5+.5*cos(along*1.745329);
    float bright=.5+.5*cos((along+(inWing?1.8:0.))*.872665);
    // Alternating lamps and reflected daylight. Anchor all gradients to
    // the building, never to camera position or elapsed time.
    float toEnd=min(pt.x+37.96,29.17-pt.x);
    float landingLight=min(abs(pt.x+29.89),abs(pt.x-21.1));
    float skylight=(1.-.95*late)*clamp((inWing?.52:0.)+.56*gaussian(toEnd*.39)+.373*gaussian(pt.x*.35),0.,.66);
    float lamps=(.31+.67*bright*bright+.11*cLight+skylight)*(1.-.18*late);
    float wetLight=.727+.229*cos((pt.z+8.12)*3.07);
    bool washZone=toEnd<6.36&&pt.z< -7.047||toEnd<3.94&&pt.z> -4.91&&pt.z<0.;
    float light=.754+.16*n.y+.046*n.x+.051*n.z;
    light*=.72+.28*smoothstep(-.06,.52,pt.y);
    light*=.982+.036*coarse+.053*fine;
    vec3 reflection=vec3(0.);
    int kind=int(styleId+.5);
    if(kind==1){
      float h=clamp(pt.y/2.66,0.,1.);
      light=(.56+.27*h+.058*n.z+.042*n.x+.09*cLight)*(.63+.37*smoothstep(.03,.65,pt.y));
      light*=1.-.34*smoothstep(2.23,2.68,pt.y);
      light+=.146*gaussian((pt.y-2.254)*6.4);
      light+=.044*fine+.042*coarse;
      light*=.19+.824*lamps;
      light*=1.-.42*smoothstep(1.055,1.286,lateral);
      reflection+=vec3(.036,.064,.097)*pow(bright,3.)*gaussian((pt.y-1.91)*1.4);
    }else if(kind==2||kind==4){
      bool wet=kind==4;
      vec2 tiled=(a+(inWing?vec2(32.25,0.):vec2(0.,5.98)))/(wet?.317:.61);
      float edge=wet?min(abs(pt.z+11.86),abs(pt.z+.09)):abs(1.062-lateral);
      float shade=mix(.63,1.,smoothstep(.03,.48,edge));
      if(wet){
        float u=min(pt.x+37.96,29.17-pt.x);
        float contact=pt.z> -4.92?min(abs(u-2.55),abs(u-.83)):
          (u>3.3?min(abs(u-3.3),abs(u-4.75)):min(abs(u-.74),abs(u-2.55)));
        shade*=.79+.21*smoothstep(.02,.43,contact);
      }
      light=(.80+.10*cLight+.058*coarse+.056*fine)*shade;
      light*=wet?.54+.41*wetLight:.265+.68*lamps;
      light*=1.-.57*joint(tiled,.0085);
      // Mirror the luminous ceiling grid in the polished ceramic tiles.
      vec2 q=pt.xz-dir.xz*(2.63/max(.08,dir.y));
      float crossLight=inWing?q.x+32.25:q.y+5.98;
      float ax=inWing?q.y:q.x;
      float spec=gaussian(crossLight*2.49)*pow(max(0.,cos(ax*1.745329)),4.);
      if(wet)spec=pow(max(0.,cos((q.y+8.02)*3.14)),5.)*.56;
      reflection=vec3(.184,.202,.224)*(spec+.174*fres);
      if(!wet)reflection+=vec3(.096,.134,.162)*fres*gaussian(lateral*1.29);
    }else if(kind==3){
      light=(.67+.19*clamp(pt.y*.48,0.,1.)+.067*n.z+.057*n.x+.04*coarse)*(1.-.35*joint(a/vec2(.604,.317),.007));
      light*=.603+.397*smoothstep(.0,.41,pt.y);
      light*=.632+.356*wetLight;
      vec3 rv=reflect(-dir,n);
      reflection=vec3(.089*fres+.025*pow(1.-abs(n.y),3.)+.062*gaussian((rv.y-.535)*12.));
    }else if(kind==5){
      vec2 q=(a+(inWing?vec2(32.55,.3):vec2(.3,6.28)))/.6;
      light=(.524+.246*cLight+.03*fine)*(1.-.67*joint(q,.012));
      light*=.92+.08*smoothstep(.0,.54,abs(1.06-lateral));
      light*=washZone?.68+.31*wetLight:.16+.786*lamps;
      reflection+=vec3(.012,.202,.062)*gaussian(landingLight*1.82)*gaussian(wallDist*2.23);
    }else if(kind==6){
      vec3 r=reflect(-dir,n);
      light=.64+.27*n.y+.14*r.x+.155*sin(7.*r.y)+.057*fine;
      reflection=vec3(.078,.087,.092)*(.32+fres+2.*gaussian(6.*(r.y-.7)));
    }else if(kind==7){
      float sand=texture2D(grainTex,a*1.87).r-.5;
      light=(.65+.25*n.y)*max(.25,1.+fine*.75+coarse*.36+sand*1.098);
      if(!washZone)light*=.19+.67*lamps;
      reflection=vec3(.045*fres);
    }else if(kind==8){
      float boards=texture2D(grainTex,a*vec2(.654,.033)).r-.5;
      light=(.596+.14*n.x+.11*pt.y)*(.98+.17*fine+.29*boards+.063*cos(a.x*160.+5.*boards));
      light*=.64+.36*smoothstep(.06,.93,pt.y);
    }else if(kind==9){
      light=1.;
    }else if(kind==10){
      light=(.88+.05*n.z+.08*fine+.1*coarse)*(1.-.64*late);
      reflection=vec3(.09,.106,.12)*(.6+fres);
    }else if(kind==11||kind==13){
      light=(.733+.19*n.y+.06*n.z+.09*n.x)*(1.+.19*fine+.084*coarse);
      if(kind==13)light*=1.-.77*late;
    }else if(kind==12){
      light=.62;
    }else if(kind==14){
      light=(.67+.28*n.y+.035*fine)*(1.-.38*joint(a/.608,.006));
      light*=.68+.256*bright+.15*skylight;
      if(landingLight<1.67)light*=.49+.51*smoothstep(.04,.35,1.67-landingLight);
      reflection=vec3(.084*fres);
    }else if(kind==15){
      light=.79+.17*n.x+.13*n.z+.044*coarse;
    }else if(kind==16){
      light=.682+.091*n.x+.09*n.z+.162*n.y+.051*coarse+.052*fine;
      light*=(.645+.355*smoothstep(0.,.7,abs(pt.z+11.855)))*(.86-.14*late+.13*skylight);
      light*=.724+.276*smoothstep(.14,.78,abs(pt.z+8.6));
    }
    if(kind==6&&!washZone&&wallDist<1.41)light*=.31+.621*lamps;
    diffuseColor.rgb=diffuseColor.rgb*max(light,.055)+reflection;
   `)
 };
 return m
}

// Instances share buffers for all of the fittings in one visibility group.
// Each floor and each end can be culled separately. All positions are (x,v,y).
export const dormRenderLayer=3;
export function makeKit(low){
 const night={value:0},paint=roomMaterial(night);
 const units={box:new T.BoxGeometry(),round:new T.CylinderGeometry(.5,.5,1,low?10:16),
    ring:new T.TorusGeometry(.5,.047,low?5:7,low?18:26),glass:new T.BoxGeometry(),shade:new T.PlaneGeometry()};
 const glass=new T.MeshBasicMaterial({color:0x91b9c4,transparent:true,opacity:.21,depthWrite:false});
 const occlusion=new T.MeshBasicMaterial({color:0x2b2520,transparent:true,opacity:.54,depthWrite:false});
 occlusion.defines={USE_UV:''};
 occlusion.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec2 fade=1.-smoothstep(vec2(.26),vec2(.498),abs(vUv-.5));
     diffuseColor.a*=fade.x*fade.y;
   `)
 };
 const axis=new T.Vector3(0,1,0),temp=new T.Object3D(),rgb=new T.Color(),up=new T.Vector3();
 let atlas;
 function batch(parent,name){
   const group=new T.Group();group.name=name;parent.add(group);
   const lists={},pos=[],uv=[],ids=[];
   function add(key,color,type){
     const list=lists[key]??={matrix:[],tint:[],kind:[]};
     temp.updateMatrix();
     list.matrix.push(...temp.matrix.elements);list.tint.push(...rgb.set(color).toArray());list.kind.push(type)
   }
   function box(x,v,y,w,h,t,c,type=0,az=0,pitch=0,lean=0){
     if(w<=0||h<=0||t<=0)return;
     temp.position.set(x,y,v);temp.scale.set(w,h,t);
     temp.rotation.set(pitch,az,lean,'YXZ');
     add(type==='glass'?'glass':'box',c,type==='glass'?0:type)
   }
   function rod(a,b,d,c,type=F.metal,square=false){
     up.set(b[0]-a[0],b[2]-a[2],b[1]-a[1]);
     temp.position.set((a[0]+b[0])/2,(a[2]+b[2])/2,(a[1]+b[1])/2);
     temp.scale.set(d,up.length(),d);temp.quaternion.setFromUnitVectors(axis,up.normalize());
     add(square?'box':'round',c,type)
   }
   function hoop(x,v,y,d,c,az=0,type=F.metal){
     temp.position.set(x,y,v);temp.scale.setScalar(d);
     temp.rotation.set(0,az,0);add('ring',c,type)
   }
   // A soft contact patch also works on low-end devices without shadow maps.
   function shade(x,v,w,t,y=.006){
     temp.position.set(x,y,v);temp.scale.set(w,t,1);
     temp.rotation.set(-Math.PI/2,0,0);
     add('shade','#ffffff',F.shade)
   }
   function panel(id,x,v,y,w,h,az=0){
     atlas??=dormAtlas();
     const item=atlas.tiles.get(id);
     if(!item)throw Error('Missing Xin 3 sign: '+id);
     const [u,t,a,b]=item;
     const i=pos.length/3,dx=Math.cos(az)*w/2,dv=-Math.sin(az)*w/2;
     for(const [s,k] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
       pos.push(x+s*dx,y+k*h/2,v+s*dv);
       uv.push((u+(s>0?a:0))/1536,1-(t+(k<0?b:0))/1536)
     }
     ids.push(i,i+1,i+2,i,i+2,i+3)
   }
   // Only the instance matrices of a moving panel change. Each wet room
   // keeps one box, rod and ring batch regardless of how many doors open.
   function movable(build){
     const offsets=Object.fromEntries(Object.entries(lists).map(([k,l])=>[k,l.kind.length]));
     build();
     const parts=[];
     const origin=new T.Matrix4(),result=new T.Matrix4(),matrix=new T.Matrix4();
     for(const [key,l] of Object.entries(lists)){
       const start=offsets[key]||0,end=l.kind.length;
       if(start===end)continue;
       l.moving=true;
       parts.push({l,start,end})
     }
     return (x,z,angle,scale=1)=>{
       matrix.makeRotationY(angle);
       matrix.elements[8]*=scale;matrix.elements[10]*=scale;
       matrix.setPosition(x,0,z);
       for(const {l,start,end} of parts){
         for(let i=start;i<end;i++){
           origin.fromArray(l.matrix,i*16);
           l.object.setMatrixAt(i,result.multiplyMatrices(matrix,origin))
         }
         l.object.instanceMatrix.needsUpdate=true
       }
     }
   }
   function finish(){
     for(const [key,l] of Object.entries(lists)){
       const base=units[key],geo=new T.BufferGeometry();
       geo.setIndex(base.index);
       for(const [key,attribute] of Object.entries(base.attributes))geo.setAttribute(key,attribute);
       geo.setAttribute('surfaceId',new T.InstancedBufferAttribute(new Float32Array(l.kind),1));
       const obj=new T.InstancedMesh(geo,key==='glass'?glass:key==='shade'?occlusion:paint,l.kind.length);
       obj.instanceMatrix.array.set(l.matrix);
       obj.instanceColor=new T.InstancedBufferAttribute(new Float32Array(l.tint),3);
       if(l.moving){
         l.object=obj;obj.instanceMatrix.setUsage(T.DynamicDrawUsage);
         obj.frustumCulled=false
       }else obj.computeBoundingSphere();
       group.add(obj)
     }
     if(ids.length){
       const g=new T.BufferGeometry();
       g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
       g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ids);
       group.add(new T.Mesh(g,atlas.material))
     }
     group.traverse(o=>o.layers.enable(dormRenderLayer));
     return group
   }
   return {box,rod,hoop,panel,shade,movable,finish,low}
 }
 return {batch,night,low}
}
