import * as T from 'three';
import {main,angle,south} from './places.js';
import {contours} from './west-gym.js';
import lettering from './art/west-letters.json' with {type:'json'};
import {monument,gateChecks,gateShutters,gateBallX,gateCanopy,gateGlass} from './south-layout.js';

const {axis,face}=south;
const shadow='#545959',slate='#606668',trim='#737d80',aluminium='#b7bcb9',steel='#8e999d',pale='#d6d4c9';
const both=[-1,1];

// The face leans back towards the university. Project every vertex of the
// metal lettering onto the same plane as the joints in the stone.
function nameStone({scene,draw,stone,quad,hitBox}){
 const q=draw(monument),top=2.25,base=.23,half=4.206;
 const front=y=>.48-(y-base)*.328;
 q(0,0,.131,8.55,.205,1.056,'#70777a',stone);
 q(0,-.349,(base+top)/2,half*2,top-base,.274,'#b6b9b5',stone);
 q(0,-.334,top,.032+2*half,.078,.31,'#cbcdc7',stone);
 for(const s of both)quad(monument,[s*half,-.219,base],[s*half,front(base),base],[s*half,front(top),top],null,'#989c9a');
 const section=(x,u,d,col)=>quad(monument,[x,front(base)+d,base],[u,front(base)+d,base],
   [u,front(top)+d,top],[x,front(top)+d,top],col);
 section(-half,half,0,'#737a7d');
 for(let j=0;j<8;j++){
   const x=half*(j/4-1);
   section(x+.008,x+half/4-.008,.007,['#c8c8bf','#c6c8c1','#caccbf','#c7c9c3'][j%4])
 }
 const geometry=new T.ExtrudeGeometry(contours(lettering,1.031,1.054,1.313),{depth:.045,bevelEnabled:false});
 const p=geometry.attributes.position;
 for(let i=0;i<p.count;i++)p.setZ(i,front(p.getY(i))+.013+p.getZ(i));
 geometry.computeVertexNormals();
 const mesh=new T.Mesh(geometry,new T.MeshPhongMaterial({color:'#14252e',specular:'#789799',shininess:26}));
 mesh.name='south-gate-name';mesh.rotation.y=monument.az;
 mesh.position.set(monument.center[0],0,-monument.center[1]);mesh.castShadow=mesh.receiveShadow=true;
 scene.add(mesh);
 hitBox('G00',monument.center,angle,8.44,top,1,top/2)
}

// Shield wall and two unequal granite wings, with one narrow glass slit.
function gatePiers({draw,block,stone,panes,hitBox,quad,caps}){
 const q=draw(axis);
 for(const [x,w,z,d,h] of [[15.19,3.48,73.7,5.77,8.9],[20.216,4.1,73.88,6.03,10.7]]){
   q(x,z,h/2,w,h,d,'#777f80',block);
   q(x,z-d/2-.021,h/2,w+.01,h,.114,'#aaa9a4',block);
   const n=Math.round(h/.838);
   for(let i=0;i<4;i++)for(let j=0;j<n;j++)
     q(x+w*((i+.5)/4-.5),z+d/2+.035,(j+.5)*h/n,w/4-.014,h/n-.014,.081,
       ['#c1c2bc','#bbbdb8','#c3c5c1','#bfc0ba'][(i*2+j+j%2)%4],stone);
   q(x,z,h+.063,w+.109,.134,d+.2,trim,stone);
   for(const s of both){
     q(x+s*(w/2+.023),z,h/2,.078,h,d,'#929795',block);
     for(let j=1;j<n;j++)q(x+s*(w/2+.071),z,h*j/n,.024,.019,d,'#454947')
   }
   hitBox('G00',main(x,z),angle,w,h,d,h/2)
 }
 q(17.56,73.81,4.43,2.35,8.86,5.2,slate,block);
 q(17.56,76.46,7.98,2.35,1.84,.105,'#b4b7b3',block);
 q(17.557,76.502,3.549,1.32,7.098,.126,'#1d4d5b',panes);
 for(const y of [1.92,3.58,5.31,7.06])q(17.557,76.59,y,1.32,.038,.063,'#303b3c');
 q(17.565,73.85,8.91,2.36,.12,5.33,trim,stone);
 // Smaller west lodge. The raised triangular cheek and a low portico
 // leave the two round columns in front of the recessed office glazing.
 const lodge=face(-15.316,74.49),p=draw(lodge);
 p(0,-.94,2.81,7.52,5.62,4.11,'#858889',block);
 p(0,-.77,5.69,7.55,3.93,4.48,'#a4a59f',block);
 p(0,-.75,7.711,7.82,.173,4.68,trim,stone);
 p(0,1.86,3.65,7.86,.278,3.023,'#b8b8b1',stone);
 p(0,1.89,3.94,7.855,.31,3.01,'#949993',stone);
 p(0,1.81,4.154,7.96,.13,3.25,slate);
 p(0,1.94,4.84,7.53,1.283,.32,'#646b6e',block);
 p(0,1.87,5.52,7.72,.114,.65,shadow);
 for(let i=0;i<5;i++){
   p((i-2)*1.409,1.532,6.562,1.28,1.85,.12,'#c4c6c2',stone);
   p((i-2.5)*1.409,1.652,6.57,.147,2.15,.37,'#989c95',stone)
 }
 for(const s of both){
   const x=s*3.69;
   p(x,.005,2.759,.357,5.51,6.02,'#b9bdb9',block);
   p(x,-.771,6.549,.357,2.089,4.46,'#b7bbb6',block);
   for(const dx of [-.18,.18]){
     const v=x+dx;
     const t=[v,3.015,5.51];
     const a=[v,1.46,5.51],b=[v,1.46,7.61];
     quad(lodge,t,a,b,null,'#b9bdb9')
   }
   quad(lodge,[x-.18,3.015,5.51],[x+.18,3.015,5.51],[x+.18,1.46,7.61],[x-.18,1.46,7.61],trim);
   p(s*2.73,2.702,.382,.891,.729,.914,'#a8a699',stone);
   p(s*2.73,2.702,2.111,.607,2.803,.607,'#d1d0c9',caps);
   p(s*2.73,2.702,.768,.766,.154,.766,pale,caps);
   p(s*1.845,1.151,1.94,2.128,1.62,.134,shadow);
   p(s*1.845,1.241,1.94,1.987,1.51,.072,'#3a4a56',panes);
   p(s*1.845,1.299,1.94,.049,1.524,.052,aluminium)
 }
 p(0,1.189,1.33,1.18,2.53,.17,'#bec4c0');
 p(0,1.294,1.812,1.023,1.437,.065,'#364552',panes);
 p(0,1.301,.532,1.023,.727,.079,'#6f797d');
 hitBox('G00',lodge.center,lodge.az,7.68,7.7,6.01,3.85)
}

// The white folding canopy is supported only at its corners. The lanes
// share the same clearances as the collision checks in south-layout.
function shelter({draw,quad,put,rod,glowing,panes,hitBox}){
 const {x,z,w,d}=gateCanopy,roof=face(x,z),q=draw(roof),r=w*.5;
 const edge=t=>3.075+.921*(1-(t/r)**2),cloth='#e4dfd5';
 for(const s of both)for(const t of both){
   q(s*5.68,t*2.33,1.554,.146,3.108,.146,aluminium);
   rod(roof,[s*5.68,t*2.33,2.54],[s*4.57,t*2.33,3.218],.064,aluminium)
 }
 for(let i=0;i<28;i++){
   const a=r*(i/14-1),b=r*((i+1)/14-1);
   const pt=(u,v)=>[u,v,edge(u)];
   quad(roof,pt(a,-d/2),pt(b,-d/2),pt(b,d/2),pt(a,d/2),i%2?cloth:'#dedace');
   if(i%4===0)rod(roof,pt(a,-d/2),pt(a,d/2),.035,'#ccc9c0');
   for(const s of both){
     const v=d/2*s;
     quad(roof,pt(a,v),pt(b,v),[b,v,2.881],[a,v,2.881],cloth);
     rod(roof,pt(a,v),pt(b,v),.048,pale);
     for(let j=0;j<6;j++){
       const knot=k=>[a+(b-a)*k/6,v,2.88-.081*Math.sin(k*Math.PI/6)];
       quad(roof,[(a+b)/2,v,2.896],knot(j),knot(j+1),null,'#dfdacd')
     }
   }
 }
 for(const s of both)q(0,s*(d/2-.072),2.944,w,.07,.062,steel);
 for(const i of [-1,0,1])q(i*3.24,-.6,3.291,1.085,.044,.239,'#fcf3da',glowing);
 put('shelter',roof,0,d/2+.024,3.463,4.28,.709);
 q(4.951,.301,1.33,2.06,2.592,3.29,'#b4b5ac');
 q(4.951,.301,2.659,2.18,.133,3.43,trim);
 q(4.951,1.959,1.784,1.52,1.08,.062,'#334857',panes);
 q(4.951,2,1.78,.066,1.106,.061,aluminium);
 q(3.901,.132,1.784,.094,1.08,1.627,'#324454',panes);
 for(const u of gateChecks){
   const p=u-x;
   q(p,.1,.542,.293,1.013,1.43,trim);
   q(p,.1,1.079,.317,.098,1.45,steel);
   for(const s of both){
     q(p,.1+s*.717,.827,.251,.291,.047,'#243236');
     q(p,.1+s*.748,.872,.131,.031,.022,'#39c892',glowing);
     q(p,.1+s*.466,1.326,.09,.46,.086,trim);
     q(p,.1+s*.466,1.538,.19,.232,.091,'#13212c');
     q(p,.1+s*.521,1.529,.108,.125,.036,'#5996ae',glowing);
     q(p+s*.164,.1,.746,.053,.612,.543,'#7aa5ac',panes)
   }
 }
 hitBox('G00',main(x,z),angle,w,1.076,d,3.45)
}
function boundaries({draw,put,rod,oval,caps,clear,stone,tiny,glowing,hitBox}){
 const q=draw(axis);
 for(const [a,b] of gateShutters){
   const n=Math.max(3,Math.round((b-a)/.42)),dx=(b-a)/n,v=72.31;
   for(let i=0;i<=n;i++){
     const x=a+dx*i;
     q(x,v,1.038,.054,1.811,.293,steel);
     q(x,v,1.942,.089,.083,.318,aluminium);
     q(x,v,.172,.113,.211,.229,'#393f41');
     if(i===n)continue;
     const k=x+dx;
     for(const j of [0,1]){
       const h=.259+.803*j;
       rod(axis,[x,v+.16,h],[k,v+.16,h+.8],.057,'#ccd0c9');
       rod(axis,[x,v+.177,h+.8],[k,v+.177,h],.057,'#a0abae');
       q((x+k)/2,v+.21,h+.391,.084,.084,.059,'#5e6668',tiny)
     }
   }
   const end=a>5&&a<8?a:b;
   q(end,v,.989,.201,1.84,.471,'#3e484a');
   q(end,v+.25,1.603,.169,.087,.029,'#d23229',glowing);
   hitBox('G00',main((a+b)/2,v),angle,b-a,1.94,.49,.997)
 }
 for(const x of gateBallX){
   q(x,78.5,.114,.527,.16,.527,'#7c8280',caps);
   oval(axis,x,78.5,.449,.338,.339,.338,'#acb1ac')
 }
 for(const [a,b] of gateGlass){
   const n=Math.round((b-a)/3.41),step=(b-a)/n;
   q((a+b)/2,79.72,.342,b-a,.613,.468,'#b5b7b1',stone);
   q((a+b)/2,79.72,.64,b-a,.069,.519,trim);
   for(let i=0;i<=n;i++){
     const x=a+i*step;
     q(x,79.72,1.919,.161,2.639,.194,aluminium);
     q(x,79.72,3.244,.198,.095,.231,steel);
     if(i===n)continue;
     q(x+step/2,79.72,1.872,step-.143,2.384,.057,'#a4c0bc',clear);
     for(const [y,h] of [[.71,.046],[1.48,.14],[3.048,.059]])q(x+step/2,79.72,y,step,h,.077,'#95afad');
     if(i%2)put('seal',axis,x+step/2,79.767,1.908,.374,.374)
   }
 }
 for(const x of [38.28,-24.64]){
   q(x,81.379,1.826,.099,3.62,.099,steel,caps);
   q(x,81.41,3.432,2.149,.493,.102,'#737e84');
   put('street',axis,x,81.474,3.432,2.11,.478)
 }
}
export function southGate(kit){
 nameStone(kit);gatePiers(kit);shelter(kit);boundaries(kit)
}
