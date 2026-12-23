import {offset,frame} from './north-grid.js';
import {windows} from './windows.js';
import {plaques} from './video-kit.js';
import {tinRoof} from './survey-props.js';
import {deckEdges,deckRun,terrace,gardenHeight,squareBeds,halls,cycad,notices,
  arcSteps,outside,shelters,noVehicles} from './garden-plan.js';

const ivory='#eeeadd',silver='#adb5b2',paper='#f4f3ed',charcoal='#384248';
function courtyard(k){
 // The stairs share a single corner at each change in wall direction.
 // Every tread is a strip, with a vertical riser only at its outer edge.
 const normals=deckEdges.map(f=>[Math.sin(f.az),-Math.cos(f.az)]);
 const corners=terrace.map(([x,y],i)=>{
   const [a,b]=normals.at(i-1),[c,d]=normals[i],m=1+a*c+b*d;
   return r=>[x+(a+c)*r/m,y+(b+d)*r/m]
 });
 const pt=(i,r,h)=>k.pt(corners[i%corners.length](r),h+.042);
 const wide=deckRun/3,step=gardenHeight/3;
 for(let j=0;j<3;j++){
   const r=j*wide,R=r+wide,y=gardenHeight-step*j;
   for(let i=0;i<corners.length;i++){
     const strip=(a,b,c,d,color)=>k.quad(pt(i,a,c),pt(i,b,d),pt(i+1,b,d),pt(i+1,a,c),color);
     strip(r,R-.049,y,y,j%2?'#bdbcb4':'#c3c1b7');
     strip(R-.049,R,y,y,'#dcd9cd');
     strip(R,R,y,y-step,'#969287')
   }
 }
 for(const [i,{f,w,benchSides}] of squareBeds.entries()){
   const q=k.draw(f),s=w/2,h=.042+gardenHeight;
   // The interior sits on the plinth of the raised court. A dark band
   // of soil is visible under the low, irregular skirt of liriope.
   q(0,0,(h+.121)*.5,w-.221,h+.121,w-.221,'#665744',k.stone);
   q(0,0,h+.142,w-.452,.072,w-.451,i%3?'#667449':'#647447');
   for(let j=0;j<4;j++){
     const panel=offset(f,0,0,j*Math.PI/2),t=k.draw(panel);
     const seat=benchSides.includes(j),y=h+(seat?.391:.222);
     t(0,s-.081,(y+h)*.5,w-.15,y-h,.159,'#938f86',k.stone);
     t(0,s-(seat?.181:.081),y,w-(seat?.06:.128),.096,seat?.52:.224,seat?'#c8c4b9':'#ada99e',k.stone);
     if(seat)t(0,s+.009,y-.063,w-.249,.042,.097,'#655f56',k.bars);
     for(let m=0;m<6;m++){
       const x=(m/5-.5)*(w-1.222),d=s-.611-(seat?.169:0);
       k.oval(panel,x,d,h+.178,.493,.167+.106*Math.sin(m*2.133+i)**2,.401,
         ['#596832','#647534','#777f42','#4c6433'][(i*7+j+m)%4])
     }
   }
   q(0,0,1.091,.437,1.353,.437,'#dddacb',k.caps)
 }
}

const clothing=['#323a40','#72818b','#e6dccb','#2a4559','#f4f2ea','#9a6a5a','#718188','#363a41','#3b5555','#a0b2bb'];
function hang(k,f,x,z,y,i){
 const q=k.draw(f),shade=clothing[(i*7+3)%clothing.length];
 const len=.621+Math.sin(i*1.348)*.12;
 const zig=(a,b,c,d)=>k.rod(f,[x+a,z,y-b],[x+c,z,y-d],.016,'#bec1bc',k.cables);
 zig(0,0,0,.074);zig(0,.074,-.21,.132);zig(0,.074,.21,.132);
 if(i%4===1){
   for(const s of [-1,1])q(x+s*.102,z,y-.506,.181,.778,.084,shade,k.bars)
 }else if(i%6===2){
   q(x,z,y-.544,.66,.977,.083,shade,k.bars);
   q(x,z+.043,y-.942,.654,.033,.013,'#e2dbce',k.fine)
 }else{
   q(x,z,y-.123-len/2,.422,len,.135,shade,k.bars);
   k.incline(f,x-.322,x-.194,z,y-.361,y-.228,.174,.118,shade);
   k.incline(f,x+.194,x+.322,z,y-.228,y-.361,.174,.118,shade)
 }
}
function laundry(k,{f,w,n,bikes},index){
 const q=k.draw(f),z=.736,height=bikes?2.91:2.747,tint=bikes?'#517f75':'#558e83';
 const m=Math.ceil(w/5.94);
 for(let i=0;i<=m;i++){
   const x=w*(i/m-.5);
   q(x,z,height/2,.079,height,.085,silver);
   q(x,z,.16,.151,.259,.148,'#858782');
   q(x,-.012,height-.28,.077,.064,2.17,silver,k.bars);
   for(const d of [-1,1])k.rod(f,[x,z,height-.856],[x,z+d*.433,height-.244],.054,silver,k.stainless)
 }
 tinRoof(k,f,w+.148,2.367,height,tint,.157);
 if(bikes)return;
 q(0,-.15,height-.459,w,.054,.056,silver);
 for(let i=0;i<n;i++){
   if((i+index*3)%7===4)continue;
   const x=(i+.5-n/2)*(w-.383)/n;
   hang(k,f,x,-.148+.043*Math.sin(i),height-.47,i+index*11);
   if(w/n>1.194&&i%5===2)hang(k,f,x+.5,-.15,height-.47,i+4)
 }
}
function dorm(k,art,{f,w,id,num,n,d}){
 const q=k.draw(f);
 if(num===12){
   // A small, arched, pale utility door, with a fanlight above the lintel.
   q(0,-.126,1.639,2.73,3.257,.721,'#a7815d',k.stone);
   q(0,.26,1.276,1.989,2.539,.091,'#4c473a');
   for(const s of [-1,1]){
     q(s*.457,.328,1.323,.903,2.113,.114,'#d5d2c3');
     q(s*.957,.303,1.304,.092,2.188,.173,'#e0dcce');
     q(s*.113,.401,1.306,.027,.217,.056,'#6e7269')
   }
   const h=2.39;
   for(let i=0;i<21;i++){
     const a=i*Math.PI/21,b=(i+1)*Math.PI/21;
     const p=(t,r)=>k.pt(f.at(Math.cos(t)*r,.342),h+.731*r*Math.sin(t));
     k.tri(p(a,.968),p(b,.968),k.pt(f.at(0,.342),h),'#27373a');
     k.quad(p(a,.967),p(a,1.133),p(b,1.133),p(b,.967),i%3?'#cba580':'#ad795d')
   }
   q(0,.367,h,1.937,.071,.075,paper);
   for(const t of [-.92,0,.92])k.rod(f,[0,.368,h],[.967*Math.sin(t),.368,h+.694*Math.cos(t)],.04,silver);
   q(1.476,-.163,2.143,.91,.548,.629,'#265d85');
   art.sign(f,1.476,.162,2.143,.897,.509,'12 栋',paper,'#1d587d',158,'电子科技大学');
   k.hitBox(id,f.center,f.az,3.21,3.821,.361,1.88);
   return
 }
 const height=d.h+3.39,z=d.porch,blue='#334e6c';
 // The projecting apron at No. 13 is the floor of the balcony itself.
 q(0,z+.021,height+.351,w+.458,.596,.183,ivory,k.stone);
 q(0,z+.044,height+.684,w+.53,.069,.26,'#b1b4ac');
 q(0,z+.143,height+.483,1.042,1.133,.057,blue);
 art.sign(f,0,z+.178,height+.486,1.02,1.107,''+num,paper,blue,151,'UESTC');
 q(-2.282,.343,2.358,.736,.616,.068,charcoal);
 art.sign(f,-2.282,.387,2.357,.708,.59,num+' 栋',paper,'#303331',183,'学生公寓');
 q(2.201,.327,2.061,.463,.612,.091,'#203a4e');
 for(let i=0;i<5;i++)q(2.2,.376,2.235-i*.09,i===2?.29:.346,.025,.015,paper,k.fine);
 q(2.197,.351,1.38,.158,.283,.133,charcoal);
 q(2.196,.427,1.446,.082,.036,.016,'#7cc9be',k.neon);
 for(const s of [-1,1])q(s*(w/2-.29),z-.414,height-.17,.591,.342,.618,ivory);
 if(num===13){
   for(let j=1;j<n;j++){
     const y=j*3.225;
     if(j>1){
       q(.11,.327,y,52.31,.182,1.607,ivory);
       q(.108,1.102,y+.46,52.337,.825,.113,'#e5e4d8');
       q(.108,1.102,y+.897,52.411,.067,.152,'#aeb0a2')
     }
     for(let i=-5;i<=6;i++){
       if(i===0||i===1)continue;
       const x=i*4.01-.822;
       if(j===1){
         q(x,.327,y+.042,4.03,.181,1.61,ivory);
         q(x,1.088,y+.578,4.024,1.043,.178,ivory)
       }
       q(x-1.932,.387,y+1.612,.099,3.229,1.283,ivory);
       if((i+j)%4===0)hang(k,f,x-.184,.747,y+2.61,22+i+j)
     }
   }
 }
}

function fittings(k){
 const byId=new Map(halls.map(d=>[d.id,d]));
 let i=0;
 for(const win of windows){
   const {id,az,center,y,h,w,ground}=win,entry=byId.get(id);
   if(!entry)continue;
   const f=frame(center,az),q=k.draw(f),num=entry.num;
   const [s,t]=entry.f.local(center);
   if(num===12){
     q(0,.125,y-h/2-.059,w+.209,.113,.226,'#996849',k.bars);
     q(0,.064,y+h/2+.096,w+.222,.162,.133,'#b58965',k.bars);
     if(ground&&i%2===1)k.sheet(f,0,.276,y-h/2,w,h,'#756d61',.127);
     i++;continue
   }
   if(num===13&&t> -1)continue;
   if(ground||t< -1.34&&num!==14||!ground&&Math.abs(s)<entry.w/2+.83&&y<6.1)continue;
   q(0,.296,y+h/2+.061,w+.191,.074,.689,'#79998e',k.bars);
   q(0,.623,y+h/2-.025,w+.193,.159,.079,'#547e71',k.bars);
   if(i%3!==1){
     const x=w*.41;
     q(x,.234,y-h*.58,.712,.478,.483,'#cecfc8',k.bars);
     q(x-.124,.474,y-h*.58,.31,.305,.031,'#707a75',k.bars);
     q(x-.124,.494,y-h*.58,.237,.233,.019,'#a4aca3',k.fine);
     for(const dx of [-.211,.242])q(x+dx,.212,y-h*.58-.284,.05,.05,.545,'#49545a',k.fine)
   }
   if(i%7===0&&num!==16){
     q(0,.642,y+.12,w,.041,.048,silver,k.fine);
     for(const dx of [-.5,.196,.699])hang(k,f,dx,.643,y+.092,i+Math.round(12*dx)+23)
   }
   i++
 }
}
function boards(k,art){
 for(const [i,f] of notices.entries()){
   const q=k.draw(f);
   for(const x of [-2.402,0,2.402])q(x,0,1.209,.113,2.413,.113,'#4d585d');
   for(const s of [-1,1]){
     q(s*1.211,0,1.601,2.32,1.466,.157,'#48555a');
     art.face(f,s*1.211,.087,1.604,2.224,1.381,(c,w,h,t)=>{
       const col=i?'#2f6b80':'#713d2e';
       c.fillStyle='#d6dada';c.fillRect(0,0,w,h);
       c.fillStyle=col;c.fillRect(0,0,w,.2*h);
       t(s===1?'校园生活服务':'学生公寓 · 公告栏',.5*w,.098*h,.143*h,paper,.92*w);
       for(let j=0;j<3;j++){
         const x=w*(.038+j*.32);
         c.fillStyle=paper;c.fillRect(x,h*.237,w*.284,h*.702);
         c.fillStyle=col;c.fillRect(x+w*.031,h*.294,w*.222,h*.042);
         if(j===2){c.fillStyle='#86abb5';c.fillRect(x+.032*w,h*.39,w*.222,h*.224)}
         for(let m=j===2?5:0;m<10;m++){
           c.fillStyle='#728184';c.fillRect(x+w*.031,h*(.393+m*.051),w*(m%3?.216:.179),h*.012)
         }
       }
     },87)
   }
   q(0,0,2.466,5.211,.118,.817,'#475e69');
   q(0,.221,2.399,3.111,.031,.095,'#fff9da',k.glowing)
 }
 const q=k.draw(noVehicles);
 q(0,0,1.261,.071,2.502,.071,'#7b8688',k.caps);
 q(0,0,2.227,.691,.811,.066,silver);
 art.face(noVehicles,0,.041,2.226,.654,.774,(c,w,h,t)=>{
   c.fillStyle='#286998';c.fillRect(0,0,w,h);
   c.fillStyle='#b43a2a';c.beginPath();c.arc(w*.5,h*.32,w*.295,0,Math.PI*2);c.fill();
   c.fillStyle=paper;c.fillRect(.29*w,.286*h,w*.42,.08*h);t('机动车禁入',w*.5,h*.796,h*.146,paper,w*.92)
 },175)
}
function planting(k){
 const q=k.draw(cycad);
 q(0,0,.331,3.731,.638,3.731,'#b5b4aa',k.caps);
 q(0,0,.658,3.846,.137,3.846,'#a6a59a',k.caps);
 q(0,0,.736,3.573,.071,3.573,'#5d5340',k.caps);
 q(0,0,1.238,.58,1.142,.58,'#795c43',k.caps);
 for(let i=0;i<26;i++){
   const f=offset(cycad,0,0,i*2.4);
   const high=1.873+.611*Math.sin(i*7.13);
   const R=1.771+.365*Math.sin(i);
   const p=(t,x)=>k.pt(f.at(t*R,x),1.47+(high-1.47)*t+.857*Math.sin(t*2.976));
   const color=['#3e562c','#405a32','#566b3d','#445826'][i%4];
   for(let j=0;j<6;j++){
     const a=j/6,b=a+.149,d=.106+.1*Math.cos(a*1.34);
     k.quad(p(a,-d),p(b,-d*.97),p(b,d),p(a,d),color);
     k.rod(f,[a*R,0,p(a,0)[1]],[b*R,0,p(b,0)[1]],.029,'#647644',k.cables)
   }
 }
}
function outsideArcade(k,art){
 const q=k.draw(outside),w=18.5;
 // The white grating belongs to the site boundary. It remains in
 // front of the open ground floor and is not an exit through it.
 q(0,-7.47,9.37,w,11.182,14.549,'#b48e71',k.stone);
 q(0,-5.211,2.092,w,4.17,.226,'#6b6660');
 q(0,-4.63,.266,w,.527,9.62,'#b5b2ab',k.stone);
 for(const x of [-8.89,-4.5,-.069,4.42,8.881]){
   q(x,-.413,2.161,.533,4.316,.612,'#a77b59',k.stone);
   for(let j=0;j<22;j++)q(x,-.098,.648+j*.146,.535,.018,.019,'#785040',k.fine);
   q(x-.49,-.457,2.146,.087,4.292,.09,paper)
 }
 q(0,-.573,3.827,w+.175,.372,1.113,ivory);
 for(let i=0;i<3;i++){
   const y=4.328+i*3.372;
   for(let m=0;m<5;m++){
     const x=(m-2)*3.528;
     k.reveal(outside,x,-.146,3.058,y,2.141,k.glass,'#435254',4,paper);
     q(x,-.137,y+2.397,3.486,.274,.358,'#aa836b')
   }
   q(0,.039,y-.23,w+.317,.155,.58,'#c6bcb2')
 }
 const panel=offset(outside,6.677,-1.512);
 k.draw(panel)(0,0,2.048,3.992,3.468,.176,ivory);
 art.sign(panel,.386,.115,1.969,.699,1.088,'消火栓','#efe7d4','#703330',122);
 q(1.324,.284,.435,arcSteps.w,.128,.451,'#bdbbb3',k.stone)
}

export function residenceGarden(k){
 const art=plaques(k);
 courtyard(k);planting(k);boards(k,art);
 for(const unit of halls)dorm(k,art,unit);
 fittings(k);
 shelters.forEach((item,i)=>laundry(k,item,i));
 outsideArcade(k,art);art.flush()
}
