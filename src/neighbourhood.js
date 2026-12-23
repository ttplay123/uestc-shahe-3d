import {basis,data} from './places.js';

export function serviceFronts({plane,label,posts,lobby,glowing,hitBox}){
 const shop=data.edits.services.find(s=>s.id==='L12');
 campusShop(shop,{f:plane(shop.center,shop.az),p:basis(shop.center,shop.az),label,glowing,hitBox,lobby});
 const {center,az,width:w,depth:d}=data.edits.grill;
 const f=plane(center,az);
 hitBox('A14',center,az,w,1.15,d,.575);
 for(const s of [-1,1]){
   for(const v of [-.285,.285]){
     f(s*.94,v,.405,.067,.84,.069,'#353c3c');
     f(s*.94,v,.078,.119,.145,.135,'#252d2d')
   }
   f(0,s*.335,.81,w,.32,.091,'#5c6464');
   for(let j=-9;j<=9;j++)f(j*.104,s*.389,.81,.047,.068,.013,'#232929');
   f(s*1.1,0,.82,.065,.34,d,'#656f6c')
 }
 f(0,0,.29,2.11,.062,.65,'#717877');
 f(0,0,.87,w-.08,.1,.59,'#312e2a');
 for(let i=-10;i<=10;i++){
   const x=i*.094;
   f(x,0,.955,.021,.031,.72,'#b5b6ab');
   f(x,.08,.997,.021,.027,.84,'#bd975e');
   for(let j=0;j<5;j++){
     const col=['#9a4930','#d18546','#c0643c','#bd6a39','#874936'][(i+3*j+10)%5];
     f(x,-.19+.095*j,1.023,.067,.077,.082,col)
   }
 }
 f(0,-.43,1.12,w,.48,.07,'#737e7d');
 for(let j=0;j<9;j++)f(-.93+j*.23,-.44,1.13,.033,.44,.11,'#929f9f');
 for(const u of [-1.05,1.05])f(u,-.43,1.67,.061,1.32,.061,'#787870');
 f(0,-.19,2.26,w+.15,.19,.81,'#858e89');
 f(0,-.25,2.43,w-.26,.17,.58,'#adb4ac');
 f(-.64,-.31,2.637,.37,.34,.38,'#6e7775')
}

// Cream tile, raised gold characters and the deep glass door at the
// corner. The illustrated window alongside belongs to the supermarket.
function campusShop({id,az,width:w},{f,p,label,glowing,hitBox,lobby}){
 const tile='#f0ece0',gold='#cc942d',dark='#453629';
 hitBox(id,p(0,.27),az,w,3.83,.86,1.93);
 f(0,.129,1.963,w,3.917,.286,tile);
 f(0,.331,.069,w,.137,.819,'#b7afa3');
 f(0,.337,1.453,2.452,2.673,.153,'#39352e');
 f(0,.375,3.976,w+.014,.154,.802,'#e7e3d7');
 f(0,.302,3.849,w,.064,.655,'#ccbda3');
 for(const s of [-1,1]){
   f(s*1.279,.535,1.433,.203,2.711,.55,'#fbf5df');
   f(s*1.19,.77,1.431,.036,2.684,.066,gold);
   f(s*.583,.424,1.442,1.113,2.599,.063,'#3c3933',lobby);
   f(s*.12,.597,1.397,.044,1.122,.046,gold);
   for(const y of [.853,1.941])f(s*.12,.502,y,.041,.048,.206,gold);
   f(s*.563,.479,.155,1.17,.044,.078,'#bc9d58');
   f(s*2.272,.294,.257,1.749,.241,.061,'#e6dccb');
   f(s*3.198,.371,1.964,.143,3.768,.358,tile)
 }
 f(-2.39,.31,1.768,.843,1.239,.124,'#8b8174');
 f(-2.39,.381,1.768,.731,1.137,.039,'#454749');
 f(-2.39,.42,1.115,.928,.068,.311,'#b7aea7');
 f(0,.504,2.82,2.768,.149,.603,tile);
 f(0,.599,2.725,1.823,.042,.133,'#ffedc9',glowing);
 label('校园文创',p(0,.302),az,2.601,.553,3.443,'#895919',null,'sans',id);
 label('校园文创',p(0,.371),az,2.57,.536,3.47,'#f0b234',null,'sans',id);
 for(let i=0;i<4;i++)f((i-1.5)*.611,.311,3.026,.173,.109,.061,dark)
}
