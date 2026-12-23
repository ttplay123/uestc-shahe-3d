import {fanPalms,northLights,trailAt} from './xin-north-plan.js';
import {lawnFinish} from './lawn-surface.js';
import * as T from 'three';
import {xin} from './places.js';
import {awningBeds,marketBeds,bikeScreen,lawn,hedges,palms,plantFront,cycadsByTank,homeBushes} from './xin-layout.js';
import {foliage} from './xin-leaves.js';
import {planting,palmBed,oldTrees} from './xin-verges.js';
import {contains} from './routes.js';

const {reform:r,club:k,guiFront:{hall}}=xin;
const greens=['#536831','#607642','#536539','#486333','#425b39','#395039'];
const bark='#796455',slate='#525c56',silver='#848980';
export function gardens(scene,kit){
 const {draw,segment,posts,rod,low,localBatches,plant,glowing,label}=kit;
 const shrubs=[],leaves=[],blades=[],vine=[],sprays=[];
 let state=2177;
 const rand=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
 const add=(list,f,x,z,h,w,a,d,color,tilt=0)=>{
   const [u,v]=f.at(x,z);
   const matrix=new T.Matrix4().makeRotationY(f.az+rand()*Math.PI*2);
   if(tilt)matrix.multiply(new T.Matrix4().makeRotationZ(tilt));
   matrix.scale(new T.Vector3(w,a,d));matrix.setPosition(u,h,-v);
   list.push([matrix,new T.Color(color).multiplyScalar(.825+rand()*.28)])
 };
 function bush(f,x,v,h,r,color){
   add(shrubs,f,x,v,h,r,.587*r,r*.926,color);
   for(let j=0;j<(low?5:12);j++){
     const a=j*2.4;
     add(shrubs,f,x+.63*r*Math.cos(a),v+.64*r*Math.sin(a),h+r*rand()*.17,r*.466,r*.365,r*.451,color)
   }
 }
 // Leaf sprays at the crown of a hedge and on the hanging wisteria.
 // Joined, folded blades soften the outline without an alpha-sorted shell.
 function sprig(){
   const pos=[],col=[];
   for(let j=0;j<5;j++){
     const a=j*2.4,d=.64+.31*Math.sin(6*j+.81);
     const point=(t,w,y)=>[t*Math.cos(a)+w*Math.sin(a),y,t*Math.sin(a)-w*Math.cos(a)];
     const base=point(-.047,0,0),left=point(d*.6,-.19,.36),right=point(d*.6,.18,.288);
     const rib=point(d*.52,0,.421),tip=point(d,0,.181*j-.165);
     pos.push(...base,...left,...rib,...left,...tip,...rib,...base,...rib,...right,...right,...rib,...tip);
     for(const v of [.4,.82,1,.79,.71,1,.46,.87,.63,.74,.94,.61])col.push(v,v,v)
   }
   const geometry=new T.BufferGeometry();
   geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   geometry.setAttribute('color',new T.Float32BufferAttribute(col,3));
   geometry.computeVertexNormals();return geometry
 }
 // A plump frond with two staggered rows of folded leaflets, reused at each azimuth.
 function fern(){
   const pos=[],colors=[];
   const point=(x,z,up=0)=>[x,Math.sin(x*2.6)*.43-.332*x-.44*Math.abs(z)+up,z];
   const tri=(a,b,c,t)=>{
     pos.push(...a,...b,...c);
     for(let i=0;i<3;i++)colors.push(t,t,t)
   };
   const count=low?10:18;
   for(let i=0;i<count;i++){
     const x=i/count,X=x+1/count,w=.127*Math.sin((x+.012)*3.052);
     for(const sign of [-1,1]){
       const a=point(x,0),b=point(X,0),c=point(x+.3/count,.036*sign);
       tri(a,b,c,.89);
       const end=point(x+.076,w*sign,-.078);
       tri(a,end,point(x+.7/count,.007*sign,.022),.67+.33*(i%3)/2);
       tri(b,end,point(x+.7/count,.007*sign,.022),.63+.13*(i%3))
     }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   g.computeVertexNormals();return g
 }
 // Broad, pleated fans at the gable, unlike the feather palms in
 // the other gardens. All the crowns share a single textured-light mesh.
 const fans=[];
 function fanLeaf(){
   const v=[],rgb=[],count=low?9:16;
   const tri=(a,b,c,m)=>{
     v.push(...a,...b,...c);
     for(const t of [m*.69,m,m*.95])rgb.push(t,t,t)
   };
   for(let j=0;j<count;j++){
     const p=j/count,b=p+1/count,m=(p+b)*.5;
     const blade=(u,t,ridge)=>{
       const a=(u-.5)*2.17,r=.608*t;
       return [.366+r*Math.cos(a),.032*Math.sin(4*u)+ridge-.343*t*t,r*Math.sin(a)]
     };
     const root=[.365,0,0],l=blade(p,.713,0),r=blade(b,.713,0),ridge=blade(m,.846,.044);
     const len=.9+.126*Math.sin(5+j*8.9);
     const tip=blade(m,len,-.068);
     tri(root,l,ridge,.92);tri(root,ridge,r,.71);
     tri(l,tip,ridge,.87);tri(ridge,tip,r,.78)
   }
   tri([0,0,0],[.44,-.04,-.018],[.44,.031,.02],.85);
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(v,3));
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   g.computeVertexNormals();return g
 }
 function palm(f,x,v,h,size=1){
   const q=draw(f),small=h<2;
   if(!small){
     q(x,v,.779,.453,1.554,.453,'#e7e5d8',posts);
     q(x,v,h/2+.718,.422,h-1.41,.422,bark,posts);
     for(let i=1.62;i<h;i+=.265)q(x,v,i,.445,.068,.445,i%1<.5?'#6e5642':'#9d8974',posts);
     for(let j=0;j<12;j++){
       const a=j*2.39;
       rod(f,[x,v,h-.1],[x+.383*Math.cos(a),v+.383*Math.sin(a),h-1.18-rand()*.915],.15,j%2?'#816243':'#64533a',.129)
     }
   }else q(x,v,h*.55,.393,h*.84,.399,bark,posts);
   if(f===xin.north.row&&!small){
     const count=low?21:34;
     for(let i=0;i<count;i++){
       const alpha=i*2.399,tilt=1.28-2.47*(i/count),w=size*(.794+rand()*.254);
       const m=new T.Matrix4().makeRotationY(alpha);
       m.multiply(new T.Matrix4().makeRotationZ(tilt));
       m.scale(new T.Vector3(w,w,w*.742));
       const [a,b]=f.at(x,v);
       m.setPosition(a,h+.216*Math.cos(i),-b);
       fans.push([m,new T.Color(i>count*.83?'#8b7545':['#6c7834','#74843a','#50622b','#4a5a25','#8a9641'][i%5])])
     }
     return
   }
   for(let j=0;j<(low?16:28);j++){
     const w=size*(.86+rand()*.32);
     add(leaves,f,x,v,h+rand()*.206,w,w,w,greens[j%6],(j%8-3)*.151)
   }
 }
 function tuft(){
   const pos=[],colors=[];
   for(let i=0;i<(low?7:14);i++){
     const v=i*2.4,d=.58+.365*Math.sin(i*4.54),end=.37+.27*Math.cos(i*9.31);
     const point=(r,y,w)=>[Math.cos(v)*r+Math.sin(v)*w,y,Math.sin(v)*r-Math.cos(v)*w];
     const a=point(0,0,-.085),b=point(0,0,.085),c=point(.51*d,.997,-.086),
           e=point(.51*d,.997,.086),tip=point(d,end,.007);
     pos.push(...a,...b,...c,...c,...b,...e,...c,...e,...tip);
     for(const t of [.42,.44,.89,.89,.44,1,.89,1,.68])colors.push(t,t,t)
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   g.computeVertexNormals();return g
 }
 // Batch the soil and turf from all beds into one mesh. Trunk positions,
 // kerbstones and the adjoining ground all use the same surveyed outlines.
 const soil=[],tint=[];
 function bed(f,outline,level=.117,color='#677447'){
   const ring=outline.map(([x,v])=>f.at(x,v)),c=new T.Color(color);
   const path=ring.map(p=>new T.Vector2(...p));
   for(const tri of T.ShapeUtils.triangulateShape(path,[]))for(const j of tri){
     const [x,y]=ring[j];
     soil.push(x,level,-y);tint.push(c.r,c.g,c.b)
   }
   for(let i=0;i<ring.length;i++){
     const a=ring[i],b=ring[(i+1)%ring.length];
     const grove=f===xin.north.row&&level===.097;
     segment(a,b,level*.54,grove?.049:.142,level*(grove?.96:1.18),grove?'#554c38':'#aaa894')
   }
 }
 function light(f,x,v){
   const q=draw(f);
   kit.lights.push([...f.at(x,v),3.64]);
   q(x,v,1.766,.087,3.48,.087,slate,posts);
   q(x,v,.415,.146,.796,.146,slate,posts);
   q(x,v,3.63,.214,.412,.214,'#f9eccf',glowing);
   q(x,v,3.868,.39,.075,.392,slate);
   q(x,v,3.936,.223,.081,.234,slate);
   for(const a of [-1,1])for(const b of [-1,1])q(x+a*.118,v+b*.118,3.63,.019,.405,.019,slate)
 }
 for(const [x,z,h,w] of fanPalms)palm(xin.north.row,x,z,h,w);
 for(const [x,z] of northLights)light(xin.north.row,x,z);
 bed(r,lawn,.128,'#9b9a55');
 const rr=draw(r);
 for(const [i,[x,v,radius]] of hedges.entries()){
   rr(x,v,.43,.093,.652,.096,bark,posts);
   bush(r,x,v,.826,radius,[1,2,4,6].includes(i)?'#664043':'#60733d')
 }
 light(r,3.92,6.21);light(r,14.54,7.311);
 rr(-5.24,6.81,1.579,.087,3.153,.087,silver,posts);
 // Preserve the photographed emergency wayfinding boards at the
 // T junction. They are scenery, independent of the walking route.
 function board(f,x,v,z,dir,text){
   const q=draw(f),u=x+dir*.589;
   q(u,v,z,1.178,.283,.054,'#285676');
   for(const s of [-1,1]){
     q(u,v+.033,z+s*.114,1.169,.014,.011,'#e4ebdd');
     kit.pitch(f,x+dir*1.239,v,z+s*.071,.209,.056,.057,-s*dir*.772,'#385d75');
     rod(f,[x+dir*1.171,v+.037,z+s*.112],[x+dir*1.286,v+.037,z],.017,'#f3f3df')
   }
   label(text,f.at(u,v+.036),f.az,1.017,.199,z,'#f2f1e2')
 }
 for(const [i,text] of ['应急监控','逃生路线','应急出口','应急供水'].entries())
   board(r,-5.24,6.81,2.97-i*.303,i%2?1:-1,text);
 for(const [start,end,z] of [[5.89,16.99,.679],[-21.22,-8.04,.834]]){
   for(let x=start;x<end;x+=.407)
     add(shrubs,xin.college,x,z,.469,.517,.387+rand()*.069,.526,greens[Math.floor(rand()*6)])
 }
 const home=xin.home;
 light(home,32.06,1.02);
 for(const [x,v] of [[32.59,15.81],[31.83,56.42]]){
   const q=draw(home);
   q(x,v,2.89,.109,5.72,.109,'#e1dfcf',posts);
   q(x+.126,v,2.371,.361,.517,.357,'#a9ada6');
   rod(home,[x,v,5.377],[x+.838,v,5.778],.078,'#ced3cc');
   q(x+.899,v,5.76,.51,.131,.252,'#9ca5a1');
   q(x+.93,v,5.693,.435,.053,.215,'#faf1cc',glowing)
 }
 // The planting bed follows the rounded corner without widening into the lane.
 bed(k,palmBed,.131,'#465331');
 for(const [i,[u,v]] of palms.entries())palm(k,u,v,5.55+.8*Math.cos(4*i),2.57);
 for(let j=0;j<62;j++){
   const v=-j*.436;
   const x=-9.41+j*.109;
   if(j%2===0)bush(k,x+.48,v,.391,.649,greens[j%5]);
   for(let a=0;a<(low?3:6);a++)add(blades,k,x+rand()*1.51,v+rand()*.42,.132,.463,.212+rand()*.176,.417,greens[a%6],.22)
 }
 for(let i=0;i<16;i++)bush(k,-2.61-i*.41,.92,.374,.623,greens[i%5]);
 plant.tank(plantFront,9,3,4.3);
 for(const v of [2.512,2.793])plant.pipe(plantFront,[[-5,v,.216],[-4.66,v,.637],[3.5,v,.637],[4.32,v,1.1],[4.32,v,2.17]],.128);
 plant.pipe(k,[[-17.53,-6.21,.663],[-17.53,-1.83,.663],[-18.23,-.571,.612],[-25.86,-.571,.612]],.119);
 const q=draw(k);
 for(let i=0;i<5;i++)q(-18.52-i*1.74,-.58,.331,.153,.608,.41,'#8c8175');
 for(const [x,v,h,size] of cycadsByTank)palm(k,x,v,h,size);
 // A clipped border, shaded lawn and low stone edging between the two
 // paved paths. Use the same corners on the map and collision surface.
 const [island,strip]=marketBeds;
 const awning=draw(xin.store);
 for(const [i,outline] of awningBeds.entries()){
   bed(xin.store,outline,.195,'#525b3a');
   const left=i?2.627:-10.61,right=i?4.878:-2.792;
   for(let j=0;j<(low?44:99);j++)add(blades,xin.store,left+rand()*(right-left),1.479+rand()*3.46,.197,.375,.26+rand()*.174,.366,greens[j%5]);
   for(let j=0;j<4;j++){
     const u=left+(right-left)*j/4;
     add(shrubs,xin.store,u,1.467,.614,.751,.553,.7,greens[(i+j)%6])
   }
   if(!i)for(const u of [-6.8,-3.57]){
     for(let j=-2;j<=2;j++){
       const x=u+j*.135,v=2.286+j*.084,h=3.59+.34*Math.cos(3*j);
       rod(xin.store,[x,v,.173],[x+j*.383,v+.29,h],.086,'#716556',.084,posts);
       rod(xin.store,[x,v,.173],[x+j*.137,v+.107,1.54],.091,'#e1e1d9',.092,posts);
       add(shrubs,xin.store,x+j*.379,v+.27,h+.545,1.043,1.085,.96,greens[j+2])
     }
   }
   for(let j=0;j<3;j++)awning(left+.319+j*.443,4.324,.356,.332,.329,.326,'#a69474',posts)
 }
 // Dense, low liriope under the two mature trees. Keep clear of the
 // inspection cover beside the service doors. Clipped hedges stay low
 // enough to see the parking lines and the wall from across the lane.
 for(const {face,outline,kind,rise} of planting){
   const dense=kind==='liriope',strip=kind==='border';
   const color={grass:'#96975a',shade:'#646c3c',border:'#506039',liriope:'#404928'}[kind];
   bed(face,outline,rise,color);
   const us=outline.map(p=>p[0]),vs=outline.map(p=>p[1]);
   const pitch=dense?(low?.47:.312):strip?(low?.736:.522):low?.938:.691;
   for(let i=0,x=Math.min(...us)+.112;x<Math.max(...us);i++,x+=pitch){
     for(let j=0,v=Math.min(...vs)+.132;v<Math.max(...vs);j++,v+=pitch){
       const a=x+pitch*(.25+rand()*.55),b=v+pitch*(.19+rand()*.62);
       if(!contains([a,b],outline)||face===xin.guiFront.facade&&a>28.14&&a<29.83&&b<4.86)continue;
       if(dense||strip){
         const pad=dense?.157:.138;
         if(!contains([a+pad,b],outline)||!contains([a-pad,b],outline)||
            !contains([a,b-pad],outline)||!contains([a,b+pad],outline))continue
       }
       const w=dense?.363:strip?.535:.476;
       const green=greens[(i*3+j+2)%6];
       if(dense||strip||rand()<.47)add(blades,face,a,b,rise-.007,w,.169+rand()*(dense?.248:.139),w,green);
       if((strip||dense)&&((i+j)%2===0||low))add(shrubs,face,a,b,rise+.057,w*.743,.113+rand()*.045,w*.71,green)
     }
   }
 }
 // Layered hedges and low trees behind the two visible bends.
 for(const [a,b] of [[42.19,5.17],[44.69,5.88],[47.84,4.46],[50.65,3.12],[45.53,16.72],
      [42.42,27.14],[42.44,30.88],[32.04,2.172],[33.53,61.67],[33.21,62.72]]){
   const r=a>35?1.037:.667;
   bush(home,a,b,.32+r*.37,r,a<36?'#664948':'#416234');
   if(a<40)continue;
   for(let j=-1;j<=1;j++){
     const t=2.147+Math.sin(a+j)*.304;
     rod(home,[a,b,.143],[a+.427*j,b-.102,t],.08,'#716352',.083,posts);
     add(shrubs,home,a+.521*j,b,t+.495,1.152,.994,1.25,greens[j+2])
   }
 }
 // Broad crowns at the two forks beside Guiyuan. These smaller leaf
 // clusters are attached to the ends of the lower spreading branches.
 for(const [i,[x,v]] of oldTrees.entries()){
   const f=xin.guiFront.facade;
   for(let j=0;j<7;j++){
     const a=j*2.399+i*.86+.34;
     const u=x+3.53*Math.cos(a),w=v+3.53*Math.sin(a),z=6.05+j*.527;
     for(let l=0;l<(low?3:6);l++){
       const b=a+l*2.13,r=.79+rand()*1.24;
       const dx=Math.cos(b)*r,dv=Math.sin(b)*r,height=z-.74+rand()*1.49;
       rod(f,[u,w,z],[u+dx,w+dv,height],.079,'#534233',.093,posts);
       add(shrubs,f,u+dx,w+dv,height+.23,1.316,.756+rand()*.38,1.49,['#36502c','#334635','#40602e','#486134'][l%4]);
       for(let n=0;n<3;n++)add(sprays,f,u+dx+Math.cos(n*2.1),w+dv+Math.sin(n*2.1),height-.26,.76,.66,.61,greens[(j+n)%6])
     }
   }
 }
 for(const [a,b] of [[36.46,2.13],[37.04,2.41],[37.56,2.06],[38.12,2.33],[38.77,2.13],[39.24,2.56]]){
   bush(xin.guiFront.facade,a,b,.473,.577,'#395334')
 }
 bed(hall,island,.158,'#697445');bed(hall,strip,.211,'#545935');
 const edge=(pts,height,rad,dark=false)=>{
   for(let i=1;i<pts.length;i++){
     const [u,v]=pts[i-1],[x,z]=pts[i];
     const n=Math.ceil(Math.hypot(x-u,z-v)/(.92*rad));
     for(let j=0;j<n;j++){
       const a=(j+.52)/n,t=u+(x-u)*a,p=v+(z-v)*a,c=dark?['#653c39','#764b40','#653d35'][j%3]:greens[(j+3)%6];
       add(shrubs,hall,t,p,height,rad,.73*rad,rad*.96,c);
       for(let k=0;k<(low?2:5);k++){
         const y=height+rad*(.54+rand()*.093),r=.25+rand()*.096;
         add(shrubs,hall,t+rad*(rand()*1.23-.62),p+rad*(rand()*1.37-.68),y,r,r*.68,r,c)
       }
       for(let k=0;k<(low?4:10);k++){
         const phi=2.37*k,dx=rad*.755*Math.cos(phi),dz=rad*.788*Math.sin(phi);
         const rz=.168+rand()*.117;
         add(sprays,hall,t+dx,p+dz,height+rad*(.63*rand()+.105),rz,rz,rz,dark?'#894747':greens[k%4],rand()-.55)
       }
       for(let k=0;k<(low?2:6);k++)add(blades,hall,t+rand()-.53,p+rand()-.5,.13,.27,.28+rand()*.146,.27,greens[k%6])
     }
   }
 };
 edge([[-31.76,-18.89],[-31.88,-12.94],[-31.57,-11.83],[-30.52,-11.55],[-20.15,-10.78],[-19.22,-11.53],[-18.04,-18.89]],.617,.705);
 edge([[-31.29,-19.55],[-24.13,-20.53],[-18.41,-19.37]],.707,.612,true);
 edge([[-21.99,-27.31],[-15.19,-26.32],[-9.39,-25.26]],.801,.778,false);
 edge([[-21.53,-27.83],[-16.23,-29.99],[-12.24,-31.84],[-10.82,-31.61]],.642,.618);
 for(const [u,v,h,w] of [[-29.32,-18.46,1.23,2.16],[-23.63,-12.54,.961,1.89],
   [-19.94,-13.38,1.42,1.761],[-9.17,-28.007,4.93,2.14],[-8.967,-25.65,1.4,1.42],[-11.63,-26.81,1.583,1.65],
   [-13.45,-27.66,1.84,1.759],[-10.86,-29.51,2.16,1.641]])palm(hall,u,v,h,w);
 for(let i=0;i<(low?101:222);i++)add(blades,hall,-31+rand()*11.95,-18.98+rand()*7.28,.14,.43,.162+rand()*.197,.39,greens[i%5]);
 for(let i=0;i<16;i++)bush(hall,-29.84+i*.67,-15.13-.262*i,.527,.637,greens[i%6]);
 for(const [x,v,c] of [[-24.68,-15.67,1.214],[-22.17,-12.51,.971]]){
   add(shrubs,hall,x,v,.48,c,.646,c*.667,'#918f82')
 }
 const block=draw(hall);
 // Low course of weathered blockwork, stone cap and kerb around the cycad.
 for(let i=0;i<13;i++){
   const u=-9.66-i*.235,z=-24.844-i*.038;
   for(let j=0;j<3;j++)block(u+(j%2)*.078,z,.119+j*.113,.222,.097,.214,['#837e68','#969482','#93947d'][(i+j*2)%3]);
   block(u,z,.433,.242,.054,.246,'#a29e8a')
 }
 block(-8.197,-24.547,.435,.819,.148,.084,'#67695c');
 // The fence and the solid back of the scooter canopy close this short
 // recess. Its only entrance is between the raised bed and the heat pump.
 for(let j=1;j<bikeScreen.length;j++){
   const [u,v]=bikeScreen[j-1],[x,z]=bikeScreen[j],len=Math.hypot(x-u,z-v);
   const n=Math.ceil(len/1.53);
   const a=hall.at(u,v),b=hall.at(x,z);
   segment(a,b,1.141,.087,2.226,'#939f99');
   for(const h of [.178,1.139,2.262])segment(a,b,h,.127,.074,slate);
   for(let i=0;i<=n;i++)block(u+(x-u)*i/n,v+(z-v)*i/n,1.15,.097,2.31,.097,slate)
 }
 for(let i=0;i<6;i++)block(-9.26+i*1.213,-30.78,2.383,.062,.065,3.214,slate);
 for(let j=0;j<9;j++)block(-6.19,-32.28+j*.374,2.452,6.29,.039,.041,'#686d69');
 // Ribbed translucent roof, posts, red elbow pipe and service warning.
 for(let j=0;j<50;j++)block(-9.296+j*.126,-30.78,2.477,.043,.027,3.258,'#95998d');
 for(const u of [-9.26,-5.58,-3.07]){
   block(u,-29.22,1.218,.072,2.431,.079,slate);
   block(u,-29.22,.153,.126,.242,.143,'#858675')
 }
 block(-6.45,-32.259,1.593,1.116,.361,.047,'#28597c');
 label('电动车停放区',hall.at(-6.45,-32.222),hall.az,1.036,.161,1.592,'#eaf3f3');
 plant.pipe(hall,[[-9.545,-28.35,.6],[-9.535,-28.35,.87],[-9.392,-28.354,1.024],[-9.204,-28.354,1.024]],.109);
 block(-9.273,-28.354,1.021,.218,.165,.16,'#944332');
 block(-9.52,-28.35,.893,.221,.048,.21,'#632d20',posts);
 block(-9.543,-28.29,.629,.273,.102,.461,'#a8422d');
 block(-9.543,-28.29,.953,.159,.296,.158,'#9a3827',posts);
 block(-9.543,-28.29,1.13,.212,.079,.212,'#b7432e',posts);
 // Trailing ivy at the lattice end, with smaller pots opposite the side door.
 for(let i=0;i<12;i++){
   const u=-8.981+rand()*4.48,v=-24.13+rand()*3.748;
   const n=low?5:10;
   for(let j=0;j<n;j++){
     const z=v+.26*Math.cos(j*1.73),x=u+.27*Math.sin(j*1.71);
     const y=3.87-(j/n)**2*(.226+.74*(i%4===1));
     add(vine,hall,x,z,y,.219,.078,.128,i%3===1?'#748d37':greens[i%5],.49*Math.cos(j));
     if(!low)add(vine,hall,x-.17,z+.087,y+.047,.189,.071,.092,greens[j%5],-.44)
   }
 }
 // Climbing stems and individual sprays follow the crossed bars.
 for(let i=0;i<(low?36:92);i++){
   const u=-9.2+rand()*5.68,v=-24.35+3.93*rand();
   const h=3.789+rand()*.277;
   add(vine,hall,u,v,h,.57,.134,.33,greens[i%6],rand()*.3-.16);
   for(let j=0;j<(low?2:5);j++)add(sprays,hall,u+rand()-.46,v+rand()-.51,h+.12,.377,.29,.429,i%5?'#78933b':'#a1a943',rand()*.82-.43)
 }
 // Ivy drapes down the restaurant-side post and curls along the crossbeam.
 // The centre of the passage stays clear at head height.
 for(let i=0;i<(low?16:30);i++){
   const start=-20.19-rand()**2*3.56,sag=.19+rand()*(start> -20.87?2.86:.69);
   const length=Math.ceil(sag/.119),stem=-8.92+rand()*.38;
   for(let j=0;j<length;j++){
     const y=3.917-j*.119,z=start+.123*Math.sin(i+j*.87),x=stem+.109*Math.sin(j*.9);
     if(!low)rod(hall,[x,z,y],[stem+.109*Math.sin(j*.9+.9),start+.123*Math.sin(i+j*.87+.87),y-.119],.018,'#746039');
     add(vine,hall,x-.116,z,y,.179,.064,.133,greens[(i+j)%6],.44);
     add(vine,hall,x+.061,z+.138,y+.055,.177,.079,.138,(i+j)%4?'#58762e':'#8c9a39',-.674);
     add(sprays,hall,x-.151,z,y,.269,.279,.234,greens[(i+j)%4],-.854);
     if((i*9+j)%27===1)add(sprays,hall,x-.27,z,y+.068,.135,.122,.161,'#bc4264',.58)
   }
 }
 for(let j=0;j<11;j++){
   const z=-20.304+.075*Math.sin(j*3.816),x=-8.972+rand()*.29;
   const y=3.756-j*.219;
   rod(hall,[x,z,y],[x+.05,z,y-.294],.034,'#655e39');
   for(let i=0;i<4;i++)add(vine,hall,x+rand()*.394,z+rand()*.256,y+rand()*.144,.19,.082,.133,greens[(i+j)%6],.64)
 }
 for(let j=0;j<4;j++)for(let i=0;i<6;i++){
   const x=3.929+i*.532,v=-23.818,h=.618+.585+j*.621;
   for(let n=0;n<(low?3:6);n++)add(vine,hall,x+.169*Math.sin(n*2.43),v+Math.cos(n*2.43)*.171,h+rand()*.155,.121,.062,.108,greens[(n+j)%6],.69);
   if((i+j)%4===1)for(let n=0;n<6;n++)add(vine,hall,x+.079*Math.cos(n*1.71),v+.389,h-n*.118,.111,.057,.087,greens[n%6],-.49)
 }
 // Low clipped borders between the blue racks and the ground-floor
 // windows. Keep all foliage inside the two strips, clear of the steps.
 for(const [x0,x1,z] of [[6.12,29.16,2.177],[-26.1,-21.87,1.391],[-28.1,28.21,14.22],[-29,-5.31,32.77],
      [6.12,28.14,32.63],[-29,-6.8,44.854],[5.23,29.2,44.854]]){
   for(let x=x0;x<x1;x+=.51){
     const r=.358+rand()*.061;
     add(shrubs,xin.home,x,z,.284,r,.198,r*1.25,greens[2+Math.floor(rand()*4)]);
     for(let j=0;j<(low?1:3);j++){
       add(blades,xin.home,x+rand()*.528,z+rand()*.634-.32,.108,.181,.231+rand()*.109,.232,greens[j+1])
     }
   }
 }
 for(const x of homeBushes)bush(xin.home,x,15.419,.606,.873,'#5a7538');
 const {row,four}=xin.north;
 for(let i=0;i<31;i++)bush(row,-25+i*.535,10.319-i*.006,.479,.484,greens[i%5]);
 for(let i=0;i<5;i++)bush(four,4.69+i*.78,1.006,.724,.339,greens[i%6]);
 for(let j=0;j<15;j++)bush(four,6.38+j*.629,1.659,.649,.615,greens[j%5]);
 for(const [x,z,h,w] of [[-24,11.3,1.173,.949],[-37.27,49.8,.92,1.021],
   [-38.7,52.4,1.25,1.39],[-29.76,55.1,1.31,1.39]])palm(row,x,z,h,w);
 // Irregular, open-stemmed plants. Keep the laundry and the short
 // view through the wire boundary unobstructed at eye height.
 for(let i=0;i<62;i++){
   const z=40.39+i*.481,[u,r]=trailAt(z);
   for(const side of [-1,1]){
     if(side<0&&z<48.2)continue;
     const bit=z<48||side<0&&z>52.41&&z<59.85;
     const x=u+side*(r+.29+rand()*.71);
     const h=bit?.16+rand()*.238:.33+rand()*.495;
     for(let j=0;j<(low?3:6);j++){
       const a=x+.27*Math.cos(j*2.4),b=z+.33*Math.sin(j*2.4);
       add(blades,row,a,b,.084,h*.74,h,h*.83,greens[(i+j)%6]);
       if(!low)add(sprays,row,a,b,h*.89,.368,.299,.411,greens[j%6],rand()*.658)
     }
     if(bit||i%3!==0)continue;
     // Leave space for the eyes and shoulders, even on the last turn.
     const tip=x+side*(z>63?.93:.46);
     const center=tip+side*(.513+rand()*.469);
     const H=h+rand()*1.351+.362;
     rod(row,[center,z,.09],[tip,z,H],.058,'#514732',.05,posts);
     for(let j=0;j<6;j++){
       const b=z+.618*Math.sin(j*2.4),a=tip+.59*Math.cos(j*2.4),y=H*(.582+j*.083);
       rod(row,[tip,z,H],[a,b,y],.029,'#5f533a');
       add(shrubs,row,a,b,y,.563,.36,.559,greens[(i+j)%6],.279);
       for(let m=0;m<3;m++)add(sprays,row,a+.433*Math.cos(m*2.36),b+.423*Math.sin(m*2.36),
         y+.184,.591,.418,.488,greens[(j+m)%6],rand()-.49)
     }
   }
 }
 for(let i=0;i<10;i++){
   bush(row,-35.08+i*.79,71.21,.64+rand()*.487,.877,greens[i%6]);
   add(sprays,row,-35.04+i*.78,70.32,.386,.614,.39,.534,greens[(i+2)%6],-.46);
   add(shrubs,row,-34.78+i*.846,72.89,1.94,1.42,1.89,1.46,greens[i%5])
 }
 // Branch sprays overhang single-file sections, with holes to the sky.
 for(const z of [49.61,51.28,60.11,63.87,67.52]){
   const [x]=trailAt(z),s=z%2>1?1:-1;
   rod(row,[x+s*2.591,z,.06],[x+s*2.12,z,3.48],.13,'#584930',.14,posts);
   rod(row,[x+s*2.12,z,3.48],[x-s*.486,z+.48,4.539],.084,'#584930',.082,posts);
   for(let i=0;i<8;i++){
     const a=x+s*(1.84-.269*i),b=z+.921*Math.cos(i*7.23),y=3.74+.082*i;
     add(shrubs,row,a,b,y,.993,.551,.937,greens[i%5]);
     for(let j=0;j<4;j++)add(sprays,row,a+.49*Math.cos(j*1.69),b+Math.sin(j*1.69)*.619,
       y-.426,.54,.571,.68,greens[j],-.88)
   }
 }
 const base=new T.BufferGeometry();
 base.setAttribute('position',new T.Float32BufferAttribute(soil,3));
 base.setAttribute('color',new T.Float32BufferAttribute(tint,3));
 base.computeVertexNormals();
 const vegetation=new T.Mesh(base,lawnFinish(scene,new T.MeshLambertMaterial({vertexColors:true}),true));
 vegetation.receiveShadow=true;scene.add(vegetation);
 const sphere=new T.IcosahedronGeometry(1,1),position=sphere.attributes.position;
 for(let i=0;i<position.count;i++){
   const x=position.getX(i),y=position.getY(i),z=position.getZ(i),s=1+.1*Math.sin(81*x+212*y-49*z);
   position.setXYZ(i,x*s,y*s,z*s)
 }
 sphere.computeVertexNormals();
 const greenery=foliage(kit.leaf);
 localBatches(sprays,sprig(),new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),false,55);
 localBatches(shrubs,sphere,greenery,true,55);
 localBatches(vine,new T.IcosahedronGeometry(1,0),greenery,false,55);
 localBatches(blades,tuft(),new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),false,55);
 localBatches(fans,fanLeaf(),new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),true,65);
 localBatches(leaves,fern(),new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),true,55)
}
