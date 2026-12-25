import {base} from './library-furniture.js';
import {inset,doorReach} from './library-walls.js';

// Same model manifest is interpreted by Three.js and by Blender. The entrance
// frontage is the X axis. A positive turn rotates that axis towards the garden.
export const H=Math.PI*.5,PI=Math.PI;
export const trim='#535e62',milk='#ebece7',chrome='#b9c0c3',sill='#a3a6a6',bronze='#865f41';
export function random(seed=237){
 let value=seed;
 return ()=>((value=Math.imul(1664525,value)+1013904223>>>0)/4294967296)
}
export function section(name,n,role,side,draw){
 const bed=n?base(n):0;
 const items=[];
 // Box centre, sizes, finish. pitch is the local slope towards +d.
 const box=(x,d,h,w,b,t,col,finish='',az=0,pitch=0)=>{
   if(Math.min(w,b,t)>.0001)items.push(['b',x,d,bed+h,w,b,t,col,finish,az,pitch])
 };
 const cylinder=(x,d,h,rx,rz,ht,col,finish='',az=0)=>items.push(['c',x,d,h+bed,rx,rz,ht,col,finish,az,0]);
 const orb=(x,d,h,w,b,t,col,finish='',az=0,pitch=0)=>items.push(['o',x,d,h+bed,w,b,t,col,finish,az,pitch]);
 const beam=(x,d,z,X,D,Z,r,col,finish='metal',square=0)=>{
   if(Math.hypot(X-x,D-d,Z-z)>.001)items.push(['r',x,d,bed+z,X,D,bed+Z,r,col,finish,square])
 };
 const part=(key,x,d,h=0,az=0,w=1,b=w,t=w)=>items.push(['m',key,x,d,bed+h,az,w,b,t]);
 const polygon=(points,h,t,col,finish='')=>items.push(['p',points,bed+h,t,col,finish]);
 const label=(x,d,h,w,b,az,title,bg='#f7f7ee',col='#1d4244',sub='',mode='sign',pitch=0)=>
   items.push(['l',x,d,bed+h,w,b,az,title,bg,col,sub,mode,pitch]);
 const shade=(x,d,w,b,z=.008,a=.29,az=0)=>items.push(['s',x,d,bed+z,w,b,a,az]);
 const chair=(key,seat,angle)=>{
   const {x,d}=seat;
   part(key,x,d,0,angle);items.at(-1).chair=seat;
   shade(x,d,.731,.706,.007,.341,angle);items.at(-1).chair=seat
 };
 const kinetic=(kind,id,x,d,h,w,b,t,col,finish='',az=0)=>items.push(['k',kind,id,x,d,bed+h,w,b,t,col,finish,az]);
 const slab=(l,r,f,v,z,t,c,m)=>box((l+r)/2,(f+v)/2,z-t/2,r-l,v-f,t,c,m);
 // Transform a local elevation onto any wall. u runs along the wall,
 // v towards the viewer. The ordering of endpoints determines the face.
 function face(x,d,X,D){
   const a=Math.atan2(D-d,X-x),w=Math.hypot(X-x,D-d),co=Math.cos(a),si=Math.sin(a);
   const pt=(u,v=0)=>[x+u*co+v*si,d+u*si-v*co];
   const q=(u,v,y,b,t,h,c,m='',r=0)=>box(...pt(u,v),y,b,t,h,c,m,a+r);
   const sign=(u,v,y,b,h,str,bg,c,sub,mode)=>label(...pt(u,v),y,b,h,a,str,bg,c,sub,mode);
   const rod=(u,v,y,U,V,Y,r,c,m,s)=>beam(...pt(u,v),y,...pt(U,V),Y,r,c,m,s);
   const model=(key,u,v,y,r=0,s=1,b=s,t=s)=>part(key,...pt(u,v),y,a+r,s,b,t);
   return {a,w,pt,q,sign,rod,model}
 }
 const k={box,slab,part,shade,chair,beam,polygon,label,cylinder,orb,face,kinetic,n,side};
 draw(k);
 return {name,n,role,side,items}
}
// Recessed housing and two luminous bars; these remain lit during night mode.
export function lamp(k,x,d,h,w=1.24,b=.276,a=0){
 k.box(x,d,h-.039,w,b,.077,'#c9cbc5','metal',a);
 k.box(x,d,h-.085,w-.061,b-.046,.019,'#fffef2','lamp',a)
}
export function fan(k,x,d,h){
 k.box(x,d,h-.031,.861,.861,.072,'#d1d1ca','metal');
 k.box(x,d,h-.072,.718,.718,.018,'#666969');
 k.box(x,d,h-.087,.577,.577,.034,'#e6e7de');
 for(let i=-4;i<=4;i++)k.box(x,d+i*.053,h-.11,.431,.009,.013,'#b7bab7')
}
export function exitLamp(k,x,d,h,az,caption='安全出口'){
 k.box(x,d,h,.522,.077,.189,'#24332d','',az);
 k.label(x+.044*Math.sin(az),d-.044*Math.cos(az),h,.485,.155,az,caption,'#143126','#9fff96','E X I T')
}
export function floorShade(k,x,d,w,b,az=0){
 k.shade(x,d,w+.43,b+.44,.009,.31,az)
}
export function split(a,b,count,fun){
 const step=(b-a)/count;
 for(let i=0;i<count;i++)fun(a+step*(i+.5),step,i)
}
export function curtain({q},u,w,z,h,c='#6685a4',v=.163){
 q(u,v,z+h-.051,w+.041,.096,.083,'#929692','metal');
 q(u,v,z+h/2,w,.079,h-.056,c,'drape');
 // Return hems on the end of each run are visible from the side.
 for(const s of [-1,1])q(u+s*(w*.5-.053),v+.028,z+h/2-.018,.105,.113,h-.116,c,'drape')
}
export function glassDoor(k,[x,d,X,D],band='blue',open=true){
 const {q,w,pt,a,rod}=k.face(x,d,X,D),h=2.508;
 const c=band==='red'?'#b5353b':'#3157ae';
 const border=band==='blue'?'#4d5556':'#a4abad';
 for(const s of [-1,1]){
   const u=w*(.5+s*.5);
   q(u,0,1.263,.088,.194,2.533,border,'metal');
   if(!open){
     q(w*(.5+s*.25),0,1.208,w*.5-.044,.046,2.393,'#82a9c5','glass');
     q(w*(.5+s*.25),0,1.15,w*.5-.04,.063,.076,c)
   }else{
     // Glass leaves held open along the two reveals. The blue/red line
     // continues on the sidelights. Both faces of the handle are modelled.
     const reach=doorReach(w),v=.022+.5*reach;
     const edge=u-inset*s;
     q(edge,v,1.238,reach,.032,2.402,'#86a7b3','glass',H);
     for(const y of [.074,2.437,1.137])q(edge,v,y,reach+.009,.042,y>1&&y<2?.074:.038,y>1&&y<2?c:border,'metal',H);
     for(const j of [-1,1]){
       rod(edge+j*.048,reach-.079,.793,edge+j*.048,reach-.079,1.427,.018,trim);
       for(const y of [.823,1.393])rod(edge,reach-.079,y,edge+j*.048,reach-.079,y,.013,trim)
     }
   }
 }
 q(w/2,0,h,w+.141,.212,.154,chrome,'metal');
 q(w/2,0,(3.757+h)/2,w,.138,3.627-h,milk);
 if(band==='blue')for(const s of [-1,1])exitLamp(k,...pt(w/2,.11*s),2.747,a+(s===1?0:PI))
}
