import * as T from 'three';

// One local atlas for the signs. Street photos are references only.
// Positions for the atlas use a top-left origin, in pixels.
export function westSigns(scene){
 const c=document.createElement('canvas').getContext('2d');
 const W=1536,H=1024;
 c.canvas.width=W;c.canvas.height=H;
 const white='#eff6f2',blue='#0754a0',navy='#153985',mid='#077ac4',light='#e2e9ef';
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 const disk=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
 const border=(x,y,w,h,tint,b=2)=>{c.strokeStyle=tint;c.lineWidth=b;c.strokeRect(x,y,w,h)};
 const text=(s,x,y,w,h,color=white)=>{
   c.font='bold '+h+'px "Microsoft YaHei","PingFang SC",sans-serif';
   c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y,w)
 };
 const arrow=(x,y,l,h,color)=>{
   c.fillStyle=color;c.beginPath();
   for(const [a,b] of [[0,0],[.2,-.5],[.2,-.26],[1,-.26],[1,.26],[.2,.26],[.2,.5]])c.lineTo(x+a*l,y+b*h);
   c.closePath();c.fill()
 };
 const signs={};
 function tile(id,x,y,w,h,bg,fn){
   signs[id]=[x,y,w,h];c.save();c.translate(x,y);rect(0,0,w,h,bg);fn(w,h);c.restore()
 }
 for(let j=0;j<2;j++){
   tile(j?'in':'out',4+j*392,3,382,630,mid,()=>{
     const fill=c.createLinearGradient(0,0,350,546);
     fill.addColorStop(0,'#0255a8');fill.addColorStop(1,'#0d85ca');rect(0,0,382,630,fill);
     border(19,18,344,594,'#a3dadf',3);
     disk(191,144,109,'#0c4270');disk(191,144,106,white);disk(191,144,101,'#ba1024');
     rect(116,130,150,26,'#f7faf8');
     text('校园出口',191,310,312,72);text('禁止驶入',191,397,312,72);
     for(const [i,s] of ['进校车辆请走东门',j?'本通道施工专用':'右侧通道施工专用'].entries())
       text(s,191,465+i*46,303,39,'#efed8a');
     arrow(40,569,303,64,white);text('行人进校前方30米侧门',218,569,230,23,'#134282')
   })
 }
 tile('address',793,4,300,215,navy,()=>{
   border(6,6,288,203,white);text('一环路东一段',150,40,259,41);text('251',150,114,249,101);text('邮政编码  610051',150,184,231,23)
 });
 tile('watch',1101,4,300,215,navy,()=>{
   c.save();c.translate(70,46);c.rotate(.31);rect(-34,-15,71,28,white);rect(37,-9,11,17,white);c.restore();
   rect(46,50,6,20,white);rect(20,67,31,5,white);
   text('监  控',196,34,151,46);text('运  行  中',150,103,268,54);rect(0,133,300,82,white);
   text('电子科技大学',150,156,257,24,navy);text('保  卫  处',150,191,257,23,navy)
 });
 tile('entry',795,229,728,109,'#174aa1',()=>text('一人一闸严禁冲撞',364,54,684,76));
 tile('worker',795,349,728,79,'#0e4482',()=>text('施 工 员 工 实 名 制 通 道',364,41,689,47));
 tile('site',795,440,728,185,'#deebef',()=>{
   rect(0,0,728,11,blue);rect(0,170,728,15,blue);rect(49,36,113,108,blue);
   text('ＣＳ',105,82,96,56);text('CSCEC',105,125,97,20);
   text('中国建筑',334,83,304,66,'#145895');text('CHINA STATE CONSTRUCTION',334,128,295,14,blue);
   for(let j=0;j<11;j++)rect(618+(j-5)*15,145-10*(8-Math.abs(j-5)),10,10*(8-Math.abs(j-5)),j%2?'#5191b5':'#3573a2')
 });
 tile('notice',4,643,250,375,blue,()=>{
   const grad=c.createLinearGradient(0,158,0,372);grad.addColorStop(0,'#0f4296');grad.addColorStop(1,'#60d6fa');
   rect(0,0,250,375,grad);text('公  告',125,34,153,29);border(16,56,218,264,white);
   // Rows and skyline are decorative silhouettes, not a fabricated campus policy.
   for(let i=0;i<16;i++)for(let k=i%5===0?4:0;k<(i%5===4?13:21);k++)
     if((i*11+13*k)%19!==0)rect(24+9.5*k,73+i*12,7.4,5+(k*i)%3,'#d4e9f1');
   for(let j=0;j<13;j++){
     const h=28+(j*71%55);rect(j*18+8,360-h,16,h,'#19509e');
     for(let k=8;k<h;k+=7)rect(j*18+9,360-k,14,3,'#779ec4')
   }
 });
 tile('admissions',266,644,638,116,'#0d3152',()=>text('招生咨询处',319,60,523,76));
 tile('post',918,647,220,207,'#969e9f',()=>{
   text('UESTC',110,63,199,54,'#212728');text('1956',110,142,191,52,'#212728')
 });
 tile('speed',1154,647,242,242,'#f6f2e6',()=>{
   disk(121,121,120,'#ba1517');disk(121,121,101,white);text('30',121,133,177,135,'#151515')
 });
 tile('panel',268,778,631,206,'#194572',()=>text('中国建筑',315,107,576,123));
 tile('limit',933,903,374,112,'#205354',()=>{
   border(6,6,362,100,'#d8e3d7');
   text('漫游边界',187,56,328,55)
 });
 const positions=[],uv=[],index=[];
 function put(f,x,z,y,w,h,id,lean=0){
   const [u,v,a,b]=signs[id],offset=positions.length/3;
   for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
     const [px,pz]=f.at(x+(i-.5)*w,z-(j-.5)*lean);
     positions.push(px,y+(j-.5)*h,-pz);
     uv.push((u+1+i*(a-2))/W,1-(v+1+(1-j)*(b-2))/H)
   }
   index.push(offset,offset+1,offset+2,offset,offset+2,offset+3)
 }
 function finish(){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();
   const map=new T.CanvasTexture(c.canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=6;
   const mesh=new T.Mesh(g,new T.MeshLambertMaterial({map,emissive:0x393939,emissiveMap:map}));
   mesh.receiveShadow=true;scene.add(mesh)
 }
 return {put,finish}
}
