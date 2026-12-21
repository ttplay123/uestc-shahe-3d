import * as T from 'three';

// Static artwork shared by the entrance piers, guideposts and paired
// anniversary banners. Keep type upright on both sides of the avenue.
export function southSigns(scene){
 const ctx=document.createElement('canvas').getContext('2d'),W=1536,H=1024;
 ctx.canvas.width=W;ctx.canvas.height=H;
 const tiles={},white='#fffef9',navy='#17264b',blue='#004585';
 function fill(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 function text(str,x,y,w,size,ink=white,kai=false){
   ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.font='bold '+size+'px '+(kai?'"STKaiti","KaiTi","Kaiti SC",serif':'"Microsoft YaHei","PingFang SC",sans-serif');
   ctx.fillText(str,x,y,w)
 }
 function vertical(str,x,y,step,sz,ink,kai=false){
   for(const [i,c] of [...str].entries())text(c,x,y+i*step,sz,sz,ink,kai)
 }
 function circle(x,y,r,tint){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=tint;ctx.fill()}
 function badge(x,y,r){
   ctx.save();ctx.translate(x,y);ctx.scale(r/100,r/100);
   circle(0,0,99,navy);circle(0,0,95,white);circle(0,0,93,navy);circle(0,0,69,white);
   for(let i=0;i<6;i++){
     ctx.save();ctx.rotate((i-2.5)*.461);text('电子科技大学'[i],0,-80,17,17,white,true);ctx.restore()
   }
   for(const j of [-1,1])circle(82*j,0,3.1,white);
   ctx.lineWidth=2.5;ctx.strokeStyle=navy;
   for(const rot of [-.83,.83]){
     ctx.beginPath();ctx.ellipse(0,0,59,19,rot,0,Math.PI*2);ctx.stroke()
   }
   circle(-25,44,5,navy);circle(40,23,4.4,navy);
   fill(-49,-11,98,22,white);
   text('UESTC',0,2,100,27,navy);text('1956',0,81,73,16);ctx.restore()
 }
 function tile(id,x,y,w,h,art){
   tiles[id]=[x,y,w,h];ctx.save();ctx.translate(x,y);
   ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();art(w,h);ctx.restore()
 }
 tile('seal',5,4,321,322,()=>badge(160,161,157));
 tile('exchange',339,4,138,960,()=>{
   ctx.shadowColor='#191926';ctx.shadowOffsetX=4;ctx.shadowOffsetY=5;ctx.shadowBlur=3;
   vertical('学术交流中心',66,77,160,119,'#192142')
 });
 tile('library',487,5,168,622,()=>{
   ctx.shadowColor='#332006';ctx.shadowOffsetX=5;ctx.shadowOffsetY=6;
   vertical('图书馆',81,99,207,148,'#e1c16e',true)
 });
 for(let i=0;i<3;i++)tile('flag'+i,666+i*178,6,169,581,(w,h)=>{
   const g=ctx.createLinearGradient(w,0,0,h);
   g.addColorStop(0,i===2?'#013866':'#eac06e');
   g.addColorStop(.52,i===2?'#142e55':'#ce6130');g.addColorStop(1,i===2?'#151e49':'#91291c');
   fill(0,0,w,h,g);
   ctx.beginPath();ctx.moveTo(0,64);ctx.bezierCurveTo(29,173,115,106,182,374);
   ctx.lineTo(w,0);ctx.lineTo(0,0);ctx.fillStyle='#ffe09238';ctx.fill();
   badge(39,31,22);text('70',106,32,78,48);
   const words=[['为国成电','七秩风华'],['建校七十周年','电子科技大学'],['大气大为','求实求真']][i];
   for(const [k,s] of words.entries())vertical(s,54+k*64,i===1?105:136,i===1?58:76,i===1?43:53,white,i!==1);
   fill(15,481,139,1,white);text('1956 – 2026',84,498,130,16);
   text('电子科技大学',84,531,149,22,white,true);text('70周年校庆',84,559,136,16)
 });
 tile('directory',1203,4,302,985,()=>{
   fill(0,0,302,985,'#073459');fill(0,0,302,142,'#e7933f');badge(151,45,43);
   const entries=['学术交流中心（第一教学楼）','第二教学楼','第三教学楼','逸夫楼','五系楼','图书馆','校医院','食堂','东门'];
   const english=['Academic Conference Center (Teaching Building 1)','Teaching Building 2','Teaching Building 3','Yifu Building','Optoelectronic Science and Engineering Building','Library','UESTC Hospital','Campus Canteen','East Gate'];
   for(const [i,s] of entries.entries()){
     const y=189+i*74;
     fill(55,y+32,232,2,'#d7e5e5');
     text('→→→↑↑←→↑↑'[i],28,y,39,39,'#f5ba60');
     ctx.textAlign='left';ctx.fillStyle=white;ctx.font='bold 30px "Microsoft YaHei","PingFang SC",sans-serif';ctx.fillText(s,57,y-5,229);
     ctx.font='12px Arial';ctx.fillText(english[i],57,y+18,226)
   }
 });
 tile('smallGuide',482,645,171,370,()=>{
   fill(0,0,171,370,'#103f62');fill(0,0,171,58,'#f2a84d');badge(86,30,28);
   for(const [j,s] of ['电子科技大学','沙河校区'].entries())text(s,85,98+j*51,150,30,white,true);
   for(let k=0;k<6;k++)fill(16,192+18*k,132-12*(k%2),2,'#698a9a')
 });
 tile('alumni',670,596,516,97,(w,h)=>{
   fill(0,0,w,h,'#1a2a37');for(let j=0;j<44;j++)fill(0,j*2.3,w,.53,'#55737c');
   ctx.beginPath();ctx.moveTo(59,15);ctx.lineTo(116,15);ctx.quadraticCurveTo(114,65,87,83);
   ctx.quadraticCurveTo(59,64,59,15);ctx.fillStyle=white;ctx.fill();badge(87,42,24);
   for(const [i,s] of [...'校友之家'].entries())text(s,168+i*87,49,64,54)
 });
 tile('shelter',667,705,515,86,()=>{
   badge(44,43,36);text('电子科技大学党委保卫部（保卫处）',293,32,436,30,navy,true);
   text('UNIVERSITY OF ELECTRONIC SCIENCE AND TECHNOLOGY OF CHINA',292,63,428,10,navy)
 });
 tile('street',667,805,515,114,()=>{
   fill(0,0,515,114,blue);fill(4,4,507,106,white);fill(7,7,501,100,blue);
   text('建设北路二段',257,58,460,68)
 });
 for(const i of [0,1])tile('plaque'+i,4+163*i,344,155,109,(w,h)=>{
   fill(0,0,w,h,i?'#a9a28b':'#c59c45');
   for(const y of [28,46,85])fill(y===85?38:10,y,y===85?80:135,3,'#463e31');
   text('电子科技大学',w/2,66,136,17,'#392f24')
 });
 tile('eastInstitute',7,466,91,552,()=>{
   circle(46,44,40,navy);circle(46,44,35,'#8fb5ca');circle(46,44,31,'#c2dde1');
   ctx.beginPath();ctx.moveTo(24,45);ctx.lineTo(46,26);ctx.lineTo(68,45);ctx.fillStyle='#ab3632';ctx.fill();
   text('UESTC',46,54,47,13,navy);
   vertical('信息与软件工程学院',58,104,24,22,'#1a212c');
   vertical('︵示范性软件学院︶',58,318,24,22,'#1a212c');
   ctx.save();ctx.translate(32,315);ctx.rotate(Math.PI/2);
   text('SCHOOL OF INFORMATION AND SOFTWARE ENGINEERING',0,0,421,13,'#23344a');ctx.restore()
 });
 tile('exam',112,469,212,146,(w,h)=>{
   fill(0,0,w,h,'#c19742');
   ctx.lineWidth=3;ctx.strokeStyle='#966c25';ctx.strokeRect(4,4,w-8,h-8);
   text('教育部出国留学培训与研究中心',106,48,192,15,'#302b25');
   text('考试分中心',106,103,136,23,'#302b25')
 });
 const positions=[],uv=[],index=[];
 function put(id,f,x,z,y,w,h){
   const [u,v,a,b]=tiles[id],off=positions.length/3;
   for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
     const [px,py]=f.at(x+(i-.5)*w,z);
     positions.push(px,y+(j-.5)*h,-py);
     uv.push((u+1+i*(a-2))/W,1-(v+1+(1-j)*(b-2))/H)
   }
   index.push(off,off+1,off+2,off,off+2,off+3)
 }
 function finish(){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();
   const map=new T.CanvasTexture(ctx.canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=6;
   const mat=new T.MeshLambertMaterial({map,alphaTest:.27,emissive:'#666666',emissiveMap:map,emissiveIntensity:.05});
   const mesh=new T.Mesh(g,mat);mesh.name='south-signs';mesh.receiveShadow=true;scene.add(mesh);
   return night=>{mat.emissiveIntensity=.05+1.67*night}
 }
 return {put,finish}
}
