import * as T from 'three';
import {viewMaterial} from './view-material.js';
import {libraryLightmap} from './library-lightmap.js';
import {random} from './library-kit.js';

const styles=['','metal','wood','tile','lamp','stone','plank','skin','floor','walkway','mat','drape','pane','shell','slat','strip','bark','lawn','leaf','frost','mirror','wall','paper','glass'];
export const finishId=m=>Math.max(0,styles.indexOf(m));
// One repeating patch of punched steel. A mip chain preserves the
// average opening area as the small holes become subpixel on a phone.
// Only a single face is drawn from either direction, without alpha test.
export function punchedSteel({columns,rows,holes,radius}){
 const side=256,pitch=side/holes,texels=new Uint8Array(side*side*4);
 for(let y=0;y<side;y++)for(let x=0;x<side;x++){
   const i=4*(x+y*side),u=(x+.5)/pitch,v=(y+.5)/pitch;
   const du=u-Math.floor(u),dv=v-Math.floor(v);
   const d=Math.min(Math.hypot(du-.5,dv-.5),Math.hypot(Math.min(du,1-du),Math.min(dv,1-dv)));
   texels[i]=texels[i+1]=texels[i+2]=255;
   texels[i+3]=Math.round(255*T.MathUtils.clamp((d-radius)*pitch,0,1))
 }
 const map=new T.DataTexture(texels,side,side);
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(columns,rows);
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;
 map.magFilter=T.LinearFilter;map.anisotropy=4;map.needsUpdate=true;
 const mat=new T.MeshLambertMaterial({map,side:T.DoubleSide,transparent:true,depthWrite:false});
 mat.forceSinglePass=true;
 return mat
}
let sharedGrain;
export function noise(){
 if(sharedGrain)return sharedGrain;
 const n=256,bytes=new Uint8Array(n*n*4),r=random(55473);
 const field=Array.from({length:n*n},()=>r());
 const fade=t=>t*t*(3-2*t);
 function sample(a,b,w){
   const x=Math.floor(a),y=Math.floor(b),s=fade(a-x),t=fade(b-y);
   const at=(x,y)=>field[(x&(w-1))+n*(y&(w-1))];
   return (at(x,y)*(1-s)+at(x+1,y)*s)*(1-t)+(at(x,y+1)*(1-s)+at(x+1,y+1)*s)*t
 }
 for(let i=0;i<n*n;i++){
   const x=i%n,y=i>>8;
   const a=sample(x/64,y/64,4),b=sample(x/32,y/32,8),c=sample(x/16,y/16,16),d=sample(x/4,y/4,64);
   const vein=a*.43+b*.28+c*.146+d*.088+.056*field[i];
   const v=Math.abs(vein-.531);
   bytes[i*4]=255*field[i];
   bytes[i*4+1]=255*vein;
   bytes[i*4+2]=Math.round(255*(.4+.28*d+.19*field[i]+(d<.182?-.274:field[i]>.846?.109:0)));
   bytes[i*4+3]=Math.floor(255*(.6*Math.exp(-v*39)+.25*Math.exp(-v*143)+.15*c))
 }
 const tex=new T.DataTexture(bytes,n,n,T.RGBAFormat);
 tex.generateMipmaps=true;tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
 tex.needsUpdate=true;return sharedGrain=tex
}
const vs=`
 attribute float finish;
 varying vec3 p,nn,look,tint;
 varying float style;
 void main(){
   vec4 point=vec4(position,1.);
   vec3 n=normal;
   tint=vec3(1.);
   #ifdef USE_COLOR
    tint=color;
   #endif
   #ifdef USE_INSTANCING
    point=instanceMatrix*point;
    mat3 m=mat3(instanceMatrix);
    n/=max(vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])),vec3(1e-9));
    n=m*n;
   #endif
   #ifdef USE_INSTANCING_COLOR
    tint*=instanceColor;
   #endif
   style=finish;
   nn=normalize(n);p=point.xyz;
   vec4 world=modelMatrix*point;
   look=(cameraPosition-world.xyz)*mat3(modelMatrix);
   gl_Position=projectionMatrix*viewMatrix*world;
 }`;
const fs=`
 varying vec3 p,nn,look,tint;
 varying float style;
 uniform float night;
 uniform sampler2D grain;
 uniform sampler2D shadowPlan;
 float line(float d,float size){
   float fw=max(.0001,fwidth(d)),q=abs(fract(d+.5)-.5);
   return (1.-smoothstep(0.,size+fw,q))*min(1.,size*1.6/fw);
 }
 float grid(vec2 q,float thick){return max(line(q.x,thick),line(q.y,thick));}
 float sq(float x){return x*x;}
 float spot(vec2 v){return exp(-dot(v,v));}
 float glow(float a){return exp(-a*a);}
 void main(){
   vec3 normal=normalize(nn),v=normalize(look);
   #ifdef DOUBLE_SIDED
     if(!gl_FrontFacing)normal*=-1.;
   #endif
   vec3 an=abs(normal);
   vec2 q=an.y>.62?p.xz:vec2(an.x>.76?p.z:p.x,p.y);
   float dist=length(look),nv=clamp(dot(normal,v),0.,1.);
   float level=mod(p.y-.949,4.14);
   float seam=min(level,4.14-level);
   float e=clamp(.82+.215*normal.y+.076*normal.x-.068*normal.z,.58,1.13);
   vec3 c=tint;
   float h=style,shine=.022,gloss=13.,emit=0.,reflectance=0.;
   float scale=1.,outdoor=0.;
   vec4 g=texture2D(grain,q*.327+.017),f=texture2D(grain,q*1.568);
   float soft=g.g-.5,grainy=f.r-.5;
   float ambient=.939+.052*cos(p.x*1.16+.453)*cos(p.z*1.31);
   ambient+=.054*glow((an.y-.14)*3.)*glow((level-2.64)*.91);
   float skin=1.-smoothstep(.275,.5,abs(h-7.));
   float indoor=1.-skin;
   ambient-=.073*glow(seam*5.16)*float(an.y<.53)*indoor;
   vec3 sky=vec3(.783,.855,.914);
   #ifdef CLEAR_PANE
     float glint=pow(1.-nv,3.3);
     float s=.039+.036*g.g;
     vec3 reflection=reflect(-v,normal);
     float building=step(-.029,reflection.y)*(1.-smoothstep(.08,.6,reflection.y));
     c=mix(c,sky,.19+.32*reflection.y);
     c*=(.937-.491*night)*(1.-building*(.115+.071*cos(reflection.x*58.3)));
     c+=glint*.18;
     gl_FragColor=vec4(c,min(.65,.106+s+glint*.275+.058*smoothstep(28.,78.,dist)));
   #else
   if(h<.5){
     scale+=soft*.018+grainy*.021;
   }else if(h<1.5){
     e=.735+normal.y*.203+.082*normal.x-.052*normal.z;
     scale+=.12*glow((v.y+.13)*8.)+.189*glow((v.x+.28)*9.);
     shine=.31;gloss=36.;reflectance=.105;
   }else if(h<2.5){
     vec2 a=an.y>.5?q.yx:q;
     float n=texture2D(grain,vec2(a.x*1.52,a.y*.166)).g;
     scale+=.34*(n-.5)+grainy*.076+.026*sin(126.*a.x+20.*n)/(1.+fwidth(a.x)*97.);
     shine=.135;gloss=26.;
   }else if(h<3.5){
     // Pale, angled veins in the polished grey washroom tile. Filter
     // the narrow streaks before they become subpixel during a turn.
     vec2 veinAxis=vec2(q.x*.219+q.y*.142,q.x*.56-q.y*.692);
     vec4 marble=texture2D(grain,veinAxis+soft*.126);
     float slope=fwidth(marble.g);
     float vein=glow((marble.g-.584)/(.012+.39*slope))*(1.-smoothstep(.015,.127,slope));
     scale+=soft*.326+.223*(marble.g-.5)+.133*vein+.142*marble.a+grainy*.026;
     scale-=.35*grid(q/vec2(.62,.6),.005);
     reflectance=.145;shine=.181;gloss=36.;
   }else if(h<4.5){
     emit=1.;e=1.69;ambient=1.;
   }else if(h<5.5){
     // P56–64. Closely spaced gold and pale veins run diagonally across
     // the polished stone. Band-limit the thin veins at grazing angles.
     vec2 axis=vec2(.087*q.x-.137*q.y,.437*q.x+.286*q.y);
     vec4 s=texture2D(grain,axis+soft*.116);
     vec4 m=texture2D(grain,axis*2.03-vec2(soft,grainy*.044)*.11);
     float field=.67*s.g+.33*m.g;
     float vein=glow((field-.542)/(.0095+fwidth(field)*.342));
     vein*=1.-smoothstep(.009,.191,fwidth(field));
     scale+=.556*(s.g-.584)+.396*soft+.235*grainy+.341*(f.b-.562);
     scale+=.688*s.a+.231*m.a-.308;
     c+=vec3(.177,.119,.076)*(s.a*.594+m.a*.33+vein*.731);
     scale-=.274*grid((q+vec2(.146,.042))/vec2(1.14,.828),.004);
     shine=.131;gloss=68.;reflectance=.348;
   }else if(h<6.5){
     float row=floor(q.y/.195);
     vec2 a=vec2(q.x+sin(row*137.)*.638,q.y);
     scale+=.068*sin(row*23.)+.285*(texture2D(grain,a*vec2(.34,3.07)).g-.5)+.144*grainy;
     scale-=.136*grid(a/vec2(1.698,.195),.008);reflectance=.047;
   }else if(h<7.5){
     scale+=.047*soft+.038*grainy-.593*grid((q+vec2(.173,.234))/vec2(1.128,1.034),.006);
     shine=.113;outdoor=.67;
   }else if(h<8.5){
     scale+=.646*(f.b-.625)+.128*grainy+.079*soft-.276*grid(q/.786,.004);
     shine=.068;reflectance=.034;
   }else if(h<9.5){
     float offset=(p.y<.391&&an.y>.52)?mod(floor(q.y/.479),2.)*.394:0.;
     scale+=.25*soft+.213*grainy+.426*(f.b-.616)-.361*grid((q+vec2(offset,0.))/vec2(.787,.479),.0085);
     outdoor=.45;
   }else if(h<10.5){
     scale+=.11*grainy-.12*line(q.y*48.,.15);
   }else if(h<11.5){
     float a=q.x*36.75+g.g*.8;
     scale+=.312*sin(a)*exp(-.395*fwidth(a))+.104*sin(a*2.+.56)*exp(-.61*fwidth(a))+.082*grainy;
     shine=.009;
   }else if(h<12.5){
     scale+=.141*v.y+.071*soft;
     shine=.12;reflectance=.292;outdoor=.87;
   }else if(h<13.5){
     scale+=soft*.102+.067*grainy;outdoor=.96;
   }else if(h<14.5){
     float slat=p.y<4.89&&p.z>-11.41?q.y:q.x;
     scale=p.y<4.85&&p.z> -11.41?.424+.09*soft:.696+.962*line(slat*5.68,.116)+.11*soft;
   }else if(h<15.5){
     scale-=.123*line(q.x*5.1,.033);
   }else if(h<16.5){
     outdoor=.94;scale+=.174*(g.r-.5)+.262*soft;
   }else if(h<17.5){
     outdoor=.947;scale+=.752*soft+.36*grainy+.173*(g.b-.56);
   }else if(h<18.5){
     outdoor=1.;
     // Small highlight pairs pick out separate leaves. The finer bands
     // fall back to the silhouette as the same tree recedes into the court.
     vec4 leaf=texture2D(grain,(q+vec2(p.x*.13,p.z*.247))*.376);
     scale+=.731*(leaf.b-.599)+.628*soft+.378*grainy+.18*(g.r-.51);
     scale+=.319*smoothstep(.706,.946,leaf.r);
     e=.759+.112*normal.x+.325*normal.y-.063*normal.z;
     shine=.015;
   }else if(h<19.5){
     scale+=.194*(g.g-.5)+.056*grainy;
     reflectance=.118;outdoor=.47;
   }else{
     reflectance=h<20.5?.47:.014;
     scale+=.033*soft+.014*grainy;
   }
   // Broad luminous floor reflections. Do the intersection in the local
   // floor frame, so they move with the observer and taper at grazing angles.
   vec3 ref=reflect(-v,normal);
   vec3 reflected=vec3(0.);
   if(reflectance>.02){
     vec2 uv=p.xz+ref.xz*(3.35-min(level,3.26))/max(.206,ref.y);
     vec2 dd=fract((uv+vec2(1.49,1.41))/vec2(3.107,3.104)+.5)-.5;
     vec2 blur=vec2(.198,.048)+min(fwidth(uv)*.29,vec2(.37));
     float damp=smoothstep(.067,.353,ref.y)*(1.-smoothstep(.163,1.6,length(fwidth(uv))));
     float lamp=spot(dd/blur)*damp;
     reflected=vec3(1.,.95,.861)*lamp*.497*reflectance;
     if(h>4.5&&h<5.5&&normal.y>.92&&p.y<1.01&&p.z> -13.89){
       // Narrow strips are only reflected where actual lights are overhead.
       float strip=(1.-smoothstep(.171,.243,abs(dd.x)))*glow(dd.y/(.019+.6*fwidth(uv.y)));
       float extent=(1.-smoothstep(11.,12.2,-uv.y))*smoothstep(-.7,.82,-uv.y)*(1.-smoothstep(5.71,7.42,abs(uv.x)));
       vec2 pin=fract((uv+vec2(.02,.74))/vec2(2.013,2.612)+.5)-.5;
       float dots=spot(pin/(vec2(.017,.014)+.39*fwidth(uv)));
       reflected+=vec3(.734,.751,.779)*damp*extent*(.67*strip+.576*dots);
       float windows=smoothstep(1.48,4.,uv.y)*step(abs(uv.x),15.5);
       reflected+=vec3(.281,.369,.412)*windows*.49*(.68+.29*cos(uv.x*1.4))*(1.-night);
     }
     reflected+=vec3(.39,.436,.456)*reflectance*(.129+.818*pow(1.-nv,2.8));
   }
   // Respect the floor below, including the lower garden. Soft occlusion
   // falls off on chair legs and along the foot of tall white walls.
   float levelNo=clamp(floor((p.y-.68)/4.14),0.,3.);
   vec2 start=.5*vec2(mod(levelNo,2.),step(2.,levelNo));
   vec2 uvPlan=start+.5*clamp(vec2(p.x,-p.z)/80.+vec2(.5,.2),.001,.999);
   float ao=texture2D(shadowPlan,uvPlan).r;
   float floorHeight=max(.0,levelNo*4.14+.954);
   // Fade through the slab from either side. A continuous facade
   // must never get a dark horizontal stripe at a lightmap tile change.
   float dz=p.y-floorHeight;
   float wall=1.-smoothstep(.39,.93,an.y);
   float vertical=(.295-.237*skin)*smoothstep(-.272,-.004,dz)*(1.-smoothstep(.0,.47,abs(dz)));
   float strength=mix(1.-smoothstep(.005,.734,max(.0,dz)),vertical,wall);
   float court=step(p.y,.881)*step(13.,-p.z);
   strength*=.97-.27*court;
   float baseLight=1.-min(.796,(1.-ao)*1.136)*strength;
   // Pooling from the repeated ceiling strips and cool daylight at windows.
   float dWin=min(abs(abs(p.x)-31.78),abs(p.z+.117));
   float stack=step(11.68,-p.z)*step(21.37,abs(p.x));
   float ramp=glow((level-1.722)*.468);
   float topSoft=1.-smoothstep(.11,.608,abs(level-3.512));
   float wash=.112*topSoft*step(.7,1.-an.y);
   float lampGrid=.039*cos(2.07*p.x+.551)*cos(2.31*p.z);
   float nearPane=exp(-dWin*.724)*(1.-night);
   ambient*=(.997+lampGrid+.077*nearPane+wash-.073*stack)*baseLight;
   c*=mix(vec3(1.),vec3(.941,.986,1.063),nearPane*.77);
   // Window returns have more contrast than room partitions.
   if(h>6.5&&h<7.5&&p.z< -13.88)ambient*=.893+.081*normal.y;
   if(h>4.5&&h<5.5&&an.y>.61)c*=mix(vec3(.886,.913,.937),vec3(1.),.255*ramp);
   if(h>3.5&&h<4.5)ambient=1.;
   vec3 lightDir=normalize(vec3(-.18,.899,.363));
   float lit=pow(max(.0,dot(lightDir,ref)),gloss);
   float rim=pow(1.-nv,3.)*.25;
   float openAir=step(13.91,-p.z)*step(abs(p.x),18.82)+step(45.17,-p.z);
   float day=1.-night*(.071+outdoor*.664+.36*court+.32*skin*min(1.,openAir))*(1.-emit);
   day=max(.141,day);
   vec3 tone=mix(vec3(1.,.981,.958),vec3(1.,1.021,1.069),night*.75);
   c=(c*e*max(.195,scale)*ambient+vec3(shine*(lit+rim))+reflected)*day*tone;
   c=mix(c,vec3(.73,.82,.87)*(1.-night*.896),1.-exp(-sq(dist*.00132)));
   gl_FragColor=vec4(c,1.);
   #endif
   #include <colorspace_fragment>
 }`;

export function finishes(low){
 const shadowPlan={value:libraryLightmap(low)};
 const night={value:0},grain={value:noise()};
 const create=(options,defines={})=>viewMaterial({
   uniforms:{grain,night,shadowPlan},defines,vertexShader:vs,fragmentShader:fs,...options
 });
 const regular=create({}),fittings=create({vertexColors:true,side:T.DoubleSide});
 const glass=create({transparent:true,depthWrite:false},{CLEAR_PANE:1});
 const blob=viewMaterial({
   transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
   vertexShader:`attribute float alpha;varying vec2 q;varying float a;
    void main(){a=alpha;q=uv-.5;
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 q;varying float a;
    void main(){vec2 d=abs(q)*2.;float r=d.x*d.x*d.x*d.x+d.y*d.y*d.y*d.y;
    gl_FragColor=vec4(.089,.068,.054,a*(1.-smoothstep(.0,1.,r)));}`
 });
 return {regular,fittings,glass,blob,night}
}
