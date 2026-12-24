import {grid,offset,uv} from './north-grid.js';

// The teaching wing projects past the annex. The five-storey vertical
// spine is a third, shorter plane, not another row of standard bays.
export const schoolEnd=grid(203.1,21.7,-Math.PI/2+.0076);
export const serviceEnd=offset(schoolEnd,5.311,0);
export const wings=[
 {f:grid(203.23,4.78,.00383),id:'A22',length:49.58,floors:4,door:21.36,
  divisions:[[0,16.62,4],[16.62,26.1,2],[26.1,49.58,6]]},
 {f:grid(259.29,5.01,.00406),id:'A22',length:7.396,floors:4,divisions:[[0,7.396,2]]},
 {f:grid(266.75,6.66,.00596),id:'A19',length:46.95,floors:3,door:27.71,
  divisions:[[0,23.95,6],[23.95,31.47,2],[31.47,46.95,4]]},
 {f:schoolEnd,id:'A22',length:16.886,floors:4,divisions:[[0,8.29,2],[8.29,16.886,2]],end:true}
];
export const core=grid(252.865,4.016,-.0094);
// Omit only the surveyed outside faces of the original building.
// Preserve internal courts, the hotel side and the eastern end.
export function schoolFront(id,a,b){
 if(id!=='A22'&&id!=='A19')return false;
 const [u,v]=uv(a),[x,z]=uv(b);
 return id==='A19'?Math.max(v,z)<7.02:
   Math.max(v,z)<5.17||Math.max(u,x)<203.32
}
export const ribbonWindows=[];
for(const wing of wings){
 const {f,floors,id,divisions,door,end}=wing;
 const pitch=(floors===4?15.57:11.79)/floors;
 wing.pitch=pitch;
 const modules=wing.modules=[];
 for(const [l,r,n] of divisions){
   const width=(r-l)/n;
   for(let i=0;i<n;i++){
     const x=l+width*(i+.5),entry=door!=null&&Math.abs(x-door)<width;
     const module={x,w:width,index:modules.length,entry};
     modules.push(module);
     for(let level=0;level<floors;level++){
       if(!level&&entry||end&&x<12.69&&level<3)continue;
       const top=level===floors-1,base=level*pitch;
       const w=width*(top?.943:.871),h=top?2.352:level?1.845:1.768;
       const y=base+(top?2.058:level?2.006:1.928);
       ribbonWindows.push({id,w,h,y,ground:!level,style:'ribbon',az:f.az,center:f.at(x,top?.826:.199),
         slots:!top&&level>0,lower:!level,index:module.index,level})
     }
   }
 }
}
