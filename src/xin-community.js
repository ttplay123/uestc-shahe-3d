import * as T from 'three';
import {xin,d2,lerpXY} from './places.js';
import {backFence,corridor} from './xin-layout.js';
import {pavementMaterial} from './paving.js';
import {surfaceSheet} from './gui-surfaces.js';

const steel='#8c9495',bronze='#74624e',light='#e0e0d6',ink='#313833',wine='#572a24',silver='#b0b8b8';
const both=[-1,1],{reform,club}=xin;

export function reformFront({draw,posts,mirrors,lobby,glowing,low,sign}){
 const q=draw(reform);
 const amber='#d1b489';
 q(.75,.069,6.53,38.056,13.04,.162,amber);
 q(.75,.187,.422,38.066,.812,.174,'#776e5e');
 for(let i=0;i<4;i++){
   const y=1.866+3.2*i;
   q(.71,.185,y+1.331,38.15,.145,.314,'#e2d4b9');
   for(let j=-5;j<=5;j++){
     const x=j*3.429+.44;
     if(j===0&&i===0)continue;
     const w=i===0?3.294:2.159;
     q(x,.184,y,w+.135,1.943,.168,light);
     for(const s of both){
       q(x+s*(w/4),.291,y,w*.5-.056,1.834,.043,j%3?'#82969f':'#9ea7a6',lobby);
       q(x+s*(w/4),.326,y,w*.5-.065,1.824,.022,'#839ba9',mirrors)
     }
     q(x,.349,y+.533,w,.057,.047,light);
     q(x,.251,y-.999,w+.23,.112,.544,'#a99876');
     if(i&&j<5&&(j+i)%3!==0){
       q(x+1.65,.369,y-.133,.818,.559,.436,'#d4d0bf');
       q(x+1.58,.596,y-.146,.452,.411,.031,'#545d5b');
       if(!low)for(let c=-3;c<=3;c++)q(x+1.58+c*.059,.62,y-.146,.016,.404,.027,'#a4a79f')
     }
   }
 }
 // Low transparent entrance canopy, four posts and a separate lit underside.
 q(0,2.195,3.394,7.683,.078,4.349,'#a9c0b0',mirrors);
 for(let i=-3;i<=3;i++)q(i*1.204,2.131,3.316,.076,.112,4.263,steel);
 for(const v of [.385,2.239,4.271])q(0,v,3.285,7.731,.127,.087,steel);
 for(const s of both){
   q(s*1.737,2.745,3.179,.542,.058,.314,'#fff9d3',glowing);
   for(const v of [.492,4.168])q(s*3.264,v,1.626,.105,3.236,.105,silver,posts);
   for(const z of [.34,1.272])q(s*3.265,2.332,z,.069,.063,3.536,steel);
   for(let i=0;i<20;i++)q(s*3.266,.695+i*.166,.806,.036,.929,.034,steel);
   q(s*1.026,1.537,.639,.302,.954,1.439,steel);
   q(s*1.026,1.536,1.133,.334,.079,1.51,ink);
   q(s*1.026,1.943,1.181,.173,.023,.226,'#60c7aa',glowing);
   q(s*1.026,1.912,1.394,.172,.37,.098,ink);
   q(s*1.026,1.975,1.411,.133,.264,.04,'#446978',lobby)
 }
 q(0,.487,2.897,3.144,.707,.13,'#103b59');
 sign(reform,0,.564,2.897,3.054,.661,'reform');
 q(-1.935,.358,1.94,.618,.812,.076,'#195880');
 for(let j=0;j<7;j++)q(-1.937,.404,2.213-.084*j,j?.457:.546,.023,.028,light)
}

function tileMaterial(){
 const c=document.createElement('canvas').getContext('2d');
 c.canvas.width=c.canvas.height=256;
 c.fillStyle='#725747';c.fillRect(0,0,256,256);
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   c.fillStyle=['#d5ab85','#cfa584','#d5ad89','#cda481','#cfa47d'][(i+2*j+Math.floor(i*j/3))%5];
   c.fillRect(i*32+1,j*32+1,30.4,30.4);
   c.fillStyle='#f3cba4';c.fillRect(i*32+2,j*32+2,29,1.3)
 }
 const map=new T.CanvasTexture(c.canvas);
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;map.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshLambertMaterial({map});
 mat.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
    #include <uv_vertex>
    vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    vMapUv=uv*vec2(abs(normal.x)>.5?size.z:size.x,abs(normal.y)>.5?size.z:size.y)/1.024;`)
 };
 return mat
}

export function communityRoom(scene,{draw,sign,rod,posts,lobby,hitBox,finishBatch,low,mirrors}){
 const tile=[],q=draw(club);
 // The long, grille-fronted gallery belongs to the staff apartments.
 // The first floor above it is visible beyond the rounded entrance.
 const c=draw(corridor);
 c(0,.129,3.324,16.396,6.702,.34,'#fff6f0',tile);
 c(0,.81,3.137,16.495,.232,1.912,'#d9caa9');
 c(0,1.715,3.223,16.51,.135,.159,'#2b797d');
 c(0,1.4,.352,16.39,.703,.226,'#f6f4d4',tile);
 c(0,1.414,.711,16.39,.062,.296,light);
 c(0,.345,6.721,16.56,.203,.871,'#b9b79f');
 for(let i=0;i<5;i++){
   const u=(i-2)*3.258;
   c(u,.376,1.729,3.214,2.526,.113,'#39423f');
   c(u,.429,4.965,3.14,1.956,.192,'#25888c');
   for(const s of both){
     c(u+s*.756,.54,4.971,1.427,1.782,.047,'#488795',lobby);
     c(u+s*.763,.589,4.968,1.428,1.792,.031,'#4fadaf',mirrors);
     c(u+s*1.603,1.167,1.753,.121,2.67,.722,light, tile)
   }
   c(u,.67,5.602,3.182,.08,.277,'#2b8c93');
   for(let j=0;j<(low?13:24);j++)c(u-1.511+3.022*j/(low?12:23),1.45,1.857,.019,2.266,.023,'#303b37');
   for(const y of [.903,1.534,2.278,2.908])c(u,1.458,y,3.144,.031,.037,'#505f59');
   if(i%2===0)c(u,.867,2.971,.86,.039,.213,'#d3dbb7')
 }
 hitBox('B16',corridor.at(0,1.334),corridor.az,16.346,3.14,.254,1.576);
 // Keep only the single-storey bay curved. The rest belongs to the apartments.
 const ring=xin.clubRing;
 for(let i=0;i<11;i++){
   const a=ring[i+1],b=ring[i],len=d2(a,b);
   const f=xin.frame(lerpXY(a,b,.5),Math.atan2(b[1]-a[1],b[0]-a[0])),wall=draw(f);
   wall(0,.143,1.793,len+.116,3.59,.294,'#fff9f0',tile);
   wall(0,.216,.254,len+.186,.511,.223,'#dba275',tile);
   wall(0,.157,3.62,len+.16,.118,.434,'#d5c7b0');
   if([1,4,7,10].includes(i)){
     const w=Math.min(.69,len-.114);
     wall(0,.31,2.033,w,2.033,.088,ink);
     wall(0,.372,2.054,w-.105,1.908,.036,'#364949',lobby);
     wall(0,.403,2.049,w-.107,1.895,.012,'#466267',mirrors);
     wall(0,.421,1.534,w,.053,.096,'#a0917b');
     wall(0,.397,.993,w+.071,.047,.186,steel);
     for(let j=0;j<6;j++)wall(0,.419,1.068+j*.075,w-.073,.02,.026,steel);
     if(i===1||i===7){
       wall(0,.532,1.48,w-.024,.065,.293,silver);
       for(const s of both)rod(f,[s*w*.41,.404,1.335],[s*w*.41,.644,1.416],.028,steel)
     }
   }
   hitBox('L20',f.at(0,.19),f.az,len,3.56,.27,1.82)
 }
 q(-1.687,.124,1.794,1.382,3.589,.253,'#fffcf9',tile);
 q(1.483,.13,1.795,1.019,3.59,.26,'#fffaf8',tile);
 q(0,.186,3.184,2.049,.848,.136,'#fdfcf6',tile);
 q(0,.262,1.554,2.13,2.508,.124,'#2e201e');
 for(const s of both){
   q(s*.515,.349,1.566,.987,2.447,.112,wine);
   q(s*.095,.437,1.518,.039,.664,.057,'#bf9764');
   for(let j=0;j<6;j++)q(s*(.161+j*.152),.411,1.637,.017,2.136,.016,'#47211e')
 }
 q(0,.862,3.029,3.38,.176,1.719,'#fff8ef',tile);
 q(0,1.602,3.125,3.476,.137,.283,'#fffcf4',tile);
 q(-1.354,.362,1.589,.299,2.556,.083,'#ede4cc');
 sign(club,-1.354,.417,1.589,.285,2.498,'community');
 q(1.308,.367,1.842,.224,.674,.082,'#654739');
 sign(club,1.308,.418,1.842,.194,.655,'art');
 hitBox('L20',club.at(0,.243),club.az,3.989,3.64,.467,1.826);
 rod(club,[-2.1,.38,.268],[-2.1,.38,2.536],.092,light,.098,posts);
 rod(club,[-2.1,.38,2.536],[-1.76,.38,2.979],.105,light,.109,posts);
 for(let i=0;i<4;i++)q(-2.096,.38,.659+i*.569,.128,.062,.141,silver);
 q(8.21,.139,3.285,12.483,6.57,.281,'#fffaf0',tile);
 // Secondary utility door, high windows and two chairs at the return staircase.
 q(3.08,.321,1.419,1.832,2.387,.143,steel);
 for(const s of both){
   q(3.08+.447*s,.408,1.425,.824,2.309,.086,'#c5bca9');
   q(3.08+.447*s,.46,2.244,.665,.521,.036,'#405051',lobby);
   q(3.08+.128*s,.508,1.418,.043,.323,.049,steel)
 }
 q(4.495,.359,1.968,.746,.529,.077,light);
 for(let j=0;j<3;j++)q(4.49,.409,2.094-.097*j,.556,.034,.028,'#346066');
 for(const x of [5.862,7.764,10.965]){
   q(x,.342,2.148,1.209,.923,.144,bronze);
   q(x,.434,2.148,1.136,.832,.055,'#394b4e',lobby);
   q(x,.49,2.148,.048,.832,.044,light)
 }
 for(const x of [6.12,6.772]){
   q(x,.941,.738,.526,.059,.504,'#c6b388');
   q(x,.729,.984,.531,.405,.067,'#d4bd8d');
   for(const s of both)for(const b of both)q(x+.209*s,.947+.208*b,.52,.035,.432,.037,ink)
 }
 // Extend the platform sideways at the same elevation; leave two open treads.
 q(5.039,1.034,.154,6.143,.307,2.068,'#c3bfae');
 q(5.039,2.236,.078,6.143,.156,.335,'#c9c4b3');
 for(const z of [3.398,6.766]){
   q(7.79,1.003,z,11.62,.208,2.07,'#b4b2a5');
   q(7.783,1.992,z+.21,11.627,.494,.168,'#ddd0b3');
   for(const y of [.458,.737,1.013])q(7.78,1.98,z+y,11.683,.049,.054,'#4a6256');
   for(let x=2.022;x<13.71;x+=1.426)q(x,1.983,z+.664,.044,.785,.047,'#384e48')
 }
 for(const s of both){
   const z=s<0?1.603:.682;
   for(let j=0;j<10;j++){
     const x=s<0?8.182+j*.331:11.158-j*.331,y=(s<0?.302:1.87)+(j+1)*.154;
     q(x,z,y-.092,.332,.181,.946,'#b0a895');
     q(x,z+.48,y+.421,.035,.863,.044,steel)
   }
   const x=s<0?8.03:11.333,y=s<0?.314:1.853;
   rod(club,[x,z+.471,y+1],[x-s*3.32,z+.471,y+2.54],.069,steel)
 }
 q(12.266,1.12,1.734,1.88,.259,2.096,'#bdb4a1');
 for(const [x,z,X,Z] of backFence){
   const len=Math.hypot(X-x,Z-z),n=Math.ceil(len/(low?.323:.178));
   for(const y of [.121,.327,1.815,2.031])rod(club,[x,z,y],[X,Z,y],.071,ink);
   for(let j=0;j<=n;j++){
     const u=x+(X-x)*j/n,v=z+(Z-z)*j/n,w=j%9?.034:.104;
     q(u,v,1.039,w,2.056,w,ink)
   }
 }
 const floor=[[-2.14,2.285],[8.22,2.395],[13.861,1.94],[14.36,10.61],[-2.06,10.4]];
 surfaceSheet(scene,floor.map(a=>club.at(...a)),.025,pavementMaterial('asphalt'),p=>club.local(p).map(x=>x/4));
 finishBatch(tile,new T.BoxGeometry(),tileMaterial())
}
