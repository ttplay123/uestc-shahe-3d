import {grid,offset,limit} from './north-grid.js';

// Standing on the plaza side, +x follows the road towards Teaching 3.
// The entrance is one continuous L-shaped landing. Reference origin is
// the outside corner of the recessed glazing, not the canopy column.
export const corner=grid(200.72,-80.82);
export const landing={
 height:.468,base:.048,top:4.26,step:.355,n:3,back:13.68,end:15.32,
 roof:4.82,soffit:4.47,post:3.68,width:.814
};
const {post,top,n,step,height,back,end}=landing;
export const incline={returnX:7.48,x:9.38,end,z:top,width:1.81};
export const portalColumns=[
 [-post,post],[-post,-2.49],[-post,-8.64],[-post,-13.1],
 [2.44,post],[7.39,post],[14.68,post]
];
export const faceWest=offset(corner,0,-5.55,-Math.PI/2);
export const faceSouth=offset(corner,5.51,0);
// Each entrance has two banks of glazing, including their fixed
// sidelights. Use the same dimensions for the glass and the sill solids.
export const glazedBays=[faceSouth,faceWest].flatMap(portal=>[-2.132,2.132].map(x=>({
 portal,x,center:portal.at(x,0),az:portal.az,w:3.821,h:3.217,y:height+.041+3.217/2
})));
export const roofCenter=offset(corner,(end-landing.roof)/2,(landing.roof-back)/2);
// The planters sit against the return beyond the glass, leaving the
// clear width of the accessible landing between them and the piers.
export const pots=[[9.92,1.448],[11.416,1.448],[12.912,1.448],[14.408,1.448]];
export const medBoard=grid(197.64,-65.22,-Math.PI*.65);
export const medBin=grid(212.26,-91.9,Math.PI);
export const medStone=grid(199.73,-104.91,-Math.PI/2);
export const plinth={width:7.42,depth:3.46};
export const parkingSign=grid(203.13,-101.17,-Math.PI/2);

export function medicalSite(d){
 const {box}=d;
 // The closed threshold and glass are shared by both door prompts.
 box(corner,end/2,-back/2,end,back);
 for(const [x,z] of portalColumns)box(corner,x,z,landing.width,landing.width);
 for(const [x,z] of pots)box(corner,x,z,1.49,.857);
 box(corner,13.66,.466,3.32,.94);
 box(corner,-1.601,-back+.108,3.2,.23);
 const {x,z,width:w,returnX}=incline;
 box(corner,(end+x)/2,z+.055,end-x+.021,.065);
 box(corner,(end+returnX)/2,z+w-.055,end-returnX+.021,.065);
 box(corner,returnX+.044,z+w/2,.09,w);
 box(medBoard,0,0,4.92,.346);
 box(medBin,0,0,1.35,.529);
 box(medStone,0,0,plinth.width,plinth.depth);
 box(parkingSign,0,0,.695,.435);
 // Keep these out of the rectangular stair generator. Both approaches
 // use the same mitred nosings and a single ramp, including at the corner.
 const make=f=>({id:'A28',title:'医学院',f,w:8.64,glass:8.08,h:height,n,
   toe:top+step*n,run:step*n,porch:landing.roof,style:'school',custom:true});
 const side=make(faceWest),main=make(faceSouth);
 d.doors.push(side,main);
 return main
}
export function medicalLevel(p,foot=false){
 if(Math.abs(p[0]-corner.center[0])>24||Math.abs(p[1]-corner.center[1])>24)return 0;
 const [x,z]=corner.local(p);
 if(z< -back||x>end+1e-6)return 0;
 if(x>incline.returnX&&z>top){
   return z>top+incline.width?0:landing.base+(height-landing.base)*limit((end-x)/(end-incline.x))
 }
 const depth=Math.max(-x,z);
 if(depth>=top+n*step)return 0;
 const t=limit((top+n*step-depth)/(n*step));
 return landing.base+(height-landing.base)*(foot?Math.ceil(n*t-1e-6)/n:t)
}
