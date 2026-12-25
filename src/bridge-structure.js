import * as T from 'three';
import {bridge,deck,flights,guiSteps,local,stepZ,stairGuards} from './crossings.js';
import {prng} from './architecture.js';

export function bridgeStructure(kit){
 const {draw,rod,oval,incline,stone,boxes,tubes,caps,hitBox,low,tuft}=kit;
 const sprays=kit.sprays;
 const {width:w,rise}=bridge,L=deck.len,k=w/2-.084;
 const alu='#eef0ec',cap='#ed6f32',inner='#ce5421',kerb='#383c3c',rand=prng(7615);
 const paving=['#c0c3bf','#cbcec9','#c1c6c3','#b5bab9','#bdc0bb','#c8cdc8'];
 for(const {leg,path} of stairGuards){
   const f=draw(leg);
   for(const [i,[x,v]] of path.entries()){
     f(x,v,.134,.154,.18,.154,'#5a605e',kit.posts);
     f(x,v,.588,.083,1.103,.083,'#66716e',kit.posts);
     f(x,v,.965,.087,.123,.087,'#efb844',kit.posts);
     if(i)for(const y of [.397,.729,1.126])
       rod(leg,[...path[i-1],y],[x,v,y],.057,'#89948f')
   }
 }
 // The two lower fascia strips on the Guiyuan stair share a slope
 // but have different setbacks. Clip the chevrons at each landing.
 function chevrons(leg,a,b,v,y,Y,h,d){
   incline(leg,a,b,v,y,Y,h,d,'#302e2a');
   const n=Math.round((b-a)/.36),dx=(b-a)/n,s=(Y-y)/(b-a);
   for(let i=0;i<n;i++){
     const t=a+(i+.5)*dx,[x,z]=leg.at(t,v+Math.sign(v)*(d/2+.009));
     const m=new T.Matrix4().makeRotationY(leg.az),skew=h*.37;
     m.multiply(new T.Matrix4().set(dx*.48,skew,0,0,dx*.48*s,h+skew*s,0,0,0,0,.018,0,0,0,0,1));
     m.setPosition(x,y+(t-a)*s,-z);
     boxes.push([m,new T.Color('#f3ae2b')])
   }
 }
 function post(leg,x,v,z){
   const f=draw(leg);
   f(x,v,z+.136,.211,.159,.218,'#74716b');
   f(x,v,z+.16,.131,.115,.163,'#555450');
   for(const s of [-1,1]){
     const t=x+s*.046;
     f(t,v,z+.683,.059,1.094,.196,s===1?cap:'#f17d41');
     rod(leg,[t-.03,v,z+1.226],[t+.03,v,z+1.226],.196,cap,caps)
   }
   f(x,v,z+.671,.051,1.033,.116,inner)
 }
 function rail(leg,a,b,side,first=true){
   const z0=stepZ(leg,a),z1=stepZ(leg,b),v=side*k;
   const sl=(z1-z0)/(b-a);
   incline(leg,a+.011,b-.011,v,z0-.164+.011*sl,z1-.164-.011*sl,.346,.184,'#838480');
   incline(leg,a,b,v,z0+.067,z1+.067,.132,.182,kerb,stone);
   incline(leg,a,b,v,z0+.134,z1+.134,.023,.201,'#414442');
   if(leg===guiSteps&&z1<4.03){
     chevrons(leg,a,b,v,z0-.167,z1-.167,.28,.193);
     chevrons(leg,a,b,v-side*.39,z0-.423,z1-.423,.297,.174)
   }
   for(const [h,d] of [[.231,.047],[.992,.05],[1.218,.075]])
     rod(leg,[a,v,z0+h],[b,v,z1+h],d,alu);
   const count=Math.max(1,Math.round((b-a)/1.76)),width=(b-a)/count;
   const bars=Math.max(3,Math.round(width/.145));
   for(let i=0;i<=count;i++){
     const t=a+i*width;
     if(i||first)post(leg,t,v,stepZ(leg,t));
     if(i===count)break;
     for(let j=1;j<bars;j++){
       const u=t+j*width/bars,z=stepZ(leg,u);
       rod(leg,[u,v,z+.213],[u,v,z+(j===Math.floor(bars/2)?1.21:.994)],.03,alu,low?boxes:tubes)
     }
   }
 }
 // Six lengthwise bands. Dark mortar beneath is exposed only in the
 // joints. There is no painted lane separator or overhead sign.
 const deckBox=draw(deck),usable=w-.31;
 deckBox(L/2,0,rise-.309,L,.49,w,'#9fa29d');
 deckBox(L/2,0,rise-.041,L,.046,w-.26,'#555655');
 function pavingRun(leg,start,end,y,depth=usable){
   const f=draw(leg),n=Math.round((end-start)/.603),dx=(end-start)/n,d=depth/6;
   for(let i=0;i<n;i++)for(let j=0;j<6;j++){
     const c=j===1||j===4?'#d5d6c7':j===0||j===5?'#959b92':'#adb2b1';
     f(start+(i+.5)*dx,(j-2.5)*d,y-.016,dx-.007,.032,d-.006,new T.Color(c).multiplyScalar(.92+.15*rand()),stone)
   }
 }
 pavingRun(deck,0,L,rise);
 hitBox('T02',deck.at(L/2,0),deck.az,L,1.04,w,rise-.16);
 for(const sign of [-1,1]){
   rail(deck,1.73,L-1.73,sign);
   deckBox(L/2,sign*(k-.114),rise-.52,L-3.46,.56,.211,'#b3b4a5');
   deckBox(L/2,sign*(k-.114),rise-.784,L-3.46,.091,.302,'#848785');
   deckBox(L/2,sign*.71,rise-.68,L-3.5,.42,.41,'#a3a7a3')
 }
 for(const leg of flights){
   const {az,at,run,steps,gap,n,top,end,len}=leg,f=draw(leg);
   const inward=Math.sign(local(leg,deck.at(L/2,0))[1]);
   const walk=leg===guiSteps?1.71:usable;
   const slope=leg===guiSteps?(usable-walk)/2:0;
   // T junction. Use the half-landing opposite the deck for the return
   // and a dark stone strip at the transition to the first flight.
   f(top/2,-inward*w/4,rise-.249,top,.426,w/2,'#b9b9ad');
   f(top/2,-inward*w/4,rise-.031,top-.016,.033,w/2-.016,'#66665f');
   const joints=4;
   for(let j=0;j<joints;j++)for(let i=0;i<3;i++){
     f((j+.5)*top/joints,-inward*(i+.5)*usable/6,rise-.013,top/joints-.009,.026,usable/6-.008,paving[(i+j)%6],stone)
   }
   f(1.91,inward*w/4,rise-.138,.423,.256,w/2,'#898a82');
   f(2.011,0,rise-.061,.176,.132,w-.19,kerb,stone);
   rail(leg,0,top,-inward,leg.b===bridge.mainFoot||leg.b===bridge.guiFoot);
   const inner=at(top,inward*k),pos=leg.a===bridge.east?1.73:L-1.73;
   const endCap=deck.at(pos,Math.sign(local(deck,inner)[1])*k);
   const [u,v]=local(leg,endCap);
   for(const [h,d] of [[.231,.045],[.992,.051],[1.218,.075]])
     rod(leg,[top,inward*k,rise+h],[u,v,rise+h],d,alu);
   rod(leg,[top,inward*k,rise+.065],[u,v,rise+.065],.148,kerb,boxes);
   for(let i=0;i<n;i++){
     const a=top+i*(run+gap),b=a+run,tread=run/steps;
     const h0=stepZ(leg,a),h1=stepZ(leg,b);
     incline(leg,a,b,0,h0-.21,h1-.21,.324,w-.11,'#b3b6b3');
     for(let j=0;j<steps;j++){
       const x=a+tread*(j+.5),y=stepZ(leg,x,true);
       f(x,0,y-.156,tread,.236,walk,'#929492',stone);
       for(const s of [-1,1]){
         f(x,s*walk/4,y-.021,tread-.004,.042,walk/2-.005,paving[Math.floor(rand()*6)],stone);
         if(slope)incline(leg,x-tread/2,x+tread/2,s*(walk+slope)/2,stepZ(leg,x-tread/2)-.105,
           stepZ(leg,x+tread/2)-.105,.205,slope-.003,'#bbbdb5',stone)
       }
       f(x+tread/2-.043,0,y-.001,.068,.012,walk-.012,'#797d79');
       if(!low)f(x+tread/2-.045,0,y+.006,.013,.005,walk-.023,'#555958')
     }
     for(const s of [-1,1])rail(leg,a,b,s,i===0&&s===inward);
     if(i<n-1){
       f(b+gap/2,0,h1-.188,gap-.021,.307,w-.12,'#9d9f9a');
       f(b+gap/2,0,h1-.029,gap-.012,.019,usable,'#505755');
       pavingRun(leg,b,b+gap,h1);
       for(const s of [-1,1])rail(leg,b,b+gap,s,false);
       if(n===3){
         f(b+gap/2,0,(h1-.32)/2,.7,h1-.32,.7,'#a6a8a6',kit.posts);
         f(b+gap/2,0,h1-.48,.88,.39,w-.35,'#959f9e')
       }
     }
     hitBox('T02',at((a+b)/2,0),az,run,h0-h1+.27,w,(h0+h1)/2)
   }
   for(const s of [-1,1]){
     const v=s*k;
     rod(leg,[end,v,1.218],[end+.31,v,1.218],.076,alu);
     rod(leg,[end+.31,v,.05],[end+.31,v,1.218],.076,alu);
     oval(leg,end+.31,v,1.218,.038,.038,.038,alu);
     f(end+.31,v,.091,.151,.16,.15,'#535957')
   }
   if(leg.b===bridge.mainFoot||leg.b===bridge.guiFoot){
     f(0,0,(rise-.6)/2,1.08,rise-.56,1.08,'#c3c1b6',kit.posts);
     f(0,0,rise-.63,2.16,.65,w-.16,'#959ea1');
     f(0,0,.27,1.33,.54,1.33,'#8d9190',kit.posts)
   }
   if(leg.a===bridge.east){
     // Climbing roses wrap the far return and the campus side of
     // the short flight. Keep the central strip and the view of the road clear.
     const toGate=leg.b===bridge.mainFoot,limit=toGate?end-2.46:top-.6;
     for(let i=0;i<limit;i+=.27){
       const z=stepZ(leg,i),v=-inward*(k+.21),height=1.14+.19*Math.sin(i*2.57);
       const tint=['#48683e','#375930','#657a39','#526f3d','#345632'][(rand()*5)|0];
       tuft(leg,i,v,z+height,.29+rand()*.22,.32+rand()*.19,.33,tint);
       tuft(leg,i,v+.11*inward,z+height-.56,.36,.34+rand()*.31,.22,tint);
       // Thin shoots hang down the rail. Keep a soft, irregular fringe
       // above the rail as well as the tips visible from below the steps.
       for(let j=0;j<(low?5:11);j++){
         const t=rand(),u=i+rand()*.39-.15;
         const h=z+height+.38-t*(height+.18),l=.32+rand()*.4;
         const front=v+inward*(.21+rand()*.17);
         const o=new T.Object3D(),[x,y]=at(u,front);
         o.position.set(x,h,-y);
         o.rotation.set(rand()*.71-.21-t*.32,az+rand()-.5,rand()*3.14,'YXZ');
         o.scale.set(l,l*1.25,1);o.updateMatrix();
         sprays.push([o.matrix,new T.Color(tint).multiplyScalar(1.37+rand()*.78)])
       }
       if(rand()<.45){
         const a=i-.14,b=v+.33*inward,c=z+height+.26;
         rod(leg,[a+.1,b,z+.69],[a,b,c],.014,'#43522a');
         for(let j=0;j<5;j++){
           const angle=j*1.2566;
           oval(leg,a+Math.cos(angle)*.047,b,c+Math.sin(angle)*.048,.038,.034,.024,
             j%2?'#e881ac':'#cf5690',kit.blooms)
         }
         oval(leg,a,b+.029*inward,c,.021,.023,.019,'#eed577',kit.blooms)
       }
     }
     if(toGate)for(let d=2;d<end-2.64;d+=1.79){
       f(d,k+.33,stepZ(leg,d)+.28,1.68,.34,.37,'#555944');
       f(d,k+.33,stepZ(leg,d)+.43,1.73,.063,.416,'#798373')
     }
   }
   // The south campus foot and both Xin feet are level for several metres.
   if(leg.a===bridge.west&&len>end+.26)f((end+len)/2,0,.015,len-end,.03,w-.16,'#aaa99e',stone)
 }
}
