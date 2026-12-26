import {pair,P,Q,handrail,rim} from './teaching-kit.js';
import {faculty} from './faculty-plan.js';
import {firstHall} from './first-plan.js';
import {second} from './second-plan.js';
import {octagon,modelWall,maquette,raised} from './teaching-palace.js';
import {yardSteps} from './teaching-court.js';

// Flights visible beyond the public floor. The two working stairs are
// built directly from the walkable treads in teaching-shell.
function stairs(g,o){
 const {kind:k,w,h,d}=o;
 const great=k==='greatFlight',side=k==='sideFlight',recess=k==='recess';
 const tall=great||side;
 const cap=great?4.291:recess?3.928:side?3.61:g.level===faculty?3.42:3.922;
 const n=Math.max(8,Math.ceil(h/.175)),run=d/n,y=h/n;
 const f=g.at(0,-d/2),step=great?'honey':side?'greyStone':'speckle';
 const gap=great?.191:.105;
 const tread=great?w-2*gap+.023:w-(recess?.151:.025);
 for(let j=0;j<n;j++){
   const t=j*y,v=(j+.5)*run;
   f.b(0,v,-.042,tread,(j+1)*y+.042,run,step);
   f.b(0,j*run+.012,t+y-.052,w-2*gap,.024,.051,great?'travertine':'dove');
   if(tall)for(const s of pair)f.b(s*(w/2-gap-.043),v-.011,t-.008,.091,y+.02,run-.004,'basin')
 }
 // On the side stair one can see onto the turning landing, but not
 // walk upstairs. Maintain full headroom in the crossway beneath it.
 if(side){
   const Y=h-.004;
   f.b(0,d+.826,Y-.213,w+.052,.218,1.731,'greyStone');
   f.b(0,d+.826,Y-.284,w+.082,.081,1.746,'wall');
   f.b(0,d+1.684,Y-.116,w+.083,1.521,.141,'greyWall');
   f.b(0,d+1.593,Y+.021,w-.072,.119,.078,'slate');
   f.b(0,d+.811,cap-.14,w+.043,.167,1.91,'putty');
   const s=g.x>0?-1:1;
   f.b(s*(w/2-.072),d+.801,Y,.186,1.544,1.763,'stone');
   for(let i=0;i<7;i++){
     const x=s*(-1.012+.268*i);
     f.b(x,d+1.077,Y-.051,.268,.194*(i+1),1.172,'speckle');
     f.b(x-s*.134,d+1.077,Y+.194*(i+1)-.081,.025,.03,1.16,'dove')
   }
   handrail(f,-s*1.143,d+.477,Y,s*.875,d+.477,Y+1.363,'ivory',.873);
   f.light(0,d+.57,cap-.119,.386,1.411,.372)
 }else f.b(0,d-.067,h-.111,w-.041,Math.max(.162,cap-h+.217),.136,'shadow');
 // Let the ceiling over the closed flight lap under the side decks.
 // Its upstand closes the change of soffit level at the turning landing.
 if(side||k==='endFlight')f.b(0,d/2,cap,w+.124,.171,d+.052,'soft');
 else f.b(0,d/2,cap,w-.019,.126,d-.02,'soft');
 if(great||recess||side)f.sign('step',0,Math.floor(n*.282)*run-.024,Math.floor(n*.282)*y+.025,.524,.102,P);
 for(const s of pair){
   const x=s*(w/2-gap*.5);
   if(great){
     const R=f.at(x,0,0,-Q);
     R.solid([[-.014,0],[d+.012,0],[d+.012,h+.986],[-.014,1.035]],-gap/2,gap,'ivory',true);
     const len=Math.hypot(d,h),rz=Math.atan2(h,d);
     for(const [t,H,width,c] of [[.294,.076,gap+.048,'slate'],[.953,.052,gap+.078,'travertine'],[1.037,.142,gap+.078,'ivory'],[1.168,.036,gap+.05,'quartz']]){
       R.b(d*.5,0,h*.5+t,len,H,width,c,0,{rz})
     }
     f.b(x,.134,-.048,.355,1.292,.37,'ivory');
     f.b(x,.134,1.229,.377,.054,.395,'milk');
     f.ball(x,.134,1.389,.289,.215,.289,'white');
     f.post(x,.134,1.38,.148,.022,'quartz');
     f.b(x,d-.289,h-.519,.242,1.279,.186,'ivory')
   }else if(recess){
     f.b(x,0,-.032,.112,cap,.226,'panel');
     f.b(x,d/2,.02,.131,cap,d+.019,'putty');
     f.b(x-s*.073,d/2,h/2-.19,.064,.496,Math.hypot(d,h)-.027,'basin',0,{rx:-Math.atan2(h,d)});
     handrail(f,x-s*.144,.146,.113,x-s*.144,d-.105,h,'wall',.957,[s*.112,0])
   }else{
     handrail(f,x,.052,.077,x,d-.072,h,side?'ivory':'steel');
     if(side)f.b(x,d/2,-.497,.099,.579,d-.046,'slate');
     if(!side||g.level===firstHall){
       // Rising white skirt beneath the guard, beside the low exit.
       const R=f.at(x,0,0,-Q);
       R.solid([[-.014,-.525],[d+.012,-.525],[d+.012,h+.085],[-.014,.086]],-.052,.104,'putty',true)
     }
   }
 }
 if(recess){
   f.b(0,.065,2.422,w,.945,.253,'chalk');
   f.b(0,.067,3.342,w,.57,.259,'chalk');
   f.b(0,0,2.389,w,.113,.196,'panel')
 }
}
function entrance(g,{kind:k,w,d,h,variant=0,pale,couplet}){
 const office=k==='office',dark=k==='darkDoor',classroom=k==='classroom',wc=k==='wc';
 const frame=wc?'white':dark?'walnut':office?'2:524236':'1:867e70';
 const leaf=dark?'2:463733':office?(pale?'2:9c825e':'2:826951'):wc?'paper':'panel';
 const width=w-.123,sill=.027,count=(classroom||wc||w>1.392)?2:1;
 // Recessed visual leaf; the school rooms behind it were not surveyed.
 g.b(0,.046,.007,w-.048,h-.031,.126,'shadow');
 g.b(0,.103,-.006,w+.034,.031,.317,'jet');
 for(const s of pair)g.b(s*(w-.061)/2,.099,0,.076,h,.108,frame);
 g.b(0,.098,h-.071,w-.125,.071,.104,frame);
 for(let j=0;j<count;j++){
   const span=width/count,x=span*(j+.5)-width*.5;
   g.b(x,.11,sill,span-.012,h-.113,.041,leaf);
   const side=count===2?j===1?-1:1:variant%2===0?1:-1;
   const u=x+side*(span/2-.134);
   g.b(u,.136,.885,.071,.247,.021,'lead');
   g.b(u,.171,1.034,.027,.029,.067,'silver');
   g.b(u-side*.058,.208,1.036,.142,.036,.031,'silver');
   if(classroom||wc){
     const wh=wc?h-.231:.328,b=wc?.125:1.379;
     const ww=wc?span-.199:Math.min(span-.169,.46);
     rim(g,x,.147,b,ww,wh,.041,wc?'milk':'brass',.036);
     g.b(x,.142,b+.037,ww-.071,wh-.075,.025,wc?'paper':'frost')
   }else if(dark){
     for(const [t,b] of [[.163,.567],[.879,h-1.061]])rim(g,x,.143,t,span-.144,b,.024,'door',.031)
   }
 }
 if(wc){
   g.b(0,.061,h,w+.024,.762,.153,'chalk');
   g.b(-w*.284,.18,h-.185,.62,.211,.061,'silver');
   g.sign('wc',-w*.284,.218,h-.174,.589,.189);
   g.light(0,.352,h+.25,2.726,2.28,.15)
 }else if(office){
   g.b(0,.062,h+.048,.26,.115,.054,'ink');
   g.sign('office',0,.099,h+.055,.241,.104);
   if(couplet){
     for(const k of pair)g.sign(k>0?'couplet1':'couplet0',k*(w/2+.115),.021,.306,.142,1.872);
     g.sign('spring',0,.158,1.37,.379,.385)
   }
 }else if(classroom){
   const u=(variant===5?-1:1)*(w/2+.39);
   g.b(u,.06,1.367,.472,.297,.092,'lead');
   g.sign('class'+variant%3,u,.118,1.384,.452,.268);
   g.b(-u,.041,1.468,.348,.218,.047,'brassy')
 }else g.sign(k==='utility'?'utility':'hall',0,.151,h-.304,.398,.137)
}
function lift(g,w,h){
 const wide=w>2.5,x=wide?-.573:0;
 g.b(x,.043,.001,1.839,h,.113,'jet');
 for(const s of pair){
   g.b(x+s*.347,.114,.034,.683,h-.293,.039,'1:92918b');
   g.b(x+s*.683,.143,.029,.037,h-.296,.079,'ink');
   g.b(x+s*.788,.136,.019,.111,h-.174,.079,'jet')
 }
 g.b(x,.171,0,1.602,.044,.193,'silver');
 const u=x+1.034;
 g.b(u,.026,1.003,.168,.516,.096,'jet');
 g.sign('lift',u,.093,1.02,.142,.478);
 g.sign('silent',u,.077,1.777,.24,.128);
 if(wide){
   g.b(1.318,.021,.009,1.026,h+.06,.17,'blackGlass');
   for(let i=0;i<8;i++)g.post(.871+i*.131,.183,0,.018,1.147,'silver',8);
   for(const y of [.175,.899,1.132])g.b(1.332,.182,y,1.039,.043,.061,'milk')
 }
}
function lockers(g,k,w,h,d,j,cartoon){
 if(k==='kiosk'){
   const f=j<2?0:1,s=g.level===second?1.212:1;
   g.part('terminal'+f,0,0,0,0,s,1,1);
   g.sign('terminal'+f,0,-.067,1.656,.633*s,.265);
   if(g.level===second)g.b(0,-.031,1.967,1.046,.077,.681,'mist')
 }else if(k==='screen'||k==='directory'){
   const base=k==='screen'?1.101:0;
   g.b(0,.006,base,w,h,.093,'jet');
   g.b(0,.061,base+.052,w-.121,h-.104,.038,'screen');
   g.b(0,.087,base+.026,.083,.009,.004,'green');
   if(!base){
     g.b(0,.025,.018,w+.112,.105,d,'silver');
     g.b(0,.084,.121,w-.025,.156,.101,'white');
     g.sign('crest',0,.103,.421,.221,.185)
   }
 }else if(k==='lift')lift(g,w,h);
 else if(k==='fire'){
   const low=h<.82?.071:.336;
   g.b(0,.029,low,w,h,.131,'1:8f2e28');
   rim(g,0,.097,low+.031,w-.043,h-.051,.058,'1:87322a',.056);
   g.sign('fire',0,.118,low+.099,w-.162,h-.175);
   g.b(w*.424,.142,low+h*.436,.023,.147,.033,'silver')
 }else if(k==='classlight'||k==='frost'){
   const tall=k==='frost',t=tall?.169:.872;
   rim(g,0,.05,t,w,h,.129,tall?'milk':'silver',.075);
   g.b(0,.06,t+.066,w-.131,h-.132,.042,'frost');
   if(tall){
     g.b(0,.097,t+.596,w-.071,h-.87,.11,'dove');
     g.b(0,.181,t+.622,w-.134,h-.925,.063,'quartz')
   }else{
     for(const s of pair)g.b(s*w/6,.125,t,.043,h,.056,'white');
     g.b(0,.123,t+h*.754,w,.057,.049,'white');
     g.b(0,.093,t-.054,w+.128,.077,.263,'ash')
   }
 }else if(k==='partition'){
   g.b(0,-.004,.043,w,h-.053,d-.032,'ink');
   for(const s of pair){
     for(const dir of pair)g.b(dir*w/4,s*(d/2-.009),.125,w/2-.063,h-.144,.078,'paper');
     g.b(0,s*d/2,.051,.036,h-.044,.074,'silver')
   }
 }else if(k==='cases'){
   for(let i=0;i<3;i++)for(let j=0;j<3;j++){
     const x=(i-1)*.415+(j===2?.038:0);
     if(i===0&&j===2)continue;
     g.b(x,0,j*.308,.403,.291,.516,(j+i)%3?'1:384651':'1:586068');
     g.b(x,.002,j*.308+.252,.411,.047,.531,'ink');
     g.b(x,.26,j*.308+.126,.109,.038,.021,'silver')
   }
 }else if(k==='picture'||k==='backlit'||k==='alliance'){
   const y=k==='alliance'?1.397:1.555-h/2;
   g.b(0,.015,y,w,h,.035,k==='alliance'?'white':'ink');
   const key=k==='picture'?(cartoon?'art'+j%7:'picture'+j%5):k==='alliance'?'af':'exhibit'+j%3;
   g.sign(key,0,.049,y+.039,w-.071,h-.078);
   if(k==='alliance')for(const s of pair)g.sign('code',s*.218,.035,y-.345,.274,.274)
 }
}
function lectern(g,w,h,d){
 g.b(0,0,.013,w,.067,d,'gold');
 g.b(0,0,.077,w*.802,.054,d*.876,'brassy');
 g.b(0,0,.126,w*.586,.833,d*.583,'gold');
 g.b(0,0,.943,w,.079,d,'brassy',0,{rx:.324});
 g.sign('index',0,.037,.731,w-.082,d-.05,0,-Q+.324)
}
function counter(g,w,h,d,covered){
 g.b(0,0,h-.066,w,.066,d,'walnut');
 g.b(0,.003,h-.092,w-.073,.029,d-.067,'oak');
 const n=Math.max(1,Math.round(w/2.27));
 for(let i=0;i<=n;i++){
   const u=(i/n-.5)*(w-.137);
   g.b(u,0,.024,.117,h-.092,d-.059,'walnut');
   g.b(u,0,0,.099,.045,d-.1,'jet');
   g.b(u,d*.5-.024,.041,.017,h-.147,.027,'door')
 }
 if(covered)g.b(0,d/2-.116,.02,w-.178,h-.13,.086,'walnut');
 else g.b(0,-d*.269,h-.32,w-.143,.229,.051,'walnut')
}
function pillar(g,o){
 const {w,d,h,grey,black,plaque}=o;
 const round=o.kind==='halo'||o.kind==='drum';
 if(round){
   g.post(0,0,0,w/2,h,'white',32);
   g.post(0,0,0,w/2+.033,.596,'jet',32);
   for(const y of [.605,1.763,2.877,h-.344,h-.213,h-.084])
     g.post(0,0,y,w/2+.012,y>3?.053:.013,y>3?'lead':'putty',32);
   if(o.kind==='halo'){
     g.post(0,0,h-.178,1.857,.178,'milk',48);
     g.post(0,0,h-.181,1.78,.084,'amber',48);
     g.post(0,0,h-.187,1.538,.087,'glow',48);
     g.post(0,0,h-.195,.891,.086,'cream',36);
     g.light(0,0,h-.189,3.391,3.775,.991)
   }
   return
 }
 const high=o.kind==='courtPost';
 const c=high?'wall':grey?'granite':black?'dove':'cladding';
 g.b(0,0,-.003,w,h,d,c);
 g.b(0,0,.003,w+.058,high?.551:black?.479:.197,d+.056,high?'stone':black?'jet':'slate');
 if(black)g.b(0,0,-.011,w+.517,.029,d+.478,'basin');
 for(let i=1;i<h/1.095;i++)g.b(0,0,1.095*i,w+.011,.013,d+.011,high?'lead':'putty');
 if(plaque){
   g.b(0,-d/2-.022,2.216,.873,.416,.063,'gold');
   g.sign('exchange',0,-d/2-.074,2.233,.827,.379,P);
   g.part('warning',0,-d/2-.174,0,P)
 }
}
export function install(root){
 const seats=new Map(root.level.seats.map(s=>[s.owner,s.p]));
 for(const o of root.level.objects){
   const {x,z,a,y,w,d,h,kind:k,variant:j=0}=o,g=root.at(x,z,y,a);
   switch(k){
     case 'octagon':octagon(g,h);break;
     case 'square':case 'halo':case 'drum':case 'courtPost':pillar(g,o);break;
     case 'blueVase':g.part('vase',0,0,0,a+x*.234);break;
     case 'pot':g.part(k,0,0,0,x+z,1,1.158,1);break;
     case 'steelBin':g.part('litter',0,0,0);break;
     case 'caution':g.part('warning',0,0,0);g.sign('wet',0,.103,.218,.221,.198,0,-.252);break;
     case 'bin':{
       const light=root.level!==faculty;
       g.post(0,0,.004,w*.425,h-.091,o.blue?'1:365293':light?'1:555861':'1:414044',10);
       g.post(0,0,h-.102,w*.482,.072,'jet',10);
       g.post(0,0,h-.027,w*.395,.018,'shadow',10);
       g.sign('trash',0,d*.503,h*.38,w*.334,.146);
       break
     }
     case 'greatFlight':case 'sideFlight':case 'endFlight':case 'recess':stairs(g,o);break;
     case 'yardStair':yardSteps(g,o);break;
     case 'desk':case 'registration':case 'longDesk':counter(g,w,h,d,k==='registration');break;
     case 'counter':g.part(k,0,0,0,0,2);break;
     case 'shell':case 'staff':case 'patio':case 'ruby':case 'tub':
       g.part(k,0,0,0,0,1,1,1,seats.get(o));break;
     case 'patioTable':case 'shortTable':g.part(k,0,0,0);break;
     case 'tea':g.part(k,0,0,0,0,w/.66,h/.72,w/.66);break;
     case 'motto':modelWall(g);break;
     case 'goldWall':raised(g,k);break;
     case 'diorama':maquette(g);break;
     case 'office':case 'utility':case 'classroom':case 'wc':case 'darkDoor':entrance(g,o);break;
     case 'shutRear':break;
     case 'arcStone':
       g.b(0,0,0,w-.006,h-.073,d,'ash');
       g.b(0,0,0,w-.02,.143,d+.024,'slate');
       g.b(0,0,h-.087,w+.008,.098,d+.063,'basin');
       break;
     case 'lectern':lectern(g,w,h,d);break;
     case 'standee':
       g.b(0,-.037,0,w,h,.069,'white');
       g.b(0,0,0,w-.011,.069,d,'lead');
       g.sign('event',0,.009,.041,w-.023,h-.059);
       break;
     default:lockers(g,k,w,h,d,j,o.cartoon)
   }
 }
}
