import {xin} from './places.js';
import {gui,alongGui,buffet,buffetPier,buffetRuns,endStalls,bakery as pastry} from './gui.js';

const ink='#26333b',stone='#d1d3c9',white='#eceeed',steel='#9aa7aa',red='#9a3435',yellow='#e5ab40';
const pair=[-1,1];
const palette=['#eaad49','#b56323','#d5ad74','#e5c489','#a24e34','#87a857','#dfde93'];
// Each counter local frame looks back into the room. Positive v is towards
// the diner. Fittings are part of the interior batch and stay lit after dark.
export function serving(kit){
 const {draw,sign,inside,low,mirrors,rod,wood}=kit;
 const y=gui.level;
 const face=(x,t,a=0)=>xin.frame(alongGui(t,x),gui.axis+a);
 const surface=f=>{
   const q=draw(f);
   return (x,z,b,w,d,l,c,mat=inside)=>q(x,z,y+b,w,d,l,c,mat)
 };
 function register(f,x,z){
   const q=surface(f);
   q(x,z,1,.21,.092,.24,ink);q(x,z,1.2,.055,.39,.062,ink);
   q(x,z,1.35,.33,.275,.082,ink);q(x,z+.046,1.35,.271,.211,.024,'#3c7284');
   q(x,z+.066,1.403,.206,.03,.01,'#cee2e7')
 }
 // The green self-service counter is one continuous run. The open end
 // nearer the street has the exit plaque, the receding end the entry plaque.
 // All detail is behind the front lip of the collision footprint.
 function selfService(f,width,key){
   const q=surface(f),bend=key==='greenMeal',h=width/2;
   q(0,-.632,1.428,width-.084,2.72,.105,'#233035');
   q(0,-.161,1.906,width-.27,.257,.888,'#333f41');
   q(0,.006,.454,width-.079,.908,1.078,'#ebece4');
   q(0,.516,.079,width-.086,.158,.094,'#696f75');
   q(0,.069,.944,width-.06,.086,1.144,'#222527');
   for(const s of pair){
     q(s*(h-.122),-.034,1.795,.244,3.61,1.286,'#d6d9d4');
     q(s*(h-.122),.614,1.34,.24,.014,.017,steel)
   }
   for(let i=1;i<7;i++)q((i/7-.5)*(width-.55),.551,.503,.013,.803,.02,'#c2c9c6');
   q(0,.276,2.578,width-.019,1.101,.695,'#d4dccd');
   q(0,.051,3.36,width-.02,.49,1.154,'#dadcd5');
   sign(f,0,.635,y+2.581,width-.31,.974,key,true);
   const labelX=(bend?1:-1)*(h-1.28);
   q(labelX,.537,1.896,.799,.271,.054,'#4b5574');
   sign(f,labelX,.572,y+1.896,.779,.253,bend?'buffetIn':'buffetOut',true);
   if(!bend)for(const z of [1.464,2.474])q(-h+.112,.645,z,.093,.114,.048,'#a1252c');
   // Recessed stainless serving bays, warmer lids in the closed bays.
   for(let i=0;i<3;i++){
     const x=(i-1)*(width-.562)/3,w=(width-.676)/3;
     for(const s of pair){
       q(x+s*(w/2-.043),-.309,1.448,.049,.957,.493,steel);
       q(x+s*(w/2-.058),.289,1.27,.042,.583,.056,'#202930')
     }
     q(x,.073,1.568,w,.045,.525,'#303d3f');
     q(x,.274,1.552,w-.079,.034,.127,'#859396');
     q(x,.291,1.27,w-.123,.513,.018,'#b2c7c4',mirrors);
     if(bend){
       q(x,-.49,1.461,w-.08,.964,.072,'#495458');
       if(!low)for(let j=0;j<13;j++)q(x,-.443,1.022+j*.071,w-.089,.011,.036,'#727a7a')
     }else{
       q(x,-.484,1.315,w-.317,.596,.098,i===1?'#a4ada7':'#647078');
       q(x,-.442,1.639,w-.067,.109,.296,'#bec5c2');
       for(let j=-1;j<=1;j++){
         const u=x+j*w*.269;
         q(u,-.039,1.011,w*.251,.042,.502,steel);
         q(u,-.039,1.034,w*.213,.009,.409,'#646a67')
       }
     }
   }
   for(const [i,at] of (bend?[-.404,-.34,-.259]:[.108,.192,.343,.395]).entries()){
     const u=at*width;
     q(u,.454,1.069,.209,.166,.201,i%2?'#985840':'#9eb65f');
     for(let j=0;j<(low?5:10);j++){
       const a=j*2.4,dx=.157*Math.sin(a),dv=.129*Math.cos(a);
       const z=1.223+.119*Math.cos(j*2.13);
       rod(f,[u,.45,y+1.12],[u+dx,.45+dv,y+z],.027,'#3e6231',.025,inside);
       rod(f,[u+dx,.45+dv,y+z],[u+1.48*dx,.45+1.36*dv,y+z-.071],.073,j%2?'#497137':'#476035',.05,inside)
     }
   }
 }
 function bar(f,width,key){
   const q=surface(f);
   q(0,-.69,1.81,width,3.64,.12,stone);
   q(0,-.62,1.56,width-.12,1.26,.035,'#546068');
   for(const s of pair){
     q(s*(width/2-.073),-.13,1.8,.142,3.61,1.19,'#e6e9e3');
     q(s*width*.261,-.364,1.46,.054,1.303,.049,ink);
     q(s*width*.261,-.21,1.76,width*.413,.064,.47,steel);
     if(!low)for(let j=0;j<4;j++){
       const x=s*(.236+j*(width*.077));
       q(x,-.26,1.875,.172,.165,.136,[red,yellow,white,'#dd813c'][j]);
       q(x,-.26,1.984,.077,.058,.083,ink)
     }
   }
   q(0,.084,.467,width-.123,.935,.981,white);
   q(0,.56,.092,width-.16,.167,.082,'#707676');
   q(0,.186,.939,width-.084,.1,.984,'#34393c');
   q(0,.412,2.519,width-.044,.953,.4,'#afa9a3');
   sign(f,0,.628,y+2.544,width-.147,.807,key,true);
   q(0,.234,3.263,width,.736,.764,white);
   q(0,.297,2.053,width-.08,.074,.163,ink);
   // Short menu lights and black rails above the glass counter cases.
   const spicy=key==='sichuan';
   for(let j=-1;j<=1;j++){
     const x=j*width*.16;
     q(x,.365,1.917,width*.154,.223,.041,spicy?'#c93328':j?'#e4e6cc':'#fdf4df');
     for(const a of [-1,0,1])q(x,.394,1.916+a*.051,width*(.082+.016*a),.015,.025,spicy?'#ffef99':j===0?red:'#ac6a3c')
   }
   for(const s of pair){
     const x=s*width*.205,w=width*.314;
     q(x,.286,1.512,w,.036,.426,ink);
     q(x,.326,1.481,w*.92,.028,.107,'#fffbe0');
     q(x,.482,1.286,w-.019,.405,.011,'#cbdfe1',mirrors);
     for(const side of pair)q(x+side*(w/2-.013),.492,1.255,.025,.496,.037,ink)
   }
   const count=Math.max(3,Math.floor(width/.57)-1);
   for(let j=0;j<count;j++){
     const x=(j-(count-1)/2)*width*.86/count;
     q(x,.19,1.028,width*.78/count,.095,.52,'#b5bdbe');
     q(x,.19,1.081,width*.71/count,.034,.437,palette[(j+key.length)%7])
   }
   register(f,-width*.322,.46)
 }
 // Five individually lit windows along the far wall. The red Sichuan
 // counter is beside the green buffet on the street side.
 let t=buffet.back;
 for(const [key,d] of endStalls){
   bar(face(20.2,t-d/2,Math.PI),d,key);t-=d
 }
 bar(face(3.62,6.49,Math.PI),4.08,'shaguo');
 // Order from the entrance towards the set-meal window at the far corner.
 bar(face(6.73,7.81,Math.PI/2),4.94,'garden');
 bar(face(11.78,7.81,Math.PI/2),5.16,'shu');
 bar(face(16.94,7.81,Math.PI/2),5.16,'steam');
 for(const {f,w,key} of buffetRuns)selfService(f,w,key);
 const {x:cx,t:ct,w:cw,d:cd}=buffetPier,pier=surface(face(cx,ct));
 pier(0,0,1.79,cd,3.59,cw,'#e3e6e2');
 pier(0,0,.078,cd+.012,.156,cw+.012,'#697171');
 for(const h of [1.32,2.56])pier(0,0,h,cd+.007,.012,cw+.007,'#b9c1c1');
 // Red illuminated fascia, wood base, two pastry cases and alternating
 // pendant lamps. Keep a return around the end visible from the entrance.
 const bakery=face(pastry.x,pastry.t,Math.PI/2),b=surface(bakery);
 b(0,-.44,1.75,6.39,3.77,.58,'#d7d5cb');
 b(0,-.057,1.59,5.76,1.62,.094,'#524e4c');
 b(0,.215,2.852,6.26,1.24,.917,'#af2521');
 sign(bakery,0,.686,y+2.864,6.18,1.195,'panda',true);
 b(0,.2,.439,6.13,.852,.849,'#a47a43');
 b(0,.642,.476,6.12,.682,.064,'#ca9e60',wood);
 for(const v of [.091,.847,1.53])b(0,.262,v,6.156,.055,.91,steel);
 for(let j=-3;j<=3;j++)b(j*.996,.675,.773,.044,1.502,.065,steel);
 b(0,.654,1.207,6.04,.617,.024,'#bdd8e3',mirrors);
 for(let j=-2;j<=2;j++){
   const x=j*1.18;
   b(x,.383,2.036,.034,.442,.035,'#494746');
   b(x,.383,1.82,.203,.194,.198,j%2?white:ink);
   b(x,.383,1.723,.196,.037,.18,'#fff3bf')
 }
 for(let i=0;i<16;i++){
   const x=-2.75+i*.362;
   for(let j=0;j<2;j++){
     const z=.992+j*.299;
     b(x,.261,z-.059,.317,.079,.443,white);
     b(x,.261,z+.041,.265,.129,.321,palette[(i+j)%4]);
     if(!low)b(x,.261,z+.112,.185,.033,.196,i%3?white:yellow)
   }
   if(i>=8)b(x,.246,1.648,.192,.185,.17,palette[i%7])
 }
 register(bakery,2.43,.771);
 // Closed service area behind the sign, and a perpendicular end cap.
 const cap=face(-3.16,1.796),end=surface(cap);
 const q=(u,v,h,w,...rest)=>end(u*.721,v,h,w*.721,...rest);
 q(-1.646,-.27,1.762,.366,3.54,.697,'#dbd5ca');
 q(0,-.81,1.721,3.7,3.58,.09,'#575152');
 q(0,-.054,2.883,3.868,1.291,.59,'#aa181e');
 sign(cap,0,.263,y+2.891,2.78,.976,'panda',true);
 q(.027,-.241,.464,3.603,.862,.812,'#bb9255',wood);
 for(const h of [.084,.88,1.196,1.511])q(.061,-.217,h,3.615,.043,.91,steel);
 q(.07,.156,1.209,3.467,.582,.016,'#98b6b7',mirrors);
 for(let j=-2;j<=2;j++)q(.058+j*.858,.189,1.19,.038,.672,.082,steel);
 for(let i=0;i<10;i++){
   const u=-1.4+i*.317;
   for(let j=0;j<2;j++){
     const h=1.005+j*.318;
     q(u,-.071,h,.274,.131,.313,palette[(i+j)%4]);
     if(!low)q(u,-.071,h+.066,.144,.022,.198,'#f9deb3')
   }
   if(i<5)q(u,-.067,1.634,.183,.196,.182,palette[(i+3)%7])
 }
 for(const k of [-1.11,0,1.11]){
   q(k,.018,2.099,.017,.301,.017,ink);
   q(k,.018,1.931,.156,.163,.171,k?ink:white);
   q(k,.018,1.834,.151,.035,.156,'#fff0b8')
 }
 register(cap,.75,.277);
 const left=surface(face(-11.64,pastry.wall,Math.PI/2));
 left(0,-.055,1.78,16.89,3.66,.168,'#ebe9df');
 left(3.49,.062,1.75,8.44,1.76,.09,'#ebe9da');
 for(let j=-2;j<=2;j++)left(3.44+j*1.45,.125,1.79,1.23,1.36,.069,j%2?'#a8bdce':'#d9d4be');
 const reclaim=face(-19.18,4.64),a=surface(reclaim);
 a(-1.777,0,1.785,1.81,3.571,1.783,'#e0e3dd');
 a(0,0,.441,2.62,.871,1.47,'#eacf8f');
 a(0,.055,.934,2.69,.129,1.641,steel);
 a(0,-.42,2.11,2.82,2.842,.371,'#d3dde0');
 sign(reclaim,0,-.21,y+2.773,2.71,.898,'return',true);
 sign(reclaim,0,.748,y+.558,2.57,.607,'return',true);
 for(let i=0;i<6;i++)a(.635,.282,1.025+.044*i,.61,.035,.365,white);
 a(1.02,.261,1.324,.479,.718,.082,'#e4af57');
 const m=face(-2.68,15.41),m1=surface(m);
 for(const i of pair)for(const j of pair)m1(i*.28,j*.23,.354,.038,.703,.038,steel);
 m1(0,0,.725,.688,.051,.553,steel);
 m1(0,0,.925,.584,.361,.455,'#ece9e0');
 m1(-.05,.233,.927,.42,.274,.031,'#252e38');
 m1(.204,.252,.924,.067,.139,.037,steel);
 sign(m,0,-.296,y+1.578,.554,.342,'micro',true)
}
