// The local plan is aligned to the main building. u points towards the
// canteens, v towards the dorms. A facade's +z always faces its viewer.
export const axis=.3315;
const c=Math.cos(axis),s=Math.sin(axis);
export const site=(u,v)=>[u*c-v*s,u*s+v*c];
export const uv=([x,y])=>[x*c+y*s,y*c-x*s];
export function frame(center,az=axis){
 const [a,b]=center,C=Math.cos(az),S=Math.sin(az);
 const at=(x,z)=>[a+C*x+S*z,b+S*x-C*z];
 const local=([x,y])=>[(x-a)*C+(y-b)*S,(x-a)*S-(y-b)*C];
 return {center,az,at,local}
}
export function span([x,y],[u,v]){
 return {...frame([(x+u)/2,(y+v)/2],Math.atan2(v-y,u-x)),len:Math.hypot(u-x,v-y)}
}
export const grid=(u,v,turn=0)=>frame(site(u,v),axis+turn);
export const offset=(f,x,z,turn=0)=>frame(f.at(x,z),f.az+turn);
export const limit=t=>Math.max(0,Math.min(1,t));
// From the running track, s increases from the gym to the pool. t points
// to the separate badminton hall. The same axes are used on both floors.
export const stand=grid(-189.3,97,Math.atan2(.944,.330));
export const st=(s,t)=>stand.at(s,-t);
export const standLocal=p=>{const [s,z]=stand.local(p);return [s,-z]};
export const gates={
 A:{...grid(-27.08,185.22,-.355),half:2.23,lanes:[-1.43,0,1.43]},
 B:{...grid(-136.30,214.7,.26),half:1.04,lanes:[0],approach:4.387},
 // Standing outside, +x is the narrow passage on the stair side.
 C:{...frame(st(-4.62,-1.2),stand.az+Math.PI*.3),half:1.54,arm:.87,posts:[-.5,.624],lanes:[-1.02,.062,1.082]},
 F:{...grid(-163.4,35.5,Math.PI/2),half:1.55,lanes:[0]}
};
// Stop at the upper stringers behind the half landing. The full lower
// flight and its approach are in front of the gate on the street side.
export const gymBarrier=[site(-176.4587,21.5472),site(-170.56,24.15),site(-163.52,22.21)];
export const gymReturn=[site(-185.6293,17.5097),site(-180.623,19.7138)];
export const standDoor=st(40.8,-6.1);
export const snackDoor=site(115.8,167);
export const fork={merge:6.96,split:9.11,end:13.82,half:1.442,mid:2.42,lowerSteps:15,upperSteps:14};
export function branch(v){
 const t=limit((v-fork.split)/(fork.end-fork.split));
 return 1.535+2.535*t*t
}

// The long side determines the hoops, nets and both map axes. The
// surveyed four-corner polygons are not perfectly rectangular.
export function courtFrame(rim){
 const edges=rim.slice(1).map((p,i)=>span(rim[i],p));
 let az=edges.sort((a,b)=>b.len-a.len)[0].az;
 const c=Math.cos(az),s=Math.sin(az);
 const us=rim.map(([x,y])=>x*c+y*s),vs=rim.map(([x,y])=>x*s-y*c);
 const um=(Math.max(...us)+Math.min(...us))/2,vm=(Math.max(...vs)+Math.min(...vs))/2;
 const mid=[um*c+vm*s,um*s-vm*c];
 let length=Math.max(...us)-Math.min(...us),width=Math.max(...vs)-Math.min(...vs);
 if(width>length){[length,width]=[width,length];az+=Math.PI/2}
 return {...frame(mid,az),length,width}
}
