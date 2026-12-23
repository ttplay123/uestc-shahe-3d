import {grid,offset,uv} from './north-grid.js';
import {data} from './places.js';
import {plaques} from './video-kit.js';
import {crest,sortBins,serif} from './survey-props.js';
import {lightSchool,northDoors,shuttles,rearBoard,sculptureUnits} from './rear-plan.js';
import {gardenArt} from './academic-plan.js';
import {coach} from './east-campus.js';

function optics(k,art){
 const f=lightSchool.f,q=k.draw(f),gold='#c2a561';
 // Two rows of lettering stand above the recess. The LED fascia, thin
 // supporting wires and the raised metal characters have separate depths.
 q(0,1.242,4.472,8.608,.838,2.736,'#bdb8a8',k.stone);
 q(0,2.574,4.473,8.582,.873,.138,'#7d766a');
 q(0,1.341,4.956,8.744,.141,2.861,'#e6dfc9',k.stone);
 q(0,2.697,4.448,8.218,.72,.125,'#932622');
 art.sign(f,0,2.767,4.446,8.105,.71,'欢迎光电校友回家','#ffe1a5','#b53327',94,undefined,serif);
 art.sign(f,0,2.539,5.593,8.314,.984,'光电科学与工程学院','#665435',undefined,112,undefined,serif);
 art.sign(f,0,2.59,5.616,8.314,.984,'光电科学与工程学院',gold,undefined,112,undefined,serif);
 for(let i=-4;i<=4;i++)q(i*.831,2.495,5.466,.036,.958,.039,'#645f4c',k.bars);
 for(const s of [-1,1]){
   q(s*3.681,1.233,2.076,.702,4.136,2.462,'#d5d0bc',k.stone);
   q(s*2.12,1.259,3.947,.547,.054,.149,'#fff3d0',k.glowing)
 }
 q(-2.634,.727,.88,.064,1.52,.061,'#675c52');
 q(-2.634,.732,1.444,.776,.398,.082,'#e6e3d6');
 art.sign(f,-2.634,.783,1.446,.758,.369,'学院入口','#96372e',undefined,144);
 const stone=grid(65.83,-88.793,-.137),base=k.draw(stone);
 base(0,0,.19,4.72,.31,1.49,'#766858',k.stone);
 base(0,0,.852,4.49,1.048,1.071,'#baa582',k.stone);
 art.sign(stone,0,.549,.889,4.203,.59,'求实求真  大气大为','#763b27',undefined,85,undefined,serif)
}
function guide(k,art){
 const f=rearBoard,q=k.draw(f);
 for(const s of [-1,1]){
   q(s*1.643,0,1.681,.177,3.266,.283,'#4e352c');
   q(s*1.642,0,.226,.206,.393,.312,'#2e2c29')
 }
 q(0,0,3.117,3.432,.42,.309,'#47332a');
 for(let i=-11;i<=11;i++)q(i*.135,0,1.509,.056,2.88,.079,'#a18a59');
 q(0,0,1.826,3.256,1.696,.17,'#302d25');
 for(const a of [f,offset(f,0,0,Math.PI)]){
   crest(art,a,-1.281,.173,3.121,.32);
   art.sign(a,-.276,.173,3.124,1.632,.249,'电子科技大学','#ebd391',undefined,171,undefined,serif);
   art.sign(a,1.032,.173,3.116,.8,.182,'沙河校区','#eee2bf',undefined,161);
   art.face(a,0,.095,1.823,3.033,1.529,(c,W,H,t)=>{
     const xy=p=>{const [u,v]=uv(p);return [W*(.531+u/838),H*(.549-v/749)]};
     const trace=ring=>{c.beginPath();for(const p of ring)c.lineTo(...xy(p));c.closePath()};
     c.fillStyle='#d8dfc7';c.fillRect(0,0,W,H);
     c.fillStyle='#789453';for(const [r] of data.campus){trace(r);c.fill()}
     c.lineWidth=2;c.strokeStyle='#efe9db';for(const [i,j] of data.network.edges){
       c.beginPath();c.moveTo(...xy(data.network.nodes[i]));c.lineTo(...xy(data.network.nodes[j]));c.stroke()
     }
     for(const b of data.buildings){
       c.fillStyle=b.kind==='dormitory'?'#d4996e':'#d7caac';
       for(const [r] of b.rings){trace(r);c.fill()}
     }
     c.fillStyle='#b22a18';c.beginPath();c.arc(...xy(f.center),6,0,7);c.fill();
     t('沙河校区导览图',W*.237,H*.088,H*.104,'#304434',W*.418)
   },139)
 }
}
function lawnSculptures(k,art){
 const bronze=['#283233','#4b514d','#303736','#b6b6a4','#737872'];
 const q=k.draw(gardenArt);
 const rows=['  111111  ',' 11111111 ','1111111111','1111111111',' 11111111 ',' 11111111 ','  1111111 ','  111111  ','    111   ','   1111   ','   1111   ','  111111  '];
 for(const [j,row] of rows.entries())for(let i=0;i<row.length;i++){
   if(row[i]!=='1')continue;
   const x=(i-4.53)*.168,y=2.807-j*.184,t=.172*Math.sin(i*21+j*9);
   const d=(j>7?.55:1.125-.211*Math.abs(x))+.079*Math.sin(11*i-23*j);
   q(x,t*.193,y,.162,.179,d,bronze[(i*7+j*13+i*j)%5]);
   if((13*i+j*7)%4===2)q(x,d/2+.061,y,.158,.164,.186,'#a2aaa2')
 }
 art.sign(gardenArt,0,.789,.466,1.71,.247,'求实求真  大气大为','#c2b99e',undefined,107,undefined,serif);
 // Three polished folded shells. The open circular lip is visible even
 // from the opposite carriageway. Large faces catch light independently.
 for(const {f,r} of sculptureUnits){
   const p=(x,z,y)=>k.pt(f.at(x*r,z*r),y*r+.083),q=k.draw(f);
   q(0,0,.081,1.026*r,.111,.639*r,'#707a77',k.stone);
   for(let j=0;j<22;j++){
     const a=j*Math.PI/11,b=a+Math.PI/11;
     const tail=(t,v)=>p(.07+(.578-v)*Math.cos(t),.426, .653+(.576-v)*Math.sin(t));
     const back=t=>p(-.079+.503*Math.cos(t),-.378,.689+.512*Math.sin(t));
     k.quad(tail(a,0),tail(b,0),back(b),back(a),j<11?'#c1ccd1':'#747e84');
     k.quad(tail(a,0),tail(b,0),tail(b,.131),tail(a,.131),'#dce5e8');
     k.rod(f,[.568*r*Math.cos(a),.436*r,.086+r*(.68+.568*Math.sin(a))],
       [.568*r*Math.cos(b),.436*r,.086+r*(.68+.568*Math.sin(b))],.064,'#c3cdd3',k.stainless)
   }
   for(const s of [-1,1]){
     const a=p(.31*s,.21,.899),b=p(1.357*s,.097,1.45),c=p(.734*s,-.644,1.794),d=p(.16*s,-.337,1.021);
     k.tri(a,b,c,'#75868f');k.tri(c,d,a,'#d7dddf');
     k.tri(b,c,p(.923*s,-.413,.874),'#bfc8ce');
     k.tri(c,d,p(.817*s,-.419,.913),'#909fa7')
   }
 }
}
function rearSteps(k,art){
 const {draw,stone,rail}=k;
 for(const sign of [-1,1]){
   const a=grid(sign<0?34.156:75.87,-188.861,Math.PI),q=draw(a);
   const x0=-sign*3.937,x1=sign*1.679,H=2.236;
   // The external stairs run parallel to the wall and terminate in the
   // elevated part of the closed building, away from the through walk.
   for(let i=0;i<14;i++){
     const x=x0+(x1-x0)*(i+.5)/14,t=(i+1)/14;
     q(x,0,H*t/2,Math.abs(x1-x0)/14,H*t,2.717,'#99978e',stone);
     q(x,0,H*t,Math.abs(x1-x0)/14-.001,.029,2.766,'#cfcac0')
   }
   q(sign*2.851,0,H/2,2.345,H,2.733,'#b4ae9f',stone);
   for(const z of [-1.292,1.292]){
     rail(a,x0,z,x1,z,.11,H,1.014,'#babdb3',.17);
     rail(a,x1,z,sign*3.968,z,H,H,1.014,'#b8bbb3',.17)
   }
   k.reveal(a,sign*2.838,-1.244,1.83,H,2.475,k.glass,'#35494c',2,'#d5d5ca');
   q(sign*2.816,-.563,4.864,2.643,.221,1.831,'#d6d0c3',stone)
 }
 for(const [i,{f,w,h}] of northDoors.entries()){
   const q=draw(f);
   if(i===1){
     q(0,1.056,4.621,w+.241,.413,2.651,'#cdc7b8',stone);
     q(0,2.351,4.702,w+.344,.169,.183,'#e2dbce');
     for(const s of [-1,1]){
       q(s*4.433,1.544,2.631,.578,3.913,.641,'#b9b5ab',stone);
       rail(f,s*5.531,.373,s*5.531,2.839,h,.062,.991,'#b4b6aa')
     }
     crest(art,f,0,.241,5.79,.924)
   }else{
     q(0,.454,4.071,w+.306,.415,1.457,'#aba693',stone);
     for(const s of [-1,1])q(s*(w/2-.219),.283,2.034,.492,4,.646,'#c2bdaf',stone)
   }
 }
 for(const [u,v] of [[34.7,-176.9],[52.45,-169.76],[58.24,-169.76],[73.29,-175.8],[12.27,-148.8],[93.3,-143.26]]){
   const f=grid(u,v);
   draw(f)(0,0,.321,.071,.562,.079,'#485251');
   k.incline(f,-.171,.171,0,.623,.594,.197,.231,'#394140');
   draw(f)(0,.119,.583,.272,.091,.026,'#e8e9da',k.glowing)
 }
}
export function rearGarden(k){
 const art=plaques(k);
 optics(k,art);guide(k,art);lawnSculptures(k,art);rearSteps(k,art);
 sortBins(k,art,grid(46.328,-101.317,Math.PI),4,.86);
 for(const [i,f] of shuttles.entries())coach(k,art,f,i);
 art.flush()
}
