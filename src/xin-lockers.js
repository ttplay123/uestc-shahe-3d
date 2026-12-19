import * as T from 'three';
import {xin} from './places.js';
import {lockers} from './xin-layout.js';

const gold='#f1b220',steel='#838d96',white='#e8ecee',tank='#424d53',ink='#202732';
const narrow=[1.4,1,1,1,1,1,1.38],yellow=[1.28,1.23,1,1,1,1,1.28];
// The white run has three triple cabinets. The taller yellow hood covers
// six columns, followed by a lower hood and a wide-window return on the right.
const styles=[
 {groups:3,cols:3,top:2.234,roof:2.499,lip:.342,rows:narrow},
 {groups:2,cols:3,top:2.127,roof:2.703,lip:.481,rows:yellow},
 {groups:2,cols:3,top:2.072,roof:2.378,lip:.304,rows:yellow},
 {groups:2,cols:2,top:2.071,roof:2.475,lip:.277,rows:narrow}
];
function spans(){
 const [[f,w],[side,size],[end,width]]=lockers;
 const split=size*.516;
 return [[f,w],[xin.frame(side.at((split-size)/2,0),side.az),split],
    [xin.frame(side.at(split/2,0),side.az),size-split],[end,width]]
}
export function lockerBank(scene,{draw,rod,glowing,posts,low}){
 const {gate}=xin;
 const tile=draw(gate);
 // Tiled back of the stair enclosure and the return at the entrance.
 tile(-5.62,8.847,1.651,.098,3.28,8.76,'#a69f94');
 for(let j=0;j<=9;j++)tile(-5.566,8.847,2.34+j*.102,.014,.011,8.4,'#595e62');
 for(let j=0;j<=55;j++)tile(-5.563,4.686+j*.151,2.789,.014,.954,.011,'#5c5b58');
 tile(-4.57,5.225,1.59,2.24,3.16,.124,'#ada69e');
 for(let j=0;j<4;j++)tile(-4.57,5.29,.61+j*.739,2.212,.009,.012,'#696967');
 const sections=[];
 let sequence=0;
 for(const [i,[f,width]] of spans().entries()){
   const q=draw(f),mt=i>0,colour=mt?gold:white;
   const {groups:n,cols,top,roof,lip,rows}=styles[i],w=width/n;
   const shelf=top-.174,foot=.153,unit=(shelf-foot-.065)/rows.reduce((a,b)=>a+b);
   // Hoods, cantilever brackets, underside seams, diffuse strip lights.
   q(0,lip/2-.33,roof,width+.014,.044,.66+lip,mt?gold:steel);
   q(0,lip,roof-.019,width+.018,.056,.035,mt?'#d0940d':tank);
   for(let k=0;k<=n;k++){
     const x=(k-n/2)*w;
     q(x,-.536,(top+roof)/2,.051,roof-top+.055,.078,mt?gold:steel);
     q(x,lip/2-.333,roof-.026,.021,.018,.65+lip,mt?'#c28b0c':tank);
     rod(f,[x,-.57,top-.119],[x,lip-.129,roof-.043],.025,mt?gold:steel)
   }
   if(i===1||i===3){
     q(0,-.404,top+.159,width-.034,.299,.065,'#d69c16');
     q(0,-.368,top+.163,width*.76,.188,.026,'#f3ead0');
     for(let j=0;j<3;j++)q(0,-.344,top+.107+j*.053,width*(j===2?.43:.59),.016,.014,'#7e7255')
   }
   if(i!==3){
     q(-width*.399,lip-.153,roof-.073,.119,.103,.119,'#f2f2e9',posts);
     q(-width*.399,lip-.153,roof-.144,.096,.065,.096,ink,posts)
   }
   for(let m=0;m<n;m++){
     const u=(m+.5-n/2)*w;
     q(u,-.361,(top+foot)/2,w-.014,top-foot,.693,colour);
     q(u,-.003,(shelf+foot)/2,w-.047,shelf-foot-.051,.052,tank);
     q(u,.013,(top+shelf)/2,w-.012,.168,.079,colour);
     q(u,-.022,top+.014,w-.035,.027,.082,mt?'#fff5c2':'#ffbc7c',glowing);
     q(u,-.023,roof-.038,w*.886,.023,.032,mt?'#ffe578':'#f8d9bb',glowing);
     for(const s of [-1,1]){
       q(u+s*(w*.5-.048),-.292,.099,.069,.192,.503,colour);
       q(u+s*(w*.5-.048),-.025,.055,.077,.064,.071,steel);
       q(u+s*(w*.5-.017),.011,(shelf+foot)/2,.033,shelf-foot,.079,colour)
     }
     const wd=(w-.059)/cols;
     let y=shelf-.032;
     const slots=rows.map((factor,k)=>{
       const hd=unit*factor,h=y-hd/2;y-=hd;
       for(let j=0;j<cols;j++){
         const a=u+(j-(cols-1)/2)*wd;
         q(a,.034,h,wd-.008,hd-.009,.056,white);
         if(!low){
           q(a+wd*.451,.069,h+.033,.009,.079,.014,'#a4a9a3');
           q(a,.066,h-hd*.477,wd-.015,.005,.008,'#898d91')
         }
       }
       return {h,hd}
     });
     if(!mt){
       q(u+wd*.461,.084,slots[2].h,.069,.147,.079,'#203b61');
       q(u+wd*.461,.13,slots[2].h,.043,.012,.007,'#65e9ff',glowing)
     }
     if(i===1&&m===0)sequence=0;
     sections.push({f,mt,u,w,top,shelf,wd,cols,slots,first:1+sequence,wide:i===3});
     sequence+=cols*rows.length
   }
 }
 // One atlas for the entire L. Numbers and screen graphics are illustrative.
 // No photo of the scanner, order details or live pickup codes.
 let detail;
 function build(){
   const c=document.createElement('canvas'),scale=low?.5:.875;
   const width=512,height=672;
   c.width=width*3*scale;c.height=height*3*scale;
   const ctx=c.getContext('2d');ctx.scale(scale,scale);
   const pos=[],uv=[],index=[];
   function face(f,x,z,y,w,h,a,b,d,e){
     const o=pos.length/3;
     for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
       const p=f.at(x+w*(i-.5),z);
       pos.push(p[0],y+h*(j-.5),-p[1]);uv.push((a+1+(d-2)*i)/(width*3),1-(b+1+(e-2)*(1-j))/(height*3))
     }
     index.push(o,o+1,o+2,o,o+2,o+3)
   }
   function card(x,y,w,h,r,fill){
     ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()
   }
   function type(text,x,y,size,color){
     ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;
     ctx.font='bold '+size+'px "Microsoft YaHei",sans-serif';ctx.fillText(text,x,y)
   }
   for(const [i,{f,mt,u,w,top,shelf,wd,cols,slots,first,wide}] of sections.entries()){
     const a=i%3*width,b=Math.floor(i/3)*height;
     const band=ctx.createLinearGradient(a,b,a+width,b);
     const lit=mt?'#ffe421':'#ff6814';
     band.addColorStop(0,lit);band.addColorStop(.55,mt?'#fff68b':'#fa4c13');band.addColorStop(1,lit);
     card(a,b,width,63,4,band);
     if(mt){
       type('美团外卖柜',a+(wide?256:191),b+31,43,'#755515');
       if(!wide)type('扫码存取',a+419,b+32,28,'#846726')
     }else{
       card(a+5,b+4,112,55,5,'#fffaea');
       type('扫码存取',a+61,b+31,23,ink);
       type('淘宝闪购',a+255,b+32,39,'#fffdf2');
       type('取餐柜',a+447,b+32,29,'#fffaf0')
     }
     face(f,u,.058,(top+shelf)/2,w-.037,.153,a,b,width,63);
     for(let j=0;j<cols;j++)for(const [k,{h,hd}] of slots.entries()){
       const number=first+j*slots.length+k;
       const dx=Math.floor(width/cols),x=a+j*dx,y=b+69+k*86;
       const on=(number*11+(mt?5:1))%13<3,scan=!wide&&k===(mt?1:2)&&j===1;
       const grad=ctx.createLinearGradient(x,y,x+dx-4,y+82);
       grad.addColorStop(0,'#f6f8fb');grad.addColorStop(1,mt?'#e2e2da':'#bdc7d2');
       card(x,y,dx-2,84,2,grad);
       const win=wide?175:mt?91:k===0||k===6?75:88;
       const edge=x+(dx-win)/2,deep=!k||k===6;
       type(String(number),x+dx/2,y+12,deep?17:21,mt?'#453825':'#182c3b');
       const len=deep&&!mt?42:48;
       card(edge-2,y+20,win+4,len+4,5,'#767e83');
       card(edge,y+22,win,len,4,on?'#ffefba':'#101924');
       if(scan){
         card(edge-7,y+19,win+14,55,5,'#202639');
         card(edge-2,y+23,win+4,45,1,'#ebeef0');
         type('点击取餐',x+dx/2,y+46,18,'#35578b')
       }else{
         card(edge+3,y+25,win-6,7,3,on?'#fff7d5':'#253341');
         if(on)card(edge+win*.229,y+36,win*.54,len-17,4,'#f6d48d')
       }
       if(!mt&&!k)card(x+8,y+67,dx-16,14,3,'#182330');
       face(f,u+(j-(cols-1)/2)*wd,.064,h,wd-.013,hd-.013,x,y,dx-2,84)
     }
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index);
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=low?2:4;
   detail=new T.Mesh(geo,new T.MeshBasicMaterial({map}));
   scene.add(detail)
 }
 return camera=>{
   const {x,y,z}=camera.position;
   const close=(x-gate.center[0])**2+(z+gate.center[1])**2+y*y<(low?34:47)**2;
   if(close&&!detail)build();
   if(detail)detail.visible=close
 }
}
