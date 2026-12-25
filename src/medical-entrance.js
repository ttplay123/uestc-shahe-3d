import {offset} from './north-grid.js';
import {crest} from './survey-props.js';
import {corner as f,landing,portalColumns,faceWest,faceSouth,glazedBays,incline,pots,medBoard,medBin} from './medical-plan.js';

const {height:h,base,step,top,n,back,end,soffit,roof,width}=landing;
const trim='#647179',joint='#999995',tile='#dfdfd8',steel='#bac2c1',ink='#263e68';
const faces=[faceSouth,faceWest];

// The treads turn as one piece. Split at their inside corner so neither
// a pair of coincident tops nor an invisible diagonal wall is needed.
function stair(k){
 const q=k.draw(f);
 const slab=(l,a,r,b,y,c)=>q((l+r)/2,(a+b)/2,(y+.019)/2,r-l,y-.019,b-a,c,k.stone);
 slab(-top,-back,0,top,h,'#c6c5bd');
 slab(0,0,end,top,h,'#c6c5bd');
 for(let i=0;i<n;i++){
   const a=top+step*i,b=a+step,y=h-i*(h-base)/n;
   const shade=i%2?'#bfbeb8':'#c8c7c1';
   slab(-b,-back,-a,b,y,shade);
   slab(-a,a,incline.returnX,b,y,shade);
   q(-b-.009,(b-back)/2,y-.033,.025,.065,b+back,'#666b6d',k.bars);
   q((incline.returnX-b)/2,b+.009,y-.033,incline.returnX+b,.065,.025,'#666b6d',k.bars);
   for(const d of [.061,.105]){
     q(d-b,(b-back)/2,y+.003,.014,.007,b+back,'#888883',k.fine);
     q((incline.returnX-a)/2,b-d,y+.003,incline.returnX+a,.007,.014,'#888883',k.fine)
   }
 }
 for(let i=-5;i<=1;i++)q(-top/2,2.24*i-.51,h+.002,top,.005,.011,'#989996',k.fine);
 for(let i=1;i<=6;i++)q(i*2.24,top/2,h+.002,.011,.005,top,'#989996',k.fine);
 const {x,z,width:w,returnX:r}=incline;
 slab(r,z,x,z+w,h,'#b1b2af');
 const l=z+w-.055;
 for(const a of [.24,.645,.936]){
   k.rod(f,[r+.044,l,h+a],[x,l,h+a],a>.9?.058:.037,steel,k.stainless);
   k.rod(f,[r+.044,z,h+a],[r+.044,l,h+a],a>.9?.058:.037,steel,k.stainless)
 }
 for(const t of [z,l])k.rod(f,[r+.044,t,h],[r+.044,t,h+.936],.052,steel,k.stainless);
 k.incline(f,x,end,z+w/2,h-.264,base-.264,.528,w,'#b1b2af',k.stone);
 for(const t of [z+.055,z+w-.055]){
   k.incline(f,x,end,t,h+.024,base+.024,.052,.096,'#8c9193',k.stone);
   for(const d of [.24,.645,.936])k.rod(f,[x,t,h+d],[end,t,base+d],d>.9?.058:.037,steel,k.stainless);
   for(let i=0;i<=5;i++){
     const l=i/5,a=x+(end-x)*l,y=h+(base-h)*l;
     k.rod(f,[a,t,y],[a,t,y+.936],.052,steel,k.stainless);
     q(a,t,y+.057,.126,.054,.126,trim,k.caps)
   }
 }
 // A return at the far end of the west gallery.
 q(-1.59,-back+.11,h+.214,3.18,.429,.216,'#9e9f99',k.stone)
}

function lobby(k){
 const q=k.draw(f);
 q(end/2,-back/2,soffit/2,end,soffit,back,'#bcbdb8',k.stone);
 for(const portal of faces){
   const b=k.draw(portal);
   for(const {portal:face,x:mid,w,h:glassHeight} of glazedBays){
     if(face!==portal)continue;
     b(mid,.038,h+1.696,3.994,3.392,.071,'#253035');
     k.reveal(portal,mid,.105,w,h+.041,glassHeight,k.portalsGlass,'#34474a',4,'#354243');
     b(mid,.236,h+2.588,3.901,.114,.062,trim);
     b(mid,.229,h+3.319,4.026,.175,.153,'#505756',k.bars);
     b(mid,.245,h+.084,3.85,.127,.065,trim,k.bars);
     k.fittings.threshold.push({...offset(portal,mid,.26),width:3.896,base:h+.002});
     for(const j of [-1.5,-.5,.5,1.5]){
       const x=mid+j*.956;
       b(x,.235,h+1.117,.883,.083,.018,'#9fafad',k.bars);
       if(Math.abs(j)<1){
         k.fittings.pull.push({...offset(portal,mid+Math.sign(j)*.139,.237),base:h+1.159});
         k.fittings.closer.push({...offset(portal,x+Math.sign(j)*.23,.241),base:h+2.477})
       }
     }
   }
   b(0,.143,h+1.98,.404,3.96,.301,'#c4c5c2',k.stone);
   for(const x of [-4.418,4.42])b(x,.113,h+1.98,.603,3.96,.228,'#babdbb',k.stone);
   b(0,.137,h+3.77,8.25,.468,.29,'#c7cac6',k.stone);
   // Small blue entry notices and a mat, set into the shade of the porch.
   b(.008,.318,2.36,.355,.717,.052,'#2e526c');
   for(let i=0;i<6;i++)b(0,.35,2.547-i*.069,i%3?.262:.195,.015,.01,'#c6d9da',k.fine);
   b(0,.927,h+.008,7.889,.016,1.021,'#525c5f',k.bars)
 }
 for(const [x,z] of portalColumns){
   q(x,z,(soffit+h)/2,width,soffit-h,width,tile,k.stone);
   q(x,z,h+.113,width+.039,.227,width+.039,'#999a95',k.stone);
   for(let i=1;i<=4;i++)q(x,z,h+.224+i*.787,width+.009,.012,width+.009,joint,k.fine)
 }
 // Two orthogonal walls, both opening onto the same covered landing.
 for(const d of faces)k.hitBox('A28',d.at(0,.112),d.az,9.3,3.98,.302,2.448)
}

function fascia(k,art,edge,length){
 const q=k.draw(edge),y=soffit+1.031;
 q(0,0,soffit+.862,length,1.724,.161,'#f3f4f1',k.matte);
 q(0,.026,soffit+1.744,length+.036,.058,.268,'#89969b');
 q(0,.014,soffit+.071,length+.03,.135,.229,'#c8cbc9');
 for(const s of [-1,1]){
   const d=length/2-2.766;
   q(s*(length/2-d/2),.118,soffit+.449,d,.084,.106,'#425364',k.bars)
 }
 const pitch=length/16;
 for(let i=1;i<16;i++)if(Math.abs(i-8)>2)q((i-8)*pitch,.084,y-.094,.009,1.518,.012,'#d1d4d4',k.fine);
 k.rod(edge,[-1.955,.082,y-.017],[-1.955,.169,y-.017],1.37,'#dce0e1',k.caps);
 crest(art,edge,-1.955,.182,y-.017,1.233);
 art.face(edge,.659,.117,y-.009,3.385,1.269,(c,w,h,t)=>{
   for(const [i,ch] of Array.from('医学院').entries()){
     const x=(i+.5)*w/3;
     t(ch,x+1.9,h*.356+3,h*.627,'#9ea8b5',w*.308);
     t(ch,x,h*.356,h*.627,ink,w*.308)
   }
   t('School of Medicine',w/2,h*.829,h*.236,ink,w*.992,'Arial, sans-serif')
 },183);
 k.hitBox('A28',edge.center,edge.az,length,1.69,.231,soffit+.85)
}

function canopy(k,art){
 const q=k.draw(f),l=roof+end,d=roof+back;
 q(-roof/2,(roof-back)/2,soffit+.158,roof,.316,d,'#efefea',k.matte);
 q(end/2,roof/2,soffit+.158,end,.316,roof,'#efefea',k.matte);
 q((end-roof)/2,(roof-back)/2,soffit+.41,l,.192,d,'#d3d4d0');
 q((end-roof)/2,(roof-back)/2,soffit+1.64,l-.16,.12,d-.16,'#c9cbc5');
 for(const x of [-1.556,1.323,5.56,10.72,13.94])q(x,1.934,soffit-.02,.249,.045,.249,'#fff6d5',k.glowing);
 for(const z of [-1.556,-5.55,-9.16,-12.01])q(-1.77,z,soffit-.02,.249,.045,.249,'#fff6d5',k.glowing);
 fascia(k,art,offset(f,(end-roof)/2,roof),l);
 fascia(k,art,offset(f,-roof,(roof-back)/2,-Math.PI/2),d);
 // The side returns are short and unlettered.
 q(-roof/2,-back,soffit+.86,roof,.161+1.559,.141,'#dedfdb');
 q(end,roof/2,soffit+.86,.151,1.724,roof,'#dedfdb');
 q(-roof/2,-back+.047,soffit+.27,roof,.09,.259,'#878f90');
 q(-roof/2,-back+.28,soffit+.91,roof,.462,.302,'#c8cac6');
 q(13.66,.461,h+1.983,3.324,3.967,.922,'#cecfcd',k.stone);
 for(let i=1;i<=4;i++)q(13.66,.927,h+.813*i,3.32,.016,.017,joint,k.fine)
}

function planters(k){
 const q=k.draw(f);
 for(const [i,[x,z]] of pots.entries()){
   q(x,z,h+.31,1.47,.608,.817,'#313735');
   q(x,z,h+.612,1.509,.058,.855,'#565750');
   q(x,z,h+.652,1.405,.028,.771,'#453c35');
   for(const j of [-1,0,1]){
     const u=x+j*.459;
     k.tuft(f,u,z+.059*Math.sin(i+j),h+.777,.374,.214+.088*(i%2),.358,
       ['#667f38','#495d31','#557035'][(j+2+i)%3],['#f4ddc2','#da9eac','#f7dcd8'])
   }
 }
}

function displays(k,art){
 const q=k.draw(medBoard);
 for(const x of [-2.279,0,2.279])q(x,0,1.197,.097,2.305,.11,'#3e4947');
 q(0,0,2.367,4.961,.132,.565,'#4a5352');
 for(const s of [-1,1]){
   q(s*1.141,0,1.544,2.229,1.459,.086,'#52615e');
   art.face(medBoard,s*1.141,.06,1.544,2.117,1.357,(c,w,h,t)=>{
     c.fillStyle=s>0?'#f1ebd2':'#e1e9df';c.fillRect(0,0,w,h);
     c.fillStyle=s>0?'#cdc5a1':'#659291';c.fillRect(0,0,w,h*.19);
     t(s>0?'医学院':'电子科技大学',w*.5,h*.101,h*.103,'#27444c',w*.77);
     for(let j=0;j<3;j++){
       const l=w*(.041+.318*j);
       c.fillStyle=['#a7b2a9','#7f9290','#bdad8c'][j];
       c.fillRect(l,h*.265,w*.284,h*.307);
       c.fillStyle='#8d8c7c';
       for(let i=0;i<6;i++)c.fillRect(l,h*(.637+i*.047),w*(i%3?.28:.193),h*.012)
     }
   },97)
 }
 const m=k.draw(medBin);
 m(0,0,.516,1.35,.873,.517,'#2c3333');
 m(0,0,1.213,1.372,.092,.534,'#212929');
 for(const x of [-.644,.644])m(x,0,1.04,.062,.328,.524,'#283031');
 for(let i=0;i<4;i++)m((i-1.5)*.323,.268,.509,.298,.699,.037,
   ['#3682aa','#ab5241','#508753','#979c9b'][i],k.bars)
}

// Narrow continuous bands above the porch. Adapt the last bay to meet
// the existing corner instead of adding a freestanding facade board.
function upperFloors(k){
 for(const [edge,len] of [[offset(f,4.043,-8.848,-Math.PI/2),13.06],
   [offset(f,9.741,-1.119),11.397]]){
   const q=k.draw(edge),pitch=26.91/7;
   q(0,-.688,15.8,len,22.22,1.376,'#d2d1c9',k.stone);
   for(let level=1;level<7;level++){
     const y=level*pitch,w=len-.81;
     q(0,.13,y+1.16,len,.227,.373,'#c7c8c1',k.stone);
     q(0,.201,y+1.037,len,.041,.278,'#838982',k.bars);
     const b=y+(level===1?2.561:1.379),height=level===1?.927:2.01;
     k.reveal(edge,0,.065,w,b,height,k.glass,'#536265',12,'#e1e2dc');
     q(0,.171,b+height*.725,w,.052,.076,'#e7e7e4',k.bars);
     if(level===1)continue;
     for(const i of [-1,1])k.fittings.condenser.push({...offset(edge,i*w*.31,.124),base:y+.473,width:.978,scaleY:.863,depth:.893})
   }
   for(const x of [-len/2+.139,len/2-.139])q(x,.126,16.598,.278,20.63,.284,'#dfdfd7',k.stone);
   q(0,.214,26.916,len+.12,.385,.673,'#e4e2d8',k.stone)
 }
}
export function medicalEntrance(k,art){
 stair(k);lobby(k);canopy(k,art);planters(k);displays(k,art);upperFloors(k)
}
