// December walk-through. Keep the imported map intact on disk; all consumers
// (including the building catalogue and 2D fallback) see the same corrections.
export function survey(data,basis,lerp){
 const block=Object.fromEntries(data.buildings.map(b=>[b.id,b]));
 const net=data.network,{nodes,anchors,edges}=net;
 const point=p=>nodes.push(p)-1;
 const join=(a,b,k='xinPath',id=0)=>edges.push([a,b,k,id]);
 const split=(a,b,t)=>{
   const edge=edges.find(e=>e[0]===a&&e[1]===b||e[0]===b&&e[1]===a);
   const i=point(lerp(nodes[a],nodes[b],t));
   join(i,edge[1],edge[2],edge[3]);edge[1]=i;return i
 };
 const project=(p,a,b)=>{
   const [x,y]=nodes[a],dx=nodes[b][0]-x,dy=nodes[b][1]-y;
   return ((p[0]-x)*dx+(p[1]-y)*dy)/(dx*dx+dy*dy)
 };
 const ring=(at,w,d)=>[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([s,t])=>at(s*w/2,t*d/2));
 function frame(center,az){
   const c=Math.cos(az),s=Math.sin(az);
   return {center,az,at:basis(center,az),local:([x,y])=>[(x-center[0])*c+(y-center[1])*s,(x-center[0])*s-(y-center[1])*c]}
 }
 function wall(id,side,t,out){
   const r=block[id].rings[0][0],a=r[side],b=r[side+1],p=lerp(a,b,t);
   const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
   return frame(p,angle+(frame(p,angle).local(out)[1]<0?Math.PI:0))
 }
 // The old two overlapping polygons covered the same dorm and the college.
 const separate=(id,r,xy,levels)=>{
   const b=block[id];r.push(r[0]);
   b.rings=[[r]];b.xy=xy;b.partlevels=[levels];
   b.area=Math.abs(r.slice(1).reduce((a,p,i)=>a+r[i][0]*p[1]-r[i][1]*p[0],0))/2;
   b.flags=['现场对位，分界估计'];
   data.solid.push([data.buildings.indexOf(b),levels,b.rings])
 };
 data.solid=data.solid.filter(([i])=>!['B12','B13'].includes(data.buildings[i].id));
 separate('B12',[[-311.85,-159.76],[-349.01,-168.21],[-345.47,-183.67],[-308.26,-175.21]],[-328.9,-171.7],4);
 separate('B13',[[-292.58,-197.56],[-301.45,-159.7],[-307.62,-161.1],[-308.11,-158.91],[-311.85,-159.76],[-308.26,-175.21],[-302.34,-199.87]],[-302,-179],4);
 const yard=wall('B05',8,.5,nodes[90]);
 const home=wall('B06',3,.485,nodes[404]);
 const court=[
   wall('B05',11,.53,nodes[91]),yard,wall('B05',5,.52,nodes[91])
 ];
 const six=wall('B18',2,.406,nodes[300]);
 const platform=wall('B18',3,.47,nodes[77]);
 const college=wall('B13',0,.555,nodes[82]);
 const reform=wall('B12',0,.48,nodes[78]);
 const store=wall('B05',4,.48,nodes[78]);
 const tea=wall('B05',12,.52,nodes[132]);
 const sign=wall('B05',3,.835,nodes[87]);
 const screen=wall('B05',11,.81,nodes[91]);
 const courtyardStore=wall('B05',5,.173,nodes[91]);
 const dorms={B06:home,B05:yard,B18:six,B13:college,B12:reform};
 const shops=data.edits.shops;
 function updateShop(id,ref,width,depth,detail){
   const {center,az,at}=ref;
   Object.assign(shops.find(s=>s.id===id),{center,az,width,depth,ring:ring(at,width,depth),doorway:detail});
   data.landmarks[id][1]=center
 }
 updateShop('L02',frame(store.at(0,-5.4),store.az),15.6,10.8,'欣5靠桂苑一翼的底层，蓝棚朝院内道路。');
 const parcel=frame([-344,-227.92],Math.atan2(18.26,72.51)+Math.PI);
 updateShop('L06',parcel,6.06,2.44,'从大门沿欣6走到底，右转前左手靠围墙。服务窗朝向暂估。');
 const south=split(432,300,project(parcel.center,432,300));
 anchors.L06=south;
 anchors.B18=split(432,south,project(six.center,432,south));
 const storeJunction=split(78,90,project(store.center,78,90));
 const landing=point(store.at(0,8.24)),entrance=point(store.at(0,1.79));
 join(storeJunction,landing);join(landing,entrance);
 anchors.L02=entrance;
 const facultyJunction=split(82,83,project(college.center,82,83));
 anchors.B13=point(college.at(0,5.19));join(facultyJunction,anchors.B13);
 // Separate from the through road that runs behind the college.
 const dormApproach=point(reform.at(0,4.9));join(89,dormApproach);
 anchors.B12=dormApproach;
 const bend=split(77,81,.26),lead=point([-269,-196.6]);
 join(anchors.T01,lead);join(lead,bend);
 // A gate viewed from inside: u increases towards the outbound lane.
 const gateData=data.edits.gates.find(g=>g.id==='G04'),gate=frame(gateData.center,gateData.az);
 gateData.width=11.72;gateData.ring=ring(gate.at,11.72,3.6);
 const outside=447,inside=anchors.G04;
 nodes[inside]=gate.at(0,5.9);
 const street=edges.find(e=>e[0]===inside&&e[1]===outside||e[1]===inside&&e[0]===outside);
 const apron=point(gate.at(0,-5.7));
 street[0]=outside;street[1]=apron;
 for(const side of [-1,1]){
   const a=point(gate.at(side*4.34,-2.25)),b=point(gate.at(side*4.34,2.25));
   const path=side<0?[apron,a,b,inside]:[inside,b,a,apron];
   for(let i=1;i<path.length;i++)join(path[i-1],path[i],side<0?'gateIn':'gateOut',543815810)
 }
 return {frame,wall,home,court,yard,dorms,six,platform,college,reform,store,tea,screen,sign,courtyardStore,parcel,gate,storeJunction,bend,lead,facultyJunction}
}
