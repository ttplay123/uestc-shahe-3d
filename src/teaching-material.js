import * as T from 'three';
import {viewMaterial} from './view-material.js';
import {noise} from './library-material.js';
import {fieldWidth,fieldHeight,fieldScale,fieldOrigin,probeBase,probeStep,probeOffset} from './teaching-atlas.js';
import prints from './art/teaching-print.json' with {type:'json'};

const vertexShader=`
 attribute vec4 dye;
 attribute float finish;
 varying vec3 p,normalLocal,eye,albedo;
 varying vec2 paper;
 varying float style;
 varying vec4 projection;
 uniform mat4 reflectionVP;
 void main(){
   vec4 q=instanceMatrix*vec4(position,1.);
   mat3 basis=mat3(instanceMatrix);
   vec3 scale2=vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]));
   normalLocal=normalize(basis*(normal/max(scale2,vec3(.0000001))));
   vec4 world=modelMatrix*q;
   p=q.xyz;
   eye=(cameraPosition-world.xyz)*mat3(modelMatrix);
   albedo=color*dye.rgb;
   style=finish+dye.a;
   paper=uv;
   projection=reflectionVP*world;
   gl_Position=projectionMatrix*viewMatrix*world;
 }`;
const prefix=`
 varying vec3 p,normalLocal,eye,albedo;
 varying vec2 paper;
 varying float style;
 varying vec4 projection;
 uniform float night;
 float beam(float v){return exp(-v*v);}
 float sat(float v){return clamp(v,0.,1.);}
`;
const transmissive=prefix+`
 void main(){
   if(style>28.){
     vec2 r=(paper-.5)*2.;
     float s=dot(r,r);
     gl_FragColor=vec4(albedo,.39*(1.-smoothstep(.06,1.,s)));
   }else{
     vec3 v=normalize(eye),n=normalize(normalLocal);
     vec3 r=reflect(-v,n);
     float edge=pow(1.-abs(dot(n,v)),3.);
     float trees=smoothstep(-.118,.31,r.y-.061*sin(r.x*18.3)-.031*sin(r.z*16.1));
     float strips=.5+.5*cos(27.*r.x+18.*r.z);
     vec3 c=mix(vec3(.141,.189,.195),vec3(.761,.86,.963),trees);
     c=mix(.78*c+.22*albedo,vec3(.12,.138,.166),night*.89);
     c+=.148*beam((r.y-.31)*21.)*strips+.128*edge;
     float alpha=.138+.352*edge+.09*smoothstep(14.,57.,length(eye));
     if(abs(n.y)>.68)alpha*=.66;
     // At the end windows, keep the lit corridor visible at night.
     // In daylight the exterior face catches the brighter street.
     if(style>23.5&&dot(n,v)>0.){
       alpha=mix(.769+.14*edge,.373+.24*edge,night);
       c=.51*albedo+.117*c+.082*strips*trees;
     }
     gl_FragColor=vec4(c,alpha);
   }
   #include <colorspace_fragment>
 }`;
// P, normals and view rays all live in the rotated building grid. Use
// width-filtered joints (including the grout on the distant walkways).
const [W,H,{vase:[vx,vy,vw,vh]}]=prints;
function uvOffset(id,layer=0){
 const [x,z,u,v]=fieldOrigin({id,layer});
 return 'vec2('+[u-x*fieldScale,v-z*fieldScale].map(n=>n.toFixed(2)).join(',')+')'
}
const fragmentShader=prefix+`
 uniform sampler2D grain,prints,field,reflection,enclosure;
 uniform vec2 plane;
 uniform float reflected;
 float rule(float a,float w){
   float width=max(.0001,fwidth(a)),sep=abs(fract(a+.5)-.5);
   return min(1.,2.*w/width)*(1.-smoothstep(max(0.,w-width*.51),w+width*.61,sep));
 }
 float grout(vec2 q,float w){return max(rule(q.x,w),rule(q.y,w));}
 vec2 address(vec2 xz,bool m,bool b,bool upper){
   vec2 corner=m?${uvOffset('A51')}:b?${uvOffset('A47')}:upper?${uvOffset('A54',32)}:${uvOffset('A54')};
   vec2 coords=(xz*${fieldScale.toFixed(2)}+corner)/vec2(${fieldWidth.toFixed(2)},${fieldHeight.toFixed(2)});
   return coords;
 }
 vec3 ambientAt(vec2 xz,bool m,bool b,bool upper){
   return texture2D(field,address(xz,m,b,upper)).rgb;
 }
 float probe(vec2 uv,float index){
   float tile=floor(index/3.);
   vec2 xy=.5*(uv+vec2(mod(tile,2.),floor(tile*.5)));
   vec3 samples=texture2D(enclosure,xy).rgb;
   float ch=index-tile*3.;
   return ch<.5?samples.r:ch<1.5?samples.g:samples.b;
 }
 float shelter(vec3 pos,bool m,bool b,bool upper){
   float y=pos.y-((upper)?${probeOffset}:0.);
   if(b&&y>4.512)y=4.512-3.56*abs(sin((y-4.512)*.8014));
   vec2 uv=address(pos.xz,m,b,upper);
   float fy=clamp((y-${probeBase})/${probeStep},0.,10.998);
   float i=floor(fy);
   return mix(probe(uv,i),probe(uv,i+1.),fract(fy));
 }
 // Broad natural light at the open court. The high diagonal wing
 // shades the entrance, the opposite end stays open to the sky.
 float daylightCourt(vec3 r){
   float dist=(r.x-r.z-186.827)*.7071;
   float edge=min(189.529-r.x,r.z+28.707);
   float skylight=smoothstep(-2.98,5.7,dist)*smoothstep(-2.2,3.122,edge);
   float sunlit=smoothstep(14.766,15.78,dist+.757*r.y)*smoothstep(-.61,1.042,edge);
   float shade=beam(length((r.xz-vec2(184.33,-23.511))*vec2(.37,.38)));
   return (.647+.374*skylight+.468*sunlit)*(1.-.331*shade);
 }
 void main(){
   if(reflected>.5&&p.y<plane.x+.009)discard;
   vec3 n=normalize(normalLocal),an=abs(n),v=normalize(eye);
   float nv=sat(dot(n,v)),distanceToEye=length(eye),glance=pow(1.-nv,3.);
   vec3 ref=reflect(-v,n);
   vec2 q=an.y>.6?p.xz:vec2(an.x>.71?p.z:p.x,p.y);
   int id=int(floor(style+.35));
   bool isMain=p.x<125.,second=!isMain&&p.z<24.,hall=!isMain&&!second,upper=hall&&p.y>5.47;
   float nextStorey=hall?smoothstep(4.763,6.213,p.y):0.;
   float zBase=isMain?.9:second?.326:1.16+4.56*nextStorey;
   if(isMain&&((abs(p.x)>103.782)||(abs(p.x)>49.&&p.z< -12.71&&abs(p.x)<66.)))zBase=.42;
   if(second&&p.x>164.&&p.z< -4.1)zBase=.086;
   float rel=p.y-zBase;
   float floorLevel=step(.934,n.y);
   vec3 ambient=ambientAt(p.xz,isMain,second,upper);
   vec3 probePosition=p+n*vec3(.337,.423,.337);
   float occlusion=shelter(probePosition,isMain,second,upper);
   bool between=nextStorey>.00001&&nextStorey<.99999;
   if(between){
     float t=upper?1.-nextStorey:nextStorey;
     ambient=mix(ambient,ambientAt(p.xz,false,false,!upper),t);
     occlusion=mix(occlusion,shelter(probePosition,false,false,!upper),t);
   }
   float edgeShade=max(0.,occlusion-.124);
   float occluded=1.-.721*smoothstep(.009,.566,edgeShade);
   // A broad change in surface orientation should not erase the
   // small-scale contact under rails, desk legs and door reveals.
   float access=1.-(1.-ambient.r)*(.207*beam(rel*2.76)+floorLevel*.716*beam(rel*2.54));
   float warm=ambient.b;
   float light=.583+.603*ambient.g;
   bool court=second&&p.x>163.6&&p.x<190.21&&p.z> -29.34&&p.z< -3.27&&p.x-p.z>186.2;
   bool porch=hall&&p.x<152.1&&p.y<5.11;
   float exterior=0.;
   if(isMain){
     exterior=max(smoothstep(.13,2.87,p.z)*float(abs(p.x)<64.),
       max(smoothstep(107.6,109.92,abs(p.x)),1.-smoothstep(-19.,-16.7,p.z))*float(abs(p.x)<64.||abs(p.x)>107.));
   }else if(hall){
     exterior=porch?.532:(1.-smoothstep(34.34,37.7,p.z))*(1.-.565*nextStorey);
   }else if(court)exterior=.918;
   float exteriorLight=1.-night*exterior*.707;
   if(porch)light*=.813;
   if(second){
     float courtLight=smoothstep(184.39,187.69,p.x-p.z)*(1.-smoothstep(191.08,193.03,p.x))*smoothstep(-32.,-29.,p.z);
     light=mix(light,mix(daylightCourt(p),.211+.449*ambient.g,night),courtLight);
     exteriorLight=mix(exteriorLight,1.-.23*night,courtLight);
   }
   if(hall){
     float end=1.-smoothstep(2.124,2.511,abs(p.z-47.41));
     light*=1.-end*mix(.24*smoothstep(170.,172.,p.x),.548*smoothstep(199.82,201.91,p.x),nextStorey);
   }
   if(isMain&&p.z< -10.81){
     float delta=abs(abs(p.x)-57.901);
     light*=1.-.347*(1.-smoothstep(1.99,3.116,delta))*(1.-smoothstep(-14.36,-11.911,p.z));
   }
   if(isMain&&abs(p.x)<11.8&&p.z< -11.77){
     light*=1.-.305*smoothstep(2.93,4.089,rel);
     light+=.296*beam((p.z+17.181)*.703)*beam(p.x*.203)*beam((rel-1.82)*.69);
   }
   if(second)light*=1.-.415*night*smoothstep(4.35,5.71,p.y);
   float key=.892+.142*n.y+.092*n.x-.072*n.z;
   vec3 tone=vec3(1.002,1.,.997)+vec3(.074,.03,-.098)*warm;
   float daylight=hall?1.-smoothstep(35.,44.,p.z):0.;
   tone+=vec3(.012,.044,.093)*daylight*(1.-night);
   float contrast=1.,spec=.018,power=18.,reflectionAmount=0.,emission=0.;
   vec3 c=albedo;
   vec4 f=texture2D(grain,q*.324),g=texture2D(grain,q*1.673);
   float low=f.g-.5,fine=g.r-.5;
   if(id==0){
     contrast+=fine*.037+low*.074;
   }else if(id==1||id==20||id==21){
     float metal=beam((ref.y+.18)*8.)+.66*beam((ref.x-.17)*6.);
     contrast=.78+.46*metal+.14*low+.14*glance;
     if(id==20)contrast+=.28+.251*cos(p.x*22.+p.y*5.9+v.z*4.);
     spec=id==20?.619:.322;power=42.;
     if(id==21)spec=.233;
   }else if(id==2){
     vec2 a=an.y>.5?q.yx:q;
     float r=texture2D(grain,a*vec2(1.212,.068)).g;
     contrast+=.343*(r-.5)+.048*fine+.038*cos(181.*a.x+r*14.)/(1.+172.*fwidth(a.x));
     spec=.083;
   }else if(id==3||id==5||id==6||id==7||id==11){
     if(id==3)contrast+=.048*low+.034*fine;
     if(id==5){
       contrast+=.119*low+.045*fine-.068*rule(q.y*1.173,.0029);
       contrast+=.035*(texture2D(grain,vec2(q.x*.09,q.y*2.3)).g-.5);
     }
     if(id==6){
       contrast+=.205*low+.064*fine-.238*f.a-.122*grout(q*vec2(.96,1.39),.0021);
       vec2 veins=q*vec2(.154,.292);
       veins.x+=sin(veins.y*4.812+veins.x*1.622)*.28;
       contrast+=.093*(.287-texture2D(grain,veins).a);
     }
     if(id==7||id==11){
       contrast+=.118*low+.583*(g.b-.657)+.198*fine+.118*(f.b-.657);
       contrast-=(id==11?.22:.128)*grout(q*vec2(1.09,1.632),.0031);
     }
     spec=id==11?.028:.106;power=32.;
     contrast+=.067*beam((ref.y-.174)*12.)+.051*glance;
   }else if(id==4){
     emission=1.;c*=1.253;
   }else if(id==8||id==9||id==12){
     if(id==12){
       float board=floor(q.y*6.39);
       vec2 b=vec2(q.x+.746*sin(board*82.5),q.y);
       float stria=texture2D(grain,b*vec2(.068,1.883)).g;
       contrast+=.446*(stria-.5)+.098*fine+.053*cos(board*153.42);
       contrast-=.286*(rule(q.y*6.39,.014)+.524*rule(b.x*.682,.0019));
       reflectionAmount=.201;
     }else{
       vec2 cell=q*(id==8?1.25:1.133);
       float streak=texture2D(grain,q*vec2(.189,.529)).g-.5;
       contrast+=id==9?.223*low+.113*streak+.095*fine+.425*(g.b-.667)-.102*f.a:.081*low+.049*fine;
       contrast-=.193*grout(cell,.00289);
       reflectionAmount=id==8?.16:.291;
       float band=glance*.073+.098*beam((ref.y-.51)*8.);
       contrast+=band;
       if(id==9){
         contrast+=.149*streak-.179*f.a+.131*(g.g-.5);
         if(hall&&upper)contrast*=.721;
       }
     }
     spec=.047;power=44.;
   }else if(id==10){
     contrast+=.17*fine+.046*low;
   }else if(id==13){
     key=1.;access=1.;
     light=.609+.514*ambient.g;
     if(hall&&p.z>45.208&&p.z<49.511&&p.x>201.118)light*=.622;
     if(isMain&&abs(p.x)>11.51||second)contrast-=.105*grout(q*1.667,.00378);
   }else if(id==17){
     vec4 pigment=texture2D(prints,paper);
     if(pigment.a<.44)discard;
     c=pigment.rgb;contrast=1.;key=.956;
     light=mix(light,1.065,.526);
   }else if(id==18){
     contrast+=.079*low+.117*fine;
     key=.778+.21*n.y+.221*glance;
   }else if(id==19){
     float x=abs(p.x)-3.337;
     float angle=atan((p.z+16.615),x)/6.2831853+.5;
     vec2 vuv=vec2(angle,clamp((p.y-.90)/2.869,.001,.999));
     c=texture2D(prints,vec2(${vx/W},${1-(vy+vh)/H})+vuv*vec2(${vw/W},${vh/H})).rgb;
     spec=.35;power=62.;
   }else if(id==22){
     float window=smoothstep(-.23,.3,ref.y+.067*cos(ref.x*23.));
     contrast=.783+.196*window+.113*glance+.081*cos(ref.x*16.77+ref.z*27.111);
     c+=vec3(.032,.04,.057)*window*(1.-night*.71);
     spec=.205;power=68.;
   }else if(id==23){
     c*=.982+.118*low;
     emission=.777;
   }
   float bounce=occluded*(.843+.157*smoothstep(-.032,.724,rel));
   if(id==17)bounce=mix(bounce,1.,.491);
   if(id==20)bounce=mix(bounce,1.,.306);
   vec3 lum=c*key*max(.321,contrast)*tone*light*access*bounce*exteriorLight;
   lum=mix(lum,c,emission);
   float shine=pow(sat(dot(ref,normalize(vec3(-.296,.907,.317)))),power);
   lum+=vec3(1.,.978,.919)*spec*(.196*glance+shine)*(.44+.56*exteriorLight)*occluded;
   if(floorLevel>.5&&reflectionAmount>0.&&reflected<.5){
     vec2 specUV=projection.xy/max(.0001,projection.w)*.5+.5;
     float border=max(abs(specUV.x-.5),abs(specUV.y-.5));
     float mirror=plane.y*(1.-smoothstep(.429,.503,border))*(1.-smoothstep(.022,.32,abs(plane.x-p.y)));
     // Mip-filtered planar image plus small-scale stone roughness.
     float lod=clamp(1.19+min(1.363,distanceToEye*.042)+f.g*.19,1.,3.1);
     if(mirror>.002){
       vec2 off=(vec2(g.g,f.g)-.5)*vec2(.007,.012);
       vec3 bounce=textureLod(reflection,clamp(specUV+off,.01,.99),lod).rgb;
       lum=mix(lum,bounce,(reflectionAmount+.185*glance)*mirror*access*occluded);
     }
     vec2 lightPos=p.xz+ref.xz*(3.66/max(.115,ref.y));
     vec3 spots=ambientAt(lightPos,isMain,second,upper);
     float glow=spots.g*spots.g*spots.g;
     lum+=vec3(1.,.99,.97)*(.116+.112*glance)*glow*access*occluded*(1.-.648*mirror)*(1.-smoothstep(13.,31.,length(lightPos-p.xz)));
   }
   float fog=smoothstep(64.,270.,distanceToEye);
   lum=mix(lum,mix(vec3(.672,.729,.779),vec3(.017,.043,.094),night),fog*.838);
   gl_FragColor=vec4(max(lum,vec3(.001)),1.);
   #include <colorspace_fragment>
 }`;
export async function teachingMaterials(low,images){
 const loader=new T.TextureLoader();
 const [plates,lightmap,shade]=await Promise.all(images.map(url=>loader.loadAsync(url)));
 shade.flipY=false;shade.generateMipmaps=false;shade.minFilter=T.LinearFilter;
 plates.colorSpace=T.SRGBColorSpace;plates.anisotropy=low?4:8;
 lightmap.colorSpace=T.NoColorSpace;lightmap.flipY=false;
 const uniforms={night:{value:0},enclosure:{value:shade},prints:{value:plates},field:{value:lightmap},grain:{value:noise()},
   reflection:{value:null},reflectionVP:{value:new T.Matrix4()},reflected:{value:0},plane:{value:new T.Vector2()}};
 const opts={uniforms,vertexShader,vertexColors:true};
 const opaque=viewMaterial({...opts,fragmentShader,name:'TeachingStone'});
 const transparent=viewMaterial({...opts,fragmentShader:transmissive,transparent:true,
   side:T.DoubleSide,depthWrite:false,name:'TeachingGlass'});
 transparent.forceSinglePass=true;
 return {opaque,transparent,uniforms}
}
