import {grid,offset} from './north-grid.js';
import {memorial,plazaTrees,deck,tread,plazaRing,apron} from './memorial-plan.js';
import {streetParts} from './street-mesh.js';
import {surface} from './xin-ground.js';

// Three articulated stone nosings turn continuously with the curb. Keep
// the soil wells and the radial paving out of the tiled top, not on top
// of a duplicate surface.
export function memorialPlaza(k){
 const {scene,pt,quad}=k;
 function strip(r,h,R,H,c){
   for(let i=0,n=r.length;i<n;i++){
     const j=(i+1)%n;
     quad(pt(r[i],h),pt(r[j],h),pt(R[j],H),pt(R[i],H),c)
   }
 }
 for(let i=0;i<3;i++){
   const d=i*tread,y=.18+i*.138;
   const front=plazaRing(d+.016),nose=plazaRing(d),edge=plazaRing(d+.036);
   strip(front,i?y-.138:.016,front,y-.053,'#978f83');
   strip(front,y-.053,nose,y-.044,'#7d7c76');
   strip(nose,y-.044,nose,y-.009,'#c4c3bc');
   strip(nose,y-.009,edge,y,'#e3e1d8');
   if(i<2)strip(edge,y,plazaRing(d+tread+.016),y,'#bebdb8')
 }
 const round=r=>Array.from({length:84},(_,i)=>{
   const a=Math.PI*i/42;
   return memorial.at(r*Math.cos(a),r*Math.sin(a))
 });
 const square=(f,r)=>[f.at(-r,-r),f.at(r,-r),f.at(r,r),f.at(-r,r)];
 const plate=plazaRing(2*tread+.036),ring=round(apron);
 const platform=surface(scene,[[plate,ring,...plazaTrees.map(f=>square(f,.907))]],'slabs',grid(0,0),6.8,null,deck,false);
 platform.material=platform.material.clone();platform.material.color.set('#d6d4cc');
 strip(ring,deck,round(apron-.023),deck+.018,'#4d5050');
 strip(round(apron-.023),deck+.018,round(apron-.174),deck+.018,'#464849');
 const disc=surface(scene,[[round(apron-.174)]],'slabs',grid(0,0),5.04,null,deck+.018,false);
 disc.material=platform.material.clone();disc.material.color.set('#82827d');
 const plant=[];
 for(const f of plazaTrees){
   const q=k.draw(f);
   q(0,0,deck-.106,1.814,.176,1.814,'#5c503a',k.stone);
   for(const s of [-1,1]){
     q(s*.879,0,deck-.03,.056,.105,1.816,'#8c8975');
     q(0,s*.879,deck-.03,1.702,.105,.056,'#8c8975')
   }
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
     if(!i&&!j)continue;
     const r=.88+.095*Math.sin(4*i+2.43*j);
     plant.push({...offset(f,.325*i,.325*j,2.81*i+1.14*j),base:deck-.023,width:r,depth:r})
   }
 }
 streetParts(scene,'sedge',plant,false);
 for(const name of ['memorial','motto'])streetParts(scene,name,[{...memorial,base:deck+.018}])
}
