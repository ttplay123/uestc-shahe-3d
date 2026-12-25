import {offset} from './north-grid.js';
import {wings,core,serviceEnd,schoolEnd} from './software-plan.js';
import {streetParts} from './street-mesh.js';

// The external switchbacks are part of the elevation. The stairwell
// is separated from the road by a clipped planted strip, not a new
// entrance or an interior route.
function returnFlights(k){
 const door=k.draw(schoolEnd);
 door(10.412,.238,1.554,2.079,3.109,.114,'#aa9f88',k.stone);
 k.reveal(schoolEnd,10.412,.328,1.882,.047,2.924,k.portalsGlass,'#39494d',2,'#574f43');
 door(10.412,.392,2.399,1.943,.086,.099,'#514a41');
 for(const s of [-1,1])door(10.412+s*.099,.488,1.299,.045,.577,.052,'#bdc5c3');
 door(10.412,.455,3.167,2.437,.136,.831,'#d7d2be',k.stone);
 const q=k.draw(serviceEnd),ivory='#ece8db',liner='#c7c6bd',pitch=3.8925;
 const flight=1.866,deep=1.437;
 q(0,1.62,.109,6.21,.22,3.23,'#a8aa9a',k.stone);
 for(const s of [-1,1]){
   q(2.125*s,1.504,5.86,.306,11.74,.308,ivory,k.stone);
   q(2.495*s,.201,5.86,.293,11.74,.416,ivory,k.stone)
 }
 for(let i=0;i<3;i++){
   const b=i*pitch;
   for(const d of [0,1]){
     const x=d?-.02:.02,dir=d?1:-1,z=d?.955:2.472;
     const y=b+d*pitch/2;
     const at=(t,h)=>k.pt(serviceEnd.at(x+dir*flight*(t*2-1),z+deep*.5),y+t*pitch*.5+h);
     const rail=(l,r,L,H,c)=>k.quad(at(l,L),at(r,L),at(r,H),at(l,H),c);
     const n=12;
     for(let j=0;j<n;j++){
       const X=x+dir*flight*(2*(j+.5)/n-1);
       q(X,z,y+(j+.5)*pitch/(n*2),2*flight/n,.315,deep-.039,'#c7c7bc',k.stone);
       q(X,z,y+(j+1)*pitch/(n*2)+.092,2*flight/n-.019,.035,deep-.012,'#dfdbd1',k.bars)
     }
     rail(0,1,-.19,.88,ivory);rail(0,1,.88,.955,liner);
     const outer=z+deep*.5;
     for(const h of [-.183,.958]){
       const a=at(0,h),b=at(1,h);
       const inner=t=>k.pt(serviceEnd.at(x+dir*flight*(t*2-1),outer-(h>0?.132:deep)),y+t*pitch*.5+h);
       k.quad(a,b,inner(1),inner(0),h<0?liner:ivory)
     }
     const X=x+dir*(flight+.618),top=y+pitch*.5;
     q(X,1.721,top-.079,1.236,.235,3.032,liner,k.stone);
     q(X,3.171,top+.395,1.236,.978,.137,ivory,k.stone);
     q(X+dir*.556,1.641,top+.393,.127,.981,2.96,ivory,k.stone);
     q(X+dir*.556,1.641,top+.934,.146,.097,2.991,liner);
     q(X,3.17,top+.934,1.227,.099,.146,liner)
   }
   q(2.292,.134,b+1.574,1.321,3.12,.213,'#766c59',k.stone);
   q(2.292,.256,b+1.419,1.136,2.749,.096,'#3d4b50',k.glass);
   q(2.292,.32,b+1.424,.038,2.723,.054,'#bcc2bd')
 }
 q(-.017,1.69,11.72,6.362,.366,3.291,'#dedacb',k.stone)
}

export function softwareElevation(k){
 const {draw,stone,bars}=k,slots=[],guards=[],units=[],pipes=[];
 const ivory='#e6e1cc',light='#eae9da';
 for(const wing of wings){
   const {f,length:L,modules,pitch,floors,door,end,id}=wing,q=draw(f);
   const H=pitch*floors,extension=end?.14:.233;
   // The glazed top floor aligns with the outside edge of the galleries.
   q(L/2,.418,H-pitch/2,L,pitch-.218,.808,ivory,stone);
   // A continuous recessed backing masks the old mapped curtain wall.
   q(L/2,.071,H/2,L,H,.242,id==='A19'?'#dfdece':'#e4dfc8',stone);
   q(L/2,.183,.358,L,.722,.114,'#aaa696',stone);
   for(let i=1;i<=floors;i++){
     const roof=i===floors,y=i*pitch+(end?.008:0),t=roof?.34:.738,front=roof?1.232:1.016;
     q(L/2,front*.5,y-.046,L+extension,t,front,roof?light:ivory,stone);
     q(L/2,front-.047,y+t/2-.018,L+extension+.052,.069,.193,'#f5f0df',bars);
     q(L/2,front-.014,y-t/2-.107,L+extension,.092,.121,'#c0bcab');
     q(L/2,front*.5,y-t/2-.092,L,.061,front-.145,'#c9c7b8',stone)
   }
   const post=(x,y,h)=>{
     q(x,.223,y,.237,h,.401,light,stone);
     q(x,.541,H-.5*pitch,.144,pitch-.202,.753,light,stone);
     for(let j=1;j<floors;j++)if(pitch*j>y-h*.5)
       q(x,.656,pitch*j-.574,.193,.216,.58,'#d4d2c1',bars)
   };
   for(const {x,w,index,entry} of modules){
     const doorway=door!=null&&Math.abs(x-w/2-door)<4.666;
     const bottom=doorway?pitch+.243:0;
     if(!index&&end||x-w/2>.1||!end)post(x-w/2,(H+bottom)/2,H-bottom);
     const at=(z,y,a=x)=>({...offset(f,a,z),base:y});
     if(!entry&&(!end||x>12.69)){
       // Fixed guards stand proud of the ground-floor glazing.
       guards.push({...at(.385,1.928),width:w*.866,scaleY:1.774});
       if(index%3!==2)slots.push({...at(.193,3.168),width:w*.53})
     }
     if(!end)for(let j=1;j<floors-1;j++){
       const level=j*pitch;
       slots.push({...at(.207,level+3.183),width:w*.544});
       if(j===1&&!entry&&index%4!==1){
         const paired=id==='A22'&&(index===2||index===3);
         for(const side of paired?[-.563,.563]:[index%2?-.812:.832])
           units.push(at(.496,level+1.192,x+side))
       }
     }
     if((!end&&index%5===1&&!entry)||(end&&index===1)){
       for(let m=0;m<floors-1;m++)pipes.push({...at(.42,pitch*m,x-w/2),scaleY:pitch})
     }
   }
   post(L,H/2,H)
 }
 const p=draw(core);
 p(3.223,.113,9.674,6.48,19.361,.323,'#dfdac5',stone);
 for(let i=0;i<5;i++){
   const h=i*3.87;
   for(const x of [1.69,4.738]){
     k.reveal(core,x,.288,1.741,h+.792,2.426,k.glass,'#5b6f70',3,'#dadbd2');
     p(x,.353,h+2.612,1.73,.041,.058,'#bfc6bf');
     slots.push({...offset(core,x,.268),width:1.486,base:h+3.452})
   }
   p(3.234,.301,h+.153,6.488,.259,.308,'#c4bda9',stone)
 }
 for(const x of [.316,3.206,6.142])p(x,.426,9.62,.283,19.261,.412,'#eee7d7',stone);
 p(3.224,.32,19.54,6.854,.407,.943,'#dfdacf',stone);
 returnFlights(k);
 streetParts(k.scene,'airSlots',slots,false);
 streetParts(k.scene,'securityGrid',guards,false);
 k.fittings.condenser.push(...units);
 streetParts(k.scene,'rainPipe',pipes,false)
}
