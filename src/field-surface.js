import * as T from 'three';
import {track,grade,fieldRim,courtLevel,netLine,ramps,laneGeometry} from './field-plan.js';
import {grid,offset,span,site,gates} from './north-grid.js';

// The lines, lane numbers and mowing stripes all share one filtering
// footprint. This avoids coplanar white strips flickering on long views.
function ovalMap(low){
 const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
 const w=low?2048:3072;
 ctx.canvas.width=w;ctx.canvas.height=w/2;
 ctx.translate(w/2,w/4);ctx.scale(w/180,w/180);
 const {radius:r,bend:x,footballHalfWidth:D,trackWidth}=laneGeometry,L=netLine;
 function oval(d,fill){
  ctx.beginPath();ctx.moveTo(x,-d);ctx.arc(x,0,d,-Math.PI/2,Math.PI/2);ctx.lineTo(-x,d);
  ctx.arc(-x,0,d,Math.PI/2,1.5*Math.PI);ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill()}else ctx.stroke()
 }
 oval(r+trackWidth,'#a45650');
 ctx.lineWidth=.071;ctx.strokeStyle='#f7e6d4';
 for(let i=0;i<=8;i++)oval(r+.02+i*1.218);
 const stroke=(x,y,X,Y)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()};
 for(let i=0;i<8;i++){
  const d=r+.031+i*1.218;
  for(const sign of [-1,1]){
   const a=sign*(i*7.653+.94)/d;
   const point=t=>[sign*x+Math.sin(a)*t,sign*Math.cos(a)*t];
   stroke(...point(d),...point(d+1.214));
   stroke(x-2.48,sign*d,x-2.48,sign*(d+1.214))
  }
  ctx.fillStyle='#fff9df';ctx.font='bold .88px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(String(i+1),x-3.6,d+.6);
  for(let j=0;j<6;j++){
   ctx.lineWidth=.085;ctx.strokeStyle=j%2?'#f0c66e':'#f5e6d6';
   stroke(-33+j*12,d+.05,-33+j*12,d+.205)
  }
 }
 oval(r-.06,'#ad534a');
 ctx.save();ctx.clip();
 const {turfEnd}=laneGeometry;
 ctx.beginPath();ctx.rect(-turfEnd,-r,turfEnd*2,r*2);ctx.clip();
 for(let i=-10;i<=10;i++){
  ctx.fillStyle=i%2?'#6f9d59':'#447349';
  ctx.fillRect((i-.5)*6.01,-35,6.022,70)
 }
 ctx.restore();
 ctx.strokeStyle='#faf7e8';ctx.lineWidth=.134;ctx.fillStyle='#faf7e8';
 ctx.strokeRect(-L,-D,2*L,2*D);stroke(0,-D,0,D);
 const dot=(x,z)=>{ctx.beginPath();ctx.arc(x,z,.204,0,2*Math.PI);ctx.fill()};
 dot(0,0);ctx.beginPath();ctx.arc(0,0,9.15,0,2*Math.PI);ctx.stroke();
 for(const s of [1,-1]){
  ctx.strokeRect(s*L,-20.16,-s*16.5,40.32);
  ctx.strokeRect(s*L,-9.16,-s*5.5,18.32);
  const p=(L-11)*s,d=Math.acos(5.5/9.15),a=s>0?Math.PI:0;
  dot(p,0);ctx.beginPath();ctx.arc(p,0,9.15,a-d,a+d);ctx.stroke();
  for(const z of [1,-1]){
   ctx.beginPath();const k=s>0?Math.PI:0;
   ctx.arc(s*L,z*D,1,k,k+z*s*Math.PI/2,z*s<0);ctx.stroke()
  }
 }
 const img=ctx.getImageData(0,0,w,w/2);
 let seed=303;
 for(let j=0;j<img.data.length;j+=4){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0;
  const v=seed/4294967296*21-10.5;
  if(img.data[j+3])for(let k=0;k<3;k++)img.data[j+k]+=v
 }
 ctx.putImageData(img,0,0);
 const tex=new T.CanvasTexture(ctx.canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
 return tex
}
function goals(kit){
 const {draw,rod,stainless,sheet}=kit;
 for(const s of [1,-1]){
  const f=offset(track,s*netLine,0,s===1?0:Math.PI),q=draw(f);
  for(const z of [-3.66,3.66]){
   rod(f,[0,z,grade],[0,z,grade+2.44],.12,'#f8f8f0');
   rod(f,[0,z,grade+.06],[1.72,z,grade+.06],.085,'#cccac1');
   rod(f,[1.72,z,grade],[1.72,z,grade+2.42],.073,'#bcc1b8');
   rod(f,[0,z,grade+2.44],[1.72,z,grade+2.44],.061,'#d9ddd0',stainless);
   sheet(f,.86,z,grade,1.72,2.44,'#faf8db',.166)
  }
  for(const x of [0,1.72])rod(f,[x,-3.66,grade+2.44],[x,3.66,grade+2.44],x?.083:.12,'#fffdf3');
  sheet(offset(f,1.72,0,Math.PI/2),0,0,grade,7.32,2.44,'#fcf6df',.163);
  for(let k=-19;k<20;k++)q(.86,.187*k,grade+2.426,1.73,.017,.014,'#eeeddd',kit.fine)
 }
}
function foundations(kit){
 const {patch,draw,incline,rail,stone,bars,fine}=kit;
 const pairs=[...ramps.map(r=>r.f),gates.C];
 for(let i=0;i<fieldRim.length;i++){
  const a=fieldRim[i],b=fieldRim[(i+1)%fieldRim.length],f=span(a,b);
  if(pairs.some(g=>Math.hypot(g.center[0]-f.center[0],g.center[1]-f.center[1])<.01))continue;
  const h=courtLevel(a),k=courtLevel(b);
  if(h!==k){
    kit.quad(kit.pt(a,0),kit.pt(b,0),kit.pt(b,k),kit.pt(a,h),'#928e86');
    // The standing fence extends down to the sloping plinth.
    const q=draw(f);
    q(0,0,.71,f.len,.051,.061,'#dfdfd5',bars);
    const n=Math.ceil(f.len/.145);
    for(let j=1;j<n;j++){
     const y=h+(k-h)*j/n;
     q(f.len*(j/n-.5),0,(y+.98)/2,.026,.98-y,.037,'#dfdfd5',fine)
    }
  }else draw(f)(0,0,grade/2-.035,f.len,grade+.046,.198,'#928e86',stone)
 }
 for(const {f,len,half,k} of ramps){
  const g=offset(f,0,0,-Math.PI/2),r=grade/len;
  // Local x runs uphill. End joints touch the flat blue apron exactly.
  incline(g,-len,0,0,-.09,grade-.09,.18,half*2,'#a99c8d',stone);
  const m=Math.floor(len/.47);
  for(let j=1;j<m;j++){
   const x=-len*j/m;
   draw(g)(x,0,grade+x*r+.003,.014,.009,half*2,'#716c63',fine)
  }
  for(let j=1-half;j<half-.1;j+=.94)incline(g,-len,0,j,.006,grade+.006,.003,.019,'#7a756e',fine);
  for(const s of [-1,1]){
   const z=(half+.044)*s;
   incline(g,-len,0,z,.045,grade+.045,.137,.124,'#d1cbbc',stone);
   if(k!=='A')rail(g,-len*.83,z,-.34,z,grade*.17,grade-r*.34,.92);
   else {
    // Grass banks descend gently into the avenue on the downhill half.
    const sign=s*half;
    const a=g.at(-len,sign),b=g.at(0,sign),c=g.at(-1,sign*2.05),d=g.at(-len*.82,sign*1.66);
    patch([a,b,c,d],[.018,grade-.02,.055,.025],'#71804b')
   }
  }
 }
 const blue=[[-46.5,100],[-63.5,100],[-63.5,62.3],[17.08,62.3],[16.78,172.92],[11.56,179.62],[-20.3,179.68],[-46.5,177.36]];
 patch(blue.map(p=>site(...p)),grade+.015,'#46779c');
 for(let x=-43;x<=10;x+=6)draw(grid(x,170.6))(0,0,grade+.019,.02,.003,12.44,'#385c7a',bars)
}
export function fieldSurface(kit){
 const {scene,low,pick}=kit;
 foundations(kit);goals(kit);
 const m=new T.MeshLambertMaterial({map:ovalMap(low),alphaTest:.41});
 const turf=new T.Mesh(new T.PlaneGeometry(180,90).rotateX(-Math.PI/2),m);
 turf.position.set(track.center[0],grade+.024,-track.center[1]);turf.rotation.y=track.az;
 turf.receiveShadow=true;turf.userData.key='S01';pick.push(turf);scene.add(turf)
}
