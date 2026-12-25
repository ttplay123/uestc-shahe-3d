import {chairBoxes} from './chair-rig.js';
import * as T from 'three';
import {offset,limit} from './north-grid.js';
import {food,room,longTables,booths} from './food-plan.js';
import {foodMaterials} from './food-finishes.js';

const y=room.floor,dark='#361e17',trim='#45261b',snow='#fffdf3',metal='#bbc2be';
function woodTables(k){
 const {draw,wood,marble,matte,posts}=k,chairs=chairBoxes(k.scene);
 for(const f of longTables){
  const q=draw(f);
  for(const s of [-1,1]){
   q(0,.758*s,y+.755,.814,.078,1.502,'#fcf2e7',wood);
   q(0,1.394*s,y+.608,.708,.082,.062,trim,matte);
   q(.332*s,0,y+.674,.064,.138,2.998,dark,matte);
   q(.332*s,0,y+.593,.051,.044,2.93,trim,matte);
   for(let j=-1;j<3;j++){
    const x=s*.597,z=(j-.5)*.719,part=chairs.draw(f.at(x,z),q);
    part(x,z,y+.444,.352,.051,.37,'#eee7df');
    for(const i of [-1,1]){
     for(const l of [-1,1])part(x+.132*i,z+.137*l,y+.212,.047,.424,.048,dark);
     part(x+.132*i,z,y+.22,.033,.043,.275,trim)
    }
    part(x,z,y+.156,.252,.044,.046,trim)
   }
   for(const sign of [-1,1])for(const z of [.12,1.401])q(s*.312,z*sign,y+.371,.079,.746,.082,dark,matte)
  }
 }
 chairs.finish();
 const leather='#573327';
 function booth(f,w){
  const q=draw(f);
  for(const s of [-1,1]){
   q(0,.928*s,y+.212,w,.399,.553,'#321d16',matte);
   q(0,.917*s,y+.429,w+.017,.135,.589,leather,matte);
   q(0,1.153*s,y+.758,w,.756,.139,leather,matte);
   q(0,1.151*s,y+1.135,w-.02,.057,.123,'#6c4134',matte);
   q(0,1.224*s,y+.673,w-.12,.015,.01,'#b49476',matte)
  }
  q(0,0,y+.774,w-.099,.074,.765,'#f0eee6',marble);
  q(0,0,y+.368,.117,.725,.117,'#3e3a2e',posts);
  q(0,0,y+.054,.62,.108,.41,'#4d433d',matte)
 }
 for(const {f,w} of booths)booth(f,w);
 const q=draw(food);
 for(const z of [-3.82,-1,1.81]){
  q(.401,z,y+.764,.625,.079,2.44,'#fef6eb',wood);
  for(const sign of [-1,1]){
   q(.36,z+.91*sign,y+.377,.083,.715,.092,trim,matte);
   q(.856,z+.62*sign,y+.443,.354,.061,.34,'#e9dbb7',wood);
   q(.856,z+.62*sign,y+.231,.095,.413,.106,dark,posts)
  }
 }
 // Fixed bench wrapping the column at the glazed corner.
 for(const s of [-1,1]){
  q(10.85,6.49+s*.754,y+.196,2.756,.391,.484,'#331d18',matte);
  q(10.85,6.49+s*.754,y+.429,2.81,.135,.515,leather,matte);
  q(10.85,6.49+s*.951,y+.782,2.81,.754,.128,leather,matte);
  q(10.85,6.49+s*.951,y+1.165,2.78,.047,.12,'#754b3b',matte)
 }
 q(12.041,6.49,y+.233,.417,.47,1.01,leather,matte);
 q(12.198,6.49,y+.788,.131,.762,1.76,leather,matte);
 // Small, round-ended stone top wrapping the existing structural column.
 const top=[food.at(9.52,6.003),food.at(9.52,6.865)];
 for(let j=0;j<=12;j++){
   const a=Math.PI*(j/12-.5);
   top.push(food.at(11.206+.431*Math.cos(a),6.434-.431*Math.sin(a)))
 }
 k.patch(top,y+.795,'#f0e6ca');
 for(let j=0;j<top.length;j++){
   const a=top[j],b=top[(j+1)%top.length];
   k.quad(k.pt(a,y+.735),k.pt(b,y+.735),k.pt(b,y+.795),k.pt(a,y+.795),'#8b7957')
 }
 q(11.12,6.438,y+.369,.095,.738,.095,trim,posts);
 q(8.655,-4.15,y+.59,.433,1.141,.51,metal,matte);
 q(8.655,-3.889,y+.856,.355,.305,.029,'#39546e',matte);
 q(9.25,-3.61,y+.246,.396,.462,.404,'#696260',matte);
 q(9.25,-3.61,y+.504,.429,.058,.437,'#322c2b',matte)
}
function service(k){
 const {draw,label,matte,indoor,neon,fine,marble,posts}=k,q=draw(food);
 const chrome='#b2b6ab';
 q(4.816,-6.917,y+1.54,9.632,3.08,1.744,snow,marble);
 q(5.89,-6.028,y+1.457,5.5,1.106,.075,'#3a4544',indoor);
 q(5.89,-5.992,y+2.46,5.64,1.129,.079,'#932734',indoor);
 q(5.87,-6.033,y+.451,5.52,.899,.258,'#b69453',indoor);
 q(5.87,-5.91,y+.938,5.62,.089,.321,chrome,matte);
 for(let i=0;i<9;i++){
  const x=3.5+.587*i;
  q(x,-5.902,y+1.001,.448,.056,.251,'#6d7872',indoor);
  q(x,-5.902,y+1.036,.389,.027,.201,['#c79851','#9a4a26','#799140'][i%3],indoor)
 }
 for(const x of [3.51,8.21]){
  q(x,-5.857,y+1.25,.048,.58,.045,chrome,matte);
  q(x,-5.85,y+1.513,.394,.202,.073,'#152030',indoor);
  q(x,-5.808,y+1.52,.32,.149,.038,'#4b899b',neon);
  q(x-.083,-5.786,y+1.557,.108,.024,.011,snow,neon)
 }
 for(const x of [1.056,9.155]){
  q(x,-6.017,y+1.169,x>9?.882:1.084,2.338,.118,'#382c23',indoor);
  q(x,-5.929,y+1.133,x>9?.788:.922,2.21,.093,'#5b4433',indoor);
  q(x+.32,-5.871,y+.974,.135,.057,.07,chrome,matte)
 }
 // Drinks fridge with two independently framed glass leaves.
 q(2.474,-5.694,y+1.064,1.169,2.128,.719,'#94242c',matte);
 q(2.474,-5.307,y+1,.99,1.71,.063,'#2b3836',indoor);
 for(let i=0;i<5;i++){
  q(2.474,-5.25,y+.172+i*.335,.984,.039,.115,'#dbdfd6',indoor);
  for(let j=0;j<8;j++){
   const x=2.046+.122*j,h=y+.333+i*.335;
   q(x,-5.218,h,.093,.252,.093,['#cc4238','#e79a45','#b4cf91','#63abb6','#408596'][(i+j*3)%5],k.soft);
   q(x,-5.217,h+.129,.043,.06,.043,snow,k.soft);
   q(x,-5.217,h-.018,.094,.066,.094,'#eee4cc',k.soft)
  }
 }
 q(2.474,-5.161,y+1,.996,1.74,.034,'#9eb4b4',k.clear);
 for(const x of [1.947,2.473,2.997])q(x,-5.131,y+1,.039,1.75,.043,chrome,matte);
 q(2.476,-5.213,y+1.996,1.156,.297,.297,'#bd2337',indoor);
 label('农夫山泉',food.at(2.477,-5.056),food.az,.952,.173,y+2.019,snow,null);
 const wall=offset(food,0,0,Math.PI/2);
 const side=draw(wall);
 for(const [x,w] of [[4.171,1.31],[.62,2.43],[-2.27,.92]]){
  side(x,.181,y+1.966,w+.14,1.09,.128,'#432b1d',indoor);
  const tv=x>4;
  side(x,.269,y+1.967,w,.94,.064,tv?'#273b57':'#ede4ca',indoor);
  if(tv){
   side(x,.32,y+2.01,w-.16,.51,.033,'#465e7f',neon);
   for(let i=0;i<3;i++)side(x,.34,y+1.55+i*.086,w*.79,.028,.021,'#a6c8df',neon)
  }else{
   for(let i=0;i<18;i++){
    const z=x+w*.041*(i-8.5),h=.28+.157*Math.sin(1.34*i)+.097*Math.sin(i*2.87);
    side(z,.307,y+1.627+h*.5,w*.0449,h,.014,i%3?'#75837d':'#a58e76',fine)
   }
  }
 }
}
function envelope(k){
 const {draw,matte,marble,indoor,neon,clear,stone,posts,fine,label}=k,q=draw(food);
 const {w,d,h,entry:e,half:a,threshold:l,toe}=room,D=d/2;
 q(l/2,0,y/2,l,y,d,'#928d82',stone);
 q(w/2,0,y+h+.17,w+.13,.34,d+.16,'#c2bba8');
 q(w/2,0,y+h-.047,w,.094,d,'#ece8e1',indoor);
 q(.04,0,y+1.762,.186,3.524,d,'#f9ebcf',marble);
 q(w/2,-D+.037,y+1.762,w,3.524,.17,'#f4ead3',marble);
 for(const [x,z] of [[9.23,-4.14],[10.19,-4.14],[10.37,6.28]]){
  q(x,z,y+1.727,.626,3.454,.643,snow,marble);
  q(x,z,y+.457,.644,.901,.653,'#b69a69',indoor);
  for(const h of [.12,.871])q(x,z,y+h,.655,.059,.669,'#5e492c',matte)
 }
 for(let j=0;j<5;j++)for(let i=0;i<6;i++){
  const x=1.376+j*2.35,z=-5.468+i*2.351;
  q(x,z,y+h-.11,.13,.032,.13,'#fffcef',posts);
  q(x,z,y+h-.129,.107,.017,.104,'#fff9e7',neon)
 }
 for(const x of [2.53,6.06,9.53]){
  q(x,0,y+h-.17,.933,.156,.92,'#cecbbf',matte);
  q(x,0,y+h-.264,.764,.052,.779,x===6.06?snow:'#7e7f77',x===6.06?neon:matte);
  if(x!==6.06)q(x,0,y+h-.294,.519,.023,.519,'#ecebe4',indoor)
 }
 for(const x of [.513,10.1,12.037])q(x,0,y+h-.208,.846,.262,d,'#ece7dd',indoor);
 for(const z of [-6.701,7.207])q(w/2,z,y+h-.21,w,.274,.863,'#ece7dd',indoor);
 for(const [lo,hi] of [[-D,e-a],[e+a,D]]){
  q((w+l)/2,(lo+hi)/2,y/2,w-l,y,hi-lo,'#aba396',stone);
  q(w-.063,(lo+hi)/2,y+1.523,.072,3.046,hi-lo,'#90acb0',clear);
  q(w-.046,(lo+hi)/2,y+.654,.057,.563,hi-lo,'#bfd3ca',clear);
  q((w+l)/2,lo===-D?hi:lo,y+1.51,w-l,3.02,.039,'#9db6bb',clear);
  const count=Math.ceil((hi-lo)/1.54);
  for(let i=0;i<=count;i++)q(w-.054,lo+(hi-lo)*i/count,y+1.51,.088,3.076,.068,metal,matte);
  q(w-.019,(lo+hi)/2,y+3.217,.178,.343,hi-lo,'#aaaa9a')
 }
 for(let i=0;i<9;i++){
  const x=(i+.5)*w/9;
  q(x,D-.06,y+1.506,w/9-.064,3.004,.054,'#96b2c0',clear);
  q(x,D-.05,y+2.662,w/9-.069,.679,.084,'#426083',k.glass);
  q(x,D-.067,y+2.311,w/9,.069,.097,metal,matte);
  q(x-w/18,D-.051,y+1.529,.077,3.057,.093,metal,matte)
 }
 q(w/2,D-.047,y+3.214,w,.398,.143,'#9b9f95');
 const step=(toe-l)/4;
 for(let i=0;i<4;i++){
  const h=(i+1)*y/4,x=toe-(i+.5)*step;
  q(x,e,h/2,step,h,2*a-.024,'#d3cec3',stone);
  q(x+step*.31,e,h+.004,.036,.008,2*a-.069,'#807e73',fine)
 }
 for(const s of [-1,1]){
  q(l,e+s*a,y+1.37,.093,2.75,.099,'#6a6b63',matte);
  q(w+.19,e+s*(a+.023),.411,1.228,.819,.089,'#aca79c',stone)
 }
 const wall=offset(food,l,e,Math.PI/2);
 const b=draw(wall);
 b(0,0,y+2.974,2*a,.891,.218,'#34201b',matte);
 b(0,.118,y+2.978,2*a-.124,.758,.023,'#563926',matte);
 label('鹏程万里',wall.at(0,.14),wall.az,2.19,.548,y+2.96,'#e6bc75','#3d231c','kai');
 b(0,.848,y+3.89,8.62,1.32,.252,'#315840');
 b(0,.858,y+4.568,8.86,.084,.337,'#bbb291');
 label('西北美食屋',wall.at(0,.994),wall.az,5.64,.681,y+4.107,'#fff068',null,'kai','L09');
 label('大盘鸡  炒面  刀削面  炒饭',wall.at(0,.996),wall.az,4.82,.307,y+3.495,'#f2efdd');
 label('中国兰州拉面',wall.at(-3.531,.997),wall.az,1.375,.232,y+4.322,'#f7d690');
 k.oval(wall,-3.552,.988,y+3.861,.328,.328,.029,'#f8d678');
 label('西北',wall.at(-3.548,1.039),wall.az,.593,.21,y+3.861,'#835f34');
 for(const side of [-1,1])label('营业时间',wall.at(side*1.712,.726),wall.az,.521,.194,y+1.501,'#944032','#eee9e0');
 k.hitBox('L09',food.at(w/2,0),food.az,w,4.09,d,2.05);
 return slidingDoors(k,wall)
}
function slidingDoors({scene},wall){
 const root=new T.Group(),panels=[];
 root.position.set(wall.center[0],room.floor,-wall.center[1]);
 root.rotation.y=wall.az;scene.add(root);
 const make=(w,h,d,mat,x,y,z)=>{
  const obj=new T.Mesh(new T.BoxGeometry(w,h,d),mat);
  obj.position.set(x,y,z);obj.updateMatrix();return obj
 };
 const rail=new T.MeshPhongMaterial({color:metal,shininess:62});
 const clear=new T.MeshPhongMaterial({color:'#76a0a4',transparent:true,opacity:.27,depthWrite:false,shininess:77});
 for(const side of [-1,1]){
  const group=new T.Group();
  group.add(make(1.284,2.451,.036,clear,0,1.24,0));
  for(const s of [-1,1])group.add(make(.034,2.478,.057,rail,s*.646,1.24,0));
  group.add(make(.036,.65,.056,rail,.513*side,1.166,.069));
  root.add(group);panels.push({side,group})
 }
 return (p,eye)=>{
  const slide=q=>{
   if(!q)return 0;
   const [x,z]=wall.local(q);return limit(Math.min((3.21-Math.abs(z))/1.965,(2.69-Math.abs(x))/1.45))
  };
  const t=Math.max(slide(p),slide(eye));
  for(const {side,group} of panels)group.position.x=-side*(.669+1.212*t*t*(3-2*t))
 }
}
export function cafe(kit){
 const materials=foodMaterials(kit),k={...kit,...materials};
 woodTables(k);service(k);
 const update=envelope(k);
 materials.finish();update();return update
}
