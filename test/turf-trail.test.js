import test from 'node:test';
import assert from 'node:assert/strict';
import {makeTrail} from '../src/turf-trail.js';

function pressed(t,x,y){
 const {width:n,data}=t.track.value.image;
 const i=u=>(Math.floor(u*16)%n+n)%n;
 return data[(i(-y)*n+i(x))*4]
}

test('Footsteps alternate, stop at the edge, recover in place and never follow a scene cut',()=>{
 const t=makeTrail((x,y)=>y<1.15);
 for(let i=0;i<34;i++)t.update([0,.05*i],0,1/60);
 assert.ok(pressed(t,.12,.07)>115);
 assert.ok(pressed(t,-.12,.69)>115);
 assert.equal(pressed(t,.12,.69),0);
 assert.equal(pressed(t,.12,1.32),0);
 let prev=pressed(t,.12,.07);
 for(let i=0;i<160;i++){
   t.update([0,1.65],0,1/60);
   const next=pressed(t,.12,.07);
   if(t.value.z)assert.ok(next<=prev);
   prev=next
 }
 assert.equal(t.value.z,0);
 t.update([-3,-4],0,1/30);
 assert.ok(pressed(t,-3+.11,-3.94)>170);
 assert.equal(pressed(t,-1.5,-2),0);
 t.clear();assert.equal(t.value.z,0)
});

test('Only grounded tyre contacts depress a continuous strip, including across the wrap seam',()=>{
 const t=makeTrail(()=>true),bike={yaw:0,front:{gap:0},rear:{gap:0}};
 const tick=i=>{const p=[-1,i*.26];bike.bikePoint=p;t.update(p,0,1/25,bike)};
 tick(0);
 assert.ok(pressed(t,-1,.53)>150&&pressed(t,-1,-.52)>150);
 assert.equal(pressed(t,-1,0),0);
 for(let j=1;j<=16;j++)tick(j);
 for(let i=-.44;i<4.58;i+=.025){
   assert.ok(pressed(t,-1,i)>75);
   assert.equal(pressed(t,-.75,i),0)
 }
 bike.front.gap=.05;tick(17);
 assert.equal(pressed(t,-1,4.96),0);
 const cut=makeTrail(()=>true);cut.update([0,0],0,.02,null,false);
 assert.equal(cut.value.z,0)
});

test('Stopping, jumping and landing preserve previous prints without drawing mid-air tracks',()=>{
 const t=makeTrail(()=>true);
 const both=(x,y)=>[pressed(t,x-.11,y+.063),pressed(t,x+.11,y+.063)].every(n=>n>133);
 for(let i=0;i<=10;i++)t.update([0,i*.08],0,.05);
 t.update([0,.8],0,.02);
 assert.ok(both(0,.8));
 for(let i=1;i<=10;i++)t.update([0,.8+i*.121],0,.03,null,false);
 t.update([0,2.111],0,.01);
 assert.ok(both(0,2.111));
 assert.equal(pressed(t,.11,1.5),0);
 assert.ok(pressed(t,.115,.063)>126);
 for(let i=0;i<128;i++)t.update([0,2.111],0,.031);
 const version=t.track.value.version;
 for(let i=0;i<55;i++)assert.equal(t.update([0,2.111],0,.03),false);
 assert.equal(t.track.value.version,version);
 assert.ok(both(0,2.111))
});

test('A wheel touching down after a kerb starts a print at its new contact patch',()=>{
 const t=makeTrail(()=>true);
 const p=[0,0],b={bikePoint:p,yaw:0,front:{gap:.04},rear:{gap:0}};
 t.update(p,0,.03,b);
 assert.ok(pressed(t,0,-.51)>170);
 assert.equal(pressed(t,0,.531),0);
 p[1]=.722;b.front.gap=0;
 t.update(p,0,.06,b);
 assert.ok(pressed(t,0,1.26)>170);
 assert.equal(pressed(t,0,.904),0);
 b.front.gap=.03;t.update(p,0,.04,b);
 assert.equal(pressed(t,0,1.26),0);
 b.front.gap=0;t.update(p,0,.04,b);
 assert.ok(pressed(t,0,1.26)>170)
});
