// Optional end-to-end smoke test for the production bundle. It deliberately
// uses only public URLs, real key events, the HUD and the Share dialog.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {main,d2,data} from '../src/places.js';
import {teachingLevels} from '../src/teaching-plan.js';
import {shift} from '../src/teaching-grid.js';
import {gates,courtFrame} from '../src/north-grid.js';
import {pitchDoors} from '../src/field-plan.js';
import {tunnelWorld} from '../src/passage.js';

const {chromium}=createRequire(import.meta.url)('playwright');
const site=process.argv[2]||new URL('../docs/index.html',import.meta.url).href;
const browser=await chromium.launch({
 channel:'chrome',headless:true,
 ...(process.env.PROXY?{proxy:{server:process.env.PROXY}}:{}),
 args:['--enable-gpu','--allow-file-access-from-files']
});
try{
 const page=await browser.newPage({viewport:{width:1280,height:760}});
 const issues=[];
 page.on('pageerror',e=>issues.push(e.message));
 page.on('console',e=>{
   if(/Context Lost|Shader Error|INVALID_OPERATION|out of memory|二维渲染回退/i.test(e.text()))
     issues.push(e.text().slice(0,280))
 });
 await page.goto(site,{waitUntil:'domcontentloaded',timeout:120000});
 await page.waitForFunction(()=>document.body.dataset.ready==='true'||document.body.classList.contains('mapOnly'),null,{timeout:120000});
 assert.equal(await page.locator('body.mapOnly').count(),0,'loaded the 2D fallback');
 const state=async()=>{
   const value=await page.evaluate(()=>{
     document.getElementById('share').click();
     const href=document.getElementById('permalink').value;
     document.getElementById('sharePanel').close();
     document.activeElement?.blur();
     return new URLSearchParams(new URL(href).hash.slice(1)).get('view')
   });
   const [mode,...coords]=value.split(',');
   return {mode,p:coords.map(Number)}
 };
 const start=async(p,q,third)=>{
   const yaw=Math.atan2(q[0]-p[0],q[1]-p[1]);
   await page.evaluate(async hash=>{
     const moved=new Promise(r=>window.addEventListener('hashchange',r,{once:true}));
     location.hash=hash;
     await moved;
     for(let j=0;j<5;j++)await new Promise(requestAnimationFrame)
   },'#labels=0&light=0&view=w,'+[...p,yaw,-.04,third,0,0].join(','));
   const a=await state();
   assert.equal(a.mode,'w');
   assert.ok(d2(a.p,p)<.08,'starting position was reset')
 };
 for(const l of teachingLevels){
   const portals=l.doors.filter(d=>!d.internal);
   if(!portals.length)continue;
   for(const {x,z,a} of portals){
     const at=v=>main(...shift(x,z,a,0,v));
     for(const sign of [-1,1]){
       const p=at(sign*1.05),q=at(-sign*1.05);
       await start(p,q,Number(sign===1));
       await page.keyboard.down('w');
       await page.waitForTimeout(1580);
       await page.keyboard.up('w');
       const {p:finish,mode}=await state();
       const dist=((finish[0]-p[0])*(q[0]-p[0])+(finish[1]-p[1])*(q[1]-p[1]))/d2(p,q);
       assert.equal(mode,'w');
       assert.ok(dist>1.36,[l.id,x,z,sign,'moved',dist.toFixed(2)].join(' '));
       assert.deepEqual(issues,[])
     }
   }
   console.log(l.id,portals.length,'openings walked both ways')
 }
 const court=courtFrame(data.grounds.find(([sport])=>sport==='basketball')[1][0]);
 for(const [name,at] of [
   ['track',v=>gates.B.at(.56,v-8)],
   ['basketball',v=>court.at(-.56,6-v)],
   ['five-a-side',v=>pitchDoors[0].at(4.5-v,.56)],
   ['tunnel',v=>tunnelWorld(v-4,-.56)]
 ]){
   await start(at(0),at(2),1);
   await page.keyboard.press('Digit1');
   await page.waitForFunction(()=>document.querySelector('#stationTitle')?.textContent==='0 km/h');
   await page.keyboard.down('w');
   await page.waitForFunction(()=>parseInt(document.querySelector('#stationTitle')?.textContent)>3);
   await page.waitForTimeout(1450);
   await page.keyboard.up('w');
   await page.keyboard.down('Space');
   await page.waitForFunction(()=>document.querySelector('#stationTitle')?.textContent==='0 km/h');
   await page.keyboard.up('Space');
   const {mode,p}=await state();
   assert.equal(mode,'r');
   assert.ok(d2(p,at(0))>2,name+' stayed at start');
   assert.deepEqual(issues,[]);
   console.log(name,'mounted, pedalled and braked')
 }
}finally{await browser.close()}
