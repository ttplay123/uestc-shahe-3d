import * as T from 'three';
import {xin} from './places.js';

const {sign,store}=xin;
const pair=[-1,1],sill='#aca597',cream='#f1efdf',steel='#898f8f';
const colours=['#72919d','#637986','#414c53','#5b6873','#899195','#4d616d'];

// Facing Guiyuan the market wing has flat tiled walls, paired windows
// and condensers. It does not have the deep balconies of the older courts.
function cladding(){
 const c=document.createElement('canvas');c.width=c.height=256;
 const ctx=c.getContext('2d');
 ctx.fillStyle='#9c866e';ctx.fillRect(0,0,256,256);
 for(let j=0;j<16;j++)for(let i=0;i<16;i++){
   const k=Math.round(Math.cos(i*11+j*708.1)*5);
   ctx.fillStyle='rgb('+(232+k)+','+(210+k)+','+(173+k)+')';
   ctx.fillRect(i*16+.45,j*16+.45,15,15);
   ctx.fillStyle='#ffebcd';ctx.fillRect(i*16+1,j*16+1,14,.91)
 }
 const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const mat=new T.MeshLambertMaterial({map});
 mat.onBeforeCompile=s=>{
   s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
    #include <uv_vertex>
    vec3 dims=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    vMapUv=uv*vec2(abs(normal.x)>.5?dims.z:dims.x,abs(normal.y)>.5?dims.z:dims.y)/1.92;
   `)
 };
 return mat
}
export function marketWing({draw,low,finishBatch,lobby,disc,posts,rod,label,mirrors}){
 const tiles=[];
 for(const [f,a,b,n] of [[sign,-7.267,36.815,13],[store,-12.45,4.14,5]]){
   const q=draw(f),width=b-a,mid=(a+b)/2,p=width/n,front=f===store;
   q(mid,.057,13.009,width+.098,19.045,.14,'#fffdf7',tiles);
   q(mid,.376,22.409,width+.842,.231,1.313,'#877f71');
   q(mid,.857,22.493,width+.808,.219,.326,'#aca794');
   if(!front){
     q(mid,.067,1.743,width+.043,3.5,.121,'#fffdf7',tiles);
     q(mid,.144,.331,width,.668,.164,'#857765');
     for(let i=0;i<3;i++){
       const x=-4.83+i*4.746;
       q(x,.379,1.638,3.928,2.03,.132,'#6d685e');
       for(const s of pair){
         q(x+s*.945,.466,1.651,1.862,1.921,.045,'#9ba7a7',lobby);
         q(x+s*.945,.516,1.651,1.859,1.909,.02,'#98a4ab',mirrors)
       }
       q(x,.509,2.458,3.961,.268,.053,'#236c8e');
       q(x,.466,.683,4.093,.127,.442,'#b8ab97');
       q(x,.538,2.501,2.173,.047,.015,cream)
     }
   }
   for(let j=0;j<n;j++){
     const u=a+(j+.5)*p,stair=!front&&(j===5||j===6),w=stair?1.265:1.763;
     const dir=j%2===0?-1:1,vent=u+1.32*dir;
     if(j%2===0||j===n-1){
       const x=u-(p/2-.049);
       q(x,.202,12.974,.076,18.863,.072,'#c8c5ad',posts);
       if(!low)for(let i=0;i<6;i++)q(x,.22,4.294+i*3.124,.123,.075,.102,'#867760')
     }
     for(let i=0;i<7;i++){
       if(!i&&(front||j<4))continue;
       const h=1.466,y=1.783+3.223*i+(!stair?0:j===5?-.453:.423);
       q(u,.138,y,w+.073,h+.089,.107,'#77766f');
       for(const s of pair){
         const tint=colours[(j*3+2*i+s+1)%colours.length];
         q(u+s*w/4,.196,y,w/2-.038,h,.039,tint,lobby);
         if(!low&&((j+i+s)%4===0)){
           q(u+s*w*.319,.224,y,.333,h-.058,.016,(i+j)%3?'#ccc7b7':'#8ba6af',lobby)
         }
       }
       for(const s of [-1,0,1])q(u+s*w/2,.236,y,.049,h+.032,.076,cream);
       q(u,.225,y-h/2-.044,w+.149,.082,.283,sill);
       q(u,.195,y+h/2+.038,w+.107,.076,.158,cream);
       if(stair||!i||front&&i===1&&Math.abs(vent)<2.09)continue;
       q(u,.133,y-1.253,w+.018,.899,.043,'#bfa37f');
       if((i*13+j*3)%17===3||!front&&j>9&&(i+j)%3===0)continue;
       const base=y-.232;
       q(vent,.384,base,.772,.561,.493,(j+i)%4?'#cbc8b6':'#ededdf');
       disc(f,vent+.062*dir,.639,base,.225,'#394349');
       if(!low){
         for(let k=-2;k<=2;k++)q(vent+.062*dir,.65,base+k*.076,.419-Math.abs(k)*.055,.019,.027,steel);
         for(const s of pair)q(vent+s*.309,.371,base-.307,.046,.054,.616,'#6c706e');
         rod(f,[vent-dir*.287,.155,base+.121],[u+w*.431*dir,.202,base-.361],.026,steel)
       }
     }
   }
 }
 finishBatch(tiles,new T.BoxGeometry(),cladding());
 const q=draw(store);
 for(const s of pair){
   q(s*1.561,2.71,.826,.426,.376,5.489,'#8f8e84');
   q(s*1.568,2.71,1.031,.436,.067,5.543,'#777669');
   q(s*1.565,5.479,.916,.433,.155,.026,'#252e31');
   label('小心台阶',store.at(s*1.565,5.496),store.az,.381,.102,.921,'#efd797');
   q(s*1.55,2.736,1.238,.047,.056,5.333,steel);
   for(let i=0;i<5;i++)q(s*1.546,.18+i*1.28,1.126,.045,.229,.049,steel)
 }
 q(-2.866,.336,2.236,.371,.433,.041,'#174a70');
 label('三分店',store.at(-2.866,.367),store.az,.338,.109,2.224,'#e0f3f4');
 q(-2.866,.37,2.372,.291,.017,.012,cream);
 // Twin fans on a masonry plinth, beside the window on the right.
 q(2.876,1.081,.687,1.143,.12,.832,'#736c61');
 for(const s of pair)q(2.876+s*.44,1.081,.401,.172,.659,.787,'#989587');
 q(2.876,.991,1.481,1.045,1.484,.497,'#bbb9aa');
 for(const y of [1.133,1.827]){
   disc(store,2.81,1.249,y,.303,'#393f40');
   disc(store,2.81,1.257,y,.261,'#6c736e');
   for(let j=0;j<6;j++){
     const a=j*Math.PI/3;
     rod(store,[2.81,1.262,y],[2.81+Math.cos(a)*.239,1.264,y+.239*Math.sin(a)],.087,'#444947')
   }
   disc(store,2.81,1.28,y,.062,'#7b8079');
   for(let j=-6;j<=6;j++)q(2.81,1.296,y+.0435*j,.64-j*j*.008,.012,.018,'#919791')
 }
 for(let j=0;j<3;j++)q(3.197+.043*j,1.247,1.479,.019,1.329,.021,'#6b7472');
 rod(store,[3.325,1.033,1.957],[3.55,.334,2.55],.056,cream,.06,posts)
}
