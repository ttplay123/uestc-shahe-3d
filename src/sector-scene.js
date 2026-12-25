import {graniteStones} from './street-mesh.js';
import {offset} from './north-grid.js';
import {districts} from './video-districts.js';
import {plaques} from './video-kit.js';

const dark='#394449',alloy='#b9c3c4',stone='#bdbab3',white='#ecece6',stripe='#eeeade';

// The shutter, treads, handles, shade and lettering all share the same
// reference face as the door prompt and the pedestrian clearance envelope.
export function portal(k,d,art){
 const {f,w,h,style,glass:g,porch,depth=.23,title,id}=d;
 const q=k.draw(f),wide=style==='school'||style==='stone',head=wide?3.84:3.39;
 const ht=head+h,panel=style==='dorm',trim=panel?'#9db4bf':wide?dark:'#636c71',post=panel?.32:.45;
 const count=g>7?8:g>4?6:g>2.99?4:2;
 const sill=h+.05,mid=(ht+sill)*.5,high=ht-sill;
 const pairs=count>=6?2:1;
 if(style!=='gold'){
   q(0,-depth/2-.031,ht/2+.24,w,ht+.48,depth+.031,style==='stone'?'#908e88':'#dad9d0',k.stone);
   q(0,.082,ht+.144,w+.19,.372,.254,stone,k.stone);
   for(const s of [-1,1]){
     const x=s*(w-post-.064)*.5;
     q(x,.13,ht/2,post,ht,.291,style==='stone'?stone:'#dad7cd',k.stone);
     for(let t=.75;t<ht-.17;t+=.956)q(x,.279,t,post-.014,.014,.012,'#95938d',k.fine);
     if(porch>0){
       q(s*(w/2-.29),porch-.414,(ht+h)*.5,post,ht-h,post,stone,k.stone);
       q(s*(w/2-.29),porch-.414,h+.157,post+.073,.312,post+.071,'#777b79')
     }
   }
   if(porch>0){
     q(0,porch*.5,ht+.194,w+.37,.259,porch+.029,'#a8adab',k.stone);
     q(0,porch,ht+.153,w+.396,.166,.122,'#676e6e');
     q(0,porch*.5,ht+.05,g*.36,.047,.21,'#fffcdf',k.glowing)
   }
 }
 q(0,.115,mid,g+.182,high+.154,.193,'#263335');
 k.reveal(f,0,.203,g,sill,high,k.portalsGlass,panel?'#54737e':'#364b51',count,trim);
 const cross=sill+(wide?2.474:2.37);
 k.fittings.threshold.push({...offset(f,0,.283),width:g+.027,base:h+.002});
 q(0,.284,cross,g+.09,.086,.083,trim);
 for(let i=0;i<count;i++){
   const dx=g/count,x=-g/2+dx*(i+.5),door=i>=count/2-pairs&&i<count/2+pairs;
   if(door){
     q(x,.304,sill+.073,dx-.084,.122,.046,alloy);
     const sign=(i-count/2+pairs)%2?1:-1;
     const a=x-sign*(dx*.5-.148);
     k.fittings.pull.push({...offset(f,a,.277),base:sill+1.146});
     k.fittings.closer.push({...offset(f,x+sign*(dx*.5-.243),.284),base:cross-.096});
     // Anodised stiles with a recessed rubber lip. The opening and
     // its glass remain in the same plane as the collision enclosure.
     q(a+sign*.067,.274,(cross+sill)*.5,.052,cross-sill,.068,trim);
     q(a+sign*.091,.311,(cross+sill)*.5,.009,cross-sill,.01,'#293239',k.fine);
     for(const y of [sill+.214,cross-.286])
       q(x+sign*(dx*.5-.083),.308,y,.119,.104,.054,'#9ea7a6',k.bars)
   }else q(x,.273,sill+.756,dx-.014,.061,.123,trim);
   if(style!=='gold')q(x,.293,sill+1.189,dx-.073,.095,.026,panel?'#35819b':'#a4b7be')
 }
 const header=style!=='gold'&&style!=='side'&&style!=='bare'&&!panel;
 if(header){
   const width=Math.min(w-.63,Math.max(3.02,title.length*.687)),z=Math.max(porch+.063,.25);
   const color=style==='stone'?'#4b4640':panel?'#e8f4ff':'#a9853c';
   q(0,z,ht+.616,w+.037,.833,.234,panel?'#225883':'#d4d2c9',k.stone);
   art.sign(f,0,z+.128,ht+.602,width,.669,title,color,undefined,119,undefined,'"STKaiti","KaiTi",serif')
 }
 if(style!=='gold'&&!panel){
   const x=-w*.5+post*.51;
   q(x,.31,2.09+h,.347,.583,.047,'#426b86');
   art.sign(f,x,.338,2.09+h,.336,.544,id.slice(1),'#f4f7f8','#265b83',145)
 }
 k.hitBox(id,f.center,f.az,w,ht+.69,Math.max(.32,depth*.64),(ht+.69)/2)
}

export function flight(k,{f,w,h,n,toe,run,b=0,shade='#aaa9a5',nose='#888984'}){
 const q=k.draw(f),t=run/n,y=h/n,z=toe-run;
 if(z>.001)q(0,z/2,b+h/2,w,h,z,shade,k.stone);
 for(let i=0;i<n;i++){
   const a=toe-t*i,H=y*(i+1);
   q(0,a-t/2,b+H/2,w,H,t,shade,k.stone);
   q(0,a+.009,b+H-.017,w+.022,.037,.033,nose,k.bars);
   q(0,a-.055,b+H+.004,w-.067,.008,.023,'#dddad0',k.fine)
 }
}
function perimeter(k,{f,h,type}){
 if(type==='checkpoint')return;
 const q=k.draw(f),l=f.len/2;
 if(type==='sliding'){
   const n=Math.ceil(f.len/.477),dx=f.len/n;
   for(let i=0;i<=n;i++){
     const x=i*dx-l;
     for(const j of [-1,1]){
       q(x,j*.087,.923,.043,1.413,.058,alloy);
       if(i<n){
         k.rod(f,[x,j*.135,.25],[x+dx,j*.135,1.44],.037,'#7e8585',k.bars);
         k.rod(f,[x,j*.156,1.44],[x+dx,j*.156,.25],.043,'#a7afb1',k.bars)
       }
     }
     q(x,0,1.623,.071,.071,.226,alloy);q(x,0,.211,.071,.094,.327,dark);
     if(i%2===0)q(x,0,.13,.147,.221,.256,'#232727')
   }
   q(l-.29,0,.863,.511,1.65,.406,'#939d9d');
   for(const s of [-1,1]){
     q(l-.29,s*.221,1.27,.429,.36,.041,dark);
     q(l-.29,s*.248,1.28,.287,.066,.031,'#b03e2d',k.neon)
   }
   return
 }
 const blk=type==='dark',brick=type==='brick',net=type==='mesh';
 const a=brick?'#975b45':blk?'#263533':net?'#226251':alloy;
 const b=brick?'#4a4e49':blk?dark:net?'#2a715e':white;
 const n=Math.ceil(f.len/(brick?3.97:2.74));
 for(let i=0;i<=n;i++){
   const x=f.len*i/n-l,r=brick?.418:.103;
   q(x,0,h/2,r,h+.111,r,a,brick?k.stone:k.boxes);
   q(x,0,h+.093,r+.069,.083,r+.069,brick?'#bab5aa':a);
   if(brick)for(let j=.187;j<h;j+=.232)q(x,0,j,r+.005,.016,r+.005,'#bd8d76',k.fine)
 }
 if(brick||net)q(0,0,.145,f.len,.29,.226,brick?'#9e5842':'#8b8e87',k.stone);
 for(const y of [h,h-.156,brick?.351:.222])q(0,0,y,f.len,.053,.069,b);
 if(net)k.sheet(f,0,0,.237,f.len,h-.237,a,.131);
 else {
   const m=Math.ceil(f.len/.146);
   for(let j=0;j<m;j++)q((j+.5)*f.len/m-l,0,(h+.14)/2,.039,h-.16,.038,b,k.fine)
 }
}
export function firePlug(k,f,r=.159){
 const q=k.draw(f);
 q(0,0,.183,r*2.02,.281,r*2.02,'#60645f',k.caps);
 q(0,0,.526,r*1.51,.675,r*1.51,'#b73928',k.caps);
 for(const y of [.27,.714,.87])q(0,0,y,r*1.9,.054,r*1.91,'#c64232',k.caps);
 k.rod(f,[-.233,0,.557],[.233,0,.557],.162,'#a23325',k.stainless);
 for(const s of [-1,1])k.rod(f,[s*.198,0,.557],[s*.248,0,.557],.184,alloy,k.stainless);
 k.oval(f,0,0,.898,r*.899,.087,r*.899,'#b93226')
}
function paint(k,d){
 for(const {f,width,color,dash} of d.bands){
   const q=k.draw(f);
   if(!dash)q(0,0,.057,f.len,.016,width,color,k.bars);
   else for(let x=-f.len/2;x+dash*.57<f.len*.5;x+=dash)q(x+dash*.29,0,.056,dash*.57,.014,width,color,k.bars)
 }
 for(const {f,n,l} of d.zebra){
   const q=k.draw(f);
   for(let i=0;i<n;i++)q(.829*(i-(n-1)/2),0,.062,.414,.011,l,stripe,k.bars)
 }
 for(const {f,w,dashes} of d.drives){
   const q=k.draw(f);
   for(const s of [-1,1]){
     if(f.len<13)continue;
     const a=offset(f,s*f.len*.231,s*w*.239,s<0?Math.PI:0),g=k.draw(a);
     // Local +z is to the right of a positive x heading.
     g(-.359,0,.057,2.866,.016,.176,stripe,k.bars);
     const p=(x,z)=>k.pt(a.at(x,z),.066);
     k.tri(p(.582,-.416),p(.582,.416),p(2.09,0),stripe)
   }
   if(dashes)for(let i=-f.len/2+3;i<f.len/2-1.9;i+=6)q(i,0,.055,3.11,.017,.118,'#e6cc82',k.bars)
 }
}
export function districtsScene(k){
 const art=plaques(k),stones=[];
 for(const d of districts){
   for(const t of d.steps)flight(k,t);
   for(const entry of d.doors)if(!entry.custom)portal(k,entry,art);
   for(const {f,length,back,base} of d.seats)k.bench(f,0,0,base,length,back);
   for(const {f,r,kind} of d.posts){
     if(kind==='hydrant'){firePlug(k,f,r);continue}
     stones.push({p:f.center,r})
   }
   for(const {f,w,h,flowers} of d.green){
     const rows=Math.max(1,Math.ceil(w/1.57)),m=Math.ceil(f.len/1.113);
     for(let j=0;j<rows;j++)for(let i=0;i<m;i++){
       const a=(i+.5)/m-.5,z=((j+.5)/rows-.5)*w,x=a*f.len;
       const tint=['#687934','#516933','#728543','#57713e','#455f2e'][(i*7+j*3)%5];
       const t=(1+.081*Math.sin(i*9+j))*h;
       const args=[f,x,z,.126+t*.387,.765*f.len/m,.593*t,w/rows*.519,tint];
       if(i%3===0||flowers)k.tuft(...args,flowers?['#ebb986','#c86c69','#fff0c1']:null);
       else k.oval(...args,k.shrubs)
     }
   }
   for(const e of d.edges)perimeter(k,e);
   paint(k,d)
 }
 graniteStones(k.scene,stones);
 art.flush()
}
