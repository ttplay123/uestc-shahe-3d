import test from 'node:test';
import assert from 'node:assert/strict';
import {libraryAreas} from '../src/library-design.js';
import {interior,L,base,wet} from '../src/library-furniture.js';
import {wcDoor} from '../src/library-walls.js';

const areas=libraryAreas().map(r=>r.make());
const boxes=a=>a.items.filter(r=>r[0]==='b');

test('Exhibits stay completely in the timber bays. No temporary garden ladders remain',()=>{
 for(const zone of areas.filter(a=>a.n===1&&a.role==='reading')){
   const panels=zone.items.filter(r=>['history','exhibit'].includes(r[11]));
   assert.ok(panels.length>=4);
   for(const [,,d,,w,,angle] of panels)assert.ok(d>4&&w>2.18&&angle===Math.PI);
   for(const [,x,,,w] of panels){
     for(const [p,,b] of interior[1].pillars)assert.ok(Math.abs(x-p)>(b+w)/2+.07);
     if(x>0)assert.ok(x+w/2<27.687)
   }
 }
 const garden=areas.find(a=>a.role==='yard');
 assert.ok(garden.items.some(r=>r[1]==='hedge'));
 assert.equal(boxes(garden).filter(b=>['#ecede1','#ebeadf'].includes(b[7])).length,0)
});

test('The three return racks use separate spaces for every pile, with a recessed back and visible board under each',()=>{
 for(const z of areas.filter(a=>a.n>1&&a.role==='stair')){
   const rack=boxes(z).filter(([,x,d])=>x>2&&x<4.5&&d>11.6&&d<12.16);
   const piles=rack.filter(a=>a[8]==='mat'),boards=rack.filter(a=>a[7]==='#d6d6cf');
   const back=rack.find(a=>a[7]==='#777d78');
   assert.equal(boards.length,6);
   assert.ok(piles.length>=15);
   for(const [i,[,x,d,y,w,b,h]] of piles.entries()){
     assert.ok(back[2]+back[5]/2<d-b/2);
     assert.ok(boards.some(a=>Math.abs(y-h/2-a[3]-a[6]/2)<.002));
     assert.ok(Math.abs(x-3.33)>w/2+.021);
     for(const [,,,y2] of boards)assert.ok(y2<y||y2-y>.19);
     for(const [,x2,,y2,w2] of piles.slice(0,i))if(Math.abs(y2-y)<.24)
       assert.ok(Math.abs(x-x2)>(w+w2)/2+.012)
   }
 }
});

test('Each men’s room has an unbroken floor-to-ceiling sight barrier covering the entire corridor approach',()=>{
 for(const z of areas.filter(a=>a.role==='wet')){
   const s=z.side,feet=base(z.n);
   const screen=boxes(z).find(b=>b[2]===wet.screen&&b[4]>2&&b[6]>2.64);
   assert.ok(screen&&screen[3]-screen[6]/2<=feet+.0001);
   const left=screen[1]*s-screen[4]/2,right=left+screen[4];
   assert.ok(right>wet.outer&&left<wcDoor[0]-.5);
   const bowls=z.items.filter(a=>a[1]==='urinal');
   assert.equal(bowls.length,3);
   // Every possible ray from a jamb or an intermediate point to the
   // front and sides of the bowl must hit the solid return, even obliquely.
   for(const [,,x,d] of bowls)for(const du of [-.41,0])for(const dv of [-.217,.217]){
     const t=(L.end-wet.screen)/(L.end-d-dv);
     assert.ok(t>0&&t<1);
     for(let j=0;j<=20;j++){
       const gate=wcDoor[0]+wet.opening*j/20;
       const hit=gate+(x*s+du-gate)*t;
       assert.ok(hit>left&&hit<right)
     }
   }
   const basin=z.items.find(a=>a[1]==='vanity');
   assert.ok(basin[2]*s<wet.front&&basin[3]>wet.screen);
   assert.equal(z.items.filter(a=>a[1]==='squat').length,3)
 }
});

// Inspect actual assembly faces, including overlaps across separately batched
// rooms. Ignore the undersides of objects resting flush on the slab and joins
// buried inside another opaque solid. Work in library coordinates in metres.
test('No exposed coincident unlike finishes on axis-aligned library panels, window edges, stairs and shelves',()=>{
 const bins=new Map(),space=new Map();
 const key=(x,d,h)=>Math.floor(x/2)*1e6+Math.floor(d/2)*1000+Math.floor(h/2);
 function add(m,k,v){
   if(!m.has(k))m.set(k,[]);
   m.get(k).push(v)
 }
 for(const z of areas)for(const a of boxes(z)){
   if(a[10]||Math.abs(Math.sin(2*a[9]))>1e-6)continue;
   const p=a.slice(1,4),size=a.slice(4,7);
   if(Math.abs(Math.sin(a[9]))>.9)[size[0],size[1]]=[size[1],size[0]];
   const l=size.map((v,i)=>p[i]-v/2),h=size.map((v,i)=>p[i]+v/2);
   const rec={l,h,color:a[7],style:a[8],room:z.name};
   for(let x=l[0];x<=h[0]+2;x+=2)for(let d=l[1];d<=h[1]+2;d+=2)
     for(let y=l[2];y<=h[2]+2;y+=2)add(space,key(x,d,y),rec);
   for(let j=0;j<3;j++)for(const s of [-1,1]){
     if(s===-1&&j===2&&z.n&&Math.abs(l[j]-base(z.n))<.00001)continue;
     add(bins,[j,s,Math.round((s<0?l:h)[j]*1e5)].join(),rec)
   }
 }
 for(const [k,items] of bins){
   const [d,s]=k.split(',').map(Number),i=(d+1)%3,j=(d+2)%3;
   for(let v=0;v<items.length;v++)for(let w=0;w<v;w++){
     const a=items[v],b=items[w];
     if(a.color===b.color&&a.style===b.style)continue;
     const x=Math.max(a.l[i],b.l[i]),y=Math.max(a.l[j],b.l[j]);
     const W=Math.min(a.h[i],b.h[i])-x,H=Math.min(a.h[j],b.h[j])-y;
     if(W<.001||H<.001||W*H<.00036)continue;
     const pt=[];
     pt[d]=(s<0?a.l:a.h)[d]+s*.0003;pt[i]=x+W/2;pt[j]=y+H/2;
     const buried=space.get(key(...pt))?.some(item=>item.style!=='glass'&&pt.every((n,u)=>n>item.l[u]+1e-5&&n<item.h[u]-1e-5));
     assert.ok(buried,a.room+' '+a.color+' / '+b.room+' '+b.color+' at '+pt)
   }
 }
});
