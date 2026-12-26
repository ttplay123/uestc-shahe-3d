// Measured in the main building's frame. +x goes towards Teaching 2,
// +z towards the street. A47 and the two arcade recesses in its footprint
// have different normals. Only the diagonal bay has a named front door.
export function southSurvey(network,main,angle,basis,walkEnds){
 const face=(x,z,turn=0)=>{
   const center=main(x,z),az=angle+turn,c=Math.cos(az),s=Math.sin(az);
   function local([a,b]){
     a-=center[0];b-=center[1];
     return [a*c+b*s,a*s-b*c]
   }
   return {center,az,local,at:basis(center,az)}
 };
 const axis=face(0,0),front=face(159.54,1.35,-Math.PI/4);
 const arcades=[
   {...face(153.23,-25.91,-Math.PI/2),width:5.34,depth:9.02,side:'主楼'},
   {...face(186.45,7.84),width:6.82,depth:8.86,side:'一教'}
 ];
 const first=face(139.46,52.04,-Math.PI/2),returnBay=face(146.061,40.56,Math.PI);
 const {anchors,nodes,edges}=network;
 // The main gate driveways are chained shut and South Gate 2 is fenced.
 // Keep the recorded approaches intact, stopping short of each barrier.
 // A63 uses node 399, so the lodge also needs a reachable landing.
 function stop(id,point){
   if(!walkEnds.some(([i])=>i===id))walkEnds.push([id,nodes[id]]);
   nodes[id]=point
 }
 for(const [id,z] of [[398,66.8],[399,69.14],[162,70.84],[397,68.52],[102,70.83],[135,75.53]]){
   const [x]=axis.local(nodes[id]);
   stop(id,main(x,z))
 }
 // Three short paths on the eastern rim used to finish within a foot of
 // the survey line. Leave room for the rail, walker and trailing camera.
 for(const [id,toward] of [[165,161],[166,108],[232,106]]){
   const [x,y]=nodes[id],dx=nodes[toward][0]-x,dy=nodes[toward][1]-y;
   const t=(id===166?2.12:.95)/Math.hypot(dx,dy);
   stop(id,[x+dx*t,y+dy*t])
 }
 // Keep the recorded road node and the two side footways. The last leg
 // crosses the forecourt, with an unobstructed approach between cycle rows.
 const add=p=>nodes.push(p)-1;
 const bend=add(front.at(0,12.8));
 const door=add(front.at(0,2.16));
 const bikes=add(main(151,20.72));
 edges.push([136,bend,'plaza'],[414,bikes,'plaza'],[bikes,bend,'plaza'],[bend,door,'plaza']);
 anchors.A47=door;
 // Split the existing north/south road at the auditorium approach. This
 // keeps the recorded-only graph on the very same segment and OSM way.
 const edge=edges.find(([i,j])=>i===135&&j===136);
 const [a,b,kind,way]=edge,t=(axis.local(nodes[a])[1]-52.04)/(axis.local(nodes[a])[1]-axis.local(nodes[b])[1]);
 const junction=add(nodes[a].map((v,i)=>v+(nodes[b][i]-v)*t));
 edge[1]=junction;
 const steps=add(first.at(0,2.58));
 edges.push([junction,b,kind,way],[junction,steps,'plaza']);
 anchors.A54=steps;
 // The old curved drive crosses the flower bed beside the ramp.
 // Retire just that short edge, retaining the surveyed nodes on both sides.
 const obsolete=edges.findIndex(([a,b])=>a===183&&b===184);
 if(obsolete>=0)edges.splice(obsolete,1);
 const start=add(main(31.74,6.82)),foot=add(main(31.74,2.39));
 edges.push([180,start,'plaza'],[start,foot,'plaza'],[foot,185,'plaza']);
 return {axis,front,arcades,face,bend,door,first,returnBay,junction,steps}
}
