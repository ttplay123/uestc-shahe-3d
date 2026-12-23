import {grid,offset} from './north-grid.js';
import {announce,fieldSide,retractors,paintedBox,mapStand,approachPosts,parkingGuide,laneBins} from './racket-plan.js';
import {sortBins} from './survey-props.js';

const white='#e5e6dc',navy='#285071',steel='#909e9c',rail='#343f40';
const signs=[-1,1];
function publicBoard(k,art){
 const q=k.draw(announce),w=6.84;
 for(const x of [-3.31,0,3.31]){
   q(x,0,1.642,.196,3.246,.193,rail);
   q(x,0,.127,.312,.196,.314,'#88897f',k.stone)
 }
 q(0,-.023,1.643,w,1.846,.161,rail);
 q(0,0,3.135,w+.165,.483,.21,rail);
 q(0,.179,2.711,w+.276,.081,.736,'#57625e');
 art.sign(announce,0,.117,3.134,3.62,.327,'校 园 公 告 栏','#e5e1d3',undefined,138);
 for(const s of signs){
   const x=s*1.656;
   q(x,.116,1.628,3.095,1.618,.105,'#c0c6b6');
   art.face(announce,x,.178,1.631,3.033,1.554,(c,W,H)=>{
     c.fillStyle=s>0?'#cbd9d3':'#d8ddd2';c.fillRect(0,0,W,H);
     for(let i=0;i<5;i++){
       const l=W*(.016+i*.198),y=H*(.07+.024*(i%3)),w=W*.172;
       c.fillStyle=['#fffbef','#edf1ec','#f9f3e6','#d1e6e8','#f9f9ed'][i];c.fillRect(l,y,w,H*.793);
       c.fillStyle=i===1||i===4?'#ae523b':'#335571';
       c.fillRect(l+w*.078,y+H*.081,w*.837,H*.053);
       c.fillStyle='#85918d';
       for(let j=0;j<11;j++)c.fillRect(l+w*.104,y+H*(.176+.049*j),w*(.734+(i+j)%3*.047),H*.018);
       c.fillStyle='#d18561';c.beginPath();c.arc(l+w*.812,y+H*.701,H*.059,0,Math.PI*2);c.fill()
     }
   },120);
   q(x,.212,1.63,3.081,1.597,.028,'#849d9c',k.clear);
   q(x,.271,2.639,2.688,.048,.092,'#f4f4db',k.glowing)
 }
}
function guide(k,art,f,lines){
 const q=k.draw(f);
 q(0,0,1.523,.076,3.002,.076,steel,k.caps);
 q(0,0,.135,.245,.218,.245,'#838c8b',k.caps);
 for(const [i,[name,s]] of lines.entries()){
   const y=2.873-i*.301,x=s*.145;
   q(x,0,y,1.159,.282,.068,'#467899');
   for(const [side,turn] of [[1,0],[-1,Math.PI]]){
     const g=offset(f,x,0,turn),d=side*s;
     const p=(u,h)=>k.pt(g.at(u,.038),y+h);
     k.tri(p(d*.563,-.138),p(d*.563,.138),p(d*.745,0),'#467899');
     art.sign(g,0,.045,y,1.105,.237,name,'#f7fff9',undefined,163)
   }
 }
}
function sideDoor(k,art){
 const q=k.draw(fieldSide);
 for(const s of signs){
   const x=s*1.595;
   q(s*3.162,0,1.46,.164,2.913,.17,steel);
   q(x,0,2.552,3.125,.088,.083,white);q(x,0,.194,3.125,.084,.092,white);
   for(let i=-10;i<=10;i++)q(x+i*.151,0,1.37,i%10?.034:.062,2.349,.044,white,k.bars);
   q(s*.151,0,.107,.082,.114,.113,rail);
   q(s*.106,.064,1.161,.096,.317,.073,steel)
 }
 q(-.765,.057,1.702,1.142,.912,.068,navy);
 art.sign(fieldSide,-.765,.107,1.707,1.013,.437,'请走正门',white,undefined,156,'MAIN ENTRANCE');
 q(.004,.107,1.157,.386,.051,.063,rail);
 q(-.041,.157,1.071,.111,.165,.071,'#a48b4b')
}

// Clip both families of diagonal strokes to the inside of the painted
// no-stopping box. Their ends never spill through the kerb or zebra.
function hatch(k){
 const f=paintedBox,q=k.draw(f),a=4.557,b=4.277,paint='#e9cb82';
 for(const s of signs){
   q(0,s*b,.058,2*a+.124,.015,.125,paint,k.bars);
   q(s*a,0,.058,.125,.015,2*b-.134,paint,k.bars)
 }
 for(const s of signs)for(let i=-5;i<6;i++){
   const v=i*1.512;
   const x=Math.max(-a+.051,v-b+.051),X=Math.min(a-.051,v+b-.051);
   const p=(u,t)=>f.at(u,Math.max(-b+.05,Math.min(b-.05,(u-v)*s+t)));
   k.patch([p(x,-.066),p(x,.066),p(X,.066),p(X,-.066)],.062+.003*s,paint)
 }
}
function post(k,f){
 const q=k.draw(f);
 q(0,0,.067,.402,.061,.402,'#525955',k.caps);
 q(0,0,.417,.224,.698,.224,'#424c4e',k.caps);
 q(0,0,.792,.242,.064,.242,steel,k.caps);
 for(const y of [.546,.696])q(0,0,y,.233,.051,.233,'#e1bc53',k.caps)
}
function drainage(k){
 const q=k.draw(grid(-76.68,44.59));
 q(0,0,.055,5.281,.018,.374,rail,k.bars);
 for(let i=-28;i<=28;i++)q(i*.091,0,.072,.031,.016,.367,'#828b84',k.fine);
 for(const j of [-1,1])q(0,j*.187,.071,5.245,.013,.041,'#a1a99e',k.bars);
 for(const f of approachPosts){
   for(const z of [-1.064,1.064])k.draw(f)(0,z,.236,.268,.427,.29,'#898d85',k.caps);
   k.draw(f)(0,0,.176,.221,.312,2.183,'#888c83',k.stone);
   k.draw(f)(0,0,.363,.247,.079,2.281,'#bbb7aa',k.stone)
 }
}
export function racketStreet(k,art){
 hatch(k);publicBoard(k,art);sideDoor(k,art);drainage(k);
 for(const f of retractors)post(k,f);
 guide(k,art,mapStand,[['网球场',-1],['室外泳池',-1],['板式网球场',1]]);
 guide(k,art,parkingGuide,[['西操场',1],['阳光餐厅',-1],['地下车库',1]]);
 sortBins(k,art,laneBins,4,.653)
}
