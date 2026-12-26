import {random} from './library-kit.js';

export function printPlate(c,w,h,[caption,bg,fg,sub,mode]){
 const rect=(x,y,b,t,col)=>{c.fillStyle=col;c.fillRect(x*w,y*h,b*w,t*h)};
 function text(s,x,y,t,col=fg,b=.9,weight=600,font='"Microsoft YaHei", "Noto Sans CJK SC", sans-serif'){
   c.font=weight+' '+(t*h)+'px '+font;c.textAlign='center';c.textBaseline='middle';
   c.fillStyle=col;c.fillText(s,x*w,y*h,b*w)
 }
 let index=0;
 for(const ch of caption+sub)index=31*index+ch.charCodeAt(0)|0;
 const r=random(index+5384);
 const lines=(x,y,l,n,ink)=>{
   for(let i=0;i<n;i++)rect(x,y+i*.021,l*(i===n-1?.6:.72+.28*r()),.005+r()*.003,ink)
 };
 rect(0,0,1,1,bg);
 if(mode==='books'||mode==='periodicals'){
   const count=mode==='books'?6:3;
   const colors=['#dedacd','#87999c','#b7b9b9','#7e979c','#767e8b','#dddcd1','#cdc8b5','#bfc3c0','#8baaa1','#e4ddd0','#545e70','#e2dfd4','#815547','#ae8673','#697a85','#5b6a79','#dae0d9','#aca689','#a3b2bb'];
   for(let i=0;i<count;i++){
     const y=(i+.946)/count;
     let x=.002;
     while(x<.999){
       const b=.008+r()*.011,t=(.576+r()*.309)/count,col=colors[Math.floor(r()*colors.length)];
       if(r()>.963)x+=.031;
       const v=y-t;
       rect(x,v,b,t,col);
       rect(x,v,b*.106,t,'#fffae649');
       const ink=r()<.5?'#373c46':'#f0f4ea';
       rect(x+b*.156,v+.011,b*.684,.0041,ink);
       for(let k=0;k<6;k++)rect(x+.22*b,v+.021+k*.007,b*(.25+r()*.42),.0041,ink+'ae');
       if(r()>.28)rect(x+.001,y-.192/count,b-.0008,.122/count,r()>.87?'#c5b970':'#edebdd');
       rect(x+.13*b,y-.146/count,b*.67,.0034,'#5c6165');
       x+=b+.00078
     }
     rect(0,y,1,.037/count,'#cbcfc9');
     rect(0,y+.034/count,1,.034/count,'#7d8482')
   }
   return
 }
 if(mode==='board'){
   // P56–57. A framed motto at the left, four directory columns and a
   // vertical title. Do not invent phone numbers or opening hours.
   rect(0,0,1,1,'#967753');
   rect(.004,.045,.362,.91,'#1d2d50');
   for(let i=0;i<23;i++){
     const u=.006+r()*.352;
     rect(u,.06,.001+r()*.003,.873,'#7496bc35')
   }
   for(let i=0;i<13;i++)rect(.041+i*.006,.133+(i%3)*.009,.047,.114,'#f2c2751e');
   const leaf=(x,y,size,angle)=>{
     c.save();c.translate(x*w,y*h);c.rotate(angle);c.scale(size*h,size*h);
     c.beginPath();c.moveTo(-.81,.38);c.quadraticCurveTo(-.47,.25,-.13,.033);
     c.quadraticCurveTo(-.167,-.455,.108,-.477);
     c.bezierCurveTo(.416,-.488,.549,-.156,.445,.183);
     c.lineTo(.241,.136);c.lineTo(.373,.241);c.quadraticCurveTo(.159,.326,-.13,.057);
     c.lineTo(-.81,.398);c.fillStyle='#f3c45b';c.fill();c.restore()
   };
   leaf(.105,.668,.36,-.28);leaf(.177,.279,.163,.17);
   const down=(str,x,y,h1,ink,weight,font)=>Array.from(str).forEach((s,i)=>text(s,x,y+h1*i,h1*.939,ink,.064,weight,font));
   down('求实求真',.302,.196,.151,'#faedd5',600,'KaiTi,STKaiti,serif');
   down('大气大为',.242,.344,.149,'#f0e6d0',600,'KaiTi,STKaiti,serif');
   rect(.382,.031,.614,.942,'#142553');
   rect(.894,.053,.097,.895,'#eff1f2');
   down(caption,.943,.133,.122,'#111d41',800);
   const headings=['一楼','二楼','三楼','图书馆'];
   for(let i=0;i<4;i++){
     const a=.394+i*.126;
     text(headings[i],a+.055,.117,.082,'#ffbb7a',.103,750);
     rect(a,.187,.111,i===2?.274:.746,'#e8ecf0');
     const group=(y,tt,n)=>{
       rect(a+.006,y,.084,.053,'#223662');
       text(tt,a+.048,y+.029,.041,'#f7f7ef',.081);
       lines(a+.008,y+.075,.095,n,'#425673')
     };
     if(i===2){
       group(.22,'A 区',6);text('四楼',a+.055,.534,.075,'#ffbb7a',.103);
       rect(a,.599,.111,.333,'#e8ecf0');group(.622,'自习区',9)
     }else if(i<2){
       group(.215,'门 厅',5);group(.442,'A 区',6);group(.686,'B 区',7)
     }else group(.215,'服务信息',28)
   }
   return
 }
 if(mode==='caution'){
   text('CAUTION',.5,.094,.105,fg,.82,800);
   c.strokeStyle=fg;c.lineWidth=.032*w;c.lineJoin='round';
   c.beginPath();c.moveTo(w*.5,h*.214);c.lineTo(w*.826,h*.701);c.lineTo(w*.174,h*.701);c.closePath();c.stroke();
   text('!',.501,.521,.321,fg,.4,900);
   text(caption,.5,.864,.175,fg,.93,800);
   return
 }
 if(mode==='history'||mode==='exhibit'){
   rect(0,0,1,.042,'#fbfaf5');
   rect(.013,.059,.009,.878,'#997348');
   if(mode==='history'&&caption==='图书馆简介'){
     text(caption,.177,.161,.095,'#454841',.27,800);
     text('LIBRARY  PROFILE',.174,.246,.044,'#665442',.25);
     for(let i=0;i<5;i++)rect(.087,.351+i*.118,.187,.062,'#bbb5a9');
     lines(.373,.182,.547,15,'#787974');
     text('SINCE1956',.621,.676,.146,'#303333',.537,900,'Arial');
     text('UNIVERSITY OF ELECTRONIC SCIENCE AND TECHNOLOGY OF CHINA',.632,.784,.033,'#625748',.577);
     rect(.353,.888,.53,.007,'#957651')
   }else if(mode==='exhibit'){
     for(let y=0;y<2;y++)for(let x=0;x<4;x++){
       const a=.065+.231*x,b=.102+.407*y;
       rect(a,b,.186,.333,'#a89574');rect(a+.005,b+.01,.176,.313,'#fdfaf3');
       rect(a+.023,b+.04,.141,.006,'#c98868');lines(a+.031,b+.078,.123,7,'#c2bbb1');
       rect(a+.129,b+.242,.027,.047,'#c99a8f')
     }
   }else{
     for(let j=0;j<3;j++){
       const x=.061+j*.312;
       text('UESTC',x+.119,.164,.084,'#575958',.241,800);
       lines(x,.24,.253,6,'#999692');
       // Small drawn architectural silhouettes, never student photographs.
       rect(x,.422,.251,.249,'#d2d6d3');
       for(let i=0;i<6;i++){
         const h1=.072+.13*r();
         rect(x+i*.04,.671-h1,.046,h1,r()<.5?'#747a79':'#5a605c');
         for(let k=0;k<3;k++)rect(x+i*.04+.004,.678-h1+.022*k,.021,.006,'#dbddd9')
       }
       lines(x,.725,.235,7,'#93918b')
     }
   }
   return
 }
 if(mode==='cover'){
   const i=+caption;
   rect(0,0,1,1,['#862628','#7c2629','#e4d8be','#d9ccb3','#364d64','#9d382e','#d4ad50','#8a9a8d','#e4e4d5'][i]);
   const ink=[2,3,6,7,8].includes(i)?'#503e29':'#f7db9a';
   rect(.062,.053,.871,.011,ink);rect(.062,.926,.871,.008,ink);
   text(['文学','典藏','科学','历史','电子','艺术','教育','技术','人文'][i],.5,.354,.165,ink);
   text('UESTC',.5,.727,.062,ink);
   text('LIBRARY',.5,.791,.044,ink);
   return
 }
 if(mode==='index'){
   const codes=['TP','TN','TM','TB','TG','TS','TU','V','O','I','K','H'];
   const i=Number(caption)%codes.length;
   text('索书号',.257,.168,.137,fg,.364,700);
   rect(.051,.269,.886,.011,'#8b8f8c');
   text(codes[i],.222,.469,.22,fg,.31);
   text(codes[(i+1)%codes.length],.686,.717,.23,fg,.329);
   lines(.535,.396,.343,4,'#a1a8a5');lines(.079,.69,.379,4,'#a1a8a5');
   return
 }
 if(mode==='heart'){
   c.save();c.scale(w,h);c.beginPath();
   c.moveTo(.5,.97);c.bezierCurveTo(-.49,.15,.349,-.21,.5,.18);
   c.bezierCurveTo(.74,-.26,1.55,.22,.5,.97);
   c.fillStyle='#f6e5d9';c.fill();c.restore();
   text(caption,.485,.425,.137,'#923e33',.596);
   rect(.295,.543,.41,.024,'#88847b');return
 }
 if(mode==='zone'){
   rect(.437,0,.563,1,'#ebebdc');
   text(caption,.213,.351,.268,'#f0c97e',.347);
   text(sub,.212,.742,.218,'#eeeef2',.342);
   const left=caption.includes('A'),u=left?.666:.773;
   const history=left&&caption.startsWith('一');
   text(history?'经济、文化、教育':'阅览区　书库',u,.316,.189,'#264475',.377);
   if(history)text('体育、艺术类图书',u,.551,.169,'#264475',.376);
   text('READING AREA',u,.777,.098,'#374d83',.351);
   text(left?'→':'←',left?.917:.516,.5,.446,'#2c4573',.116);
   return
 }
 if(mode==='wc'){
   rect(.058,.031,.88,.003,'#81899e');rect(.049,.953,.896,.003,'#747e98');
   c.beginPath();c.arc(w*.5,h*.208,w*.078,0,2*Math.PI);c.fillStyle=fg;c.fill();
   c.beginPath();c.moveTo(.5*w,.24*h);c.lineTo(.308*w,.475*h);c.lineTo(.692*w,.475*h);c.closePath();c.fill();
   for(const x of [.446,.526])rect(x,.437,.035,.122,fg);
   text(caption,.5,.66,.087);text(sub,.5,.747,.044,fg,.77);
   rect(.493,0,.011,1,'#131b37aa');return
 }
 if(mode==='notice'){
   rect(.024,.034,.952,.115,'#893c2b');
   text(caption,.5,.093,.083,'#fffbe7');
   lines(.057,.236,.899,13,'#979586');lines(.057,.576,.86,12,'#938980');
   return
 }
 if(mode==='fire'){
   rect(.083,.114,.832,.194,'#d5d6cc');
   text(caption,.5,.431,.127,fg,.793);
   text(sub,.5,.551,.052);rect(.121,.74,.68,.007,'#eebeb6');
   return
 }
 if(sub){
   text(caption,.5,.345,.421,fg,.913,700);
   text(sub,.5,.781,.214,fg,.861,500)
 }else text(caption,.5,.507,.637,fg,.906,700)
}
export function plateKey(item){
 return JSON.stringify([Math.round(item[4]/item[5]*8),...item.slice(7)])
}
// The manifest exporter drains this iterator synchronously. In a browser
// each chunk fits between progress paints while the shaders are linking.
export function plates(records,size){
 const it=paintPages(records,size);
 for(;;){
   const step=it.next();
   if(step.done)return step.value
 }
}
export function* paintPages(records,size=2048){
 const entries=new Map(),pages=[];
 for(const {items} of records)for(const q of items)if(q[0]==='l'){
   const key=plateKey(q),m=q[11],ratio=q[4]/q[5];
   if(entries.has(key))continue;
   let max=['books','periodicals'].includes(m)?576:m==='board'?1120:['history','exhibit','wc'].includes(m)?593:m==='zone'?512:m==='index'?136:m==='cover'?107:m==='heart'?85:256;
   if(size<1600)max=Math.ceil(max*.702);
   entries.set(key,{w:Math.ceil(max*Math.min(1,ratio)),h:Math.ceil(max*Math.min(1,1/ratio)),data:q.slice(7)})
 }
 // Extrude edge texels into a gutter on all four sides. Small mip
 // levels viewed obliquely must not mix bright signs with dark books.
 const pad=6;
 let cx=size,cy=size,row=0,c;
 const tiles=[];
 // Self-draws of a canvas can copy the entire backing surface. Extrude
 // every tile in one pass per page instead, preserving corners and alpha.
 function finishPage(){
   if(!tiles.length)return;
   const image=c.getImageData(0,0,size,size),pixels=new Uint32Array(image.data.buffer);
   for(const [x,y,w,h] of tiles){
     for(let j=y*size+x,n=j+h*size;j<n;j+=size){
       pixels.fill(pixels[j],j-pad,j);
       pixels.fill(pixels[j+w-1],j+w,j+w+pad)
     }
     const top=y*size+x-pad,end=top+w+2*pad,step=(h-1)*size;
     for(let i=1;i<=pad;i++){
       pixels.copyWithin(top-i*size,top,end);
       pixels.copyWithin(top+step+i*size,top+step,end+step)
     }
   }
   c.putImageData(image,0,0);tiles.length=0
 }
 for(const t of [...entries.values()].sort((a,b)=>b.h-a.h)){
   if(cx+t.w+pad>size){cx=pad;cy+=row+2*pad;row=0}
   if(cy+t.h+pad>size){
     if(tiles.length){yield;finishPage();yield}
     const canvas=document.createElement('canvas');
     canvas.width=canvas.height=size;
     // Gutter copies read the same canvas hundreds of times. Keep this
     // offline drawing pass on the CPU to avoid one GPU stall per label.
     c=canvas.getContext('2d',{willReadFrequently:true});pages.push(canvas);cy=pad
   }
   const {w,h}=t;
   t.page=pages.length-1;t.u=cx/size;t.v=1-(cy+h)/size;t.du=w/size;t.dv=h/size;
   c.save();c.translate(cx,cy);c.beginPath();c.rect(0,0,w,h);c.clip();
   printPlate(c,w,h,t.data);c.restore();
   tiles.push([cx,cy,w,h]);
   row=Math.max(row,h);cx+=w+2*pad;
   yield
 }
 finishPage();
 return {pages,entries}
}
