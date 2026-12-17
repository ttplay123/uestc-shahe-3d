import {places} from './places.js';

export function drinks(shop,{pos,draw:q,selectable,label,glowing,posts,lobby}){
 const {id,center,az,width:w,depth:d}=shop,coffee=id==='L03',v=d/2;
 const color=coffee?'#28504a':'#403736',edge=coffee?'#538071':'#d6b981',milk='#fff7e9';
 const pale=coffee?'#e6edf3':'#ecd1a7',black='#26383f',steel='#b9c2bc',wood='#ae7854';
 const name=(text,x,z,width,h,y,ink='#fff')=>label(text,pos(x,z),az,width,h,y,ink,null,'sans',id);
 selectable(id,center,az,1.96,w,3.92,d+.81);
 q(0,-.07,1.91,w,3.81,d-.09,pale);
 q(0,v-.071,1.442,w-.28,2.72,.1,black);
 q(0,v+.22,.095,w+.28,.19,1.15,'#a59f91');
 q(0,v+.18,3.255,w+.18,1.15,.61,color);
 q(0,v+.15,3.882,w+.28,.11,.85,pale);
 q(0,v+.435,2.718,w+.32,.087,.36,milk);
 q(0,v+.57,2.598,w+.04,.145,1.24,color);
 q(0,v+1.17,2.556,w+.04,.074,.091,edge);
 q(0,v+1.12,2.492,w-.43,.054,.067,'#fff4df',glowing);
 for(const side of [-1,1]){
   q(side*(w/2-.105),v+.203,1.36,.219,2.56,.42,pale);
   q(side*(w/2-.232),v+.336,1.36,.059,2.56,.088,color)
 }
 if(!coffee)name(places[id].name,0,v+.503,6.32,1.034,3.254);
 if(coffee){
   label('luckin coffee',pos(-.81,v+.509),az,6.69,.94,3.29,'#fff',null,'latin',id);
   q(2.6,v+.5,3.25,.028,.64,.03,milk);
   name('瑞幸',3.47,v+.506,1.32,.47,3.48);
   name('咖啡',3.47,v+.506,1.32,.47,3.065)
 }else{
   for(const y of [2.76,3.8])q(0,v+.463,y,w+.19,.055,.061,milk,glowing);
   q(-3.49,v+.53,3.25,.58,.64,.1,'#b92a24',glowing)
 }
 const x=-w/2+1.289;
 for(const s of [-1,1]){
   q(x+s*.468,shop.glass,1.347,.91,2.362,.14,'#395b67',lobby);
   q(x+s*.938,v+.232,1.37,.075,2.46,.17,steel);
   q(x+s*.126,v+.274,1.226,.039,.52,.059,milk)
 }
 q(x,v+.165,1.35,.069,2.433,.22,steel);
 q(x,v+.223,.73,1.85,.14,.069,color);
 const b=1.065,len=w-2.86;
 q(b,v+.28,.593,len,.94,.76,pale);
 for(let i=0;i<48;i++)q(b+len*(i-23.5)/48,v+.666,.591,.033,.769,.032,coffee?'#b5cad7':wood);
 q(b,v+.45,1.062,len+.12,.124,1.03,coffee?black:wood);
 q(b,v+.088,1.836,len,1.36,.023,'#364c55',lobby);
 for(let i=0;i<3;i++){
   const k=b+(i-1)*len/3;
   q(k,v+.18,2.231,len/3-.084,.48,.11,black);
   q(k,v+.246,2.235,len/3-.161,.405,.052,i===1?color:pale);
   if(i===1){name('取 餐',k,v+.293,1.08,.33,2.252);continue}
   for(let row=0;row<3;row++)for(const s of [-1,1]){
     q(k+.389*s,v+.28,2.343-row*.107,.598-row*.094,.041,.027,row===0?color:'#907a61')
   }
 }
 q(b-1.86,v+.305,1.5,1.283,.685,.48,steel);
 q(b-1.86,v+.542,1.44,1.078,.398,.113,black);
 q(b-1.86,v+.594,1.778,1.182,.124,.107,color);
 for(let j=0;j<4;j++){
   const x=b+.91+j*.389,z=v+.56,h=.262+j%2*.055;
   q(x,z,1.13+h/2,.174,h,.17,j%2?color:milk,posts);
   q(x,z,1.13+h,.196,.04,.195,milk,posts);
   q(x,z,1.184+h,.013,.119,.013,color,posts)
 }
 q(b-.38,v+.59,1.189,.096,.192,.087,black);
 q(b-.38,v+.68,1.396,.54,.378,.086,black);
 q(b-.38,v+.731,1.396,.493,.323,.019,'#8badba');
}
