import * as T from 'three';
import {xin} from './places.js';
import {doorFraction} from './hall.js';
import {market,marketFixtures,floorPlan} from './market-plan.js';
import {buildKit,marketFloor} from './market-kit.js';
import {marketCounters} from './market-checkouts.js';
import {shopLayer} from './market-view.js';
import {stock} from './market-stock.js';

const {store}=xin;
const {level,left:L,right:R,annex:N,back:B,corner:C,halfDoor}=market;
const ceiling=market.ceiling-level;
const grey='#a7abac',brown='#48302c',dark='#2e3435',paper='#fffdf6',light='#f7fffe';
const pair=[-1,1];

function services(kit){
 const {frame,round,bulbs,low,foil}=kit;
 const slab=frame(),q=slab.box;
 // A single L-shaped suspended slab, with the deeper limb over the cup noodles.
 for(const [a,b,c,d] of [[L,R,B,0],[L,C,N,B]]){
   q((a+b)/2,(c+d)/2,ceiling+.02,b-a+.024,.112,d-c+.023,'#f2f1ec');
   if(b===R)continue;
   q((a+b)/2,(c+d)/2,ceiling-.011,b-a,.059,d-c,'#d7ded2')
 }
 // Blinds over the lower windows. The grille and the fan openings are above.
 function wall(x,z,az,w,color,blinds=false){
   const f=frame(x,z,az),b=f.box;
   b(0,0,ceiling/2,w,ceiling,.1,color);
   b(0,.061,.067,w,.14,.049,'#7d7770');
   if(!blinds)return;
   const n=Math.max(1,Math.round(w/3.08)),dx=w/n;
   for(let i=0;i<n;i++){
     const s=dx*(i+.5-n/2);
     b(s,.054,1.276,dx-.089,2.19,.018,'#b6b9bf');
     b(s,.075,2.605,dx-.094,.472,.037,'#424a4f');
     b(s,.082,2.361,dx,.069,.061,grey);
     b(s,.084,2.847,dx,.058,.057,'#82868a');
     if(!low)for(let j=0;j<16;j++)b(s+dx*((j+.5)/16-.5),.112,2.613,.022,.473,.027,'#c2c3c3');
     b(s-dx/2+.016,.083,1.517,.05,2.896,.047,'#b4afa6')
   }
 }
 wall(L+.032,(N-.015)/2,Math.PI/2,-N,paper,true);
 wall(R-.032,(B-.015)/2,-Math.PI/2,-B,paper,true);
 wall((L+C)/2,N+.031,0,C-L,'#7bb054');
 wall(C-.031,(N+B)/2,-Math.PI/2,B-N,paper);
 wall((C+R)/2,B+.031,0,R-C,paper);
 // Green wall wrap, flush service hatch and exposed pipes over the ramen.
 slab.panel('mural',-9.794,N+.086,2.411,4.42,1.211);
 q(-9.96,N+.124,1.722,1.582,1.026,.047,'#897659');
 for(const s of pair){
   q(-9.96+s*.39,N+.15,1.722,.75,.983,.042,'#b5976d');
   q(-9.96+s*.08,N+.193,1.671,.037,.135,.043,'#454238')
 }
 q(-10.503,N+.179,1.954,.192,.121,.011,'#373930');
 for(const x of [-11.81,-10.38])q(x,-11.575,2.98,.107,4.759,.107,grey,round,Math.PI/2);
 const conduit=frame(-9.786,N+.179,Math.PI/2);
 conduit.box(0,0,2.933,.113,4.42,.113,grey,round,Math.PI/2);
 q(-9.82,N+.399,2.867,4.422,.036,.104,'#7a8585');
 for(const x of [-9.92,-8.16])q(x,-11.566,3.007,.048,.053,4.557,grey);
 // Cream columns and white high-level ducts; two fans in the long grille.
 for(const x of [-11.7,-8.6,-4.3,1.47,3.59]){
   q(x,-4.46,ceiling-.114,.112,.203,8.89,'#dfded7')
 }
 for(const z of [-.91,-4.81,-7.18]){
   q(-4.19,z,ceiling-.11,15.39,.159,.15,'#cfceca');
   if(low)continue;
   for(const dz of [.135,.2])q(-4.19,z+dz,ceiling-.21,15.393,.042,.047,'#989a98')
 }
 for(const x of [-11.73,-4.3,3.59]){
   q(x,-8.73,1.51,.15,2.997,.15,'#fcf7e9',round)
 }
 const fan=frame(-11.884,-4.448,Math.PI/2);
 fan.box(0,0,2.598,7.668,.49,.035,'#485258');
 for(const x of [-3.45,3.45]){
   fan.box(x,.051,2.58,.478,.434,.079,'#263434');
   fan.box(x,.096,2.58,.389,.048,.389,'#717676',round,Math.PI/2);
   fan.box(x,.126,2.58,.106,.082,.106,dark,round,Math.PI/2);
   for(const s of pair){
     fan.box(x+s*.122,.149,2.573,.146,.059,.014,'#3b4544');
     fan.box(x,.149,2.573+s*.122,.059,.146,.014,'#3b4544')
   }
 }
 // Align the rows with the rest of the scene in the floor's reflection shader.
 for(let i=0;i<5;i++){
   const z=-8.1+1.95*i;
   for(let j=0;j<6;j++){
     const x=-10.8+2.4*j;
     q(x,z,2.772,2.34,.053,.084,grey);
     q(x,z,2.731,2.276,.042,.066,light,bulbs);
     for(const s of pair)q(x+s*.974,z,2.933,.013,.303,.015,'#737879')
   }
 }
 for(const x of [-11.07,-8.64]){
   q(x,-11.53,2.782,.083,.069,4.756,grey);
   q(x,-11.53,2.741,.058,.047,4.702,light,bulbs)
 }
 // Staff access is a closed door, not a continuation of the public aisle.
 const staff=frame(0,B+.102),b=staff.box;
 b(0,0,1.097,1.97,2.213,.098,'#372826');
 for(const s of pair){
   const u=s*.449;
   b(u,.067,1.042,.891,2.078,.057,'#59392f');
   for(const [y,h] of [[.649,.957],[1.463,.448],[1.882,.221]])for(const dx of pair){
     const x=u+dx*.196;
     b(x,.102,y,.344,h,.025,'#80534a');
     b(x,.121,y,.307,h-.042,.023,'#4c3030')
   }
   b(s*.093,.157,1.055,.069,.353,.057,grey);
   b(s*.154,.209,1.104,.201,.036,.065,'#d8d4c0')
 }
 staff.panel('staff',.459,.144,1.547,.779,.163);
 // A food guide poster to the right of the staff door. No private notices.
 b(1.716,.022,1.792,1.089,.781,.038,'#fffdf0');
 staff.panel('guide',1.716,.065,1.792,1.078,.77);
 staff.panel('print',2.528,.062,1.733,.462,.476);
 for(let i=0;i<5;i++)slab.floor('queue',.297,-2.214-i*1.211,.009,1.336,.126);
 for(let i=0;i<3;i++){
   const x=-2.205-i*2.245,z=-7.65;
   q(x,z,.007,.714,.008,.714,'#18649e',round);
   foil.disc('blue',x,z,.014,.347,low?16:28)
 }
 // Dark strips on the floor line up with the two sides of the doorway.
 for(const s of pair)q(s*1.193,-.709,.005,.071,.009,1.388,dark)
}

// Two pairs of clear, black-edged strips hang between the doors. The two
// strips of each pair fold together at the jamb, keeping their true widths.
// The outside glass leaves and their long handles stay open against the sides.
function hangingScreen(group,map,ht){
 const width=halfDoor/2,mid=ht/2;
 const cloth=new T.InstancedMesh(new T.BoxGeometry(width-.014,ht-.132,.007),
   new T.MeshPhongMaterial({color:'#dfe9ef',transparent:true,opacity:.19,depthWrite:false,shininess:115}),4);
 const edging=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:'#27292d'}),16);
 const notice=new T.Group(),sticker=buildKit(notice,map,true);
 sticker.frame().panel('print',0,.021,1.532-mid,.391,.264);sticker.finish();
 group.add(cloth,edging,notice);
 const trim=[];
 const strip=(u,y,w,h)=>trim.push(new T.Matrix4().makeScale(w,h,.014).setPosition(u,y,0));
 for(const sign of pair)strip(sign*(width-.014)/2,0,.014,ht-.117);
 strip(0,mid-.1,width-.019,.062);
 strip(0,.087-mid,width-.019,.087);
 for(const o of [cloth,edging]){
   o.instanceMatrix.setUsage(T.DynamicDrawUsage);
   o.boundingSphere=new T.Sphere(new T.Vector3(0,mid,.32),1.89)
 }
 const local=new T.Matrix4(),part=new T.Matrix4();
 let previous;
 return (p,eye)=>{
   const t=Math.max(doorFraction(p,store.center),doorFraction(eye,store.center));
   if(previous===t)return;
   previous=t;
   const a=.091+t*1.438,c=Math.cos(a),z=.079+width*Math.sin(a)/2;
   let index=0;
   for(const sign of pair)for(let k=0;k<2;k++){
     const x=sign*(halfDoor-(k+.5)*width*c);
     local.makeRotationY(sign*(k?-a:a)).setPosition(x,mid,z);
     cloth.setMatrixAt(index,local);
     if(index===0)local.decompose(notice.position,notice.quaternion,notice.scale);
     for(let j=0;j<4;j++)edging.setMatrixAt(index*4+j,part.multiplyMatrices(local,trim[j]));
     index++
   }
   cloth.instanceMatrix.needsUpdate=edging.instanceMatrix.needsUpdate=true
 }
}

function shopfront(group,kit){
 const {frame,glass,bulbs}=kit;
 const f=frame(),q=f.box;
 const ht=market.lintel-level;
 const cover='#dcc5ab',aluminium='#b8bebe';
 for(const [a,b] of [[-12.494,market.glassLeft],[market.glassRight,4.145]]){
   const w=b-a,mid=(a+b)/2,count=Math.max(1,Math.round(w/1.465));
   q(mid,.046,1.136,w,3.574,.181,cover);
   q(mid,.156,.122,w,.973,.153,'#a9917a');
   q(mid,.217,1.687,w-.061,2.243,.132,dark);
   q(mid,-.087,1.283,w-.032,2.64,.093,'#b8bbc0');
   q(mid,-.148,.059,w,.125,.098,'#766e67');
   q(mid,-.14,2.476,w,.081,.084,aluminium);
   for(let i=0;i<count;i++){
     const n=mid+w*((i+.5)/count-.5);
     q(n,.29,1.669,w/count-.069,2.153,.026,i%3===2?'#5e797f':'#48666d');
     q(n,.309,1.694,w/count-.114,2.061,.023,'#c6d6db',glass);
     q(n,-.149,2.724,w/count-.07,.366,.04,'#52606a');
     q(n-w/count/2,-.155,1.512,.044,2.754,.047,aluminium)
   }
   q(mid,.331,2.073,w,.053,.029,'#39939c');
   q(mid,.316,2.323,w,.047,.052,dark)
 }
 // True fixed glazing into the checkout and stationery desk. The base
 // and mullions stay solid to walkers and the third-person camera.
 for(const [a,b,n] of [[market.glassLeft,-halfDoor,2],[halfDoor,market.glassRight,3]]){
   const middle=(a+b)/2,w=b-a;
   q(middle,.058,-.12,w,.985,.252,'#a69580');
   q(middle,.148,.383,w,.084,.198,'#817b70');
   q(middle,.16,1.548,w-.028,2.27,.022,'#becfcf',glass);
   for(const y of [.429,2.36,2.684])q(middle,.148,y,w,.05,.082,dark);
   q(middle,.172,1.289,w,.049,.016,'#488888');
   for(let j=0;j<=n;j++)q(a+j*w/n,.132,1.549,.043,2.305,.09,'#455055')
 }
 q(-4.16,.146,2.892,16.59,.472,.36,cover);
 q(0,.268,ht-.024,2.546,.141,.256,'#20272d');
 q(0,.17,ht+.145,2.268,.235,.21,'#707b7c');
 f.panel('in',0,.329,ht+.157,.679,.196);
 for(const s of pair){
   q(s*(halfDoor+.044),.166,ht/2,.092,ht,.393,'#363c40');
   q(s*(halfDoor+.092),.31,ht/2,.034,ht,.033,aluminium)
 }
 q(0,-.135,ht-.059,2.315,.139,.259,aluminium);
 q(0,-.272,ht-.072,2.19,.062,.053,dark);
 q(0,.36,ht+.312,2.938,.037,.043,'#e9feff',bulbs);
 for(const s of pair){
   const x=s*(halfDoor+.089),end=market.openLeaf,span=end-.323,z=end-span/2;
   q(x,z,ht/2,.016,ht-.082,span,'#aacbd3',glass);
   q(x,end,ht/2,.017,ht-.072,.014,'#71908d');
   q(x,z,1.246,.019,.068,span,'#438e92');
   q(x,z,.08,.026,.063,span,'#4a4945');
   for(const side of pair){
     q(x+.068*side,end-.163,1.105,.034,1.184,.034,'#191c1e',kit.round);
     for(const y of [.71,1.5])q(x+.034*side,end-.163,y,.081,.028,.03,'#1f2222')
   }
   for(const y of [.18,ht-.175])q(x,.389,y,.042,.14,.104,aluminium)
 }
 q(0,.114,.013,2.26,.027,.336,aluminium);
 q(0,.84,.015,2.49,.033,1.033,'#3a3937');
 for(let j=0;j<15;j++)q(0,.388+.065*j,.034,2.456,.009,.028,'#4e4b49');

 return hangingScreen(group,kit.map,ht)
}

export function marketRoom(scene,{marketMap:map,low}){
 const group=new T.Group();
 group.position.set(store.center[0],level,-store.center[1]);
 group.rotation.y=store.az;scene.add(group);
 map.anisotropy=low?4:8;
 const facade=buildKit(group,map,low);
 const doors=shopfront(group,facade);
 facade.finish();doors(null);
 const backdrop=new T.Mesh(new T.BoxGeometry(market.glassRight-market.glassLeft+.12,2.82,.08),new T.MeshBasicMaterial({color:'#939a97'}));
 backdrop.position.set((market.glassRight+market.glassLeft)/2,1.29,-.31);group.add(backdrop);
 const room=new T.Group();group.add(room);
 // Register the floor's custom shader with the startup compiler. Stock
 // and fittings are still created only on the first close approach.
 marketFloor(room,marketFixtures,floorPlan);
 room.visible=false;
 let built=false;
 function update(camera){
   const {x,y,z}=camera.position;
   const dist=(x-store.center[0])**2+(z+store.center[1])**2+y*y;
   // Keep the storefront closed at overview scale even when the interior is culled.
   const near=dist<(low?38:54)**2;
   backdrop.visible=!near;room.visible=near;
   if(!near||built)return;
   const kit=buildKit(room,map,low);
   services(kit);marketCounters(kit);stock(kit);kit.finish();
   group.traverse(o=>o.layers.enable(shopLayer));
   built=true
 }
 return {doors,update}
}
