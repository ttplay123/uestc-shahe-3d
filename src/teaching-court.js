import {pair,P,Q,handrail,rim} from './teaching-kit.js';
import {southDoorAngle,bHall,courtY} from './second-plan.js';

// B1, 00:31, 00:42 and 01:25. The return is a half-circle; sightlines
// pass underneath the upper flight and behind the single round support.
export function yardSteps(g,{w,d}){
 const span=w-.064,r=span/2,base=-d/2,tip=d/2-r,run=tip-base,levels=[.24,4.528,8.448,12.349];
 g.post(0,tip-.173,0,.197,10.403,'white',16);
 g.post(0,tip-.173,0,.251,.337,'basin',16);
 for(let j=0;j<3;j++){
   const lo=levels[j],hi=levels[j+1],mid=(lo+hi)/2;
   const half=(hi-lo)*.5,n=13;
   for(const s of pair){
     const v=s>0?base:tip,y=s>0?lo:mid,x=s*r/2;
     const f=g.at(x,v,y,s>0?0:P);
     for(let i=0;i<n;i++){
       const u=(i+.5)*run/n,b=(i+1)*half/n;
       f.b(0,u,b-.27,r-.034,.27,run/n,'speckle');
       f.b(0,u-run/n*.443,b-.028,r-.012,.037,.059,'ash')
     }
     const length=Math.hypot(run,half);
     f.b(0,run/2,half/2-.398,r-.072,.224,length,'wall',0,{rx:-Math.atan2(half,run)});
     for(const k of pair){
       const u=k*(r/2-.039);
       f.b(u,run/2,half/2-.312,.089,.417,length,'chalk',0,{rx:-Math.atan2(half,run)});
       handrail(f,u,.02,.077,u,run-.026,half+.05,'steel')
     }
   }
   const edge=[];
   for(let k=0;k<=24;k++){
     const a=k*P/24,u=Math.cos(a)*r,v=tip+Math.sin(a)*r;
     if(k%3===0)g.post(u,v,mid,.024,1.041,'lead',8);
     if(k){
       const [x,z]=edge[k-1];
       for(const t of [.25,.53,.796,1.053])g.rod(x,z,mid+t,u,v,mid+t,t>1?.041:.016,t>1?'ink':'silver')
     }
     edge.push([u,v])
   }
   // The stone cap overhangs the curved concrete return. The shared
   // vertical strip otherwise flickers when looking up from the yard.
   g.solid(edge,mid-.372,.317,'wall');
   g.solid(edge.map(([x,z])=>[x*(1+.018/r),tip+(z-tip)*(1+.018/r)]),mid-.055,.055,'speckle');
   g.b(0,base-.517,hi-.373,w,.374,1.041,'cladding')
 }
}
function upper(g,x,z,a,w){
 const wing=g.at(x,z,0,a);
 // Front is the court. Walkways and their soffits are open on this side.
 for(const [j,y] of [4.614,8.534,12.435].entries()){
   wing.b(0,-2.316,y-.297,w,.297,5.135,'putty');
   wing.b(0,.206,y-.399,w,.41,.31,'cladding');
   wing.b(0,.354,y-.44,w,.076,.131,'grey');
   if(j===2){
     wing.b(0,.24,y-.047,w,.426,.324,'wall');
     wing.b(0,.239,y+.362,w+.027,.084,.491,'lead');
     continue
   }
   wing.b(0,-4.641,y-.009,w-.019,3.919,.253,'wall');
   wing.b(0,-4.464,y+.004,w-.037,.172,.186,'basin');
   const count=Math.max(1,Math.round(w/5.86)),step=w/count;
   for(let k=0;k<count;k++){
     const q=wing.at((k+.5)*step-w/2,-4.431,y);
     q.b(-step*.296,0,0,1.438,2.446,.142,'panel');
     q.b(-step*.296,.081,1.475,.708,.387,.035,'tint');
     q.b(.667,0,.794,step*.559,1.924,.107,(k+2*j)%3?'mist':'frost');
     rim(q,.667,.068,.753,step*.561,2.016,.094,'white');
     for(const s of pair)q.b(.667+step*s*.093,.092,.811,.071,1.937,.067,'milk');
     q.b(.667,.121,2.124,step*.534,.061,.053,'white');
     q.b(0,2.533,3.533,.672,.081,.511,'day')
   }
   if(w>10)handrail(wing,-w/2,.214,y,w/2,.214,y,'steel',1.079)
 }
}
function innerFacade(root){
 const dist=20.25,[x,z]=bHall(0,dist);
 const g=root.at(x,z,0,southDoorAngle+P);
 // Six storeys on the diagonal. B1 00:45–46 and 01:05.
 g.b(0,.234,3.75,26.919,21.11,.547,'cladding');
 g.b(0,.362,3.68,17.439,.622,.99,'ash');
 for(const side of pair){
   g.b(7.725*side,.219,.057,1.467,4.019,.643,'granite');
   const w=5.478,u=side*10.275;
   g.b(u,.12,.041,w,3.871,.598,'cladding');
   g.b(u,.533,.346,w-.539,3.177,.129,'mist');
   for(let i=-2;i<=2;i++)g.b(u+1.204*i,.634,.31,.073,3.323,.098,'milk');
   for(const h of [.453,2.526,3.49])g.b(u,.614,h,4.864,.071,.111,'milk');
   g.b(u,.52,.376,4.976,.116,.45,'ash')
 }
 for(const [j,Y] of [5.296,9.136,13.029,16.879,20.739].entries()){
   for(let k=-3;k<=3;k++){
     const q=g.at(k*3.702,.574,Y);
     q.b(0,0,0,2.797,2.352,.194,'lead');
     q.b(0,.111,.069,2.669,2.207,.067,(3*j+k+22)%5===0?'frost':'mist');
     for(const s of pair)q.b(s*.451,.162,.031,.067,2.251,.051,'white');
     q.b(0,.172,1.594,2.687,.068,.063,'milk');
     q.b(0,.044,-.084,2.938,.138,.492,'ash')
   }
   g.b(0,.531,Y-.724,26.976,.094,.267,'putty')
 }
 g.b(0,.228,24.72,27.024,.253,.926,'ash')
}
function gutter(g,x,z,a,n){
 const f=g.at(x,z,courtY,a);
 for(let j=0;j<n;j++){
   const x=j*5.72;
   f.b(x,0,-.013,2.029,.023,.324,'quartz');
   f.b(x-.784,-.497,-.024,.341,.038,.311,'ink');
   for(let i=-2;i<=2;i++)f.b(x-.784+i*.062,-.497,.014,.027,.008,.295,'lead')
 }
}
export function secondBuilding(root){
 const g=root.at(144,-47);
 innerFacade(root);
 upper(g,32.728,18.211,0,25.971);
 upper(g,45.547,30.816,-Q,24.871);
 // Short returns below the diagonal volume.
 for(const s of pair){
   const t=s<0?g.at(19.7,21.183,0,Q):g.at(42.192,43.133,0,P);
   t.b(0,-1.313,4.076,6.626,8.396,2.579,'cladding');
   t.b(0,-.065,3.893,6.648,.401,.43,'ash');
   for(const y of [4.104,8.052,12.113])t.b(0,-.069,y,6.731,.121,.402,'cream');
   // Edge of the stair bay and the recessed end of the diagonal facade.
   t.b(s*3.069,-.32,4.077,.766,8.312,1.883,'cladding');
   t.b(s*2.824,.062,.093,.133,12.284,.117,'white');
   for(let j=0;j<2;j++){
     const y=5.459+3.917*j;
     t.b(0,.051,y,4.714,2.185,.104,'mist');
     for(let k=-2;k<=2;k++)t.b(k*1.15,.129,y,.086,2.215,.075,'white');
     t.b(0,.169,y+1.393,4.705,.077,.086,'milk')
   }
 }
 gutter(g,24.811,24.582,0,3);
 gutter(g,39.4,28.797,-Q,3);
 const h=root.at(...bHall(0,0),0,southDoorAngle);
 for(let i=0;i<6;i++)for(let j=-2;j<=2;j++)h.spot(j*2.778,-(i+.5)*3.307,4.331,.1,'day',1.22,2.66);
 for(const u of [-5.713,5.713])h.b(u,-10.143,4.117,.336,.245,20.211,'white');
 for(const d of [1.134,9.23,12.923,19.673])h.b(0,-d,4.158,14.376,.188,.257,'wall');
 for(const s of pair)h.b(s*7.057,-11.083,.321,.497,.024,3.513,'slate');
 h.sign('policy',-7.071,-5.079,1.51,.732,1.023,Q);
 h.sign('policy',-7.063,-7.174,1.511,.732,1.024,Q);
 // Gallery ceiling panels, recesses, lift, and both T-shaped passages.
 for(const [x,z] of [[2.67,28.95],[8.554,28.95],[13.779,29.151],[16.063,33.111],[18.317,35.462],
   [28.812,46.138],[31.987,48.184],[37.315,48.171],[35.063,52.615],[35.063,57.937],[35.063,62.163],
   [15.506,25.596],[15.561,5.387],[15.561,10.664],[15.674,15.951],[12.014,16.193],[12.121,20.881],
   [16.683,20.816],[20.881,15.935],[44.533,15.992],[48.137,16.07],[48.082,20.628],[48.091,42.779],
   [48.021,46.435],[42.984,45.163],[42.839,49.041],[42.686,52.612],[53.881,48.329],[60.693,48.33]])
     g.panel(x,z,4.177,.631,.63,2.847);
 for(const x of [24.056,28.257,32.329,36.491,40.919])g.panel(x,15.841,4.357,.656,.628,2.902);
 for(const z of [23.42,27.417,31.54,35.559,39.582])g.panel(48.071,z,4.357,.677,.617,2.942);
 for(const s of pair){
   const f=s===1?g.at(31.991,15.96,.764):g.at(47.965,31.89,.764,-Q);
   for(const k of pair)f.b(0,k*2.267,-.031,15.192,.044,.271,'basin');
   f.sign('way',2.887,-2.302,.287,.473,.174);
   f.sign('way',s>0?-5.101:-3.573,-2.301,.287,.473,.174)
 }
 for(const [x,z,a] of [[37.899,49.817,P],[13.98,32.05,Q],[18.913,23.515,P],[46.759,51.849,P],[12.72,27.168,P]]){
   g.sign('way',x,z,.673,.373,.137,a)
 }
 for(const [x,z,a] of [[39.914,50.18,0],[12.93,13.791,0],[50.212,50.861,-Q]]){
   const p=g.at(x,z,.332,a);
   p.b(0,0,0,.491,.534,.276,'1:933735');
   p.sign('fire',0,.146,.069,.384,.374)
 }
}
