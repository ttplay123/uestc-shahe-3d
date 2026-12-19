import * as T from 'three';
import {prng} from './architecture.js';
import {surface} from './xin-ground.js';
import {surfaceSheet} from './gui-surfaces.js';
import {westSurfaces,yellowGrid} from './west-surface-plan.js';
import {west,gateTrees,run,streetLine,streetSections,footpath,gymFace,bollards,forecourtPosts,monument,gatePlan,lampSites,gateBikes} from './west-layout.js';
import {d2,lerpXY} from './places.js';

const white='#e4e0d6',yellow='#e1bc73',green='#30534d',black='#343a3c';
const {at}=west;
function contact(){
 const c=document.createElement('canvas').getContext('2d');
 const w=768;c.canvas.width=c.canvas.height=w;
 c.fillStyle='#fff';c.fillRect(0,0,w,w);c.scale(3,3);c.translate(365,237);
 function shade([x,y],a,len,r,strength){
   c.save();c.translate(x,y);c.rotate(a);c.scale(len,r);
   const fade=c.createRadialGradient(0,0,.03,0,0,1);
   fade.addColorStop(0,'rgba(0,0,0,'+strength+')');
   fade.addColorStop(.56,'rgba(0,0,0,'+(.54*strength)+')');
   fade.addColorStop(1,'rgba(0,0,0,0)');
   c.fillStyle=fade;c.fillRect(-1,-1,2,2);c.restore()
 }
 for(const [x,y,r] of gateTrees){
   shade([x,y],0,1.32*r,r,.48);shade([x,y],0,1.51,1.39,.48)
 }
 for(const [x,z] of bollards)shade(at(x,z),0,.933,.88,.89);
 for(const [x,z] of forecourtPosts)shade(at(x,z),0,.774,.738,.79);
 for(const shape of gatePlan)for(let i=0;i<4;i++){
   const edge=run(shape[i],shape[(i+1)%4]);
   shade(edge.center,edge.az,edge.len*.82,1.44,.49)
 }
 shade(at(51.8,-.3),west.az,36,3.54,.5);
 shade(at(49.4,16.4),west.az+1.46,31,4.46,.41);
 for(const {p,az} of gateBikes)shade(p,az,1.38,.56,.71);
 shade(monument.at(0,1.37),monument.az,monument.len*.86,2.22,.61);
 shade(gymFace.at(0,0),gymFace.az,46,3.14,.49);
 const map=new T.CanvasTexture(c.canvas);map.channel=1;map.userData.origin=[365,237];return map
}
function boxJunction(kit){
 const {scene,draw,posts,segment}=kit,f=draw(west);
 const loop=footpath(yellowGrid);
 // Cut the two families of diagonal lines to the curved, tapering box.
 // Integrating the painted grid analytically avoids coplanar stripes.
 const mat=new T.MeshLambertMaterial({color:yellow,transparent:true,depthWrite:false});
 mat.onBeforeCompile=s=>{
   s.vertexShader='varying vec2 lines;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlines=uv;');
   s.fragmentShader='varying vec2 lines;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 q=lines,delta=fwidth(q);
    vec2 e=abs(fract(q+.5)-.5);
    vec2 fade=1.-smoothstep(vec2(.023)-delta*.5,vec2(.023)+delta*.5,e);
    float wear=.77+.17*fract(sin(dot(floor(q*142.),vec2(1.26,7.362)))*533.7);
    diffuseColor.a*=max(fade.x,fade.y)*wear;
   `)
 };
 const paint=surfaceSheet(scene,loop,.055,mat,p=>{
   const [x,z]=west.local(p);return [(x+z)/3.32,(x-z)/3.32]
 });
 paint.renderOrder=2;
 for(let i=0;i<loop.length;i++)segment(loop[i],loop[(i+1)%loop.length],.058,.122,.014,'#d8b979');
 // Sleeper, grating and round cover. Each has a distinct top surface.
 f(7.59,1.063,.054,9.32,.017,.139,'#393a39');
 f(7.59,1.064,.069,9.32,.016,.029,'#828586');
 for(const x of [2.048,13.15]){
   f(x,1.392,.074,1.88,.081,.369,'#434441');
   for(let i=0;i<24;i++)f(x+(i-11.5)*.077,1.395,.117,.043,.023,.341,'#757977')
 }
 for(const [x,z] of [[-12.44,9.39],[16.96,5.189],[-17.753,9.1]]){
   f(x,z,.051,.788,.047,.788,'#343635',posts);
   f(x,z,.082,.696,.018,.696,'#55514c',posts);
   for(let i=-3;i<=3;i++)f(x,z+i*.079,.093,.572-Math.abs(i)*.061,.008,.026,'#393a37')
 }
 const arrow=footpath([[5.03,-5.4],[5.374,-5.4],[5.374,-3.09],[5.777,-3.14],
   [5.21,-2.12],[4.64,-3.14],[5.03,-3.09]]);
 surfaceSheet(scene,arrow,.058,new T.MeshLambertMaterial({color:white}))
}
function lamps({rod,oval,draw,lights,posts,glowing}){
 const f=draw(west);
 for(const [x,z] of lampSites){
   const y=10.32;
   f(x,z,y/2,.161,y,.161,black,posts);
   f(x,z,.72,.278,1.43,.278,'#53585a',posts);
   f(x,z,y,.282,.359,.282,'#45484b',posts);
   for(let j=0;j<8;j++){
     const a=j*Math.PI/4,dx=Math.cos(a),dz=Math.sin(a);
     rod(west,[x,z,y],[x+dx*.36,z+dz*.36,y+1.18],.039,black);
     rod(west,[x+dx*.36,z+dz*.36,y+1.18],[x+dx*1.194,z+dz*1.194,y+1.931],.047,black);
     const b=a+Math.PI/4;
     rod(west,[x+dx*1.194,z+dz*1.194,y+1.931],[x+Math.cos(b)*1.194,z+Math.sin(b)*1.194,y+1.931],.064,black);
     if(j%2===0){
       oval(west,x+dx*.864,z+dz*.864,y+1.827,.376,.119,.321,'#485055');
       f(x+dx*.864,z+dz*.864,y+1.723,.432,.036,.295,'#fff2dd',glowing)
     }
   }
   lights.push([...at(x,z),y+1.723])
 }
}
function boulevard(kit){
 const {segment,draw,tuft,oval,low,posts}=kit,rand=prng(15174);
 const f=draw(west);
 for(let i=1;i<streetSections.length;i++){
   const [x,a,b,c]=streetSections[i-1],[X,A,B,C]=streetSections[i];
   const first=i===1;
   const p=first?[-38.41,22.85]:[x,a],m=first?[-33.416,34.884]:[x,b],q=first?[-28.43,46.92]:[x,c];
   const end=[[X,A],[X,B],[X,C]];
   const lane=(t,v)=>at(...lerpXY([p,m,q][t],[p,m,q][t+1],v));
   const line=(t,v)=>[lane(t,v),at(...lerpXY(end[t],end[t+1],v))];
   for(const t of [0,1]){
     for(const v of [0,1]){
       const curb=t===v?0:1,delta=curb?.069:.011;
       const [a,b]=line(t,v?1-delta:delta);
       if(curb)segment(a,b,.157,.188,.254,'#9b9d92',kit.stone);
       else{
         // Drop the two outside kerbs across the actual gate driveways.
         const [lo,hi]=t?[73.28,81.38]:[2.86,12.53];
         const x0=west.local(a)[0],x1=west.local(b)[0];
         const edge=x=>lerpXY(a,b,(x-x0)/(x1-x0));
         if(x0<lo)segment(a,edge(Math.min(lo,x1)),.093,.197,.162,'#9b9d92',kit.stone);
         if(x1>hi)segment(edge(Math.max(hi,x0)),b,.093,.197,.162,'#9b9d92',kit.stone)
       }
       const [l,r]=line(t,v?1-delta-.023:delta+.023);
       if(curb||m[0]>23||X<-9)segment(l,r,.052,.104,.014,'#cecfc1')
     }
     for(const s of [1,2]){
       const [a,b]=line(t,.065+s*.29);
       const span=d2(a,b),count=Math.round(span/6.21);
       for(let j=0;j<count;j++)
         segment(lerpXY(a,b,(j+.06)/count),lerpXY(a,b,(j+.566)/count),.054,.134,.014,white)
     }
   }
   const div=run(at(...m),at(X,B)),g=draw(div),len=div.len;
   for(const y of [.358,1.292])g(0,0,y,len,.038,.047,green);
   const n=Math.ceil(len/2.68);
   for(let j=0;j<n;j++){
     const x=len*(j/n-.5);
     g(x,0,.844,.089,1.638,.088,green);
     g(x,0,1.664,.117,.059,.128,'#629181');
     for(let k=0;k<(low?7:14);k++){
       const u=x+len/n*(k+.5)/(low?7:14);
       g(u,0,.86,.021,.997,.023,'#305c4d')
     }
   }
   for(let d=.47;d<len;d+=1.087){
     const u=d-len/2;
     for(const s of [-1,1]){
       const c=rand()>.25?'#40653e':'#6a813e';
       oval(div,u,s*.451,.306,.687,.265,.386,c,kit.shrubs);
       if(d%4<1.6)oval(div,u,s*.372,.648,.438,.517,.384,'#33543a',kit.shrubs);
       for(let j=0;j<(low?2:5);j++)
         oval(div,u+rand()*.75-.41,s*(.62+rand()*.082),.527,.102,.067,.107,['#f6ad35','#ec5280','#ec8546'][i%3],kit.blooms)
     }
   }
 }
 for(const x of [-22.1,8.34,32.66,87.32,114.29]){
   const z=streetLine(x,2);
   f(x,z,2.08,.226,4.13,.22,'#584839',posts);
   for(const s of [-1,1])kit.rod(west,[x,z,1.671],[x+s*1.272,z+.172,3.642],.129,'#5a4637');
   tuft(west,x,z,4.237,1.891,1.593,1.816,'#496038');
   for(let i=0;i<14;i++){
     const a=i*2.32,y=i/13;
     tuft(west,x+Math.cos(a)*(1.41-y*.647),z+Math.sin(a)*(1.11-y*.61),3.673+y*1.785,
       .731,.63,.754,i%2?'#637a39':'#57703a')
   }
 }
}

export function westGround(kit){
 const {scene,segment,tuft}=kit,ao=contact();
 const {asphalt,slabs,plaza,beds,concrete}=westSurfaces;
 surface(scene,asphalt,'asphalt',west,4,ao,.038);
 surface(scene,slabs,'slabs',west,4.8,ao);
 surface(scene,plaza,'plaza',gymFace,4.8,ao);
 surface(scene,concrete,'concrete',west,9,ao);
 const soil=new T.MeshLambertMaterial({color:'#656842'});
 for(const [outer,...holes] of beds){
   surfaceSheet(scene,outer,.057,soil,null,false,holes);
   if(outer.length>9)continue;
   for(let j=0;j<outer.length;j++)segment(outer[j],outer[(j+1)%outer.length],.122,.119,.188,'#a5a08e',kit.stone)
 }
 for(const [x,z,w,d] of [[-8.08,-17.19,3.6,15.7],[-14.09,-5.33,3.08,2.463],[-26.1,4.67,2.51,1.8]]){
   for(let j=-d/2+.24;j<=d/2;j+=.52)for(const s of [-1,1])
     tuft(west,x+s*(w/2-.22),z+j,.263,.344,.274,.421,j%1>.4?'#3f6332':'#516e34')
 }
 for(let i=0;i<18;i++)tuft(gymFace,-12.23+i*.429,22.12,.536,.411,.581,.522,'#375735');
 boxJunction(kit);boulevard(kit);lamps(kit)
}
