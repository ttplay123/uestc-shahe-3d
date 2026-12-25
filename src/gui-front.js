import {xin,data} from './places.js';
import {apron,shopfronts} from './gui-terrace.js';

const {facade,wing,start,end,corner,height}=apron;
const ink='#25323a',cream='#e5dec6',metal='#929a9f',gold='#dfb95a',red='#7d3028';
const pale='#fbf5df',dark='#243d49',sides=[-1,1];

export function guiFront({draw,bricks,label,lobby,glowing,hitBox,rod,posts,low,sign}){
 const front=draw(facade),left=draw(wing);
 const name=(f,x,z,y,w,h,text,fg,bg=null,style='sans')=>label(text,f.at(x,z),f.az,w,h,y,fg,bg,style,'B09');
 function panel(f,a,b,y,h,c,mat){
   draw(f)((a+b)/2,.094,y,b-a,h,.215,c,mat)
 }
 // The courtyard front is two intersecting walls. The gold lettering and
 // entrance share the first bay of the straight wing immediately after the bend.
 for(const [f,a,b] of [[wing,start,0],[facade,corner,end]]){
   const q=draw(f),x=(a+b)/2;
   q(x,.105,9.592,b-a+.13,.254,.747,metal);
   q(x,.122,9.444,b-a+.096,.054,.703,'#525e63');
   q(x,.128,9.746,b-a+.143,.066,.766,'#89969e');
   const n=Math.ceil((b-a)/1.27);
   for(let j=1;j<n;j++)q(a+j*(b-a)/n,.482,9.591,.019,.258,.027,'#526069');
   if(f===wing)panel(f,a,-15.76,4.772,9.54,'#f2e4d6',bricks);
   panel(f,f===wing?-15.76:a,f===wing?0:9.61,7.013,4.986,cream);
   if(f===facade)panel(f,9.61,b,4.764,9.52,'#f9ece5',bricks);
   q(x,.205,4.644,b-a,.148,.323,'#756f60');
   hitBox('B09',f.at(x,.06),f.az,b-a,8.97,.37,4.85)
 }
 // Long transoms sit above the operable-looking lower casements. Bay 4 on
 // the ground floor is fixed glass and never participates in door animation.
 function panes(f,a,b,n,y=6.499,h=2.767,fixed=false){
   const q=draw(f),d=(b-a)/n;
   q((a+b)/2,.237,y,b-a+.14,h+.108,.088,ink);
   for(let i=0;i<n;i++){
     const x=a+(i+.5)*d;
     const tone=fixed?['#1e3136','#293c42','#243336','#223139']:['#4a6b7c','#385b6b','#305063','#496376'];
     q(x,.302,y,d-.034,h-.025,.038,tone[i%4],lobby);
     if(!fixed){
       q(x,.338,y+h*.307,d-.032,h*.34,.039,['#66889c','#64879f','#577c98'][i%3],lobby);
       if(i%4===1||i%4===3)q(x-d*.31,.336,y-h*.173,d*.284,h*.596,.022,i%4===1?'#576f7e':'#6d8291');
       q(x,.366,y+h*.13,d,.065,.125,ink)
     }
     q(a+i*d,.363,y,.062,h+.061,.135,ink)
   }
   q(b,.363,y,.072,h+.062,.132,ink);
   for(const s of sides)q((a+b)/2,.37,y+s*h/2,b-a+.125,.068,.158,ink)
 }
 panes(wing,-17.58,-15.88,2);panes(wing,-15.01,-6.64,8);panes(wing,-5.88,-.58,4);
 panes(facade,-2.615,2.58,6);panes(facade,3.36,9.164,6);
 panes(facade,16.82,19.41,3,6.568,1.68,true);
 front(21.951,.291,6.446,.529,.403,.159,metal);
 for(let i=0;i<6;i++)front(21.951,.383,6.303+i*.055,.456,.044,.078,ink);
 sign(facade,-.028,.295,8.707,4.04,1.007,'goldName');
 for(const [f,u,y] of [[wing,-.391,8.32],[wing,-15.77,8.53],[facade,9.908,8.64]]){
   const q=draw(f);
   q(u,.39,y*.5,.107,y,.114,'#c4c4ae',posts);
   for(let i=0;i<4;i++)q(u,.397,2.26*i+.67,.183,.059,.175,metal);
   rod(f,[u,.39,y],[u-.148,.24,y+.246],.121,pale)
 }
 front(5.61,.456,8.287,.245,2.83,.249,'#929898');
 front(5.61,.544,6.952,.283,.124,.259,metal);
 front(9.555,.285,6.996,.322,5.024,.265,metal);
 left(-11.4,.603,5.19,.876,.552,.515,'#deded6');
 left(-11.61,.898,5.197,.378,.379,.064,'#445158');
 for(let i=0;i<6;i++)left(-11.297+i*.053,.879,5.173,.019,.366,.069,metal);
 for(const x of [-13.56,-8.55]){
   left(x,-.943,9.76,.829,.535,1.017,metal);
   left(x,-.94,10.06,.936,.075,1.097,'#bec2ba')
 }
 // The red return next to the underpass belongs to the same complex.
 const outline=data.buildings.find(b=>b.id==='B09').rings[0][0];
 for(const [a,b] of [[outline[5],outline[6]],[outline[6],outline[7]]]){
   const frame=xin.frame(b,Math.atan2(a[1]-b[1],a[0]-b[0]));
   const q=draw(frame),w=frame.local(a)[0];
   q(w*.5,.139,4.742,w,9.502,.36,'#f4e5dc',bricks);
   q(w*.5,.221,.324,w-.048,.67,.34,'#636365');
   for(let x=2;x<w-1;x+=4.58){
     q(x,.329,4.91,1.819,8.37,.114,cream);
     for(const y of [2.72,6.99]){
       q(x,.426,y,1.869,2.27,.127,ink);
       for(const s of sides)q(x+s*.451,.506,y,.844,2.13,.039,'#354c59',lobby)
     }
   }
 }
 // Court-side aluminium door box. The sliding leaves are shared with the hall.
 front(0,.41,3.902,5.672,1.226,.378,'#ada792');
 front(0,.618,3.91,5.433,1.034,.083,'#b7a784');
 for(let i=-36;i<=36;i++)front(i*.073,.666,3.911,.011,.968,.019,'#8b795b');
 sign(facade,0,.704,3.909,4.552,1.028,'litName',true);
 sign(facade,-2.136,.981,1.006,.309,.402,'alert',true);
 front(-2.136,.948,1.006,.323,.536,.047,'#fad153');
 for(const s of sides){
   front(2.627*s,.231,1.984,.81,2.885,.275,cream);
   front(2.344*s,.386,1.948,.521,2.687,.124,ink);
   front(2.331*s,.458,1.931,.433,2.551,.039,'#4c646d',lobby);
   front(s*2.76,.417,1.957,.247,2.812,.176,'#8c8a7c')
 }
 front(0,.314,height+.012,4.229,.035,.546,'#696e6a');
 panel(wing,-15.76,-.01,2.26,4.52,'#c0b291');
 panel(facade,2.72,9.61,2.26,4.52,'#948774');
 panes(facade,3.045,9.032,4,2.386,3.273,true);
 front(3.981,.441,2.637,1.016,.364,.059,'#1c3f5d');
 if(!low)for(let j=0;j<4;j++)front(3.986,.481,2.745-j*.069,.795-j*.086,.015,.02,pale);
 // Paired monochrome picture frames on the brick partition. Small geometric
 // prints are placeholders for the original photographs, not copies of them.
 for(const [x,j] of [[12.07,0],[13.969,1]]){
   front(x,.289,2.686,1.689,1.081,.104,'#402d28');
   front(x,.351,2.686,1.579,.973,.041,'#b5aea0');
   front(x,.38,2.719,1.431,.744,.028,j?'#929087':'#6b6d68');
   if(j){
     front(x,.402,2.646,1.245,.35,.048,ink);
     for(const s of sides)rod(facade,[x,.442,3.027],[x+s*.65,.442,2.808],.067,ink);
     for(let i=-3;i<=3;i++)front(x+i*.168,.439,2.643,.051,.335,.019,cream)
   }else{
     for(let i=-3;i<=3;i++){
       const h=.376+Math.sin(i*4)*.13;
       front(x+i*.157,.414,2.367+h*.5,.126,h,.042,'#303637')
     }
   }
 }
 for(const [index,{face:f,lo,hi,name:text}] of shopfronts.entries()){
   const x=(lo+hi)*.5,w=hi-lo,q=draw(f),green=index===1;
   q(x,.353,2.231,w,3.158,.282,ink);
   q(x,.541,3.857,w-.032,.913,.239,green?'#67aa31':red);
   if(green){
     q(x,.673,3.851,w-.076,.828,.037,'#cef58c',glowing);
     q(x,.636,3.028,w*.77,.576,.092,'#e0f0a9',glowing);
     sign(f,x,.705,3.84,w-.088,.953,'green',true);
     sign(f,x,.687,2.99,w*.853,.631,'noodles',true);
     q(x,.566,1.243,w*.92,1.27,.405,'#897c62');
     q(x,.661,1.898,w*.94,.091,.358,metal);
     for(const s of sides)q(x+s*(w*.5-.148),.59,2.016,.211,2.801,.261,red)
   }else{
     sign(f,x,.693,3.857,w-.061,.918,index===0?'pot':'red',true);
     q(x,.513,2.013,w-.218,2.718,.073,'#767666');
     const stop=index===0?.754:2.339;
     for(let h=3.311;h>stop;h-=.081)q(x,.573,h,w-.282,.018,.033,'#56574d');
     if(index===2){
       q(x,.635,3.014,w*.731,.62,.097,'#debd72');
       sign(f,x,.718,3.02,w*.782,.648,'redLight',true);
       q(x,.566,1.447,w*.761,1.62,.074,'#353636');
       q(x,.67,1.109,w*.717,.949,.278,'#965444');
       q(x,.723,1.646,w*.731,.099,.293,metal);
       sign(f,x,.829,1.131,w*.707,.838,'specials',true);
       // The duck display is a freestanding unit beside the railing.
       const u=17.78,v=3.06;
       q(u,v,1.524,2.22,1.826,1.206,metal);
       q(u,v,2.577,2.24,.411,1.224,ink);
       q(u,v+.49,1.943,2.143,.901,.348,'#414c4d',lobby);
       sign(f,u,v+.684,1.963,2.155,1.118,'duck',true);
       sign(xin.frame(f.at(u-1.128,v),f.az-Math.PI/2),0,.018,1.954,1.186,1.503,'griddle',true);
       for(const s of sides)q(u+s*1.034,v+.599,1.834,.065,2.29,.091,metal)
     }
   }
 }
}
