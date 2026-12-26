import {chairBoxes} from './chair-rig.js';
import * as T from 'three';
import {gui,alleyCabinet,joinEdge,grade,spur,spurGrade} from './gui.js';
import {xin} from './places.js';
import {surfaceSheet} from './gui-surfaces.js';
import {pavementMaterial} from './paving.js';
import streetLetters from './art/gui-letters.json' with {type:'json'};

const {hall,roadside:r,side,streetLimit}=xin.guiFront;
const ink='#30383a',cream='#e8dfc5',metal='#859095',silver='#c2c4be',white='#ede6d6',green='#527546';
const pair=[-1,1];
const panel=(f,x,z,X,Z)=>[f.at(x,z),f.at(X,z),f.at(X,Z),f.at(x,Z)];
const uv=(f,width)=>p=>f.local(p).map(i=>i/width);
// Rectified metal faces from the street view, traced without their drop
// shadows. The first six are 电子科技大学, the remaining four 桂苑餐厅.
// Preserve the brush contours, with even spacing and a baseline per row.
function streetName(scene){
 const shapes=[];
 streetLetters.forEach(([width,height,pieces],index)=>{
   const small=index<6,scale=(small?.608:.927)/height;
   const u=small?(index-2.5)*1.237:(index-7.5)*1.46;
   const y=small?.174:-.932;
   const path=coords=>{
     const points=[];
     for(let i=0;i<coords.length;i+=2)
       points.push(new T.Vector2(u+(coords[i]-width/2)*scale,y+(height-coords[i+1])*scale));
     return points
   };
   for(const [outer,...holes] of pieces){
     const shape=new T.Shape(path(outer));
     for(const hole of holes)shape.holes.push(new T.Path(path(hole)));
     shapes.push(shape)
   }
 });
 const geometry=new T.ExtrudeGeometry(shapes,{depth:.063,bevelEnabled:false});
 const metal=new T.MeshPhongMaterial({color:'#284561',specular:'#62788b',shininess:19});
 const mesh=new T.Mesh(geometry,metal),[x,z]=r.at(-4.96,.881);
 mesh.position.set(x,8.052,-z);mesh.rotation.y=r.az;
 mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh)
}

export function guiStreet(scene,kit){
 const {draw,bricks,lobby,glowing,posts,mirrors}=kit;
 const q=draw(r);
 // The red recessed bay sits to the right of centre as viewed from the street.
 for(const [a,b,c] of [[-28.65,-15.53,bricks],[-15.53,-3.76],[-3.76,3.76,bricks],[3.76,15.42]]){
   const x=(a+b)/2,w=b-a;
   if(c===bricks&&a> -10){
     for(const s of pair)q(s*3.246,.112,1.71,.948,3.42,.192,white,bricks);
     q(x,.112,3.846,w,.936,.196,white,bricks);
     q(0,.082,7.12,w,5.76,.144,cream)
   }else{
     q(x,.08,4.761,w,9.54,.164,c?white:cream,c);
     q(x,.31,.23,w,.47,.413,'#928d7e')
   }
   q(x,.24,9.668,w+.061,.3,.686,ink)
 }
 for(const u of [-25.77,-19.89,-15.5,-4.04,4.02,15.24]){
   q(u,.364,4.771,.707,9.59,.585,ink);
   q(u+.407,.37,4.816,.128,9.6,.594,'#b6543a',bricks)
 }
 // Two continuous rows of glazing under the sign meet at the narrow pier
 // beside the entrance. The cream wall between floors stops at the sill.
 for(const [x,w] of [[-9.69,10.16],[-.08,6.66],[9.526,9.814]]){
   q(x,.223,5.615,w,1.941,.159,ink);
   const n=Math.floor(w/.806);
   for(let j=0;j<n;j++){
     const a=x-w/2+(j+.5)*w/n;
     q(a,.322,5.62,w/n-.063,1.821,.049,j%3?'#4f798e':'#527e99',lobby);
     q(a,.364,5.623,w/n-.059,1.804,.016,'#7397b2',mirrors)
   }
   q(x,.397,5.947,w,.074,.139,ink);
   q(x,.394,4.678,w+.09,.066,.291,ink)
 }
 for(const x of [-13.25,-10.62,-7.78,-5.61,6.92,9.86,12.82]){
   q(x,.259,2.093,1.385,2.233,.243,ink);
   q(x,.387,2.083,1.199,2.06,.027,'#284657',lobby);
   for(let i=-4;i<=4;i++)q(x+i*.133,.422,2.076,.019,2.071,.047,'#7e8782');
   for(const y of [1.67,2.48])q(x,.427,y,1.264,.029,.033,metal)
 }
 q(-4.96,.723,8.052,19.26,2.486,.165,'#dfd3b7');
 q(-4.96,.796,8.052,19.078,2.322,.147,cream);
 for(const s of pair){
   q(-4.96,.889,8.052+s*1.176,19.26,.105,.126,'#c3bda9');
   q(-4.96+s*9.577,.889,8.052,.106,2.32,.126,'#c3bda9')
 }
 streetName(scene);
 q(0,1.008,4.075,8.34,.177,2.203,ink);
 for(const s of pair){
   q(s*3.81,2.32,1.921,.374,3.838,.346,ink);
   q(s*3.81,2.32,.29,.439,.58,.442,'#756f62');
   q(s*3.183,.244,2.727,.224,.574,.171,ink);
   q(s*3.183,.339,2.721,.146,.494,.031,'#ffc866',glowing);
   q(s*2.827,.176,1.891,.131,2.736,.252,'#747268')
 }
 q(0,.187,3.301,5.748,.123,.294,'#6d695d');
 q(0,2.048,4.199,8.436,.301,3.782,'#646b6e',mirrors);
 for(let i=-4;i<=4;i++)q(i*1.019,2.049,4.135,.079,.17,3.819,ink);
 q(0,3.91,4.114,8.378,.247,.133,ink);
 // The striped sidewalk joins the gate apron, stopping on the roofed side
 // of the tunnel. Leave the opening of the staircase unobstructed.
 surfaceSheet(scene,panel(r,-4.387,0,4.387,3.96),p=>.042+(gui.level-.037)*(1-r.local(p)[1]/3.96),
    pavementMaterial('slabs'),uv(r,4.8));
 for(const s of pair){
   const w=3.96;
   for(let i=0;i<12;i++){
     const h=(1-(i+.5)/12)*gui.level;
     q(s*4.366,(i+.5)*w/12,h*.5,.05,h+.077,w/12,'#807869')
   }
 }
 for(const x of [-49.33,-41.54,-33.75,-25.96,-18.17,-10.38,-2.59]){
   q(x,5.962,.079,.628,.015,4.048,'#ad766d');
   for(let i=-3;i<=3;i++)q(x,6.02+i*.568,.089,.541,.009,.018,'#79544d')
 }
 const blind=(x,z,l,az=0)=>{
   const a=draw(xin.frame(r.at(x,z),r.az+az));
   a(0,0,.093,l,.018,.491,'#b5af99');
   for(let j=-2;j<=2;j++)a(0,j*.081,.111,l,.019,.039,'#ddd5b8');
   for(let i=-l/2+.43;i<l/2;i+=.45)a(i,0,.122,.013,.011,.477,'#938e7b')
 };
 blind(-25.91,5.04,54.4);
 blind(1.29,7.04,4.1,Math.PI/2);
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)q(1.29+i*.088,5.04+j*.088,.136,.048,.038,.048,cream,posts);
 // Mark the model boundary well beyond the turning area, clear of the
 // cross-strip that leads to the bridge and the bottom of the staircase.
 const stop=streetLimit+.18;
 for(let i=0;i<10;i++){
   const z=.8+i*1.115;
   if(i<4){
     q(stop,z,.475,.085,.927,.083,ink,posts);
     q(stop,z,.916,.109,.082,.116,metal);
     if(!i)for(const y of [.247,.797])q(stop,2.39,y,.064,.065,4.73,metal);
     continue
   }
   q(stop,z,.291,.481,.491,.938,'#857466');
   q(stop,z,.605,.576,.358,.977,'#536e40')
 }
 alley(scene,kit)
}

// Very close views of the wall opposite the side exit otherwise fill a
// portrait screen with a single colour. Use a matte stippled plaster finish.
function ochrePlaster(){
 const c=document.createElement('canvas').getContext('2d');
 c.canvas.width=1024;c.canvas.height=320;
 const image=c.createImageData(1024,320),d=image.data;
 let state=531;
 for(let i=0;i<d.length;i+=4){
   const x=(i>>2)%1024,h=(i>>12)/320;
   state=(Math.imul(1664525,state)+1013904223)>>>0;
   const fleck=(state/4294967296-.5)*24;
   const light=.98-.23*h*h-.18*Math.exp(-h*8)+.054*Math.cos(x/55)+.026*Math.sin(x/11+h*8);
   d[i]=202*light+fleck;d[i+1]=143*light+fleck;d[i+2]=100*light+fleck;d[i+3]=255
 }
 c.putImageData(image,0,0);
 const map=new T.CanvasTexture(c.canvas);map.colorSpace=T.SRGBColorSpace;
 return new T.MeshLambertMaterial({map})
}

// Only the stainless surround, dark front, notice panel and chair are
// visible at the edge of the reference image. Leave the cabinet unbranded.
function cabinet(q,mirrors,base,scene){
 const {t,x,w,d}=alleyCabinet,face=x+d*.5;
 q(t,x,base+.986,w,1.962,d,'#999e9b');
 q(t,face+.004,base+.982,w-.084,1.822,.039,'#454845',mirrors);
 q(t,face+.028,base+1.589,w-.081,.262,.017,'#263648');
 q(t,face+.023,base+1.311,w-.085,.09,.018,'#8a8880');
 q(t,face+.025,base+1.112,w-.129,.208,.02,'#2c3031');
 for(const s of pair){
   q(t+s*(w/2-.023),face+.018,base+.982,.046,1.946,.053,silver);
   q(t+s*(w/2-.048),face+.047,base+.982,.011,1.9,.013,cream)
 }
 for(const h of [.134,1.424,1.784,1.918])q(t,face+.032,base+h,w-.042,.028,.027,'#cacac0');
 q(t,face+.027,base+1.848,w-.096,.09,.024,'#d9d8c7');
 const chairs=chairBoxes(scene),part=chairs.draw(hall.at(7.182,x+.059),q);
 part(7.182,x+.059,base+.44,.414,.055,.417,'#b69d73');
 part(7.182,x-.134,base+.739,.411,.216,.038,'#bc9e75');
 for(const s of pair)for(const j of pair)part(7.182+s*.166,x+.059+j*.166,base+(j<0?.358:.216),.028,j<0?.713:.431,.027,ink);
 chairs.finish()
}

// Reuse the paving texture. The covered stretch is darker near the two
// walls, with a strip of daylight reflected from the row of high windows.
function alleyStone(){
 const m=pavementMaterial('slabs').clone();
 m.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 alleyPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nalleyPoint=(modelMatrix*vec4(position,1.)).xyz;');
   shader.fragmentShader='varying vec3 alleyPoint;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    vec2 lane=vMapUv*4.8;
    float lateral=lane.y+${(-gui.alleyWall).toFixed(5)};
    float cover=smoothstep(-1.75,4.53,lane.x);
    float wallShade=smoothstep(0.,.95,min(lateral,4.21-lateral));
    float rack=1.-smoothstep(.12,1.18,lateral-.73);
    float crossbar=abs(fract((lane.x+9.04)/.372)-.5);
    float grille=1.-.107*smoothstep(.34,.49,crossbar);
    float trellis=smoothstep(-10.,-8.9,lane.x)*(1.-smoothstep(.1,1.4,lane.x));
    float shade=mix(1.,.43,cover)*mix(.48,1.,wallShade);
    shade*=mix(1.,grille,trellis)*(1.-.51*rack*smoothstep(.9,2.,lane.x));
    vec3 eyeDir=normalize(alleyPoint-cameraPosition);
    vec3 daylight=vec3(1.,.99,.958);
    float gleam=.17*exp(-abs(lateral-2.16)*1.8)*smoothstep(-2.,3.,lane.x);
    diffuseColor.rgb*=vec3(1.,.963,.909)*shade+daylight*gleam*(1.-abs(eyeDir.y));`)
 };
 return m
}

function alley(scene,{draw,bricks,posts,rod,glowing,low,plant,mirrors,label}){
 const q=draw(hall),a=draw(side),{level:y,sideX:x,alleyWall:wall}=gui;
 const mid=x-2.105;
 const floor=alleyStone();
 const t=p=>hall.local(p)[0];
 const {a:corner,b,base}=joinEdge;
 const points=list=>list.map(p=>hall.at(...p));
 surfaceSheet(scene,points([[b[0],wall],[12.52,wall],[12.52,x],corner,b]),y+.005,floor,uv(hall,4.8));
 surfaceSheet(scene,points([[base,wall],[b[0],wall],b,[base,x]]),p=>.042+(y-.037)*grade(t(p)),floor,uv(hall,4.8));
 surfaceSheet(scene,panel(hall,spur.lo,spur.far,spur.hi,wall),
   p=>.042+(y-.037)*spurGrade(hall.local(p)[1]),floor,uv(hall,4.8));
 for(const [start,end] of [[-11.49,-1.763],[1.768,12.1]]){
   const w=end-start,u=(end+start)/2;
   a(u,.084,2.31,w,4.622,.166,white,bricks);
   a(u,.178,.67,w-.034,.308,.105,'#aa9a84');
   a(u,.186,1.714,w-.034,.048,.074,'#baa999')
 }
 for(const s of pair)a(s*1.47,.184,2.451,.071,1.62,.1,metal);
 a(0,.141,3.89,3.62,1.02,.16,white,bricks);
 a(5.778,.197,2.489,1.801,1.296,.103,ink);
 for(let j=-2;j<=2;j++)a(5.778+j*.333,.258,2.489,.293,1.163,.055,'#4c636b');
 // The low conduit turns down beside the service window.
 a(3.637,.204,y+1.231,3.608,.036,.042,cream);
 a(4.232,.204,y+.809,2.611,.035,.043,cream);
 for(const [u,h] of [[1.85,1.231],[2.95,.809],[4.596,.809]])a(u,.227,y+h,.104,.113,.056,white);
 a(4.611,.221,y+1.018,.03,.441,.037,cream);
 for(const u of [4.182,4.252,4.321])a(u,.21,3.56,.032,1.696,.061,ink);
 // Clerestory windows stop above the planters. No passage through the wall.
 cabinet(q,mirrors,y,scene);
 const plaster=new T.Mesh(new T.BoxGeometry(11.06,2.697,.312),ochrePlaster());
 const [px,pz]=hall.at(6.97,wall);
 plaster.position.set(px,1.352,-pz);plaster.rotation.y=hall.az;plaster.receiveShadow=true;scene.add(plaster);
 q(6.969,wall+.172,y+.118,11.05,.237,.061,'#746457');
 q(6.969,wall,3.238,11.06,1.091,.125,'#c2d6d7',mirrors);
 for(let i=0;i<=14;i++)q(1.51+.779*i,wall+.1,3.229,i%2?.049:.082,1.114,.112,white);
 q(12.474,mid,1.993,.166,3.982,4.26,white,bricks);
 q(6.927,mid,3.89,11.47,.133,4.56,'#c8c6ba');
 if(!low)for(let j=-9;j<=9;j++)q(6.927,mid+.204*j,3.811,11.47,.024,.019,'#abaea7');
 for(const h of [2.697,3.768])q(6.969,wall+.154,h,11.06,.064,.064,white);
 for(const z of [3.524,3.606])q(6.927,x-.313,z,10.87,.033,.041,'#d7c9b2');
 q(6.88,mid,3.76,11.54,.103,.093,metal);
 for(let i=0;i<7;i++)q(1.402+1.819*i,mid,3.801,.061,.126,4.322,ink);
 for(const z of [3.13,8.41])q(z,mid,3.682,1.044,.059,.122,'#fff4d6',glowing);
 for(let i=0;i<4;i++){
   const shade=i%2?'#b59873':'#737c75';
   q(11.97,wall+.59+i*.801,y+.306,.68,.604,.686,shade);
   q(11.974,wall+.59+i*.801,y+.615,.71,.035,.719,metal)
 }
 // Steel plant racks and stainless sink with twin taps.
 for(const s of pair)for(const j of pair)q(5.26+1.68*s,wall+.527+j*.283,1.816,.058,2.429,.052,ink);
 for(let j=0;j<4;j++){
   const h=y+.23+j*.621;
   q(5.26,wall+.518,h,3.449,.057,.627,metal);
   for(let i=0;i<6;i++){
     const u=3.929+i*.532;
     q(u,wall+.543,h+.144,.302,.272,.304,[cream,'#955636','#bba893'][i%3],posts);
     for(let k=0;k<(low?2:5);k++){
       const angle=k*2.42+i;
       rod(hall,[u,wall+.543,h+.24],[u+Math.cos(angle)*.181,wall+.538+.154*Math.sin(angle),h+.381+.083*Math.cos(3*i+k)],.075,k%2?green:'#658e41',.12)
     }
   }
 }
 q(2.344,wall+.621,y+.442,1.863,.88,.809,metal);
 q(2.344,wall+.609,y+.911,1.911,.062,.892,silver);
 for(const z of [1.897,2.751]){
   q(z,wall+.668,y+.948,.72,.017,.54,'#485856');
   plant.pipe(hall,[[z,wall+.237,y+.88],[z,wall+.237,y+1.212],[z,wall+.531,y+1.204],[z,wall+.55,y+1.122]],.036)
 }
 q(3.476,wall+.406,y+.64,.282,1.28,.395,metal);
 q(3.476,wall+.62,y+1.044,.253,.328,.04,'#495b70');
 q(3.476,wall+.706,y+.512,.276,.496,.353,'#646a67');
 q(2.834,wall+.185,y+1.79,.462,.19,.022,'#405576');
 label('节约用水',hall.at(2.834,wall+.205),hall.az,.41,.123,y+1.79,white,null,'sans','L21');
 for(const z of [x-.059,wall+.154]){
   for(const u of [-9.01,z===x-.059?-4.44:-5.42,-2.52,1.08])q(u,z,1.81,.088,3.592,.084,metal);
   q(-3.962,z,3.584,10.257,.127,.134,ink)
 }
 for(let i=0;i<28;i++)q(-9.01+i*.372,mid,3.646,.038,.072,4.252,metal);
 for(let i=0;i<6;i++)q(-3.962,wall+.21+i*.727,3.72,10.257,.048,.052,metal);
 q(-8.973,-20.204,.199,1.198,.359,.72,'#786c5c',bricks);
 plant.tank(xin.frame(hall.at(-2.39,-26.71),hall.az),6,3,4.62,.19);
 // The yellow sign is fixed to the heat-pump cage. It never spans
 // the walkway from the restaurant tables.
 q(-4.12,-24.257,1.316,.541,.451,.035,'#f2cd19');
 label('斜坡路面',hall.at(-4.12,-24.229),hall.az,.512,.134,1.391,'#221f1d');
 label('小心地滑',hall.at(-4.12,-24.229),hall.az,.512,.134,1.238,'#221f1d');
 for(const sign of pair)for(let j=-5;j<=5;j++)q(-4.124+.046*j,-24.232,1.316+sign*.209,.017,.02,.022,ink);
 q(-3.511,-24.25,1.223,.58,.692,.036,metal);
 q(-3.511,-24.222,1.223,.516,.623,.019,'#e6ded1');
 for(const d of pair){
   const a=[-5.393,-24.28,1.72+.61*d],b=[-2.89,-24.28,1.72-.61*d];
   rod(hall,a,b,.023,'#8e9690')
 }
 q(-8.232,-26.566,.318,.821,.641,4.47,'#7c7767',bricks);
 q(-8.232,-26.566,.643,.897,.074,4.49,'#a4a290');
 for(const u of [spur.lo,spur.hi])rod(hall,[u,wall,y-.053],[u,spur.far,.034],.11,'#998d65');
 // A low retaining curb under the ivy, beside the open end of the terrace.
 for(let j=0;j<20;j++){
   const u=(j+.5)/20,s=b[0]+(base-b[0])*u,v=b[1]+(x-b[1])*u,h=.044+grade(s)*y;
   q(s,v,h/2,.186,h,.137,'#877662',bricks)
 }
 q(-6.19,-30.78,2.431,6.31,.093,3.28,'#85958a',mirrors);
 for(const s of pair){
   q(-6.19,-30.78+s*1.561,2.42,6.33,.078,.078,ink);
   for(const j of pair)q(-6.19+j*3.084,-30.78+s*1.561,1.2,.081,2.404,.081,metal)
 }
 q(-9.57,-28.349,.419,.189,.788,.19,'#ab4033',posts);
 q(-9.57,-28.35,.799,.25,.108,.25,'#b64e31',posts)
}
