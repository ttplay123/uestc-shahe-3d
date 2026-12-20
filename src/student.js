import * as T from 'three';
import {shopLayer} from './market-view.js';
import {dormRenderLayer} from './xin3-kit.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const tau=Math.PI*2;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));

// One mesh per moving joint. A local -Z forward axis matches the walking camera.
export function student(scene){
 const group=(parent,x=0,y=0,z=0)=>{
   const item=new T.Group();parent.add(item);item.position.set(x,y,z);return item
 };
 const root=group(scene),hips=group(root),torso=group(hips),head=group(torso,0,.637,-.016);
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.88});
 const shapes=new Map(),temp=new T.Object3D(),baseBall=new T.SphereGeometry(.5,16,11);
 function piece(parent,color,x,y,z,w,h,d,round=0,rx=0,rz=0){
   const g=round?new RoundedBoxGeometry(w,h,d,2,round):baseBall.toNonIndexed();
   if(!round)g.scale(w,h,d);
   temp.position.set(x,y,z);temp.rotation.set(rx,0,rz);temp.updateMatrix();
   g.applyMatrix4(temp.matrix);g.deleteAttribute('uv');
   const colors=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3),shade=new T.Color(color);
   for(let i=0;i<colors.count;i++)colors.setXYZ(i,shade.r,shade.g,shade.b);
   g.setAttribute('color',colors);
   if(!shapes.has(parent))shapes.set(parent,[]);
   shapes.get(parent).push(g)
 }
 const skin='#d29b74',hair='#241f21',ink='#202933',navy='#233f55',denim='#34495b';
 const coat='#cf7234',edge='#f4ae56',white='#ede8dc',teal='#196864',trim='#27393e';
 piece(hips,denim,0,.015,0,.378,.192,.239,.079);
 piece(torso,coat,0,.283,0,.456,.554,.286,.102);
 piece(torso,'#b9582b',0,.062,0,.448,.075,.297,.03);
 piece(torso,white,0,.477,-.126,.131,.139,.044,.015);
 piece(torso,trim,0,.287,-.147,.011,.4,.014,.004);
 piece(torso,skin,0,.587,0,.129,.216,.135);
 piece(torso,edge,0,.524,.057,.431,.184,.305);
 piece(torso,'#9d462b',0,.555,.045,.319,.131,.246);
 piece(head,skin,0,.072,-.008,.223,.269,.234);
 piece(head,skin,0,.011,-.042,.186,.16,.167);
 piece(head,hair,0,.129,.009,.251,.213,.26);
 piece(head,hair,0,.079,.065,.228,.206,.164);
 for(let i=-2;i<=2;i++)piece(head,hair,i*.041,.151-.009*i,-.074,.086,.092,.117,0,.24,-.24);
 piece(head,skin,0,.03,-.122,.038,.047,.028);
 piece(head,'#934f40',0,-.003,-.117,.051,.006,.005);
 for(const side of [-1,1]){
   piece(head,skin,.11*side,.046,0,.039,.064,.041);
   piece(head,hair,.102*side,.102,-.042,.033,.101,.089);
   piece(head,hair,.044*side,.064,-.122,.015,.017,.01);
   piece(head,hair,.045*side,.085,-.123,.039,.006,.01);
   piece(torso,ink,side*.158,.352,-.116,.052,.417,.06,.023,0,-side*.081);
   piece(torso,ink,side*.163,.515,-.006,.05,.097,.31,.024);
   piece(torso,white,side*.053,.399,-.157,.01,.167,.012,.004,0,side*.12)
 }
 // Canvas daypack with top handle, bound pocket, zipper pulls and a bottle.
 piece(torso,trim,0,.54,.225,.122,.078,.03,.012);
 piece(torso,ink,0,.285,.213,.384,.504,.204,.078);
 piece(torso,teal,0,.301,.243,.362,.449,.184,.075);
 piece(torso,'#0d4649',0,.104,.271,.353,.109,.164,.044);
 piece(torso,trim,0,.197,.334,.324,.206,.088,.042);
 piece(torso,'#257974',0,.184,.35,.308,.176,.069,.032);
 piece(torso,white,0,.211,.387,.188,.012,.007,.003);
 piece(torso,'#ac6336',0,.406,.333,.081,.065,.014,.007,0,.78);
 piece(torso,ink,0,.407,.344,.031,.023,.01,.004);
 piece(torso,edge,.102,.277,.379,.013,.052,.01,.003);
 piece(torso,'#b1d3d3',.204,.219,.244,.062,.21,.062,.024);
 piece(torso,ink,.204,.334,.244,.049,.031,.05,.009);
 piece(torso,trim,.191,.145,.244,.084,.148,.094,.025);
 const limbs=[-1,1].map(side=>{
   const hip=group(hips,.099*side),knee=group(hip,0,-.415),foot=group(knee,0,-.416);
   const shoulder=group(torso,.251*side,.454),elbow=group(shoulder,0,-.302);
   piece(hip,denim,0,-.173,0,.177,.504,.201,.083);
   piece(hip,navy,.076*side,-.14,0,.026,.155,.141,.012);
   piece(knee,denim,0,-.164,.003,.145,.464,.164,.071);
   piece(knee,navy,0,-.351,0,.146,.08,.164,.032);
   piece(foot,white,0,.022,0,.112,.14,.134,.041);
   piece(foot,white,0,-.041,-.054,.153,.097,.275,.046);
   piece(foot,navy,0,-.022,-.02,.151,.086,.211,.037);
   piece(foot,edge,0,-.009,.075,.106,.057,.018,.007);
   piece(foot,'#b1aba1',0,-.081,-.054,.154,.025,.284,.011);
   piece(shoulder,coat,0,-.118,0,.153,.388,.17,.073);
   piece(shoulder,edge,side*.061,-.119,0,.037,.099,.081,.018);
   piece(elbow,coat,0,-.111,0,.131,.333,.151,.062);
   piece(elbow,'#ac552c',0,-.237,0,.131,.073,.143,.028);
   piece(elbow,skin,0,-.316,-.011,.089,.162,.107);
   piece(elbow,skin,-side*.036,-.306,-.047,.04,.07,.042);
   return {side,hip,knee,foot,shoulder,elbow}
 });
 for(const [parent,parts] of shapes){
   const mesh=new T.Mesh(mergeGeometries(parts,false),mat);
   parent.add(mesh);parts.forEach(g=>g.dispose())
 }
 shapes.clear();baseBall.dispose();
 const contact=new T.Mesh(new T.PlaneGeometry(1.02,.76),new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   vertexShader:'varying vec2 v; void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 v; void main(){float d=length(v); gl_FragColor=vec4(.025,.022,.015,.42*(1.-smoothstep(.04,.5,d)));}'
 }));
 contact.rotation.x=-Math.PI/2;contact.position.y=.008;root.add(contact);
 root.traverse(o=>{o.layers.enable(shopLayer);o.layers.enable(dormRenderLayer)});
 root.visible=false;
 let phase=0,swing=0,facing=0;
 function pose({point,height,yaw,distance,dt,running,visible}){
   if(!visible){root.visible=false;return false}
   if(!root.visible||!dt){facing=yaw;phase=0;swing=0}
   root.visible=true;
   root.position.set(point[0],height,-point[1]);
   facing+=wrap(yaw-facing)*Math.min(1,dt*17);
   root.rotation.y=-facing;
   const moving=distance>.0001;
   swing=T.MathUtils.damp(swing,moving?1:0,19,dt);
   if(!moving&&swing<.018)swing=0;
   phase=(phase+Math.min(distance,.44)*tau/(running?3.84:2.46))%tau;
   const stride=Math.cos(phase)*swing;
   hips.position.y=.927-(running?.086:.044)*Math.abs(stride);
   torso.rotation.set(-.024-swing*(running?.21:.045),stride*.13,Math.sin(phase)*.021*swing);
   head.rotation.set(-torso.rotation.x*.67,-stride*.079,0);
   for(const {side,hip,knee,foot,shoulder,elbow} of limbs){
     const step=stride*side,back=Math.max(0,-side*Math.sin(phase))*swing;
     hip.rotation.x=step*(running?.72:.46)+back*(running?.69:.35)+.05;
     knee.rotation.x=-.10-back*(running?1.49:.71)-swing*(running?.22:.031);
     foot.rotation.x=-hip.rotation.x-knee.rotation.x-.44*back;
     shoulder.rotation.set(-step*(running?.8:.47)-.13,0,side*(.09+.079*swing));
     elbow.rotation.x=.24+swing*(running?1.01:.23)-.12*step
   }
   return !moving&&(swing>0||Math.abs(wrap(yaw-facing))>.008)
 }
 return {pose,hide:()=>{root.visible=false}}
}
