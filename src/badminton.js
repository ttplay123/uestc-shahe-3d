import * as T from 'three';
import {stand,st,offset,span} from './north-grid.js';
import {hall,hallDoors,hallSide} from './stand-layout.js';

const {near,far,inner,outer,door}=hall;
const eave=3.66,metal='#3b4952',iron='#495762',hem='#778388';
const high=[[inner,eave],[inner+3.6,8.72],[(inner+outer)/2,hall.peak],[outer-3.6,8.72],[outer,eave]];

// One mipmapped sheet for the blue-grey rolled steel. The crests stay
// legible up close without hundreds of flickering strips at street scale.
function cladding({scene}){
 const c=document.createElement('canvas').getContext('2d');
 c.canvas.width=64;c.canvas.height=32;
 const g=c.createLinearGradient(0,0,64,0);
 for(const [t,tint] of [[0,'#36444e'],[.13,'#637480'],[.27,'#697983'],[.38,'#435362'],[.55,'#3a4955'],[.96,'#3b4a55'],[1,'#36444e']])g.addColorStop(t,tint);
 c.fillStyle=g;c.fillRect(0,0,64,32);
 const tex=new T.CanvasTexture(c.canvas);
 tex.wrapS=T.RepeatWrapping;tex.anisotropy=4;tex.colorSpace=T.SRGBColorSpace;
 const v=[],uv=[];
 function panel(f,x,X,y,h){
  if(X<=x||h<=y)return;
  for(const [u,t] of [[x,y],[X,y],[x,h],[X,y],[X,h],[x,h]]){
   const p=f.at(u,0);v.push(p[0],t,-p[1]);uv.push(u/.128,t/eave)
  }
 }
 function finish(){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshPhongMaterial({map:tex,shininess:17,specular:'#262732',side:T.DoubleSide}));
  mesh.receiveShadow=true;mesh.castShadow=true;scene.add(mesh)
 }
 return {panel,finish}
}

export function badminton(k){
 const {draw,pt,quad,tri,hitBox,fine,bars,stone,glowing,label,rod,clear,matte}=k;
 const q=draw(stand),length=far-near,depth=outer-inner,center=(near+far)/2;
 const {panel,finish}=cladding(k);
 const p=(s,t,h)=>pt(st(s,t),h);
 const shell='#e5e2d9';
 // The white membrane starts directly on top of the corrugated sides.
 // The two end walls close the whole sloping profile, including the ridge.
 for(let j=1;j<high.length;j++){
   const a=high[j-1],b=high[j];
   quad(p(near,...a),p(far,...a),p(far,...b),p(near,...b),j<2||j>3?'#cecfc9':'#ebebe5');
   for(let i=0;i<=10;i++){
     const s=near+length*i/10;
     rod(stand,[s,-a[0],a[1]+.009],[s,-b[0],b[1]+.009],.044,'#c1c2ba',bars)
   }
 }
 for(const s of [near,far]){
   for(let j=1;j<4;j++)tri(p(s,...high[0]),p(s,...high[j]),p(s,...high[j+1]),shell);
   for(const [t,y] of high.slice(1,-1))q(s,-t,(y+eave)/2,.052,y-eave,.041,'#c6c6be',fine);
   for(const y of [5.96,7.92]){
     const cut=(y-eave)*3.6/(8.72-eave);
     q(s,-(inner+outer)/2,y,.031,.022,depth-2*cut,'#c6c7bf',fine)
   }
   q(s,-(inner+outer)/2,eave,.117,.119,depth+.086,hem,bars)
 }
 // Seen from outside, the forecourt door is on the right. The pool
 // return has a separate door on the left, towards the grandstand.
 for(const f of [hallDoors[0],hallDoors[2]]){
   const a=draw(f),r=f.width/2;
   const [l,R]=[inner,outer].map(t=>f.local(st(f===hallDoors[0]?near:far,t))[0]).sort((a,b)=>a-b);
   for(const [u,v] of [[l,-r],[r,R]]){
     panel(f,u,v,.129,eave);
     a((u+v)/2,-.022,.072,v-u,.144,.167,'#999b93',stone);
     a((u+v)/2,.011,.15,v-u,.054,.069,hem,bars)
   }
   panel(f,-r,r,2.45,eave);
   a(0,-.046,1.246,f.width-.012,2.415,.086,metal);
   a(0,-.015,.047,f.width,.024,.202,'#878d89',stone);
   for(const x of [-r,r])a(x,.029,1.236,.066,2.447,.112,'#26323c');
   a(0,.027,2.45,f.width+.08,.089,.14,'#28353b');
   a(.065,.025,1.616,.246,.61,.033,'#253138');
   a(.065,.047,1.616,.176,.527,.024,'#fff4c7',glowing);
   a(-.487,.014,1.069,.068,.234,.033,'#242e35',bars);
   a(-.487,.046,1.105,.033,.035,.069,'#929b9e',bars);
   a(-.427,.087,1.105,.151,.031,.027,'#b3bdbd',bars);
   for(const y of [.261,1.996])a(.576,.012,y,.034,.123,.052,hem,bars)
 }
 const alley=span(st(near,inner),st(far,inner));
 panel(alley,-length/2,length/2,.061,eave);
 // Real openings on the outside road only. The inner wall has no canopy.
 const road=hallSide,b=draw(road);
 const apertures=[43.8,49.52,55.24,60.96,66.68,72.4,78.12].map(s=>[center-s,2.54,1.32,2.41]);
 apertures.push([center-door,2.49,.055,2.64]);apertures.reverse();
 let last=-length/2;
 for(const [u,w,y,h] of apertures){
   panel(road,last,u-w/2,.061,eave);
   panel(road,u-w/2,u+w/2,.061,y);panel(road,u-w/2,u+w/2,h,eave);
   b(u,0,(y+h)/2,w,h-y,.04,'#b1d6de',clear);
   for(const v of [y,h])b(u,.012,v,w+.084,.087,.14,metal);
   for(const dx of [-w/2,0,w/2])b(u+dx,.018,(y+h)/2,.071,h-y,.135,metal);
   if(y>1){
     for(const dx of [-w/4,w/4])b(u+dx,.021,(y+h)/2,.034,h-y,.075,hem,bars)
   }else{
     b(u,.036,1.326,w,.147,.102,metal);
     b(u,.101,1.326,.264,.218,.032,'#243036');
     label('2',road.at(u,.124),road.az,.16,.194,1.326,'#e5ebe9',null,'latin','A21');
     for(const x of [-.097,.097])b(u+x,.125,1.025,.036,.316,.074,hem,bars)
   }
   last=u+w/2
 }
 panel(road,last,length/2,.061,eave);finish();
 for(const t of [inner,outer]){
   q(center,-t,eave,length,.147,.152,hem,bars);
   q(center,-t,.066,length,.086,.095,'#606461',stone)
 }
 for(const x of [near,far])for(const t of [inner,outer])q(x,-t,eave/2,.108,eave,.108,iron,bars);
 const porch=draw(hallDoors[1]);
 porch(0,1.04,3.178,5.53,.141,2.19,'#374348');
 porch(0,2.112,3.177,5.56,.181,.092,'#526165',bars);
 for(const x of [-2.54,2.54])rod(hallDoors[1],[x,.11,2.41],[x,1.74,3.116],.076,iron);
 porch(0,.623,3.069,1.36,.055,.259,'#fff4dc',glowing);
 porch(0,.061,2.908,2.35,.386,.088,metal);
 label('羽毛球馆',hallDoors[1].at(0,.116),hallDoors[1].az,1.48,.276,2.91,'#edf4ef',null,'sans','A21');
 // Shallow courtside view through the closed glazed doors.
 q(center,-(inner+outer)/2,.05,length-.14,.036,depth-.12,'#438e80',k.neon);
 q(center,-inner-.119,1.816,length-.22,3.51,.075,'#bec8c1',k.neon);
 for(let i=0;i<6;i++){
   const x=44.7+7.98*i;
   for(const d of [-1,1]){
     q(x+d*3.04,-32.51,.076,.044,.007,13.4,'#e7e9d3',k.neon);
     q(x,-32.51-d*6.7,.076,6.12,.007,.044,'#f5f0d6',matte);
     q(x+d*3.08,-32.51,.835,.059,1.54,.069,'#e5b923',bars);
     q(x,-32.51-d*3.46,3.86,2.15,.057,.17,'#fff9de',glowing)
   }
   q(x,-32.51,1.597,6.16,.054,.059,'#ffffff',matte);
   k.sheet(stand,x,-32.51,.826,6.08,.757,'#4c5d5a',.086)
 }
 hitBox('A21',st(center,(inner+outer)/2),stand.az,length,8.68,depth,4.41)
}
