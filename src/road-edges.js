import * as T from 'three';
import {groundPack} from './campus-visibility.js';
import {sidewalkRise,kerb as section} from './edge-profile.js';
import {kerbRuns} from './kerb-schedule.js';

const sat=t=>Math.min(1,Math.max(0,t));
const ease=t=>t*t*(3-2*t);
const key=(i,j)=>i*1024+j;
const bin=v=>Math.floor(v/4);
const zero={h:0,side:0,run:null};

// Local distance to the actual kerb face, with positive distances in
// the direction of the sidewalk. A miter uses the nearer of both faces.
export function shoulderField(runs){
 const cells=new Map();
 for(const r of runs){
   const {a,b}=r;
   const x0=bin(Math.min(a.x,b.x)-2.5),x1=bin(Math.max(a.x,b.x)+2.5);
   const y0=bin(Math.min(a.y,b.y)-2.5),y1=bin(Math.max(a.y,b.y)+2.5);
   for(let i=x0;i<=x1;i++)for(let j=y0;j<=y1;j++){
     const k=key(i,j),v=cells.get(k);
     if(v)v.push(r);else cells.set(k,[r])
   }
 }
 const sample={h:0,side:0,run:null,t:0};
 return (x,y)=>{
   const list=cells.get(key(bin(x),bin(y)));
   if(!list)return zero;
   let best=6.25,height=0,edge=null,side=0,t=0;
   for(let i=0;i<list.length;i++){
     const item=list[i],{a,b,len}=item;
     const dx=x-a.x,dy=y-a.y;
     const d=dy*a.nx-dx*a.ny;
     const foot=d<0?d:d>len?d-len:0;
     const lateral=dx*a.nx+dy*a.ny;
     const dist=lateral*lateral+foot*foot;
     if(dist>=best)continue;
     best=dist;edge=item;side=lateral;
     t=sat(d/len);height=a.h+(b.h-a.h)*t
   }
   if(!edge)return zero;
   const dist=Math.sqrt(best);
   sample.h=height*(1-ease(sat((dist-.18)/2.32)));
   sample.side=side>=0?dist:-dist;
   sample.run=edge;sample.t=t;
   return sample
 }
}

export function pavingRise(field,x,y){
 const s=field(x,y);
 return s.h&&s.side>=-.002&&!s.run.a.alone?s.h*sidewalkRise:0
}

// One stone course follows the same polygon as the asphalt. Front face,
// two chamfers, crown and back are separate strips with hard normals.
// Both ends of a turn use exactly the same miter vertices.
export function layKerbs(scene,paving){
 const runs=kerbRuns(paving),locate=shoulderField(runs);
 const pos=[],rgb=[],st=[],idx=[];
 const colors=['#847f75','#e2decc','#c6c2b5','#b4b0a5','#7b796e'].map(v=>new T.Color(v));
 for(const {a,b,len,zone} of runs){
   const tone=.973+.026*Math.sin(a.x*21+a.y*5);
   const base=zone==='south'?.036:zone==='west'?.038:.042;
   for(let i=1;i<section.length;i++){
     const k=pos.length/3,c=colors[i-1];
     for(const [end,g] of [[a,0],[b,len]])for(const [shift,y] of [section[i-1],section[i]]){
       pos.push(end.x+shift*end.px,base+(y>0?y*end.h:y),-end.y-shift*end.py);
       st.push(g+Math.sin(a.x*5.1+a.y),shift+y);rgb.push(c.r*tone,c.g*tone,c.b*tone)
     }
     idx.push(k,k+1,k+2,k+1,k+3,k+2)
   }
 }
 const geometry=new T.BufferGeometry();
 geometry.setIndex(idx);
 for(const [name,a,n] of [['position',pos,3],['color',rgb,3],['uv',st,2]])
   geometry.setAttribute(name,new T.Float32BufferAttribute(a,n));
 geometry.computeVertexNormals();
 const stone=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 stone.onBeforeCompile=s=>{
   s.vertexShader='varying vec2 joint;\n'+s.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\njoint=uv;');
   s.fragmentShader='varying vec2 joint;\n'+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     float fw=max(fwidth(joint.x),.0005);
     float cut=abs(fract((joint.x+.41)*1.08)-.5);
     float gap=(1.-smoothstep(.002,.009+fw,cut))*(1.-smoothstep(.02,.09,fw));
     float grain=fract(sin(dot(floor(joint*137.),vec2(31.1,17.1)))*4177.12);
     diffuseColor.rgb*=1.-.54*gap+.119*(grain-.5)*(1.-smoothstep(.002,.019,fw));
   `)
 };
 const mesh=new T.Mesh(geometry,stone);
 mesh.name='Raised pavement edges';mesh.receiveShadow=true;groundPack(mesh);scene.add(mesh);
 return {locate,runs}
}
