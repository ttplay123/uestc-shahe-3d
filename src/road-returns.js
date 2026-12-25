// Build step: round only the inside corners of the surveyed T and
// cross intersections. Tangent arcs are applied to the UNION, before
// cutting the bordering footpaths and planting. Shop thresholds, bays,
// garage aprons, construction barriers and the court cuts stay square.
import {uv} from './north-grid.js';
const bends=[
 // Approaches to the fourth hall, the laboratories and the rear avenue.
 [-76,-25.7,5,2.18],[-76,-100,5,1.84],[-6.94,-100,4,1.74],
 [23,-92.4,6,2.56],[23,-25.4,6,2.33],[54.7,-92,7,1.52],
 // Canteen street and the route from the library to the medical school.
 [121,98,6,1.42],[181,94,5,2.21],[186.37,-96.4,7.5,2.91],
 [191.86,-112.79,4.46,2.19],[264.68,-112.24,5.26,1.71],
 [181,-29.85,5.68,2.67],[191.6,-19.57,5,2.47],[268.37,-100.3,6,2.03],
 // Second hall stop line, refuse sorting bay and third hall fence road.
 [271.46,-230,6.9,1.84],[272,-235.4,4.51,1.26],
 [339,-96.45,5,2.267],[339,-23.72,4.22,2.11]
];

function ring(polyline){
 const ring=[],n=polyline.length-1;
 for(let i=0;i<n;i++){
   const a=polyline[(i+n-1)%n],p=polyline[i],b=polyline[(i+1)%n];
   const [u,v]=uv(p);
   const turn=bends.find(([x,y,r])=>(x-u)**2+(y-v)**2<r*r);
   if(!turn){ring.push(p);continue}
   const A=a[0]-p[0],B=a[1]-p[1],X=b[0]-p[0],Y=b[1]-p[1];
   const l=Math.hypot(A,B),m=Math.hypot(X,Y);
   if(l<1.27||m<1.27||(A*Y-B*X)<.864*l*m){ring.push(p);continue}
   const angle=Math.acos((A*X+B*Y)/(l*m)),sweep=Math.PI-angle;
   const t=Math.tan(sweep/2);
   const reach=Math.min(.395*l,.395*m,turn[3]*t),radius=reach/t;
   const x=p[0]+reach*A/l-radius*B/l,y=p[1]+reach*B/l+radius*A/l;
   const start=Math.atan2(-A,B),steps=Math.max(5,Math.ceil(5*sweep));
   for(let j=0;j<=steps;j++){
     const theta=start-sweep*j/steps;
     ring.push([x+radius*Math.cos(theta),y+radius*Math.sin(theta)])
   }
 }
 ring.push(ring[0]);return ring
}
export const roundJunctions=roads=>roads.map(p=>p.map(ring));
