// Geometry is authored once. The browser instances it by bay; the Blender
// assembly uses the same transforms. All horizontal pairs are (x,z).
import {shift,pi,quarter,turns} from './teaching-grid.js';

export const pair=turns,Q=quarter,P=pi;
export const paint={
 chalk:'0:f3f1ee',wall:'0:e9e9e7',cold:'0:dee1e2',putty:'0:d0cfc9',
 white:'3:f3f2ef',milk:'3:eae8dd',grey:'1:999c9a',silver:'1:b6bdc0',
 lead:'1:67696c',ink:'1:2e3030',jet:'3:212222',door:'2:633e2e',walnut:'2:49352d',
 oak:'2:986943',panel:'3:c2baa8',celadon:'3:9aaba4',screen:'22:171c21',shadow:'0:272727',
 amber:'4:ffdf98',glow:'4:fff6df',day:'4:f4fbff',green:'4:56cd94',
 cream:'5:f2e9d7',travertine:'5:d3c9b7',ivory:'6:f4f0e7',quartz:'6:d1cec7',
 ash:'7:b8b7b0',dove:'7:d5d2c8',stone:'7:989699',slate:'7:504e50',basin:'7:373536',
 pearl:'8:d0ccc5',pale:'8:e3e2dd',chalkFloor:'8:d7d4cb',honey:'9:cfae82',upper:'9:9f9995',
 nightStone:'9:757574',greyStone:'9:908a84',exchange:'9:8d8986',graphite:'9:625d59',
 basalt:'9:564f49',carpet:'10:76272b',speckle:'11:837d75',porch:'11:a49d91',
 yard:'11:a9a49a',oakFloor:'12:ac7951',ceiling:'13:efeee9',soft:'13:dfd9cd',
 brassy:'20:d1aa61',gold:'20:d5b778',brass:'21:715641',bronze:'21:47392e',
 mist:'22:91b0ba',tint:'22:587180',frost:'23:d4e1dc',paper:'23:edeadf',
 streetGlass:'24:3e5663',clear:'16:abcad3',smoke:'16:87959c',sky:'16:789aab',blackGlass:'22:29363e',
 granite:'7:b3b1ac',greyWall:'7:bdbbb4',cladding:'5:d4d3cb'
};
export function ink(p){
 const v=(paint[p]??p).split(':');
 return [v.length>1?+v[0]:0,v.at(-1)]
}
export function drawing(level){
 const shapes=[],lights=[];
 function basis(x=0,z=0,y=0,a=0){
   function point(u,v,t=0){const [i,j]=shift(x,z,a,u,v);return [i,j,y+t]}
   function at(u,v,t=0,b=0){return basis(...point(u,v,t),a+b)}
   function add(type,u,v,t,w,h,d,c,b=0,extra){
     const [x,z,y]=point(u,v,t);
     const shape={type,x,z,y,a:a+b,w,h,d,c,...extra};
     shapes.push(shape);
     return shape
   }
   // b, post and pane are bottom-referenced. A part uses its own origin.
   const b=(u,v,t,w,h,d,c,spin=0,extra)=>add('box',u,v,t+h/2,w,h,d,c,spin,extra);
   const post=(u,v,t,r,h,c,n=20,spin=0)=>add('post',u,v,t+h/2,r*2,h,r*2,c,spin,{n});
   const ball=(u,v,t,w,h,d,c)=>add('ball',u,v,t,w,h,d,c);
   const part=(name,u,v,t,spin=0,w=1,h=1,d=1,p)=>add('part',u,v,t,w,h,d,'ffffff',spin,{name,p});
   function rod(u,v,t,U,V,T,r,c){
     const p=point(U,V,T);
     return add('rod',u,v,t,r*2,Math.hypot(U-u,V-v,T-t),r*2,c,0,{p})
   }
   const pane=(u,v,t,w,h,c='clear',b=0,rx=0)=>add('glass',u,v,t+h/2,w,h,1,c,b,{rx});
   const sign=(name,u,v,t,w,h,spin=0,rx=0)=>add('sign',u,v,t+h/2,w,h,1,'17:ffffff',spin,{name,rx});
   // Polygon extruded normal to the floor or to the current front.
   function solid(path,t,h,c,face=false,holes=[]){
     return add(face?'relief':'slab',0,face?t:0,face?0:t,1,h,1,c,0,{path,holes})
   }
   function along(u,v,U,V,t,h,d,c){
     return b((u+U)/2,(v+V)/2,t,Math.hypot(U-u,V-v),h,d,c,Math.atan2(v-V,U-u))
   }
   function light(u,v,t,power=1,r=2,warm=.5){
     const [x,z,y]=point(u,v,t);
     lights.push({x,z,y,power,r,warm})
   }
   function spot(u,v,t,r=.083,tone='day',power=.79,rad=2.1){
     post(u,v,t-.033,r+.027,.04,'lead',12);
     post(u,v,t-.041,r,.013,tone,12);
     if(power)light(u,v,t,power,rad,tone==='day'?.1:.84)
   }
   function panel(u,v,t,w=.616,h=.612,rad=2.72){
     b(u,v,t-.045,w+.075,.067,h+.075,'grey');
     b(u,v,t-.058,w,.015,h,'day');
     light(u,v,t,1.37,rad,.18)
   }
   return {x,z,y,a,level,at,point,b,post,part,ball,rod,pane,sign,solid,along,spot,panel,light}
 }
 return {g:basis(),shapes,lights}
}
export function corners(w,d,r){
 const x=w/2,z=d/2;
 return [[r-x,-z],[x-r,-z],[x,r-z],[x,z-r],[x-r,z],[r-x,z],[-x,z-r],[-x,r-z]]
}
export function rim(g,x,z,y,w,h,d,c,trim=.061){
 for(const s of pair)g.b(x+s*(w-trim)*.5,z,y,trim,h,d,c);
 for(const t of [y,y+h-trim])g.b(x,z,t,w-2*trim,trim,d,c)
}
export function band(g,x,z,y,w,d,r,h,t,c){
 const path=corners(w,d,r);
 for(let i=0;i<8;i++)g.along(x+path[i][0],z+path[i][1],x+path[(i+1)%8][0],z+path[(i+1)%8][1],y,h,t,c)
}
export function handrail(g,x,z,y,X,Z,Y,kind='steel',height=1.011,bracket){
 const len=Math.hypot(x-X,z-Z),n=Math.max(1,Math.ceil(len/1.16));
 const ivory=kind==='ivory',wall=kind==='wall',rail=ivory?'white':'silver',grip=ivory?'walnut':wall?'lead':'silver';
 const levels=wall?[height]:ivory?[.118,height-.09,height]:[.161,.39,.616,.804,height];
 for(const h of levels)g.rod(x,z,y+h,X,Z,Y+h,h===height?.038:h===.118?.028:.013,h===height?grip:rail);
 const count=n*(ivory?4:1);
 for(let j=0;j<=count;j++){
   if(kind==='join'&&j===0)continue;
   const v=wall?(j+.23)/(count+.46):j/count,u=x+(X-x)*v,a=z+(Z-z)*v,b=y+(Y-y)*v;
   if(wall&&bracket){
     const [dx,dz]=bracket,t=b+height-.143;
     g.rod(u,a,t,u+dx,a+dz,t,.017,'lead');
     g.rod(u+dx*.69,a+dz*.69,t,u+dx,a+dz,t,.045,'silver')
   }
   g.post(u,a,b+(wall?height-.151:-.035),ivory?.022:.02,wall?.154:height+.034,rail,8);
   if(!wall&&!ivory)g.post(u,a,b-.008,.057,.068,rail,10)
 }
}
