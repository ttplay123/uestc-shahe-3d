import {L,sides,wet} from './library-furniture.js';
import {walls,wcDoor,fireScreen} from './library-walls.js';
import {wcPanels} from './library-plan.js';
import {H,PI,trim,chrome,milk,curtain,lamp,split} from './library-kit.js';

const tile='#9a938d',jamb='#cac4b8',shade='#6c665e',black='#3f4343';
function rear(k,x,start,end,type){
 const {box,label,side:s,n}=k;
 const w=end-start,d=L.end;
 for(const a of sides){
   const edge=(x+a*w*.5)*s;
   box(edge,d,1.207,.081,.239,2.433,jamb,'metal');
   box(edge,d+.095,1.198,.032,.058,2.358,black)
 }
 box(x*s,d,2.433,w+.15,.285,.131,jamb,'metal');
 box(x*s,d,3.227,w+.065,.156,1.521,'#deded8','skin');
 const male=type==='男';
 if(n>2||!male){
   box(x*s,d-.02,1.199,w-.091,.136,2.39,'#d1cbc1','wood');
   box((x+.426)*s,d+.073,1.104,.16,.064,.038,black,'metal')
 }
 // V11 has a clear women's doorway on the right. The other filmed
 // entrances have the full indigo curtain with the pink pictogram.
 if(!male&&n<=2&&!(n===2&&s===1)){
   box(x*s,d+.117,1.314,w-.074,.062,2.037,'#333e68','drape');
   label(x*s,d+.156,1.34,w-.136,1.998,PI,'女洗手间','#303965','#f1a8bb',"Women's room",'wc');
   box(x*s,d+.167,1.147,.009,.014,1.687,'#171d32')
 }else if(male&&n<=2){
   const corner=(x+.508)*s;
   // The men's curtain is tied at the side. It never fills the door opening.
   box(x*s,d+.082,2.276,w-.053,.067,.22,'#33426c','drape');
   for(const i of [-2,-1,0,1,2]){
     const a=(x+.22*i)*s,c='#394873';
     k.beam(a,d+.09,2.26,corner,d+.087,1.62,.057,c,'drape',1);
     k.beam(corner,d+.087,1.62,(x+.454+.038*i)*s,d+.094,1.168,.033,c,'drape',1)
   }
   box(corner,d+.123,1.603,.157,.092,.074,'#99abc0','mat');
   box(x*s,d-.024,.012,w-.076,.281,.024,black,'stone')
 }
 label((x-1.021)*s,d+.094,1.77,.399,.229,PI,male?'男卫':'女卫',male?'#2d506e':'#9a4c5d','#faf9ec',male?'MEN':'WOMEN')
}
export function amenities(k){
 const {n,side:s,box,part,shade:ao,label}=k;
 for(const w of walls[n]){
   if(w.kind!=='stone'||Math.sign(w.x)!==s)continue;
   const f=k.face(w.x,w.d,w.X,w.D);
   f.q(f.w/2,0,1.927,f.w,w.t,4.14,'#dadbd9','skin');
   f.q(f.w/2,0,.065,f.w,w.t+.056,.126,'#777b7a','stone')
 }
 rear(k,23.22,22.57,23.87,'女');
 rear(k,(wcDoor[0]+wcDoor[1])/2,wcDoor[0],wcDoor[1],'男');
 part('water',25.537*s,42.762,0,PI);
 part('pail',24.497*s,42.789,0,0,1.12);
 part('extinguisher',30.308*s,42.655);
 box(29.747*s,42.607,.265,.41,.294,.511,'#323838','metal');
 box(29.747*s,42.613,.526,.377,.252,.021,'#171918');
 box(29.747*s,42.61,.514,.429,.312,.035,'#484e50','metal');
 label(25.548*s,43.026,1.639,.641,.087,PI,'饮用水','#376667','#e5eadf');
 label(25.564*s,42.521,1.99,.383,.273,PI,'小心烫伤','#f4f0d9','#954e39','HOT WATER');
 for(const x of [22.12,30.029]){
   box(x*s,42.529,1.381,.138,.083,.154,'#a32d27');
   box(x*s,42.579,1.39,.067,.03,.066,chrome,'metal')
 }
 for(const x of [24.497,25.537,29.81])ao(x*s,42.799,x>25&&x<26?1.43:.572,.858);
}
export function washroom(k){
 const {n,side:s,box,beam,part,label,shade:ao,cylinder,kinetic}=k;
 const x0=wet.x,dx=wet.row;
 // Marble return and short screen immediately inside the doorway.
 box(s*(x0+.106),39.789,1.44,.071,5.216,2.88,tile,'tile');
 box(29.27*s,37.21,1.44,5.28,.092,2.88,tile,'tile');
 box(31.843*s,39.743,.535,.068,5.239,1.066,tile,'tile');
 box(31.82*s,39.743,2.978,.117,5.265,.385,tile,'tile');
 for(const [a,b] of [[26.63,wcDoor[0]],[wcDoor[1],31.875]])box(s*(a+b)/2,42.308,1.433,b-a,.068,2.866,tile,'tile');
 box(s*29.294,39.755,2.759,5.396,5.288,.077,'#e9e8e1','strip');
 const [xx,f,w,b]=fireScreen;
 box(s*xx,f,1.36,w,b,2.72,tile,'tile');
 box(s*xx,f,.1,w+.024,b+.022,.188,'#7e7771','tile');
 for(const [a,d] of [[27.618,38.762],[28.161,40.554],[30.733,40.124],[30.188,38.219]]){
   lamp(k,a*s,d,2.715,.63,.238)
 }
 for(const t of [27.576,30.788]){
   cylinder(s*t,39.434,2.7,.169,.169,.036,'#d2d0cb');
   cylinder(s*t,39.434,2.676,.119,.119,.022,'#fffbe5','lamp')
 }
 // Open bowl, a real drain and a continuous porcelain rim in the long white vanity.
 const sx=28.018*s;
 for(const j of sides){
   box((28.018+.548*j)*s,37.659,.717,.266,.714,.211,'#eeefe9','tile');
   box(sx,37.663+j*.297,.718,.849,.137,.211,'#f0f1ea','tile');
 }
 part('vanity',sx,37.667,0,0,1.043,1,.99);
 part('faucet',sx,37.411,.829);
 box(sx,37.31,.86,1.36,.061,.107,milk,'tile');
 box(sx,37.283,1.549,1.468,.061,1.21,'#545b5a','metal');
 box(sx,37.325,1.551,1.407,.025,1.152,'#b4c1c2','mirror');
 box(sx,37.469,.259,.528,.169,.213,'#d0d4d3','metal');
 box(sx,37.571,.259,.342,.04,.111,black,'metal');
 for(const i of sides)beam(sx+.243*i,37.411,.268,sx+.243*i,37.405,.616,.014,chrome);
 cylinder(sx+.469*s,37.573,.926,.055,.055,.201,'#91ab5b');
 box(sx+.458*s,37.574,1.033,.101,.039,.031,milk);
 // Left of the basin when looking towards the rear of the room.
 for(let i=0;i<2;i++){
   box((28.772+.03*i)*s,37.447+.346*i,1.381,.226,.225,.344,i?'#f2f2ec':'#dddedd','tile');
   box((28.772+.03*i)*s,37.572+.346*i,1.4,.123,.031,.055,black);
   box((28.772+.03*i)*s,37.56+.346*i,1.176,.107,.023,.083,'#eeeee9')
 }
 part('pail',s*28.555,37.833,0,0,.921);
 cylinder(28.555*s,37.833,.123,.169,.169,.237,'#454996');
 cylinder(28.555*s,37.833,.263,.177,.177,.067,'#262a2c');
 // Small mop sink, yellow handles and wall tap.
 box(s*27.002,37.612,.182,.487,.539,.344,'#e6e5dc','tile');
 box(s*27.002,37.612,.359,.37,.421,.02,'#727d79');
 beam(26.957*s,37.31,.665,26.957*s,37.466,.665,.024,chrome);
 for(const i of [-1,1]){
   beam(s*(27+.067*i),37.597,.311,s*(26.917+.101*i),37.389,1.558,.014,'#dfb22e');
   box(27*s,37.593,.371,.278,.09,.06,black)
 }
 ao(27.784*s,37.662,2.296,1.134);
 part('signCone',27.22*s,40.964,0,.754,.693);
 // Squat stalls stand one step above the tiled floor. A pair of
 // folding leaves is animated by the same hinges as the collision model.
 box(s*(dx+wet.pitch*1.5),38.048,.068,3*wet.pitch+.075,2.044,.137,'#b7b4a8','tile');
 box(s*(dx+wet.pitch*1.5),39.045,.069,3*wet.pitch+.083,.041,.134,'#7d7d77','stone');
 for(let i=0;i<=3;i++){
   const x=(dx+i*wet.pitch)*s;
   box(x,38.081,1.157,.061,1.701,2.047,jamb,'wood');
   box(x,wet.front,1.136,.128,.114,2.001,'#d0c8bc','wood');
   box(x,wet.front,2.177,.126,.142,.061,trim,'metal');
   if(i===3)continue;
   part('squat',x+.529*s,38.029,.137,.0);
   const id=(s<0?0:3)+i;
   // kinematic id maps to wcPanels[n][side][i] in both render paths.
   const door=wcPanels[n][s>0?1:0][i];
   for(let j=0;j<2;j++)kinetic('stall',2*id+j,s*(door.z+door.length*(j+.5)/2),wet.front,1.187,door.length/2-.007,.046,1.928,'#d4cdc0','wood');
   for(const y of [.478,1.878])box(x+.071*s,wet.front+.048,y,.072,.044,.118,'#636669','metal');
   kinetic('knob',id,x+s*.869,wet.front+.043,1.19,.062,.078,.072,'#515758','metal')
 }
 box(s*(dx+wet.pitch*1.5),wet.front,2.165,3*wet.pitch+.099,.071,.066,'#707675','metal');
 for(let i=0;i<3;i++){
   const u=(29.85+i*.811)*s,v=(29.441+i*.811)*s;
   part('urinal',u,42.267);
   box(v,41.972,.875,.047,.581,1.381,'#c4b69d','wood');
   // Rounded upper front on the woodgrain privacy screens.
   box(v,41.67,.787,.048,.175,1.202,'#c4b69d','wood');
   beam(v-.023,41.733,1.401,v+.023,41.733,1.401,.155,'#c4b69d','wood');
   for(const h of [.464,1.384])box(v,42.219,h,.092,.076,.088,chrome,'metal')
 }
}
