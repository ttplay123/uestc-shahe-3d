import {pair,Q,P,band} from './teaching-kit.js';
import {lobbyStair,endStair,firstY,upperY,firstTop,upperTop} from './first-plan.js';

// A1 and A2 meet on the first landing. Keep all three runs under
// the same high ceiling, with their timeline panels on the outside.
function stairwell(g){
 const {x,z,X,Z,w}=lobbyStair;
 // Finish the landing underside and the rectangle inside the three runs.
 // The upper deck stops at the balustrade; only the high ceiling spans it.
 const d=Z-z-w*.5;
 g.b((x+X)/2,Z-d/2,upperTop,X-x-w,.223,d,'ceiling');
 g.b((x+X)/2,z,.046,X-x+w,firstY-.046,w,'nightStone');
 g.b(X,Z-d/2,.049,w,firstY-.049,d,'nightStone');
 for(const [i,[u,v,y,a]] of [[x-w/2+.158,39.578,3.616,Q],[162.978,z-w/2+.148,3.703,0],
   [164.356,z-w/2+.163,4.172,0],[166.224,z-w/2+.163,4.711,0],[168.261,z-w/2+.163,5.118,0],
   [170.561,37.511,5.717,-Q],[170.561,39.288,6.591,-Q],[170.561,41.074,6.982,-Q]].entries()){
   const f=g.at(u,v,y,a);
   f.b(0,-.017,0,1.219,1.078,.081,'milk');
   f.sign('history'+i%4,0,.041,.043,1.124,.995);
   f.b(-.02,-.097,1.379,1.283,Math.max(.465,upperTop-y-1.59),.237,'chalk')
 }
 g.b(165.522,z-w/2+.133,6.823,3.489,2.107,.291,'putty');
 g.b(165.523,z-w/2+.290,6.981,3.193,1.819,.057,'mist');
 g.b(165.523,z-w/2+.349,6.972,.092,1.849,.066,'white');
 g.b(165.523,z-w/2+.357,7.653,3.241,.083,.066,'white');
 g.b(161.48,39.331,5.048,.254,.617,2.372,'putty');
 for(const [t,u] of [[x,39.261],[X,39.544],[166.081,37.548]]){
   g.panel(t,u,upperTop,.896,.934,3.416);
   g.light(t,u,4.883,1.37,3.001,.255)
 }
 for(const f of g.level.surfaces){
   if(!f.shaft||!f.step)continue;
   const {step:s,y}=f,r=(s.Y-y)/s.n,len=s.len/s.n;
   const q=g.at(s.x0,s.z0,y,s.a);
   for(const side of pair){
     for(let k=0;k<s.n;k++){
       // Project the stone nosing beyond both the side and the
       // riser, even on the opposite flight across the hall.
       q.b(len*(k+.5)-.016,side*(s.w/2-.063),k*r-.04,len-.008,r+.051,.162,'basin')
     }
   }
 }
 for(const x of [161.45,170.72])g.b(x,35.618,.015,.235,10.312,1.152,'cladding');
 g.b(166.071,35.583,9.978,9.321,.296,1.251,'ceiling');
 // The wide cream return above the first run and the black stone lip
 // of the top floor must not span the walkable side of the well.
 g.b(162.681,41.962,5.001,2.382,.592,.226,'wall');
 g.b(162.681,41.968,5.573,2.382,.149,.268,'basin');
 g.b(166.086,41.964,5.543,4.403,.169,.238,'slate');
 const e=endStair,face=g.at(e.X+.916,47.404,0,-Q);
 face.b(0,0,3.881,3.34,2.896,.102,'putty');
 face.b(0,.058,4.038,3.091,2.546,.137,'tint');
 for(const s of [-1,0,1])face.b(s*1.509,.135,4.018,.069,2.592,.13,'white');
 face.b(0,.161,5.79,3.141,.062,.121,'milk');
 // The end return has a deep lintel at the upper opening, and a
 // modest bulkhead over the landing. The exit blade faces the hall.
 const u=g.at(e.x,e.Z,upperY,-Q);
 u.b(0,-.146,2.713,2.381,1.792,.532,'wall');
 u.b(0,-.175,2.677,2.358,.052,.561,'lead');
 for(const s of pair){
   u.b(s*1.064,.026,0,.129,2.691,.208,'putty');
   u.b(s*1.063,.026,0,.143,.177,.219,'jet')
 }
 u.b(0,.159,2.711,.527,.213,.071,'lead');
 u.sign('exit',0,.201,2.717,.506,.192);
 u.b(0,-2.927,2.946,2.272,1.412,5.312,'putty');
 u.b(0,-2.718,2.903,2.219,.065,.278,'stone');
 g.b(e.x+2.71,e.z,7.701,5.471,2.396,e.w+.025,'putty');
 g.b(205.619,47.398,8.652,2.113,1.517,4.316,'wall');
 g.panel(203.464,e.z,7.702,.522,.512,1.732);
 g.light(203.878,e.z,4.121,.612,1.687,.21);
 g.b(e.x-.019,e.z,upperY-.042,.187,.184,e.w-.011,'jet');
 // Black skirting along the flight, with a cap on the low dividing wall.
 g.b((e.x+e.X-1.062)/2,47.394,upperY+.346,e.X-1.047-e.x,.061,.143,'lead');
 g.b(200.985,48.496,3.944,.447,1.323,2.212,'putty');
}
function porch(root){
 const f=root.at(145.806,51.989);
 for(const s of pair){
   for(const [w,d,h,y,c] of [[8.052,7.806,.193,4.684,'stone'],[7.681,7.455,.127,4.747,'putty']]){
     band(f,0,4.703*s,y,w,d,.192,h,.237,c)
   }
   f.part('porchLamp',0,4.703*s,4.869);
   f.light(0,4.703*s,4.173,.667,3.982,.525);
   for(let i=-3;i<=3;i++)f.spot(5.063*s,i*3.053,4.87,.059,'glow',.142,1.6);
   f.b(0,10.61*s,.886,12.302,.023,.245,'basin');
   f.b(5.597*s,0,.886,.173,.024,21.093,'basin')
 }
 f.b(-.154,.003,4.52,12.124,.372,.475,'dove');
 f.b(5.99,.011,3.861,.611,1.045,22.756,'bronze');
 f.b(5.992,.036,3.842,.614,.03,22.754,'brassy')
}
export function hallInterior(root){
 porch(root);stairwell(root);
 const f=root.at(161.49,51.982);
 for(const s of pair){
   const y=firstTop;
   for(const v of [4.92,8.635]){
     f.b(0,s*v,y-.257,17.916,.291,.286,'cream');
     f.b(0,s*v-.156*s,y-.176,17.714,.141,.178,'glow');
     for(let i=-3;i<=3;i++)f.light(2.32*i,s*v,y-.175,1.34,2.527,.903)
   }
   f.b(s*8.253,.107,y-.159,.442,.178,19.303,'dove');
   f.b(s*8.028,.108,y-.122,.107,.108,19.183,'amber');
   for(const u of [-6.059,-3,0,3,6.059]){
     f.spot(u,s*2.483,y,.078,'glow',.537,2.287);
     f.b(u,s*7.003,y-.281,2.396,.123,1.693,'slate');
     f.b(u,s*7.003,y-.163,2.431,.179,1.782,'putty');
     f.b(u,s*7.874,y-.186,2.487,.041,.073,'glow')
   }
 }
 for(const x of [170.318,169.852]){
   root.b(x,47.405,firstY-.023,.119,.034,4.373,'basin')
 }
 root.b(163.844,63.212,firstY,4.967,.521,.249,'basin');
 for(let i=0;i<6;i++){
   const x=173.258+4.979*i;
   root.spot(x,47.392,4.533,.091,'day',.92,2.433);
   root.b(x+2.189,47.405,4.267,.377,.304,4.427,'cold');
   for(const s of pair)root.b(x,47.405+1.651*s,4.322,4.931,.229,.287,'putty')
 }
 root.sign('way',195.331,41.861,firstY+.388,.448,.156,Q);
 root.sign('way',199.469,49.477,firstY+.381,.496,.149,P);
 root.panel(198.128,41.695,4.52,.486,.521,2.864);
 root.spot(198.003,36.722,4.317,.081,'day',.758,2.399);
 for(const u of [196.338,199.78])root.spot(u,33.988,4.14,.096,'glow',.432,2.063)
}
export function upperInterior(g){
 const H=upperTop;
 for(let i=0;i<7;i++)for(let k=0;k<6;k++){
   const x=147.45+3.455*i,z=42.907+3.776*k;
   if((x-154.206)**2+(z-55.326)**2<4.062)continue;
   g.spot(x,z,H,.078,'day',.897,2.873);
   if((i+k)%4===1){
     g.b(x-.803,z,H-.073,.594,.081,.599,'putty');
     for(let m=-3;m<=3;m++)g.b(x-.802,z+m*.071,H-.081,.498,.015,.032,'lead')
   }
 }
 // Two concentric swept cornices follow the oak area from the stone
 // promenade. A3's view back shows a lit cove on the opposite wall.
 const path=[[170.764,41.931],[171.572,43.758],[172.706,44.731],[174.235,45.286],
   [176.071,45.612],[193.017,45.612],[194.483,45.394],[195.692,44.709],[196.233,43.773],[196.41,42.212]];
 g.solid([...path,[196.411,35.062],[170.764,35.062]],H-.398,.427,'soft');
 for(let j=1;j<path.length;j++){
   const [x,z]=path[j-1],[u,v]=path[j];
   g.along(x,z,u,v,H-.443,.311,.091,'white');
   g.along(x,z,u,v,H-.132,.093,.148,'day')
 }
 for(const [x,z] of [[183.644,36.29],[187.913,36.281],[193.166,36.282],[175.117,36.278]]){
   g.post(x,z,H-.517,.21,.122,'stone');
   g.post(x,z,H-.53,.167,.032,'day')
 }
 for(let i=0;i<10;i++){
   const x=172.259+3.351*i;
   for(const z of [47.222,50.534])g.spot(x,z,H,.082,'day',1.058,2.435);
   if(x<196)for(const z of [38.554,42.737])g.spot(x,z,H-.401,.089,'glow',.86,2.667);
   if(i%3===0)g.b(x,49.04,H-.053,.674,.07,.689,'1:636668');
   g.light(x,51.597,H-.171,.729,2.222,.419)
 }
 // A3: two upright extinguishers beside the shallow display recess.
 for(const x of [200.699,200.97]){
   const f=g.at(x,52.247,upperY);
   f.post(0,0,.032,.115,.422,'1:992f26',16);
   f.ball(0,0,.463,.228,.156,.227,'1:aa372b');
   f.post(0,0,.529,.04,.073,'lead',8);
   f.rod(-.016,0,.591,.121,0,.636,.016,'ink')
 }
 g.b(188.339,51.612,H-.27,34.423,.284,.373,'wall');
 g.b(188.339,51.857,H-.203,34.132,.164,.253,'day');
 g.b(204.813,45.636,H-.26,.354,.276,12.482,'wall');
 g.b(205.059,45.634,H-.207,.196,.143,12.334,'day');
 g.b(183.561,45.696,upperY-.01,25.638,.022,.078,'brass');
 g.b(196.384,40.474,upperY-.011,.055,.025,10.426,'brass');
 for(let i=0;i<3;i++)g.post(172.813+3.598*i,40.912,upperY+.015,.041,1.125,'silver',10);
 g.sign('way',199.812,52.374,upperY+.389,.448,.154,P);
 g.b(200.862,48.405,upperY+.036,.037,2.993,.021,'putty');
 g.light(202.636,42.023,H-.121,1.754,3.315,.268)
}
