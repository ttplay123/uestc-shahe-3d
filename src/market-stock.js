import {marketFixtures} from './market-plan.js';
const pair=[-1,1];
const steel='#e4e5de',edge='#b2afa5',wood='#b6783f',dark='#292a2b',pale='#faf9ef';
const kinds={
 daily:[27,15,11,13],chips:[0,1],snacks:[1,0],biscuits:[12,16],candy:[16,12],milk:[19],bottles:[20],
 dried:[8,9],paper:[10],noodle:[3,4,23],cups:[4,23,3],bread:[2],behind:[26,11],ice:[21,22,21]
};
const colours=['#de5521','#f5da45','#437446','#951f23','#e6efd6','#2e6890'];
export function stock(kit){
 const {frame,foil,low,glass,round,bulbs}=kit;
 let seed=4229;
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 // Cut a rectified shelf band into physical packets. The little side returns,
 // folds and rounded cans show parallax when walking along the shelf.
 function band(f,id,y,w,h,z,j,count,mode){
   const bags=['chips','snacks','dried','bread','packs'].includes(mode);
   const cups=['noodle','cups'].includes(mode);
   const bottles=['milk','bottles'].includes(mode);
   const num=low?Math.max(2,Math.ceil(w/.32)):Math.max(3,Math.round(w/(bags?.176:cups?.151:.133)));
   const step=w/num,base=y+.006;
   const bright=mode==='ice'?1.26:1;
   const fill=[.74*bright,.78*bright,bright,bright*.97];
   for(let k=0;k<num;k++){
     const a=k*step-w/2,b=a+step-.003;
     const top=base+h-.014-rand()*(bags?.027:.013);
     const d=z-.008-rand()*(bags?.058:.027),l=d-(bags?.066:.02);
     const u=k/num,r=(k+1)/num,lo=(count-j-1)/count,hi=(count-j)/count;
     const x=(a+b)/2;
     const clip=(A,B)=>[A,lo,B,hi];
     const rect=(x1,d1,x2,d2,y1,y2,s,t,c=fill)=>foil.quad(id,[
       f.at(x1,d1,base),f.at(x2,d2,base),f.at(y2,d2,top),f.at(y1,d1,top)
     ],clip(s,t),c);
     const curve=bags?.035:cups?.023:.009;
     if(low)rect(a,d,b,d,a,b,u,r);
     else{
       const pad=cups?step*.043:0;
       rect(a+pad,d-curve,x,d,a+.003,x,u,(u+r)*.5);
       rect(x,d,b-pad,d-curve,x,b-.003,(u+r)*.5,r,[fill[0]*.91,fill[1]*.77,fill[2]*.88,fill[3]*.9])
     }
     // Solid top edge and end folds, sampled from the same piece of packaging.
     const front=low?d:d-curve;
     if(!low||k===0)rect(a,l-.056,a,front,a,a,u+.043,u,.47);
     if(!low||k===num-1)rect(b,front,b,l-.056,b,b,r,r-.044,.51);
     foil.quad(id,[f.at(a,front,top),f.at(b,front,top),f.at(b,l-.094,top),f.at(a,l-.094,top)],
       [u,lo,r,lo+.064],.84);
     if((bottles||cups)&&j===count-1){
       const radius=cups?.103:.078;
       f.box(x,d-.073,top+.011,radius,.024,radius,cups?pale:colours[k%6],round);
       if(!cups)f.box(x,d-.073,top+.032,.045,.025,.046,steel,round)
     }
   }
 }
 function stockFace(f,w,h,d,kind,n,isWood=false){
   const {box}=f,tiles=kinds[kind],cool=kind==='ice',bags=kind==='chips'||kind==='snacks';
   const thickness=isWood?.035:.025,front=d/2;
   const count=cool?5:kind==='noodle'||kind==='cups'||kind==='behind'||kind==='milk'?4:kind==='paper'?3:kind==='daily'||kind==='candy'?5:4;
   const base=cool?.316:.094,step=(h-base-.043)/count;
   const span=(w-.036)/n;
   for(let a=0;a<=n;a++){
     const x=(a-n/2)*span;
     if(!a||a===n||!low)box(x,front-.035,h*.5,.031,h,.049,isWood?dark:steel)
   }
   for(let j=0;j<count;j++){
     const y=base+step*j;
     box(0,front*.52,y,w-.027,thickness,front+.012,isWood?wood:steel);
     box(0,front+.006,y-.016,w-.071,.025,.029,isWood?'#794420':edge);
     if(bags){
       for(const h of [.032,.097])box(0,front+.012,y+h,w,.007,.012,'#867863');
       if(!low)for(let k=0;k<w/.121;k++)box(k*.121-w/2+.023,front+.012,y+.063,.006,.082,.011,'#998c77')
     }
     for(let a=0;a<n;a++){
       const x=(a+.5-n/2)*span;
       const id=tiles[(a+(j%2===1&&tiles.length>1?1:0))%tiles.length];
       const layer=f.child(x,0);
       band(layer,id,y+thickness/2,span-.022,step-thickness,front-(cool?.109:.027),j,count,kind);
       if(cool){
         box(x,front-.05,y+step-.03,span-.07,.011,.033,'#d7f6ff',bulbs)
       }else for(let k=0;k<(low?2:3);k++){
         const u=x+span*(k/(low?2:3)-.334);
         box(u,front+.029,y,.102,.039,.009,(a+k+j)%9?'#faf8ec':'#ffca56');
         if(!low)box(u-.007,front+.036,y,.044,.009,.006,'#68564b')
       }
     }
   }
   if(!cool)return;
   box(0,0,.159,w,.317,d,'#757e82');
   box(0,front,.234,w-.022,.163,.052,'#2273a7');
   box(0,0,h-.078,w,.17,d+.016,'#b9c5c7');
   box(0,front+.057,h-.08,w-.019,.145,.062,'#12608f');
   for(let i=0;i<n;i++){
     const u=(i+.5-n/2)*span;
     box(u,front+.021,1.177,span-.044,1.715,.019,'#85bdc9',glass);
     box(u-span/2+.02,front+.035,1.164,.055,1.756,.068,'#859594');
     box(u-span/2+.061,front-.025,1.157,.018,1.713,.028,'#eefeff',bulbs);
     box(u+span*.38,front+.079,1.18,.038,.69,.051,'#505e63');
     for(let k=0;k<5;k++)box(u,front+.017,.026+.023*k,span-.08,.01,.016,'#353e43');
     f.panel(i<3?'fresh':'ice',u,front+.092,h-.08,span-.035,.14);
     f.panel(i<3?'ice':'fresh',u,front+.029,.234,span-.045,.142)
   }
 }
 // Stock sitting above the end caps is conspicuous at eye level. Keep a
 // broken skyline of real cups, cartons and bag tops instead of a white lid.
 function topStock(f,kind,w,h,d){
   const noodle=kind==='noodles',bag=kind==='chips',bottle=kind==='drinks';
   const rowCount=low?1:2;
   const count=Math.floor(w/(noodle?.154:bag?.218:bottle?.13:.235));
   const step=(w-.093)/count;
   for(let i=0;i<count;i++){
     const group=Math.floor(i/4),gap=(group%6===3||group%5===2)&&!noodle;
     if(gap)continue;
     const x=(i+.5-count/2)*step;
     for(let j=0;j<rowCount;j++){
       const g=f.child(x,.7*d*((j+.5)/rowCount-.5),j?0:Math.PI);
       const layers=noodle&&group%3===1?2:1;
       for(let l=0;l<layers;l++){
         const ht=noodle?.126:bottle?.187+group%3*.031:bag?.219:.152+group%2*.056;
         const base=h+.001+l*ht;
         const palette=colours[(group+2*j+l)%6];
         if(noodle||bottle){
           const rad=noodle?.073:.053;
           const id=noodle?(group%2?3:4):19;
           const k=(group+j)%3,r=(group+l)%4;
           const n=low?4:8;
           for(let a=0;a<n;a++){
             const edge=(idx,y,r)=>g.at(Math.sin(idx/n*Math.PI*2)*r,Math.cos(idx/n*Math.PI*2)*r,y);
             const lo=noodle?rad*.79:rad;
             const u=k*.307+.357*(a/n),v=r*.23;
             foil.quad(id,[edge(a,base,lo),edge(a+1,base,lo),edge(a+1,base+ht,rad),edge(a,base+ht,rad)],
              [u,v,u+.357/n,v+.229],.79+.19*Math.cos(a*6.28/n))
           }
           g.box(0,0,base+ht,2.02*rad,.012,2.02*rad,noodle?palette:pale,round);
           if(bottle){
             g.box(0,0,base+ht+.02,.074,.037,.074,pale,round);
             g.box(0,0,base+ht+.049,.052,.028,.052,palette,round)
           }
         }else{
           const z=.119;
           const x1=-step*.49,x2=step*.49,clip=[i%4*.226,.08+(group%3)*.231,i%4*.226+.204,.32+(group%3)*.231];
           const id=bag?i%2:kind==='household'?27:16;
           const top=base+ht+(bag?rand()*.105:0);
           for(const dir of pair){
             const t=g.child(0,0,dir<0?Math.PI:0);
             const lip=bag?.012:z;
             foil.quad(id,[t.at(x1,z,base),t.at(x2,z,base),t.at(x2,lip,top),t.at(x1,lip,top)],clip);
             const [left,v,right,end]=clip;
             const side=dir>0?[left,v,left+.071,end]:[right-.069,v,right,end];
             foil.quad(id,[t.at(x1,z,base),t.at(x1,-z,base),t.at(x1,-lip,top),t.at(x1,lip,top)],side,[.51,.47,.67,.73]);
             if(bag)foil.quad(id,[t.at(x1,lip,top),t.at(x2,lip,top),t.at(x2,.002,top+.013),t.at(x1,.002,top+.014)],
               [left,v,right,v+.015],1.13)
           }
           if(!bag)g.floor(id,0,0,top,step-.004,.235,clip,.84)
         }
       }
     }
   }
 }
 function unit(item){
   const {x,v,w,d,h,az,front,kind,sides,end}=item;
   const f=frame(x,v,az?az*Math.PI/2:front==='-'?Math.PI:0);
   const span=az?d:w,depth=az?w:d;
   const {box}=f;
   if(kind==='ice'){
     // Between the plinth and crown. Their exposed end faces must not
     // compete with the case for the same depth when viewed along the aisle.
     box(0,-.093,(h+.154)/2,span-.012,h-.474,depth-.236,'#596669');
     stockFace(f,span,h,depth,'ice',6);return
   }
   const double=sides.length===2,wooden=kind==='bread'||kind==='sundries';
   box(0,0,.053,span-.008,.106,depth-.008,dark);
   box(0,0,h*.5+.04,span-.045,h-.122,depth*.5,wooden?'#6e4d35':'#787974');
   box(0,0,h-.014,span-.006,.029,depth-.004,wooden?'#955d34':'#b9b5a6');
   if(double||kind==='household'||kind==='noodles')topStock(f,kind,span,h,depth);
   for(const s of [-1,1]){
     box((span/2-.017)*s,0,h*.5+.04,.034,h-.122,depth,wooden?dark:steel);
     if(!double)continue;
     const cap=f.child(s*span/2,0,Math.PI/2*s);
     if(end&&s===-1)cap.panel(5,0,.01,h*.5,depth-.006,h-.03);
     else{
       const t=kind==='sweets'?7:kind==='chips'?14:kind==='drinks'?6:23;
       cap.panel(t,0,.006,h*.51,depth-.03,h*.92,undefined,.91);
       if(!low)for(let j=1;j<6;j++)cap.box(0,.017,.06+j*(h-.1)/6,depth-.04,.013,.056,'#acb1a3')
     }
   }
   for(let i=0;i<sides.length;i++){
     const face=i?f.child(0,0,Math.PI):f;
     stockFace(face,span,h,depth,sides[i],Math.max(1,Math.round(span/1.18)),wooden)
   }
 }
 function packed({x,v,w,d}){
   // A wood slatted display of sealed egg and poultry pouches, open all around.
   const f=frame(x,v,Math.PI/2),q=f.box;
   q(0,0,.363,d-.136,.672,w-.141,'#473126');
   const grain=[.073,.249,.423,.501];
   for(const sign of [-1,1]){
     const side=f.child(0,0,sign<0?Math.PI:0),end=f.child(0,0,sign*Math.PI/2);
     for(const dx of [-1,1])q(sign*(d/2-.025),dx*(w/2-.027),.389,.055,.752,.056,'#231e1b');
     for(let j=0;j<5;j++){
       const y=.148+j*.122;
       q(0,sign*(w/2-.046),y,d-.081,.098,.043,j%2?wood:'#be8e52');
       q(sign*(d/2-.046),0,y,.039,.098,w-.097,j%2?wood:'#aa6f3c');
       side.panel('wood',0,w/2-.021,y,d-.109,.098,grain,.81+.054*j);
       end.panel('wood',0,d/2-.022,y,w-.109,.098,grain,.72+.05*j);
       if(!low)for(const e of [-1,1]){
         side.box(e*(d/2-.083),w/2-.017,y,.012,.012,.008,edge);
         end.box(e*(w/2-.088),d/2-.016,y,.012,.012,.008,edge)
       }
     }
     for(const u of [-.29,.29])q(u,sign*.203,1.165,.041,.916,.042,dark);
     side.panel('wood',0,w/2+.003,.735,d-.01,.125,grain,1.25);
     end.panel('wood',0,d/2+.005,.735,w-.012,.126,grain,1.13);
     for(const [face,z,u] of [[side,w/2+.015,.535],[end,d/2+.013,-.36]]){
       face.box(u,z,.711,.184,.112,.015,'#a42a12');
       face.box(u,z+.009,.713,.169,.096,.011,'#ffd761');
       face.panel('print',u,z+.018,.726,.128,.055,undefined,.93)
     }
     q(0,sign*w*.48,.735,d,.126,.047,wood);
     q(sign*(d/2-.024),0,.735,.048,.126,w,wood)
   }
   for(const [i,y,width,depth] of [[0,.7,d-.093,w-.085],[1,1.16,.927,.596]]){
     q(0,0,y-.031,width,.066,depth,dark);
     const cols=i?5:10,rows=i?3:6;
     for(let m=0;m<cols;m++)for(let j=0;j<rows;j++){
       const a=width/cols,b=depth/rows,u=(m+.5-cols/2)*a,z=(j+.5-rows/2)*b;
       const pack=f.child(u,z,(rand()-.5)*.39);
       const k=(m+j)%2?17:18,r=rand()*.51,t=rand()*.55;
       const top=y+.074+rand()*.09+(i?.004:Math.sin((m+.5)/cols*Math.PI)*.126*Math.sin((j+.5)/rows*Math.PI));
       pack.box(0,0,(top+y)*.5,a-.012,top-y,b-.012,'#764427');
       const offset=(rand()-.5)*.08;
       const A=a*.54,B=b*.56;
       const l=top+.011,rise=top+rand()*.056;
       foil.quad(k,[pack.at(-A,B,l),pack.at(A,B,l),pack.at(A,-B,rise),pack.at(-A,-B,rise)],
         [r,t,r+.42,t+.412],[.87,.8,1.19,.99]);
       for(const s of pair){
         const t0=pack.child(0,0,s*Math.PI/2);
         t0.panel(k,0,a/2-.004,(top+y)*.5,b-.004,top-y,[r,t,r+.34,t+.289]);
         if(!low&&(i||!j||j===rows-1)){
           foil.quad(k,[t0.at(-B,A,top-.037),t0.at(B,A,top-.037),t0.at(B,A+offset,top+.092),t0.at(-B,A+offset,top+.079)],
             [r,t,r+.37,t+.355])
         }
       }
       pack.floor(k,0,0,top+.002,a,b,[r,t,r+.455,t+.424]);
       if(i===1||j===0||j===rows-1)pack.child(0,0,j===0?Math.PI:0).panel(k,0,b/2-.004,(top+y)/2,a-.014,top-y,[r,t,r+.39,t+.4])
     }
   }
   for(const sign of [-1,1]){
     const side=f.child(0,0,sign<0?Math.PI:0);
     side.box(0,.287,1.194,.942,.107,.037,wood);
     side.panel('wood',0,.309,1.194,.945,.108,grain,1.146);
     side.box(0,.205,1.61,.954,.036,.038,dark);
     // Two triangular braces carry the upper tray. Packet cards face
     // across the counter and small tickets clip to the black frame.
     for(const u of [-.445,.445]){
       if(sign<0)continue;
       const end=f.child(0,0,Math.sign(u)*Math.PI/2);
       end.box(0,.449,1.194,.625,.109,.034,wood);
       end.panel('wood',0,.468,1.194,.623,.108,grain);
       end.box(0,.329,1.445,.769,.028,.044,dark);
       end.box(0,.376,1.029,.056,.312,.044,dark,undefined,Math.PI*.214);
       for(let j=-1;j<2;j++){
         end.panel(8,j*.185,.346,1.33,.175,.275,[.342+.189*j,.03,.52+.189*j,.41]);
         end.panel('print',j*.185,.369,1.456,.104,.048)
       }
     }
     for(let j=-2;j<=2;j++){
       side.panel(j%2?7:9,j*.168,.223,1.46,.156,.25,[.2*(j+2),.135,.2*(j+3),.436]);
       side.panel('print',j*.168,.23,1.601,.102,.046)
     }
   }
   const card=f.child(.23,.204,-.08);
   card.box(0,0,1.789,.481,.373,.019,'#e4e2dc');
   for(const dir of pair)card.child(0,0,dir<0?Math.PI:0).panel('header',0,.013,1.789,.477,.371);
 }
 for(const b of marketFixtures){
   if(b.kind==='packs')packed(b);
   else if(b.sides||b.kind==='ice')unit(b)
 }
}
