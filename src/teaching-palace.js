// M1 01:23–01:37, M2 reverse view. Warm octagonal soffits, cool
// porcelain, and a miniature behind glass between the stone flights.
import {P,Q,pair,band,rim} from './teaching-kit.js';
import {mainTop,mainY,wingInfo,spine} from './faculty-plan.js';
import motto from './art/teaching-glyphs.json' with {type:'json'};
import signs from './art/south-letters.json' with {type:'json'};

export function raised(g,kind){
 const greeting=kind==='goldWall';
 const pieces=[];
 if(greeting){
   for(const [i,[width,height,paths]] of signs.slice(5).entries()){
     const path=xy=>{
       const out=[];
       for(let j=0;j<xy.length;j+=2)out.push([(i-3.5)*.625+(i<4?-.208:.208)+(xy[j]-width/2)*.527/height,2.026+(.5-xy[j+1]/height)*.527]);
       return out
     };
     for(const r of paths)pieces.push(r.map(path))
   }
 }else{
   // 880 x 320 perspective-corrected contour of the two rows and seal.
   for(const paths of motto)pieces.push(paths.map(r=>r.map(([x,y])=>[(x-440)*.006946,1.778+(196-y)*.006946])))
 }
 const depth=greeting?.024:.036;
 for(const [outer,...holes] of pieces){
   if(outer.length<3)continue;
   const marked=!greeting&&outer[0][1]<1.427&&outer[0][0]>1.13;
   const tone=marked?'brass':'20:d9b975';
   g.solid(outer,greeting?.009:.558,depth,tone,true,holes).metal=true
 }
}
export function octagon(g,h){
 const stem=.559;
 const shaft=(y,r,h,c)=>g.post(0,0,y,r,h,c,8,P/8);
 shaft(0,stem,h+.02,'cream');
 for(const [y,r,rise,c] of [[0,.622,.132,'basin'],[.132,.602,.434,'slate'],[.566,.61,.056,'basin'],
   [.622,.633,.057,'slate'],[.679,.591,.065,'basin'],[h-.593,.564,.036,'brassy'],
   [h-.316,.579,.076,'milk'],[h-.243,.603,.068,'travertine'],[h-.177,.63,.053,'cream'],[h-.126,.672,.128,'ivory']])shaft(y,r,rise,c)
}
export function modelWall(g){
 g.b(0,0,.004,8.453,3.596,1.022,'ivory');
 g.b(0,.522,.264,7.276,2.84,.039,'ivory');
 rim(g,0,.544,.211,7.414,2.961,.048,'travertine',.053);
 rim(g,0,.558,.182,7.526,3.034,.064,'milk',.046);
 g.b(0,0,3.531,8.534,.147,1.079,'quartz');
 g.b(0,.004,3.655,8.596,.065,1.174,'ivory');
 g.rod(-4.22,.437,3.831,4.22,.437,3.831,.029,'silver');
 for(let i=-3;i<=3;i++)g.post(i*1.249,.437,3.668,.019,.156,'silver',9);
 g.b(0,-.717,3.406,8.398,.843,.21,'0:3b3833');
 raised(g,'motto')
}
export function maquette(g){
 g.b(0,0,.003,5.589,.394,2.44,'putty');
 g.b(0,0,.368,5.878,.287,2.653,'silver');
 g.b(0,0,.655,5.846,.019,2.628,'0:5a7549');
 // Cast buildings and cypress avenue. The frame, corners, and lid
 // have their own surfaces, so the reflections shift as the eye moves.
 const q=g.at(0,0,.678);
 for(const z of [-.58,.19,.92])q.b(0,z,0,5.823,.012,.077,'putty');
 for(const x of [-1.907,-.676,.604,1.691])q.b(x,0,.003,.062,.014,2.447,'dove');
 let seed=1147;
 const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
 for(let i=-4;i<=4;i++){
   const u=i*.598;
   for(let j=-1;j<=1;j++){
     const v=j*.681-.153;
     if(i===0&&j===0){
       q.b(0,v,.015,.432,.115,.119,'white');
       for(const s of pair)q.b(s*.203,v-.071,.015,.077,.125,.285,'ivory');
       q.b(0,v,.131,.184,.039,.153,'dove')
     }else{
       const ht=.042+rnd()*.105;
       q.b(u,v,.015,.269+rnd()*.144,ht,.114+rnd()*.064,i%2?'white':'milk');
       if(i%3)q.b(u+.14,v-.136,.014,.082,ht*.895,.155,'cream');
       q.b(u-.053,v+.223,.015,.202,ht*.537,.068,'putty')
     }
     for(let k=0;k<3;k++){
       const h=.042+.048*rnd();
       q.ball(u+.21+.11*rnd(),v+.27-k*.209,h*.533,.076,h,.076,k===2?'0:314929':'0:3e5e37')
     }
   }
 }
 for(const s of pair){
   g.pane(0,s*1.311,.671,5.831,.226,'clear',s<0?P:0);
   g.pane(s*2.918,0,.671,2.621,.226,'clear',s*Q);
   g.b(0,s*1.312,.887,5.851,.013,.02,'ink');
   g.b(s*2.918,0,.888,.015,.014,2.614,'ink')
 }
 g.pane(0,0,.901-1.312,5.833,2.624,'clear',0,-Q)
}
function caisson(root,x,z,w,d){
 const g=root.at(x,z,5.196);
 // Recessed centre, three stepped mitres and concealed warm strip.
 const ww=w-.18,dd=d-.18;
 for(const [dw,r,y,h,t,c] of [[0,.761,-.339,.337,.337,'travertine'],
   [.323,.735,-.348,.068,.118,'cream'],[.403,.713,-.291,.067,.084,'amber'],
   [.502,.71,-.247,.131,.165,'cream'],[.68,.641,-.158,.083,.091,'glow'],[.794,.6,-.096,.096,.137,'cream']])
   band(g,0,0,y,ww-dw,dd-dw,r,h,t,c);
 g.part('pendant',0,0,-.002);
 g.light(0,0,-.546,2.06,3.65,.833)
}
function board(g,x,z,a){
 const f=g.at(x,z,.9,a);
 f.b(0,0,1.315,1.187,.664,.046,'ink');
 f.sign('floorplan',0,.031,1.33,1.153,.639);
 f.b(0,0,2.066,.426,.593,.049,'ink');
 f.sign('one',0,.032,2.079,.393,.571);
 f.sign('silent',x<0&&z< -10?-.162:-.532,.039,1.104,.338,.129)
}
function central(g){
 for(const [j,z] of [-2.303,-8.761].entries()){
   const d=j?4.931:7.714;
   for(let i=-2;i<=2;i++){
     const side=Math.abs(i)===2;
     caisson(g,i*(side?4.975:5.35),z,side?3.72:5.211,d)
   }
 }
 for(const s of pair){
   for(const x of [2.68,8.014])g.b(s*x,-4.628,4.844,.393,.35,11.924,'travertine');
   if(s<0)for(const v of [-6.24,-11.28])g.b(0,v,4.849,23.632,.343,.411,'travertine');
   // The kiosk return starts just behind the notice board.
   for(const z of [-6.56,s<0?-11.319:-11.72])board(g,11.714*s,z,-s*Q);
   for(const z of [-14.28,-16.88]){
     g.spot(s*9.242,z,5.193,.096,'glow',.86,2.413);
     g.spot(s*2.224,z,5.193,.091,'glow',.673,2.47)
   }
   g.b(s*7.483,-15.14,.905,.153,.013,6.81,'slate');
   for(const x of [2.125,6.348])g.spot(x*s,.816,5.191,.078,'glow',.842,2.009)
 }
 // M2 00:11. Alcoves and the small end door behind the five kiosks.
 const f=g.at(-11.755,-14.683,.9,Q);
 for(let j=0;j<=5;j++){
   const u=(j-2.5)*1.156-.017;
   f.b(u,.444,0,.063,2.712,1.046,'milk');
   if(j<5){
     f.b(u+.578,.433,2.398,1.106,.351,1.052,'wall');
     f.spot(u+.578,.486,2.393,.089,'day',.57,1.122)
   }
 }
 g.b(-8.91,-18.497,.901,.958,2.247,.104,'walnut');
 g.b(-8.917,-18.43,.975,.82,2.103,.04,'oak');
 g.b(9.517,-18.461,.91,1.102,2.357,.14,'walnut')
}
function side(g,info){
 const {x,z,s,back}=info;
 const f=g.at(x,0);
 for(const dir of pair){
   board(f,5.119*dir,-6.792,-dir*Q);
   f.b(5.207*dir,spine,3.784,.397,.621,3.172,'ash');
   f.b(5.22*dir,spine,3.734,.461,.063,3.136,'slate');
   for(const d of [-4.05,-9.289])f.spot(3.071*dir,d,4.51,.21,'day',1.91,3.652);
   f.panel(3.592*dir,back+3.591,4.246,.521,.579,2.127);
   f.light(3.732*dir,back+1.465,3.87,.588,2.672,.393);
   for(const v of [spine-1.429,spine+1.429]){
     f.b(5.207*dir,v,.9,.421,2.868,.162,'slate')
   }
 }
 f.panel(0,back+1.161,3.951,.396,.704,2.893);
 f.post(0,-6.652,4.352,.457,.171,'dove',24);
 f.post(0,-6.652,4.332,.41,.086,'day',24);
 f.light(0,-6.651,4.332,1.718,3.56,.289);
 band(f,0,-6.614,4.376,9.762,10.241,.32,.144,.264,'putty');
 if(s>0){
   const h=f.at(5.114,-4.367,.9,-Q);
   h.sign('allianceWall',0,0,1.113,3.536,1.48)
 }
 for(const v of [z+.914,z+2.788])f.spot(0,v,3.718,.089,'glow',.57,2.461)
}
function wings(g,info){
 const {s,x,edge,north,end,rear}=info;
 for(const [start,stop] of [[11.88,Math.abs(x)-5.26],[Math.abs(x)+5.26,85.156],[85.156,97.624]]){
   const n=Math.ceil((stop-start)/4.876);
   for(let j=0;j<n;j++){
     const u=s*(start+(stop-start)*(j+.5)/n);
     g.panel(u,spine,mainTop,.592,.602,3.069);
     if(j%2===0)g.post(u+.729,spine,mainTop-.086,.069,.092,'milk',10);
     if(j%3===1){
       const f=g.at(u-1.027,spine-s*1.392,mainY,s<0?P:0);
       f.sign('way',0,0,.339,.397,.142)
     }
   }
   if(start>=85)continue;
   const a=(start+stop)/2;
   for(const k of pair)g.b(a*s,spine+k*1.342,mainY-.019,stop-start,.028,.19,'basin')
 }
 for(const u of [85.15,Math.abs(x)+5.28,Math.abs(x)-5.28]){
   g.b(u*s,spine,3.721,.312,.551,3.094,'ash');
   g.b(u*s,spine,3.695,.35,.038,3.014,'slate');
   for(const d of pair)g.b(u*s,spine+d*1.435,.9,.324,2.824,.169,'stone')
 }
 const X=99.23*s;
 for(let z=north+1.81,j=0;z<end;z+=4.447,j++){
   g.panel(X,z,mainTop,.647,.618,3.151);
   for(const k of pair){
     g.rod(X+1.269*k,z-2.223,4.168,X+1.269*k,Math.min(end,z+2.224),4.168,.032,k>0?'putty':'0:9e6055');
     g.b(X+1.269*k,z,4.098,.1,.189,.039,'silver')
   }
   if(j%3===1)g.post(X,z+.838,4.147,.073,.118,'milk',8)
 }
 for(const [j,v] of [spine,rear].entries()){
   g.panel((edge-1.932)*s,v,3.798,.584,.611,2.173);
   g.panel(102.119*s,v,4.26,.554,.571,2.439);
   g.b(s*104.361,v,3.601,.921,.552,3.041,'putty');
   if(!j&&s<0)g.part('litter',101.49*s,v-1.122,.9,0,.93,1,.93)
 }
}
export function mainBuilding(g){
 central(g);
 for(const info of wingInfo){side(g,info);wings(g,info)}
}
