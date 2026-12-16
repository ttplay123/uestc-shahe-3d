import * as T from 'three';
import {library,libraryPoint,decor} from './library-layout.js';

// Trace the boundaries of local font glyphs so even side views have real depth.
// A modest grid keeps the triangular outlines affordable on phones.
function relief(text,w,h,depth){
 const n=64,ctx=document.createElement('canvas').getContext('2d');
 ctx.canvas.width=text.length*n;ctx.canvas.height=n;
 ctx.font='900 58px "Microsoft YaHei","PingFang SC",sans-serif';
 ctx.textBaseline='middle';ctx.textAlign='center';
 for(let i=0;i<text.length;i++)ctx.fillText(text[i],i*n+n*.5,n*.55,n-3);
 const width=ctx.canvas.width,alpha=ctx.getImageData(0,0,width,n).data;
 const lit=(x,y)=>x>=0&&y>=0&&x<width&&y<n&&alpha[(x+y*width)*4+3]>=94;
 const next=new Map(),stride=width+1;
 function link(a,b){
   if(!next.has(a))next.set(a,[]);
   next.get(a).push(b)
 }
 for(let y=0;y<n;y++)for(let x=0;x<width;x++){
   if(!lit(x,y))continue;
   const p=x+y*stride;
   if(!lit(x,y-1))link(p,p+1);
   if(!lit(x+1,y))link(p+1,p+stride+1);
   if(!lit(x,y+1))link(p+stride+1,p+stride);
   if(!lit(x-1,y))link(p+stride,p)
 }
 const contours=[];
 while(next.size){
   const first=next.keys().next().value;
   let a=first;const path=[];
   do{
     const ways=next.get(a);
     path.push(new T.Vector2((a%stride)*w/width-w/2,(1-Math.floor(a/stride)/n)*h));
     const old=a;a=ways.pop();
     if(!ways.length)next.delete(old);
   }while(a!==first);
   const points=path.filter((p,i)=>{
     const a=path[(i+path.length-1)%path.length],b=path[(i+1)%path.length];
     return (a.x===p.x)!==(p.x===b.x)
   });
   if(points.length>2)contours.push(points)
 }
 const shape=new T.ShapePath();
 for(const points of contours){
   shape.moveTo(points[0].x,points[0].y);
   for(const p of points.slice(1))shape.lineTo(p.x,p.y);
   shape.currentPath.closePath()
 }
 return new T.ExtrudeGeometry(shape.toShapes(false),{depth,bevelEnabled:false,curveSegments:1})
}

export function squareDisplays(scene,{plane,label}){
 const {az,origin}=library,q=plane(origin,az),group=new T.Group();
 group.rotation.y=az;group.position.set(origin[0],0,-origin[1]);scene.add(group);
 function letters(text,u,v,y,w,h,d,face,side=face){
   const obj=new T.Mesh(relief(text,w,h,d),[face,side].map(color=>new T.MeshLambertMaterial({color})));
   obj.position.set(u,y,v);obj.castShadow=obj.receiveShadow=true;group.add(obj)
 }
 const blue='#164787',claret='#8e2632',gold='#ee8934',ivory='#fff7dc';
 for(const [x,z] of decor){
   const red=x>0;
   q(x,z,.258,8.2,.417,1.32,red?claret:gold);
   q(x,z,.478,8.1,.063,1.225,red?'#762433':'#fa9e3b');
   if(!red){
     for(const [ch,pos,y,w,h,ink] of [['启航',-2.62,.48,2.91,1.76,blue],['成电',-.03,1.41,2.6,1.08,blue],['逐梦',-.13,.46,2.4,1.03,claret],['远方',2.45,.46,2.88,1.61,claret]]){
       letters(ch,x+pos,z-.19,y,w,h,.34,ink,ink===blue?'#12345f':'#5c1e2b')
     }
     label('2023',libraryPoint(x,z+.68),az,1.95,.52,.273,blue,null,'sans','A58')
   }else{
     const badge=new T.Mesh(new T.CylinderGeometry(.917,.917,.34,48),new T.MeshLambertMaterial({color:'#102858'}));
     badge.rotation.x=Math.PI/2;badge.position.set(x-3.04,1.398,z);group.add(badge);
     const core=new T.Mesh(new T.CylinderGeometry(.683,.683,.04,48),new T.MeshLambertMaterial({color:ivory}));
     core.rotation.x=Math.PI/2;core.position.set(x-3.04,1.398,z+.173);group.add(core);
     for(const a of [-.74,.74]){
       const ring=new T.Mesh(new T.TorusGeometry(.602,.023,6,38),new T.MeshLambertMaterial({color:a>0?'#b53024':blue}));
       ring.scale.y=.39;ring.rotation.z=a;ring.position.set(x-3.04,1.398,z+.2);group.add(ring)
     }
     label('UESTC',libraryPoint(x-3.04,z+.236),az,1.09,.287,1.39,blue,null,'sans','A58');
     label('1956',libraryPoint(x-3.04,z+.21),az,.55,.17,.626,ivory,null,'sans','A58');
     label('求实求真  大气大为',libraryPoint(x,z+.676),az,4.1,.296,.27,ivory,null,'sans','A58');
     for(const [i,t] of ['青春在这里奋斗','梦想在成电启航'].entries()){
       const u=x+.92+i*.022,v=z-.24,y=.463+i*.907;
       letters(t,u,v,y,6.03,1,.291,'#f4f0dd','#7d1621');
       q(u,z-.16,y+.27,5.93,.12,.12,'#6f1e2b')
     }
     const loop=new T.Mesh(new T.TorusGeometry(.63,.086,9,32),new T.MeshLambertMaterial({color:claret}));
     loop.position.set(x+3.23,1.54,z-.14);loop.scale.y=1.35;group.add(loop)
   }
 }
}
