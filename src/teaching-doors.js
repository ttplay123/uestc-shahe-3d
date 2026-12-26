import {pair,P,rim} from './teaching-kit.js';
import {faculty} from './faculty-plan.js';
import {second} from './second-plan.js';

// Exterior and return faces of the bronze leaves both have recessed
// panels. A hinged leaf uses exactly the axis and width of the collider.
function pull(g,x,w,h,c='silver',inset=.065){
 const z=w/2+inset;
 for(const dir of pair){
   for(const y of [.84,h-.075])g.rod(x,dir*(w/2-.019),y,x,dir*z,y,.017,c);
   g.post(x,dir*z,.763,.018,h-.763,c,9);
   for(const y of [.758,h-.017])g.post(x,dir*z,y,.024,.031,c,9)
 }
}
function paneLeaf(g,w,h,type,s){
 const bar=type==='foyer'||type==='blue',dark=type==='darkGlass';
 const white=type==='white'||type==='fire',side=type==='brass';
 const c=white?(type==='white'?'wall':'panel'):side?'brass':dark?'ink':'bronze';
 if(bar||dark){
   for(const k of pair)g.b(0,0,k<0?.033:h-.076,w,.052,.071,dark?'ink':'silver');
   if(dark)for(const k of pair)g.b(k*(w/2-.035),0,.085,.07,h-.162,.108,c);
   g.pane(0,0,.083,w-(dark?.14:.012),h-.157,'clear');
   if(bar)for(const k of pair)g.sign('stripe',0,.015*k,.929,w-.01,.133,k<0?P:0);
   pull(g,-s*(w/2-.116),.025,h-.335,dark?'silver':'lead');
   return
 }
 if(white){
   g.b(0,0,.03,w-.009,h-.03,.073,c);
   for(const k of pair){
     if(type==='white'){
       for(const [y,H] of [[.18,.405],[.79,h-.981]]){
         const f=g.at(0,.041*k,0,k<0?P:0);
         rim(f,0,0,y,w-.26,H,.022,'putty',.027);
         f.b(0,.013,y+.032,w-.325,H-.064,.021,'wall')
       }
     }
     const u=-s*(w/2-.131);
     g.b(u,.041*k,.876,.069,.263,.021,'lead');
     g.b(u+.053*s,.098*k,1.03,.145,.025,.034,'ink');
     g.b(u,.063*k,1.03,.027,.025,.067,'ink');
     g.b(s*w*.283,.048*k,h-.139,.244,.074,.069,'silver')
   }
   return
 }
 if(type==='granite'){
   rim(g,0,0,.032,w,h-.032,.09,'bronze',.098);
   g.pane(0,0,.113,w-.19,h-.201,'smoke');
   pull(g,-s*(w/2-.176),.098,1.55,'brassy');
   return
 }
 g.b(0,0,.024,w,h-.024,.098,c);
 for(const k of pair){
   const f=g.at(0,.062*k,0,k<0?P:0);
   rim(f,0,0,.121,w-.126,h-.243,.041,side?'brassy':'brass',.047);
   for(const [y,H] of [[.219,.329],[.637,h-1.353],[h-.62,.395]]){
     f.b(0,.022,y+.009,w-.315,H-.018,.039,'walnut');
     rim(f,0,.044,y,w-.266,H,.017,'brass',.026)
   }
   if(side)for(const y of [.18,.529,1.863,h-.228])f.b(.042*s*k,.045,y,w-.186,.139,.038,'brassy');
   else for(const y of [.546,1.926])f.b(0,.062,y,w-.146,.053,.051,'brassy')
 }
 pull(g,-s*(w/2-.169),.2,1.797,'brassy')
}
function tunnel(g,w,h,top,c,depth){
 for(const s of pair){
   g.b(s*(w/2-.042),0,0,.085,h,depth,c);
   g.b(s*(w/2+.103),0,0,.216,h+.209,depth-.029,c)
 }
 g.b(0,0,h,w+.225,.175,depth+.001,c);
 if(top>h+.175)g.b(0,0,h+.175,w+.112,top-h-.175,depth-.276,'wall')
}
// The academic centre has a clear central pair between fixed leaves.
// At Teaching 2 all three pairs fold open under a continuous header.
function shopfront(g,w,h,clear,k){
 const span=(w-clear)/4;
 for(const s of pair){
   if(span>0)for(const j of [0,1]){
     const f=g.at(s*(clear*.5+(j+.5)*span),0);
     paneLeaf(f,span-.008,h-.009,k,j===0?-s:s);
     f.b(0,0,.085,span-.02,.031,.057,'ink');
     for(const t of [.055,h-.172])f.b(s*(span/2-.069),0,t,.116,.111,.093,'silver')
   }
   g.b(s*(clear/2+.007),0,.045,.048,h-.053,.083,'lead')
 }
 g.b(0,.02,.001,w-.02,.012,.157,'lead');
 const steel=k==='blue'?'ink':'bronze';
 for(const s of pair){
   const t=g.at(0,.132*s,0,s<0?P:0);
   t.b(0,0,h-.062,w+.126,.071,.173,steel);
   t.b(0,0,h+.045,w+.114,.017,.187,'silver');
   if(s<0){
     t.b(0,.083,h+.089,.517,.201,.087,'lead');
     t.sign('exit',0,.136,h+.102,.486,.173)
   }
 }
}
function door(root,f){
 const {x,z,a,w,y,type:k,group}=f,g=root.at(x,z,y,a);
 const main=root.level===faculty,teach=root.level===second;
 const glass=['blue','foyer','darkGlass'].includes(k),low=group==='garden'||group==='end';
 const h=low?2.513:k==='dark'?2.978:k==='foyer'?2.91:k==='bronze'?2.776:k==='brass'?2.658:k==='blue'?2.495:2.47;
 const top=low?4.19-y:main?k==='brass'?3.766:4.362:teach?4.387-y:4.25;
 const c=low?'ash':k==='granite'||k==='dark'?'basin':k==='bronze'?'bronze':k==='brass'?'slate':k==='foyer'?'bronze':k==='darkGlass'?'jet':'silver';
 if(k==='roll'){
   for(const s of pair){
     g.b(s*(w/2-.042),0,-.076,.092,3.873,.144,'silver');
     g.b(s*(w/2-.129),0,3.041,.237,.524,.27,'lead')
   }
   g.b(0,0,3.598,w+.212,.42,.546,'silver');
   for(let j=0;j<6;j++)g.b(0,0,3.581-j*.087,w,.028,.052,'silver');
   return
 }
 if(k==='fire'){
   g.b(0,0,h,w,top-h,.193,'chalk');
   rim(g,0,0,.004,w,h+.091,.249,'panel',.067)
 }else if(glass){
   const mid=k==='blue'?2.539:k==='darkGlass'?2.693:3.194;
   const above=k==='darkGlass'?3.536:top;
   g.b(0,0,h,w,mid-h+.03,.219,c);
   // The first hall opens under a solid lintel at the porch
   // soffit. Avoid a glass plane passing through both ceiling slabs.
   if(k==='foyer')g.b(0,0,mid+.021,w+.055,top-mid+.093,.297,c);
   else g.b(0,0,above-.107,w+.049,top-above+.116,.269,c);
   if(k==='blue'){
     g.b(0,-.037,h+.044,w,1.075,.179,'pearl');
     rim(g,0,-.139,0,w+.364,h+1.202,.099,'slate',.105);
     g.b(0,-.225,h+1.109,w+.238,.068,.101,'lead')
   }else if(k!=='foyer'&&above-.152>mid)g.pane(0,0,mid+.03,w,above-mid-.128,'sky');
   for(const s of pair){
     g.b(s*(w/2-.046),0,0,.093,above-.107,.173,c);
     if(k==='darkGlass')g.b(s*w*.236,0,mid,.063,above-mid-.107,.127,c)
   }
   if(k==='foyer'){
     // Projecting bronze lintel spans the whole recessed glass front.
     g.b(0,.571,h+.261,3.936,.341,.034,'brass');
     g.sign('center',0,.597,h+.294,3.847,.265)
   }
 }else{
   tunnel(g,w,h,top,c,k==='bronze'?.551:.486);
   if(k==='brass'||k==='granite')for(const s of pair){
     g.b(s*(w/2+.208),0,0,.156,h+.298,.528,'slate');
     g.b(s*(w/2+.089),0,0,.043,h+.156,.544,'silver')
   }
 }
 const clear=f.clear??w;
 if(f.clear||f.bays)shopfront(g,w,h,clear,k);
 if(k!=='dark'&&!f.clear&&!f.bays){
   for(const s of f.internal?pair:[-1]){
     const t=g.at(0,.304*s,h+.202,s<0?P:0);
     t.b(0,0,0,.492,.183,.046,'lead');
     t.sign('exit',0,.035,.012,.463,.156)
   }
 }
 for(const {u:pivot,s,turn,width} of f.hinges){
   if(f.clear||f.bays){
     g.b(pivot,0,h-.099,.184,.096,.124,'silver');
     g.b(pivot,0,.014,.172,.026,.136,'ink')
   }
   const u=g.at(pivot,0,0,turn);
   paneLeaf(u.at(-s*width/2,0),width,h-.012,k,s);
   for(const h0 of [.283,h-.36])u.post(0,0,h0,.049,.163,'silver',8)
 }
 if(low){
   // Butt the stone surround into the cladding, ahead of its most
   // projecting course, including the back entrance on the east side.
   if(group==='end'){
     const z=.349;
     g.b(0,z,h+.011,4.594,1.336,.116,'granite');
     g.b(0,z+.017,h-.014,w+.029,.086,.14,'stone');
     // Hinged fanlight above the short-wing door (night arrival).
     const lite=g.at(0,z+.093,h+.254);
     lite.b(0,0,0,w-.091,.818,.095,'lead');
     lite.b(0,.055,.041,w-.169,.736,.045,'frost');
     for(const x of [-.95,-.47,0,.47,.95])lite.b(x,.099,.021,.053,.776,.062,'wall');
     lite.b(0,.103,.49,w-.148,.036,.046,'wall');
     lite.b(0,.103,-.045,w+.041,.066,.287,'dove');
     const vent=lite.at(.933,.148,.021,.57);
     rim(vent,-.444,0,0,.897,.75,.047,'silver',.038);
     vent.pane(-.444,0,.042,.819,.658,'clear');
     vent.b(-.452,.026,.017,.032,.715,.047,'silver');
     for(const s of pair){
       g.b(s*(w/2+.624),z,-.391,1.241,h+.395,.116,'granite');
       g.b(s*(w/2+.036),z+.037,0,.071,h,.079,'lead')
     }
   }
   for(const s of pair){
     g.b(s*(w/2+.254),.258,.005,.061,h+.083,.053,'dove');
     if(group==='end')for(const [i,H] of [1.336,1.77,2.204].entries()){
       const u=s*(w/2+.691);
       g.b(u,.438,H,.687,.334,.069,'brassy');
       g.sign('plaque'+i,u,.481,H+.017,.664,.293)
     }
   }
 }else if(k==='granite'||k==='brass'){
   const offset=k==='brass'?w/2+.51:w/2+.586;
   g.b(-offset,-.193,1.34,.293,.219,.285,'brassy');
   g.sign('plaque0',-offset,-.346,1.355,.264,.18,P)
 }
}
function arch(g,w,h,y){
 const path=[],n=24,c='bronze';
 for(let i=0;i<=n;i++)path.push([-w/2*Math.cos(P*i/n),y+h*Math.sin(P*i/n)]);
 g.solid(path,-.05,.1,'screen',true);
 for(const s of pair){
   const f=g.at(0,s*.077,0,s<0?P:0);
   for(let i=1;i<=n;i++){
     const [x,Y]=path[i-1],[u,v]=path[i];
     f.rod(x,0,Y,u,0,v,.078,c);
     f.rod(x,.049,Y-.063,u,.049,v-.063,.016,'brassy');
     if(i%4===0&&i<n)f.rod(0,.006,y,u,.006,v,.027,'brass')
   }
   f.b(0,0,y-.052,w,.094,.153,c);
   for(let j=0;j<12;j++){
     const a=j*P/12,b=(j+1)*P/12;
     f.rod(w*.184*Math.cos(a),.063,y+h*.371*Math.sin(a),w*.184*Math.cos(b),.063,y+h*.371*Math.sin(b),.019,'brassy')
   }
 }
}
// One arch spans BOTH open leaves and the intervening wall. The
// narrower round-headed portals either side were shut in M2.
function principal(g){
 const z=1.58,y=.9;
 for(const s of pair){
   const x=s*6.331;
   const doorway=g.at(x,z,y);
   for(const k of pair)for(const side of pair){
     const t=doorway.at(side*.529,k*.233,0,k<0?P:0);
     paneLeaf(t,1.052,2.674,'bronze',side*k);
     for(let j=0;j<4;j++)t.b(0,.124,.75+.278*j,.763,.117,.02,'22:5e5850')
   }
   for(const k of pair){
     const t=doorway.at(0,k*.267);
     arch(t,2.258,1.078,2.681);
     t.b(1.106,0,0,.135,2.714,.16,'bronze');
     t.b(-1.106,0,0,.135,2.714,.16,'bronze')
   }
   arch(g.at(0,z+s*.32,y),6.59,1.024,2.901)
 }
 for(const k of pair)g.at(0,z+k*.202,y,k<0?P:0).sign('seal',0,0,1.271,.509,.509)
}
export function portals(g){
 for(const d of g.level.doors)door(g,d);
 if(g.level===faculty){
   principal(g);
   for(const o of faculty.objects)if(o.kind==='shutRear'){
     const f=g.at(o.x,o.z,o.y,o.a);
     for(const s of pair){
       paneLeaf(f.at(s*o.w/4,.16),o.w/2,2.565,'white',s);
       paneLeaf(f.at(s*o.w/4,-.16),o.w/2,2.565,'white',s)
     }
     tunnel(f,o.w,2.579,3.362,'ash',.506)
   }
 }
}
