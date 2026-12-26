import * as T from 'three';
import {library,libraryPoint as at,cases} from './library-layout.js';
import {streetParts} from './street-mesh.js';
import {plaques} from './video-kit.js';

const f={at,az:library.az};
const place=(x,z,base,width=1,scaleY=1)=>({center:at(x,z),az:f.az,base,width,scaleY});

// Re-draw the LED screen as part of the signage atlas. The source photo
// stays local. The main building is a stepped silhouette with a long plinth.
function display(c,w,h,put){
 const sky=c.createLinearGradient(0,0,0,h);
 sky.addColorStop(0,'#3092cf');sky.addColorStop(.54,'#e1f1f1');sky.addColorStop(1,'#6c8485');
 c.fillStyle=sky;c.fillRect(0,0,w,h);
 for(let k=-8;k<=8;k++){
   const x=w*(.5+(k-.5)/17),y=h*(Math.abs(k)>6?.511:Math.abs(k)>4?.44:.331);
   c.fillStyle=Math.abs(k)%2?'#ddd8d2':'#f1efe8';c.fillRect(x,y,w/17+.5,h-y);
   for(let i=0;i<4;i++){
     c.fillStyle='#657279';c.fillRect(x+w*.015,y+(h*.83-y)*i/4,w*.026,h*.044)
   }
 }
 c.fillStyle='#4c494a';c.fillRect(w*.256,h*.684,w*.488,h*.128);
 c.fillStyle='#8e8e8d';c.fillRect(0,h*.81,w,h*.19);
 c.fillStyle='#333840';c.fillRect(0,h*.94,w,h*.06);
 for(const [s,y,size] of [['一研为定  战必有成',.271,.258],['加油，考研人！',.54,.186]]){
   c.font='bold '+Math.round(h*size)+'px "STKaiti","KaiTi",serif';
   c.textBaseline='middle';c.textAlign='center';c.lineJoin='round';
   c.lineWidth=h*.039;c.strokeStyle='#fff9ea';c.strokeText(s,w*.5,h*y,w*.874);
   c.fillStyle='#bc2225';c.fillText(s,w*.5,h*y,w*.874)
 }
 put('UESTC LIBRARY',w*.856,h*.881,h*.083,'#ffda9e',w*.249,'Arial, sans-serif')
}

export function libraryFront(scene,kit,q,bottom,lit,foyer){
 const {finishBatch,reflection,fittings}=kit;
 const signs=plaques({scene,pt:([x,y],z)=>[x,z,-y]},512);
 const clear=[],rails=[],rollers=[];
 const aluminium='#bdc4c2',charcoal='#3c4444',glow='#f2f4d9';
 const joints=[-15.64,-12.928,-7.8,-2.64,2.64,7.8,12.928,15.64];
 q(0,-.074,.913,31.61,.065,.882,'#88847e');
 for(const x of joints){
   q(x,-.25,2.891,.533,3.881,1.364,'#a5aead');
   for(let j=0;j<4;j++)q(x,.433,1.445+j*.975,.563,.958,.059,'#c1c6c4');
   q(x,.35,4.798,.595,.231,.347,'#99a29c')
 }
 for(let j=0;j<joints.length-1;j++){
   const span=joints[j+1]-joints[j]-.55,x=(joints[j]+joints[j+1])/2;
   const gate=Math.abs(j-3)===1,desk=j===3;
   const y=gate?3.288:desk?3.339:3.216;
   const count=span<3?2:4;
   for(const s of [-1,1])q(x+s*(span/2-.03),.343,2.908,.057,3.859,.124,charcoal);
   q(x,.225,4.711,span,.332,.369,'#838e8e');
   q(x,.423,4.583,span-.019,.058,.088,aluminium);
   q(x,.378,y,span,.116,.101,aluminium);
   // Transoms sit in the glazing plane. Do not leave the old exterior
   // stand-ins floating in front of the mullions when seen from indoors.
   q(x,.303,y,span-.038,.13,.111,'#a2adad',foyer);
   if(!desk)for(const a of [-1,1])q(x+a*span*.229,.169,4.512,span*.322,.046,.123,glow,lit);
   if(!desk){
     q(x,.31,(y+4.54)/2,span-.064,4.54-y,.018,'#7e918e',clear);
     for(let i=1;i<count;i++)q(x+span*(i/count-.5),.321,(y+4.54)/2,.017,4.54-y,.054,'#8b9994')
   }
   if(gate){
     rails.push(place(x,.344,y,span-.046));
     fittings.threshold.push(place(x,.391,bottom,span-.023));
     signs.sign(f,x,.456,y,.582,.286,x<0?'出 口':'入 口','#eff0db','#252e31',221,x<0?'EXIT':'ENTRANCE')
   }else{
     q(x,.366,bottom+.069,span,.124,.142,aluminium);
     q(x,.334,(y+bottom)/2,span-.063,y-bottom-.048,.024,'#90a4a0',clear);
     for(let i=1;i<count;i++)q(x+span*(i/count-.5),.362,(y+bottom)/2,.037,y-bottom-.025,.064,'#aab2af');
     if(desk){
       q(0,.391,3.917,span-.139,1.317,.19,'#242c31');
       signs.face(f,0,.492,3.917,span-.229,1.173,display,100)
     }else{
       // V03 near the exit, P63: white blinds over the reading ledge.
       const low=2.05+.063*Math.cos(j*2.17);
       q(x,.242,(y+low)/2,span-.114,y-low,.021,'#d4dad7',foyer);
       rollers.push(place(x,.255,low-.013,span-.096))
     }
   }
 }
 const unit=new T.BoxGeometry();
 const panes=new T.MeshPhongMaterial({transparent:true,opacity:.39,depthWrite:false,envMap:reflection,
   specular:0x6d7975,shininess:82,combine:T.MixOperation,reflectivity:.43});
 for(const [shapes,m] of [[clear,panes]]){
   const mesh=finishBatch(shapes,unit,m,false);
   mesh.layers.set(1)
 }
 for(const [name,items] of [['stripRail',rails],['shadeRail',rollers]])
   streetParts(scene,name,items,false);
 for(const [idx,[u,v,w,d]] of cases.entries()){
   const h=idx===0?2.21:1.63,col=['#4b99ae','#627d72','#486681','#953331','#8d9999'][idx];
   q(u,v,bottom+.09,w,.183,d,'#646965');
   q(u,v,bottom+h/2+.067,w-.028,h-.114,d-.074,col);
   const z=v+d*.5;
   q(u,z-.042,bottom+h*.524,w-.122,h-.257,.058,idx?'#e7e5dd':'#8cbcb6',foyer);
   q(u,z,bottom+h*.877,w-.141,.183,.039,idx?col:'#6e9735');
   for(let j=0;j<7;j++)q(u,z,bottom+h*(.316+.064*j),w*(.677+.09*Math.cos(j+idx)),.019,.016,idx?'#66736f':'#6b8f83')
 }
 signs.flush();
 return night=>{
   panes.opacity=.419-.193*night;panes.reflectivity=.48-.32*night;
 }
}
