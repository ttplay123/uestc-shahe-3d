import * as T from 'three';
import {gates,lane,boothU,bridge,deck,flights,ramps,stepZ,xinApron,apronStrips} from './crossings.js';
import {basis} from './places.js';

export function buildCrossings({plane,segment,label,posts,boxes,glowing,lobby,hitBox}){
 const {rise,width:w}=bridge;
 const stone='#b1b0a3',aluminium='#aebec4',frame='#516974',teal='#245451',cream='#e7e1d2';
 // Oriented beams use the same instanced material as the horizontal members.
 const beam=new T.Object3D();
 function slope(leg,a,b,v,z0,z1,h,d,col){
   const [x,y]=leg.at((a+b)/2,v);
   beam.position.set(x,(z0+z1)/2,-y);
   beam.rotation.set(0,leg.az,Math.atan2(z1-z0,b-a),'YXZ');
   beam.scale.set(Math.hypot(b-a,z1-z0)+.028,h,d);
   beam.updateMatrix();
   boxes.push([beam.matrix.clone(),new T.Color(col)])
 }
 // The lower stringers on the Guiyuan side have two black/yellow
 // safety bands. Shear the stripes along each run to meet the landings.
 function caution(leg,start,end,k,z0,z1,offset,h,d){
   const side=Math.sign(k),s=(z1-z0)/(end-start),count=Math.round((end-start)/.37);
   slope(leg,start,end,k,z0+offset,z1+offset,h/Math.hypot(1,s),d,'#292c2c');
   const dx=(end-start)/count;
   for(let i=0;i<count;i++){
     const t=start+(i+.5)*dx,[x,y]=leg.at(t,k+side*(d*.5+.009));
     const m=new T.Matrix4().makeRotationY(leg.az),skew=h*.32;
     m.multiply(new T.Matrix4().set(dx*.48,skew,0,0, dx*.48*s,h+skew*s,0,0, 0,0,.018,0, 0,0,0,1));
     m.setPosition(x,z0+(t-start)*s+offset,-y);
     boxes.push([m,new T.Color('#f1ac29')])
   }
 }
 function rail(leg,start,end,side){
   const q=plane(leg.from,leg.az),k=side*(w/2-.075),count=Math.ceil((end-start)/1.38);
   const z0=stepZ(leg,start),z1=stepZ(leg,end);
   if(leg.a===bridge.west){
     const silver='#c9cfca';
     for(const [h,b,d,c] of [[-.18,.367,.154,'#767773'],[.062,.128,.16,frame],[.18,.071,.076,aluminium],
       [.939,.071,.071,silver],[1.146,.08,.089,silver]]){
       slope(leg,start,end,k,z0+h,z1+h,b,d,c)
     }
     // Keep the top of the rail level where the paired runs meet.
     if(z1<3.8){
       caution(leg,start,end,k,z0,z1,-.169,.271,.193);
       caution(leg,start,end,k-side*.35,z0,z1,-.45,.343,.169)
     }
     const panels=Math.max(1,Math.round((end-start)/1.59)),n=panels*8;
     for(let i=0;i<=n;i++){
       const t=start+i*(end-start)/n,z=stepZ(leg,t);
       if(i%8===0){
         q(t,k,z+.61,.128,1.176,.117,t<.01?silver:'#e96f34');
         q(t,k,z+.103,.17,.137,.154,'#6b767c')
       }else q(t,k,z+.559,.036,.774,.041,silver)
     }
     return
   }
   for(const [h,b,d,c] of [[-.21,.38,.16,frame],[.09,.20,.14,aluminium],[.32,.052,.06,frame],[.96,.05,.065,frame],[1.15,.088,.11,aluminium]]){
     slope(leg,start,end,k,z0+h,z1+h,b,d,c)
   }
   for(let i=0;i<=count*5;i++){
     const t=start+(end-start)*i/(5*count),z=stepZ(leg,t);
     if(i%5===0)q(t,k,z+.61,.078,1.1,.082,frame);
     else q(t,k,z+.632,.031,.665,.035,'#829499')
   }
 }
 const apron=plane(xinApron.origin,xinApron.az);
 for(const [a,b,c,d] of apronStrips){
   apron((a+b)/2,(c+d)/2,.013,b-a,.056,d-c,'#c4bbb0');
   for(let x=Math.ceil(a/1.2)*1.2;x<b;x+=1.2){
     apron(x,(c+d)/2,.042,.018,.003,d-c,'#a19a91')
   }
   for(let y=c+.9;y<d;y+=.9)apron((a+b)/2,y,.042,b-a,.003,.018,'#a19a91')
 }
 for(const leg of ramps){
   if(leg.kind!=='footway')continue;
   const q=plane(leg.from,leg.az);
   q(leg.len/2,0,.017,leg.len+2.65,.056,4.08,'#c4bbb0');
   q(leg.len/2,0,.051,leg.len,.015,.32,'#c29750');
   for(let i=1;i<leg.len;i+=1.65)q(i,0,.049,.027,.008,4.04,'#908c83')
 }
 const q=plane(deck.from,deck.az),L=deck.len;
 q(L/2,0,rise-.267,L+.5,.466,w,'#b9b7af');
 q(L/2,0,rise-.047,L,.094,w-.26,'#ac9e90');
 hitBox('T02',deck.at(L/2,0),deck.az,L,1.04,w,rise-.16);
 for(let t=2.3;t<L-1.6;t+=1.54){
   q(t,0,rise+.006,.55,.012,.07,'#efe7cc');
   q(t,0,rise+.003,.025,.006,w-.25,'#887f74')
 }
 for(let s of [-1,1]){
   rail(deck,1.79,L-1.79,s);
   q(L/2,s*(w/2-.1),rise-.49,L-3.4,.58,.16,'#466673');
   q(L/2,s*(w/2-.1),rise-.7,L-3.3,.08,.22,aluminium);
   q(L/2,s*(w/2-.03),rise-.32,7.12,.83,.13,teal);
   label('一环路东一段',deck.at(L/2,s*(w/2+.05)),deck.az+(s<0?Math.PI:0),5.5,.68,rise-.32,'#fbfbf2',null,'sans','T02')
 }
 for(const leg of flights){
   const {from,az,at,run,steps,gap,n,top,end,len}=leg;
   const f=plane(from,az),side=leg.a===bridge.east?-1:1;
   const deckPoint=deck.at(L/2),inward=(deckPoint[0]-from[0])*leg.s-(deckPoint[1]-from[1])*leg.c>0?1:-1;
   for(let i=0;i<n;i++){
     const a=top+i*(run+gap),b=a+run,tread=run/steps;
     const h0=stepZ(leg,a),h1=stepZ(leg,b);
     slope(leg,a,b,0,h0-.22,h1-.22,.35,w-.1,'#a6a9a6');
     for(let k=0;k<steps;k++){
       const t=a+tread*(k+.5),z=stepZ(leg,t,true);
       f(t,0,z-.119,tread,.238,w-.15,k%2?'#b6b4ac':'#bfbbb3');
       f(t+tread*.32,0,z+.004,.047,.01,w-.19,k===0||k===steps-1?'#ecba43':'#727e7b')
     }
     for(const s of [-1,1])rail(leg,a,b,s);
     if(i<n-1){
       f(b+gap/2,0,h1-.168,gap,.336,w-.1,'#b2aea6');
       for(const s of [-1,1])rail(leg,b,b+gap,s);
       if(n===3){
         f(b+gap/2,0,(h1-.19)/2,.61,h1-.15,.61,'#acaaa1',posts);
         f(b+gap/2,0,h1-.48,.79,.37,w-.35,'#889197')
       }
     }
     hitBox('T02',at((a+b)/2,0),az,run,h0-h1+.27,w,(h0+h1)/2)
   }
   f((end+len)/2,0,.018,len-end+.2,.036,w-.1,stone);
   f(top/2,0,rise-.175,top,.31,w,'#aca69a');
   rail(leg,0,top,-inward);
   const inner=at(top,inward*(w/2-.075));
   const pos=leg.a===bridge.east?1.79:L-1.79;
   const k0=(inner[0]-deck.from[0])*deck.s-(inner[1]-deck.from[1])*deck.c;
   const corner=deck.at(pos,Math.sign(k0)*(w/2-.075));
   for(const y of [.32,.96,1.15])segment(inner,corner,rise+y,.085,.074,y>1?aluminium:frame);
   const atRight=leg.b===bridge.mainFoot||leg.b===bridge.guiFoot;
   if(atRight){
     f(0,0,(rise-.6)/2,.98,rise-.56,.98,'#c3c1b6',posts);
     f(0,0,rise-.63,2.16,.65,w-.16,'#959ea1');
     f(0,0,.27,1.33,.54,1.33,'#8d9190',posts);
     const sign=side<0?'欣苑  桂苑餐厅':'西门  体育馆';
     const h=rise+.66;
     f(0,-inward*(w/2-.13),h,2.62,.54,.075,teal);
     label(sign,at(0,-inward*(w/2-.073)),az+(inward<0?Math.PI:0),2.37,.4,h,'#eff8f0',null,'sans','T02')
   }
   // The photographed Xin side has an unobstructed handrail return.
   if(leg.a===bridge.west){
     for(const s of [-1,1]){
       const k=s*(w/2-.075);
       f(end+.222,k,1.136,.453,.082,.092,aluminium);
       f(end+.439,k,.574,.086,1.12,.09,aluminium);
       f(end+.439,k,.097,.163,.18,.172,frame)
     }
     continue
   }
   // A direction plate faces pedestrians at the bottom of each flight.
   const k=-inward*(w/2+.04);
   f(end-.12,k,1.25,.09,2.5,.09,frame);
   f(end-.12,k,2.4,.095,.63,1.17,teal);
   label('过街天桥',at(end-.06,k),az+Math.PI/2,1.13,.28,2.51,'#f7f9f2',null,'sans','T02');
   label(side<0?'往欣苑':'往西门',at(end-.06,k),az+Math.PI/2,.89,.23,2.25,'#ffe5ad',null,'sans','T02')
 }
 for(const gate of gates){
   if(gate.id==='G04')continue;
   const {center,az,at,id,booth:s}=gate;
   const west=id==='G03',east=id==='G02',u=boothU(gate),opening=lane(gate);
   const f=plane(center,az),h=west?4.82:3.74,post=-s*(opening+.49);
   f(0,.32,.012,gate.width+1.05,.058,6.25,'#b8b7af');
   f(0,2.9,.053,2*opening,.06,.26,'#636359');
   for(let k=-Math.floor(opening);k<opening;k++)f(k+.25,2.9,.085,.43,.011,.26,'#efbd59');
   f(u,0,1.733,3.02,2.654,3.27,'#ded9ca');
   f(u,0,.25,3.16,.5,3.41,'#918d84');
   f(u,0,3.21,3.44,.38,3.89,west?'#b1b2a8':teal);
   f(u,0,3.46,3.55,.15,3.96,cream);
   f(u,0,3.59,3.22,.15,3.61,'#a09e94');
   hitBox(id,at(u,0),az,3.18,3.66,3.6,1.83);
   for(const k of [-1,1]){
     f(u,k*1.65,1.76,2.72,1.44,.08,'#365461',lobby);
     f(u,k*1.72,1.04,2.85,.11,.21,stone);
     for(let i=-2;i<=2;i++)f(u+i*.67,k*1.71,1.76,.053,1.52,.055,'#d7d8cc');
     f(u,k*1.716,2.08,2.73,.048,.048,aluminium);
     f(u,k*1.99,2.73,3.56,.17,.94,'#526c70');
     f(u,k*2.26,2.619,2.76,.049,.095,'#ffedbb',glowing);
     f(u+k*1.53,0,1.78,.08,1.39,2.82,'#3b5864',lobby);
     for(let j=-2;j<=2;j++)f(u+k*1.586,j*.69,1.78,.05,1.44,.052,'#d7d8cc');
     f(post,k*.616,h*.52,.65,h*.76,.08,'#6e7a7a');
     for(let i=1.05;i<h-.55;i+=.19)f(post,k*.672,i,.66,.046,.072,aluminium);
     const board=east?'电子科技大学  东门':west?'电子科技大学  西门':'欣苑学生公寓';
     f(u,k*1.96,3.22,3.39,.61,.065,teal);
     label(board,at(u,k*2.002),az+(k<0?Math.PI:0),3.23,.41,3.24,'#fff9ec',null,'sans',id);
     if(east)label('值班室',at(u,k*1.765),az+(k<0?Math.PI:0),1.05,.38,1.69,'#fffced',teal,'sans',id)
   }
   f(post,0,h/2,1,h,1.19,cream);
   f(post,0,h+.04,1.07,.15,1.28,stone);
   hitBox(id,at(post,0),az,1.08,h,1.26,h/2);
   if(west){
     f(u-s*1.11,0,2.31,.81,4.62,3.52,cream);
     f(u-s*1.11,0,4.71,.9,.21,3.66,stone);
     for(const k of [-1,1])f(u,k*1.74,4.15,3.16,.96,.17,cream)
   }
   for(const k of [-1,1]){
     for(let i=0;i<8;i++)f(k*(opening+1.09+i*.236),0,.88,.067,1.76,.09,frame);
     for(const y of [.23,1.49])f(k*(opening+1.91),0,y,1.81,.08,.08,frame)
   }
   // Open upright barrier leaves the central pedestrian lane unobstructed.
   const hinge=post+s*.36;
   f(hinge,.7,.52,.33,1.04,.41,'#48575c');
   f(hinge,.7,1.08,.32,.09,.4,'#efb24a');
   for(let i=0;i<8;i++)f(hinge,.7,1.25+i*.3,.102,.302,.087,i%2?'#fbf6e5':'#b74029');
   if(!east){
     f(post,.71,1.8,1.11,.77,.074,teal);
     label('天桥',at(post,.76),az,1,.34,1.96,'#f1ffec',null,'sans',id);
     label(west?'← 欣苑':'← 西门',at(post,.76),az,.99,.28,1.65,'#ffebc9',null,'sans',id)
   }
 }
}
