import {offset} from './north-grid.js';

export const serif='"STKaiti","KaiTi","Kaiti SC",serif';
export function crest(art,f,x,z,y,size){
 art.face(f,x,z,y,size,size,(c,w,h,put)=>{
   const a=Math.min(w,h)/2,b='#145e9c';
   c.save();c.translate(w/2,h/2);
   const circle=(r,color)=>{c.fillStyle=color;c.beginPath();c.arc(0,0,r*a,0,2*Math.PI);c.fill()};
   circle(.99,b);circle(.94,'#f9faf9');circle(.91,b);circle(.694,'#cadfe5');
   const name='电子科技大学';
   for(let i=0;i<6;i++){
     c.save();c.rotate((i-2.5)*.426);
     put(name[i],0,-a*.801,a*.211,'white',a*.307,serif);
     c.restore()
   }
   put('1956',0,a*.801,a*.176,'#fff',a*.771,'Georgia');
   c.lineWidth=a*.054;c.strokeStyle=b;
   for(let s=0;s<3;s++){
     c.save();c.rotate(Math.PI*s/3);
     c.beginPath();c.ellipse(0,0,.594*a,.188*a,0,0,Math.PI*2);c.stroke();c.restore()
   }
   circle(.092,b);c.restore()
 },184)
}
export function cyclePanel(k,art,f,text,sub,base=0,w=.837,h=1.21,ink='#236193'){
 const q=k.draw(f);
 for(const s of [-1,1]){
   k.rod(f,[s*(w*.5-.026),.211,base+.022],[s*(w*.5-.026),0,base+h+.327],.043,'#b7c3c2');
   k.rod(f,[s*(w*.5-.026),-.328,base+.022],[s*(w*.5-.026),0,base+h+.327],.042,'#b7c3c2')
 }
 q(0,0,base+h/2+.326,w,h,.079,ink);
 art.face(f,0,.045,base+h/2+.326,w-.019,h-.028,(c,W,H,t)=>{
   c.fillStyle=ink;c.fillRect(0,0,W,H);t(text,W/2,H*.161,H*.126,'#f6fcfc',W*.899);
   t(sub,W/2,H*.336,H*.085,'#e9f1eb',W*.897);
   for(let i=0;i<7;i++){c.fillStyle=i===0?'#e5dbb3':'#adc5de';c.fillRect(W*.105,H*(.47+i*.061),W*(i%3?.77:.633),Math.max(1,H*.009))}
 },142)
}
export function sortBins(k,art,f,n=4,pitch=.94,b=0,shed=false){
 const q=k.draw(f);
 if(shed){
   for(const x of [-n*.5*pitch,n*.5*pitch])q(x,-.35,1.247+b,.129,2.48,.131,'#535f5d');
   q(0,-.408,1.313+b,n*pitch,.928,.091,'#c8d6d2');
   q(0,0,b+2.553,n*pitch+.553,.151,1.701,'#676f72');
   q(0,.872,b+2.421,n*pitch+.414,.351,.117,'#284b49');
   art.sign(f,0,.939,b+2.418,Math.min(n*pitch-.15,3.8),.304,'生活垃圾分类投放点','#e5f1ea',undefined,124);
   q(0,.227,b+2.454,n*pitch-.221,.056,.133,'#fff5d8',k.glowing)
 }
 for(let i=0;i<n;i++){
   const x=(i-(n-1)/2)*pitch,t=i%4,col=['#a93837','#45846b','#51575b','#3b6793'][t];
   q(x,0,b+.568,pitch*.81,.925,.669,col);q(x,.021,b+1.062,pitch*.87,.073,.75,col);
   q(x,.351,b+.921,pitch*.437,.114,.056,'#202827');
   q(x,.358,b+1.062,pitch*.256,.061,.083,'#acb5ae');
   for(const s of [-1,1])q(x+s*pitch*.31,0,b+.144,.088,.203,.187,'#242d2c');
   art.sign(f,x,.342,b+.574,pitch*.781,.221,['有害垃圾','厨余垃圾','其他垃圾','可回收物'][t],'#fcfcf9',undefined,118)
 }
}
// Simple eave with seam ribs and flashing. The actual wall is built per site.
export function tinRoof(k,f,w,d,h,color='#526d87',pitch=.122){
 const q=k.draw(f);
 for(const s of [-1,1]){
   const z=s*d/4;
   const roof=offset(f,0,z,Math.PI/2);
   k.incline(roof,-d/4,d/4,0,h-pitch*(s===1?1:0),h-pitch*(s===-1?1:0),.082,w,color);
   q(0,s*d/2,h-pitch-.066,w+.086,.18,.121,color)
 }
 q(0,0,h+.043,w+.018,.098,.164,'#94a4ad');
 const n=Math.ceil(w/.481);
 for(let i=0;i<=n;i++)for(const s of [-1,1]){
   const x=w*(i/n-.5);
   k.rod(f,[x,0,h+.063],[x,s*d/2,h-pitch+.054],.048,'#849ba7',k.fine)
 }
}
