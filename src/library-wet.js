import {L,sides,wet} from './library-furniture.js';
import {walls,wcDoor} from './library-walls.js';
import {wcPanels} from './library-plan.js';
import {H,PI,chrome,milk,lamp,split} from './library-kit.js';

const tile='#a3a2a0',jamb='#cac4b8',black='#3f4343';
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
   f.q(f.w/2,0,.065,f.w-.024,w.t+.056,.126,'#777b7a','stone')
 }
 rear(k,23.22,22.57,23.87,'女');
 rear(k,(wcDoor[0]+wcDoor[1])/2,wcDoor[0],wcDoor[1],'男');
 part('water',25.537*s,42.762,0,PI);
 part('pail',24.497*s,42.789,0,0,1.12);
 part('extinguisher',(n===1?24.107:30.193)*s,42.659);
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
function sink(k){
 const {side:s,n,part,shade,beam,cylinder}=k;
 const {x,sink:d,mirror:m}=wet;
 const turn=-s*H;
 const box=(u,...rest)=>k.box(u*s,...rest);
 // P36–37. Tap and mirror on the inner wall, with the cleaning basin
 // at the corridor end. The paper holders sit on the tiled return.
 const a=x+.211;
 box(m-.061,d,1.554,.058,1.146,1.183,'#424949','metal');
 box(m-.021,d,1.551,.021,1.083,1.131,'#b4c1c2','mirror');
 for(const j of sides){
   box(a+.292,d+j*.481,.71,.611,.189,.218,'#f0f0ec');
   box(a+.292+j*.261,d,.71,.101,.767,.218,'#f0f0ec')
 }
 part('vanity',s*(a+.301),d,.012,turn,.934,.826,1);
 part('faucet',s*(a+.098),d,.826,turn);
 box(a,d,.854,.047,1.152,.094,milk);
 box(a+.119,d,.263,.193,.41,.237,'#e1e2da','metal');
 box(a+.219,d,.258,.021,.291,.114,black,'metal');
 for(const j of sides)beam(s*(a+.121),d+.196*j,.113,s*(a+.121),d+.196*j,.561,.012,chrome);
 cylinder(s*(a+.266),d+.396,.908,.046,.049,.178,'#a2c663');
 box(a+.259,d+.396,1.005,.034,.078,.027,milk);
 box(27.082,40.571,1.348,.145,.175,.186,'#edede9');
 // Round dispenser on the return wall. V04 shows an ivory case, P36
 // and V10 a dark lid. A single sheet hangs below the slot.
 const paper=s*27.446;
 beam(paper,40.475,1.318,paper,40.578,1.318,.139,n===1?'#d4d1bd':'#babbbc');
 beam(paper,40.578,1.318,paper,40.665,1.318,.143,n===1?'#efe8ce':'#353538');
 beam(paper,40.665,1.318,paper,40.674,1.318,.037,n===1?'#958e79':'#ecece2');
 box(27.446,40.556,1.134,.119,.014,.138,'#f4f4e8','paper',0,.145);
 box(27.446,40.617,1.194,.143,.068,.024,n===1?'#b9b39e':'#48494b');
 // Supply and drain lines visible below the wall-mounted basin.
 beam((a+.264)*s,d,.637,(a+.264)*s,d,.493,.025,milk);
 beam((a+.264)*s,d,.493,(a+.026)*s,d,.493,.025,milk);
 beam((a+.153)*s,d+.157*s,.345,(a+.087)*s,d+.261*s,.585,.009,black);
 box(27.713,40.504,1.33,.087,.035,.089,milk);
 cylinder(27.284*s,40.698,.137,.139,.166,.27,'#414b94');
 cylinder(27.284*s,40.698,.28,.172,.174,.056,'#242827');
 cylinder(27.284*s,40.698,.312,.15,.15,.014,'#161918');
 // Pedestal mop sink, ceramic rim, two handles, tap and blue pail.
 const y=41.973;
 box(26.951,y,.154,.311,.289,.31,'#dddfd9');
 box(26.987,y,.365,.493,.449,.161,'#f0f0ec');
 box(26.987,y,.449,.378,.388,.016,'#777c78');
 beam(26.698*s,y,.609,26.958*s,y,.609,.017,chrome);
 beam(26.958*s,y,.612,26.958*s,y,.557,.017,chrome);
 for(const i of sides){
   beam(27.054*s,y+.071*i,.505,26.787*s,y-.159*i,1.679,.015,i>0?'#e4b425':'#d9cc8f');
   box(27.061,y+.079*i,.489,.221,.12,.065,i>0?'#59564f':'#393b3a')
 }
 shade(27.013*s,41.362,1.387,1.937)
}
function endLight(k){
 const {side:s,box,n}=k;
 // The frosted transom seen along the stall aisle ends at a tiled jamb.
 // Keep an opaque backing so that neither stacks nor daylight leak through.
 const a=28.739,b=wet.back+.065,m=(a+b)*s/2;
 box(m,37.26,1.766,b-a,.088,1.602,n===1?'#606f78':'#748b9a','frost');
 for(const z of [.987,2.549])box(m,37.342,z,b-a+.066,.113,.056,milk,'metal');
 for(const j of [0,1,2,3])box((a+(b-a)*j/3)*s,37.327,1.768,.047,.109,1.517,milk,'metal');
 box((a-.153)*s,37.363,1.373,.294,.354,2.746,tile,'tile');
 box(m,37.36,.949,b-a+.073,.197,.043,milk,'stone');
 if(n===1)split(a,b,14,u=>box(s*u,37.309,1.77,.022,.024,1.48,'#969d9d','metal'))
}
function urinals(k){
 const {box,part,side:s,beam}=k;
 const {back,ends,screen}=wet;
 const mid=(screen+L.bath)/2;
 // A continuous service wall behind the three bowls. Standing in the
 // entrance, one sees only the tiled reverse of this wall and the return.
 box(s*(back+.316),mid,1.38,.609,screen-L.bath,2.76,tile,'tile');
 box(s*(back-.031),mid,.729,.091,screen-L.bath,1.459,'#918d89','tile');
 box(s*(back-.046),mid,1.46,.132,screen-L.bath,.031,chrome,'metal');
 for(const v of ends){
   part('urinal',s*(back-.071),v-.462,0,-s*H);
   const a=s*(back-.587);
   box(s*(back-.345),v,.884,.558,.048,1.344,'#bcad96','wood');
   box(s*(back-.633),v,.817,.166,.049,1.205,'#bcad96','wood');
   beam(a,v-.024,1.412,a,v+.024,1.412,.144,'#bcad96','wood');
   for(const z of [.471,1.385])box(s*(back-.118),v,z,.096,.095,.074,chrome,'metal')
 }
 for(const v of [37.484,39.419]){
   box(30.74*s,v,.006,.137,.139,.013,'#525753','metal');
   for(let i=-2;i<=2;i++)box(30.74*s,v+i*.022,.014,.129,.012,.006,chrome,'metal')
 }
}
function cubicles(k){
 const {box,part,kinetic,n,side:s}=k;
 const {row,pitch,front,rise,step,x}=wet;
 const mid=row+1.5*pitch;
 box(s*(x+step)*.5,mid,rise/2,step-x-.018,3*pitch+.043,rise,'#b4afa6','tile');
 box(s*step,mid,rise*.47,.041,3*pitch+.027,rise*.94,'#8d8782','stone');
 for(let i=0;i<3;i++){
   const d=row+i*pitch;
   box(s*(front+x)*.5,d,1.226,front-x-.033,.055,2.158,jamb,'wood');
   box(front*s,d,1.219,.071,.13,2.129,'#c8c0b4','wood');
   part('squat',s*(x+.931),d+.508,rise,-s*H);
   const id=(s<0?0:3)+i,door=wcPanels[n][+(s>0)][i];
   kinetic('stall',id,s*front,door.center,1.224,door.length,.047,2.082,'#d1c7b9','wood',H);
   // Dark, recessed stops close the latch and hinge gaps without
   // protruding into the public aisle or splitting a leaf in half.
   for(const v of [door.z-.007,door.z+door.length+.014])
     box(s*(front-.029),v,1.221,.02,.039,2.093,'#736f67','metal');
   for(const y of [.38,1.214,2.113])box(s*(front+.036),door.z,y,.041,.079,.098,'#6b6a67','metal');
   kinetic('knob',id,s*(front+.043),door.z+door.length-.063,1.19,.079,.082,.079,'#737573','metal',H)
 }
 // Close the latch-side reveal at the end of the raised row as well.
 box(s*front,mid+pitch*1.5-.037,1.219,.071,.111,2.129,'#c8c0b4','wood');
 box(s*front,mid,2.304,.079,3*pitch+.052,.068,'#707675','metal')
}
export function washroom(k){
 const {side:s,box,part,label}=k;
 // V04 57–64s enters from B, looking right to the basin. V10 35–42s
 // enters A and pans left. The screen, jambs and end wall meet throughout.
 const {x,outer,screen,corner}=wet;
 const wall=(a,b,d,t)=>box((a+b)*s/2,d,1.378,b-a,t,2.756,tile,'tile');
 box(s*(x+.103),39.739,1.378,.085,5.275,2.756,tile,'tile');
 wall(x,outer,37.197,.089);
 for(const [a,b] of [[x,wcDoor[0]],[wcDoor[1],outer+.042]])wall(a,b,42.315,.074);
 box(s*(x+outer)/2,39.755,2.77,outer-x+.14,5.312,.084,'#eeeee9','strip');
 // Full-height return against the outer wall, with a door held open
 // against the outer reveal and a cleaning sign just inside the corner.
 wall(corner,outer+.053,screen,.184);
 box(s*outer,(screen+L.end)/2,1.378,.121,L.end-screen,2.756,tile,'tile');
 box((wcDoor[1]-.087)*s,41.77,1.127,.048,1.091,2.22,'#d4cdc1','wood');
 box((wcDoor[1]-.144)*s,41.381,1.071,.106,.049,.049,chrome,'metal');
 box((wcDoor[1]-.201)*s,41.421,1.071,.029,.146,.032,chrome,'metal');
 part('signCone',30.026*s,40.849,0,PI-.13*s,.937);
 label(30.026*s,41.019,.314,.217,.193,PI,'清扫保洁','#fed330','#3d3221','CLEANING','sign',.321);
 wall(x,wet.step,wet.row+3*wet.pitch+.087,.174);
 for(const [a,d] of [[27.713,41.351],[30.761,41.398],[29.591,39.464],[29.607,37.966]]){
   lamp(k,a*s,d,2.73,.543,.483)
 }
 sink(k);
 cubicles(k);
 endLight(k);
 urinals(k)
}
