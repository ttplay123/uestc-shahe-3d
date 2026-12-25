import {west,run,speedGates,bollards,hoarding,workFence} from './west-layout.js';

const pale='#e2ddcc',mid='#cecabb',ink='#333839',alum='#d2d7d6',steel='#919c9d';
const blue='#125d96',navy='#153754',white='#e1e2db',both=[-1,1];
export function buildGate(kit){
 const {draw,stone,glass,glowing,boxes,clear,rod,oval,signs,hitBox}=kit;
 const f=draw(west),point=west.at;
 // Textured stone panels sit just forward of a darker masonry core.
 function courses(f,x,X,v,base,top,cols,rows,shade=pale){
   const w=(X-x)/cols,h=(top-base)/rows;
   f((X+x)/2,v-.081,(base+top)/2,X-x,top-base,.14,'#898780');
   for(let i=0;i<cols;i++)for(let k=0;k<rows;k++){
     f(x+(i+.5)*w,v-.05,base+(k+.5)*h,w-.011,h-.012,.101,shade,stone)
   }
 }
 function tower(x,employee){
   const left=x-.86,right=x+.86;
   f(x,.06,3.14,1.71,6.28,1.64,'#89877c',stone);
   // Recess in the centre of each pylon, below the projecting top.
   for(const side of both){
     const u=x+side*.461;
     courses(f,u-.391,u+.391,1.031,.03,6.214,1,8);
     f(x+side*.846,.037,3.126,.064,6.25,1.792,'#8c877d');
     for(let i=0;i<8;i++)for(const t of [-.5,.5])
       f(x+side*.853,.049+t*.971,.407+i*.776,.073,.762,.953,mid,stone)
   }
   f(x,.934,6.119,.209,.18,.201,mid,stone);
   f(x,.91,6.265,1.81,.123,.314,'#827f77');
   f(x,.042,6.373,1.88,.103,2.057,ink);
   f(x,.03,6.766,1.893,.699,2.077,'#b4b4ad',stone);
   f(x,.035,7.127,1.936,.065,2.106,'#acaea7');
   for(let i=0;i<37;i++){
     const u=left-.043+i*.05;
     f(u,1.076,6.775,.024,.672,.018,'#969993')
   }
   f(x,1.069,.942,.122,1.86,.084,'#353c3c');
   f(x,1.133,1.582,.869,1.386,.082,'#265b86');
   signs.put(west,x,1.181,1.582,.861,1.381,employee?'in':'out');
   if(employee){
     for(const s of both)signs.put(west,x+s*.462,1.054,2.497,.711,.499,s<0?'address':'watch')
   }
   hitBox('G03',point(x,.03),west.az,right-left,7.13,2.09,3.57)
 }
 tower(2.08,false);tower(13.14,true);
 for(const side of both){
   const left=side<0;
   const x=left?-9.23:14,X=left?1.22:23.55;
   const u=left?1.99:13.24;
   const bx=left?-9.23:17.55,bX=left?-2.59:23.55;
   const center=(bx+bX)/2,width=bX-bx;
   f((x+X)/2,-2.356,3.628,X-x,.36,6.74,'#c9c6b9',stone);
   f((x+X)/2,-2.356,4.105,X-x-.042,.633,6.43,'#b3aea0',stone);
   courses(f,x,X,1.018,3.46,4.373,left?9:8,2);
   f((x+X)/2,-2.327,4.405,X-x+.09,.084,6.823,'#a6a79e');
   f(center,-2.444,1.711,width,3.452,6.265,'#b1ad9f',stone);
   f(center,-2.242,.36,width+.04,.72,6.53,'#b3ab97',stone);
   f(u,-5.092,2.191,1.644,4.384,1.27,'#d8d2bf',stone);
   f(u,-3.167,4.174,1.33,.888,5.098,mid,stone);
   // Over the open bay the long dark, reflective ribbon faces the car lanes.
   const edge=u-side*.819;
   f(edge,-2.738,3.276,.171,1.474,4.91,ink);
   f(edge,-2.738,4.56,.322,.235,5.32,pale,stone);
   for(let i=0;i<6;i++)
     f(edge-side*.093,-.79-i*.687,3.233,.049,1.077,.665,i%2?'#203849':'#293f4b',glass);
   f(edge,-2.656,2.599,.297,.119,4.379,ink);
   f(edge,-2.656,4.029,.33,.357,4.379,pale,stone);
   f(u,-5.431,4.509,1.83,.328,1.17,mid,stone);
   // Keep a clear slot through both ends of the pedestrian hall.
   const cx=left?-.684:15.783;
   for(let j=0;j<6;j++){
     const z=.414-j*1.022;
     f(cx,z,3.404,3.652,.088,1.013,'#adb0a7',stone);
     if(j===1||j===4){
       f(cx,z,3.36,.489,.071,.473,'#6f756f');
       f(cx,z,3.304,.341,.042,.329,'#f2f0de',glowing)
     }
   }
   f(cx,-2.25,.043,left?3.87:3.55,.087,6.52,'#b6b3aa',stone);
   // Guard room, side-facing windows and rear door.
   f(center,-5.617,1.91,width-.12,1.663,.268,ink);
   f(center,-5.765,1.91,width-.28,1.484,.04,'#334859',glass);
   for(let i=0;i<6;i++)f(center+(i-2.5)*width/6,-5.807,1.93,.051,1.661,.056,ink);
   const edgeX=left?bX:bx;
   f(edgeX,-2.661,1.845,.086,1.769,4.872,ink);
   for(let i=0;i<5;i++){
     f(edgeX-side*.052,-4.56+i*.949,1.839,.058,1.609,.902,'#2d414a',glass)
   }
   f(edgeX,-2.649,.973,.26,.085,5.07,'#585955');
   hitBox('G03',point(center,-2.362),west.az,width,4.45,6.644,2.25);
   if(left){
     courses(f,bx,-5.26,1.012,.02,3.46,4,4);
     courses(f,-3.87,bX,1.012,.02,3.46,1,4);
     courses(f,-5.26,-3.87,1.012,2.596,3.46,1,1);
     f(-4.564,.719,1.343,1.396,2.654,.04,'#273030');
     f(-4.564,.751,1.329,1.265,2.475,.033,'#345059',glass);
     f(-4.17,.81,1.076,.056,.47,.088,alum);
     for(const dx of both){
       f(-3.28+dx*.381,1.481,.114,.047,.16,.792,ink);
       rod(west,[-3.28+dx*.38,1.893,.093],[-3.28+dx*.38,1.318,1.59],.043,alum);
       rod(west,[-3.28+dx*.38,1.211,.15],[-3.28+dx*.38,1.318,1.59],.042,ink)
     }
     signs.put(west,-3.28,1.615,.872,.73,1.334,'notice',.5)
   }else{
     courses(f,bx,bX,1.038,.018,.941,5,1);
     courses(f,bx,bX,1.038,2.608,3.52,5,1);
     f(center,.867,1.77,width,1.743,.242,ink);
     for(let k=0;k<4;k++)f(bx+(k+.5)*width/4,.996,1.773,width/4-.04,1.578,.039,'#3e535e',glass);
     f(center,1.044,.929,width+.123,.091,.24,'#343638');
     f(center,1.042,2.603,width+.113,.122,.206,ink);
     f(18.487,1.034,1.51,.577,.348,.04,alum);
     f(18.487,1.064,1.51,.514,.28,.035,'#202728')
   }
 }
 // Open wing gates in the pedestrian bay. The leaves fold along the
 // centreline, never across the two through paths.
 for(const x of speedGates){
   f(x,-2.22,.565,.247,1.045,1.794,steel);
   f(x,-2.22,.109,.255,.145,1.845,'#626c6e');
   f(x,-2.22,1.09,.259,.092,1.869,'#354040');
   for(const s of both){
     f(x,-2.22+s*.86,.934,.19,.202,.129,ink);
     f(x,-2.22+s*.93,.977,.115,.062,.017,'#53ddaf',glowing);
     f(x,-2.22+s*.575,1.147,.184,.036,.246,'#181e22')
   }
   for(const x0 of [-.149,.149]){
     f(x+x0,-2.22,.73,.03,.668,.824,'#9cb6c3',clear);
     for(const y of [.419,1.04])rod(west,[x+x0,-2.64,y],[x+x0,-1.8,y],.027,alum)
   }
 }
 // The adjacent white rail separates the pedestrian passage from cars.
 for(let i=0;i<=14;i++){
   const v=-.56-i*.289;
   f(.868,v,.628,i%7===0?.084:.035,1.176,i%7===0?.084:.035,white)
 }
 for(const y of [.26,1.102])f(.868,-2.578,y,.066,.067,4.16,white);
 for(const [x,z] of bollards){
   f(x,z,.118,.677,.181,.677,'#8f897e',kit.posts);
   f(x,z,.195,.572,.083,.572,'#b8b0a2',kit.posts);
   oval(west,x,z,.474,.328,.324,.328,'#bdb7a8')
 }
 // Blue employees-only turnstile on the worksite half.
 f(15.772,-.56,2.551,3.574,.594,.41,navy);
 signs.put(west,15.772,-.344,2.562,3.565,.528,'entry');
 signs.put(west,15.772,-.343,2.207,3.556,.19,'worker');
 for(const x of [14.274,15.764,17.268]){
   f(x,-.958,1.133,.273,2.092,.586,blue);
   f(x,-.668,1.61,.185,.424,.07,'#1d2633');
   f(x,-.617,1.712,.086,.052,.033,'#00e9ae',glowing)
 }
 for(const x of [15.021,16.49]){
   rod(west,[x,-1.08,.09],[x,-1.08,2.25],.133,alum);
   for(let i=0;i<10;i++){
     const y=.313+i*.175;
     rod(west,[x-.697,-1.08,y],[x+.697,-1.08,y],.044,alum);
     rod(west,[x,-1.534,y],[x,-.524,y],.044,steel)
   }
 }
 // The folded lattice, two vehicle bays and raised divider.
 for(const x of [3.416,11.806]){
   const sign=Math.sign(7.56-x);
   for(let i=0;i<6;i++){
     const a=x-sign*i*.082;
     f(a,.457,.918,.045,1.668,.572,'#1a2022');
     for(const y of [.47,1.193])for(const s of both)
       rod(west,[a,.45-s*.3,y-.323],[a,.45+s*.3,y+.324],.036,'#465151',boxes);
     f(a,.462,.124,.068,.163,.563,'#616157')
   }
   f(x+sign*.19,.445,.701,.386,1.326,.62,'#141d25');
   f(x+sign*.19,.759,.562,.335,.968,.03,steel);
   f(x+sign*.19,.749,1.354,.352,.356,.053,'#2e3544');
   for(let i=0;i<16;i++){
     const a=i*Math.PI/8;
     f(x+sign*.19+.137*Math.cos(a),.782,1.358+.137*Math.sin(a),.025,.026,.022,i%2?'#427aff':'#cf5ad8',glowing)
   }
 }
 f(7.932,-2.92,.175,.793,.354,6.96,'#888881',stone);
 f(7.76,-1.18,.96,.525,1.431,.563,'#273842');
 f(7.72,-1.117,1.557,.485,.112,.616,alum);
 // Limited to vehicles. The pedestrian lanes remain open on the left.
 f(5.669,-.889,1.126,4.027,.125,.081,alum);
 f(5.674,-.889,.279,4.022,.054,.054,alum);
 for(let i=0;i<10;i++)f(3.796+i*.405,-.89,.734,.045,1.082,.044,alum);
 for(const x of [7.77,12.072]){
   f(x,-1.844,1.814,.101,3.087,.101,steel,kit.posts);
   f(x,-1.827,2.604,.296,.171,.59,white);
   f(x,-1.529,2.588,.232,.145,.039,ink);
   f(x,-1.847,2.691,.344,.045,.671,alum)
 }
 f(8.41,-2.35,1.94,.067,3.22,.066,steel,kit.posts);
 f(8.41,-2.359,3.661,.623,.62,.072,'#f3efdf');
 signs.put(west,8.41,-2.315,3.661,.614,.609,'speed');
 for(let i=0;i<23;i++){
   const x=8.369+i*.156;
   f(x,-1.862,1.553,.058,2.687,.055,i%5?alum:blue)
 }
 for(const y of [.428,2.537,2.798])f(10.082,-1.875,y,3.714,.092,.092,blue);
 signs.put(west,10.414,-1.813,1.536,1.51,.523,'panel');
 for(const a of [8.231,12.002])f(a,-1.862,1.583,.109,2.95,.145,blue);
 // Hoarding follows the edge of the construction apron until it meets
 // the existing library site. Keep both hoardings in the same layer.
 for(let i=1;i<hoarding.length;i++){
   const face=run(point(...hoarding[i]),point(...hoarding[i-1])),b=draw(face);
   const n=Math.round(face.len/4.02),w=face.len/n;
   b(0,0,.378,face.len,.728,.161,'#93948f',stone);
   b(0,0,1.863,face.len,2.367,.144,'#cbdce1');
   b(0,0,3.036,face.len,.115,.163,blue);
   for(let j=0;j<n;j++){
     const x=(j+.5)*w-face.len/2;
     b(x-w/2,0,1.556,.123,3.104,.195,blue);
     signs.put(face,x,.086,1.886,w-.144,1.79,'site')
   }
 }
 // Open mesh along the sidewalk up to the pale stone admissions wing.
 for(let k=1;k<workFence.length;k++){
   const span=run(point(...workFence[k-1]),point(...workFence[k])),ins=draw(span);
   ins(0,0,.336,span.len,.623,.462,'#aaa9a1',stone);
   for(const y of [.74,2.297])ins(0,0,y,span.len,.078,.079,'#37516a');
   const n=Math.ceil(span.len/.163);
   for(let i=0;i<=n;i++){
     const post=i%15===0,x=span.len*(i/n-.5);
     ins(x,0,1.565,post?.125:.044,post?2.232:1.881,post?.147:.041,post?navy:'#4b5e6a')
   }
 }
}
