import {entryGlass} from './entry-glass.js';
import {schoolFront} from './software-plan.js';
import {staticPack} from './campus-visibility.js';
import * as T from 'three';
import {southZone,cornerWall} from './south-layout.js';
import {secondCrown} from './teaching-two.js';
import {buildSouth} from './south-scene.js';
import {courtTile} from './xin-court.js';
import {courtBlocks,courtCut,onDeckWing} from './xin-north-plan.js';
import {xin3Skin,xin3Opening} from './xin3-skin.js';
import {buildCrossings} from './overpass.js';
import {diningMaterial} from './gui-surfaces.js';
import {buildXinyuan} from './xin-scene.js';
import {inXinRoad} from './xin-layout.js';
import {serviceFronts} from './neighbourhood.js';
import {signage} from './xin-signs.js';
import {isCourtWall} from './gui-terrace.js';
import {cover,coveredSides} from './covered.js';
import {clearOfCrossing} from './crossings.js';
import {underpass,portals,portal} from './passage.js';
import {buildSite} from './construction.js';
import {loopStreet} from './loop-street.js';
import {sunshineStreet} from './sunshine-street.js';
import {inLoop} from './loop-layout.js';
import {styleFor,omitted,windowPitch} from './windows.js';
import {glazing} from './glazing.js';
import {teachingInterior} from './teaching-scene.js';
import {libraryInterior} from './library-scene.js';
import {buildLibrary} from './library.js';
import {localLibrary} from './library-layout.js';
import {clearOfSite} from './worksite.js';
import {grade} from './field-plan.js';
import {buildNorth} from './north-scene.js';
import {uv as streetLocal,courtFrame} from './north-grid.js';
import {sports,basketball} from './sports.js';
import {services} from './services.js';
import {partitionHeight,openWalls,tables,pillars,counters,dividers} from './hall.js';
import {residences,residenceEdge,fronts,porticos} from './porticos.js';
import {estimatedDoors} from './closed-doors.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {basis, data, d2, angle, main, center, height, places, topOf, indexById,xin} from './places.js';
export const v3=(xy,y=0)=>new T.Vector3(xy[0],y,-xy[1]);
export function prng(seed){
 return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
}
function drawing(w,h,grain=false){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',grain?{willReadFrequently:true}:undefined);
}
function texture(ctx,repeat=true){
 const t=new T.CanvasTexture(ctx.canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
 if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
 return t
}
function speckle(ctx,seed,amp=15){
 const {width:w,height:h}=ctx.canvas;
 const sample=ctx.getImageData(0,0,w,h),d=sample.data,rand=prng(seed);
 for(let i=0;i<d.length;i+=4){const shade=(rand()-.5)*amp;d[i]+=shade;d[i+1]+=shade;d[i+2]+=shade}
 ctx.putImageData(sample,0,0);
}
function facade(style){
 if(style==='limestone'){
   const c=drawing(1024,640,true),rand=prng(7911);
   c.fillStyle='#a8a69f';c.fillRect(0,0,1024,640);
   for(let j=0;j<10;j++)for(let i=0;i<16;i++){
     const v=222+Math.floor(rand()*8);
     c.fillStyle='rgb('+v+','+(v-1)+','+(v-8)+')';
     c.fillRect(i*64+1,j*64+1,62.68,62.68)
   }
   speckle(c,534,6);
   return new T.MeshLambertMaterial({map:texture(c)})
 }
 const rand=prng(11223+style.charCodeAt(0));
 const c=drawing(768,384,true),lit=drawing(384,192),bu=192;
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 const plaster={main:'#eee8db',dorm:'#cfccbc',sand:'#dfd0af',flat:'#c6baaa',hall:'#e8e2d2',atrium:'#d3c9ba',library:'#d9c8ac',cafe:'#e5bc60',office:'#d7c8ae',city:'#b3afa5',gym:'#e0dfd9'}[style]||'#cfc2ad';
 const brickHall=style==='brickHall',pale=style==='ivoryHall';
 const glass=style==='atrium',school=style==='main',dorm=style==='dorm'||pale,big=style==='cafe'||style==='hall'||style==='library';
 c.fillStyle=plaster;c.fillRect(0,0,768,384);lit.fillStyle='#000';lit.fillRect(0,0,384,192);
 if(pale)box(0,0,768,384,'#e6e6d8');
 if(brickHall){
   box(0,0,768,384,'#93755c');
   for(let row=0;row<84;row++)for(let col=-1;col<60;col++){
     const v=Math.round(157+rand()*46);
     box((col+row%2*.5)*12.8,row*384/84,12.117,3.911,'rgb('+v+','+(v-31)+','+(v-63)+')')
   }
 }
 for(let j=0;j<2;j++)for(let i=0;i<4;i++){
  const x=bu*i,y=bu*j;
  const step=big?34:23;
  if(!brickHall)for(let m=0;m<bu;m+=step){
    box(x,y+m,bu,.8,'rgba(73,64,49,.18)');
    for(let k=0;k<3;k++)box(x+k*78+(Math.floor(m/step)%2)*35,y+m,1,step,'rgba(70,59,44,.12)');
  }
  if(style==='gym'){
    box(x,y,bu,bu,'#e1e3e2');box(x,y+108,bu,31,'#485963');box(x,y+3,2,180,'#bfc4c4');continue
  }
  const w=glass?192:big?182:school?83:dorm?139:style==='city'?125:136;
  const h=glass?192:big?115:school?108:style==='city'?113:93;
  const lx=x+(bu-w)*.5,ly=y+(glass?0:big?34:38);
  if(school){
   box(lx-9,ly-8,w+18,h+21,'#d7cbb5');box(lx-7,ly-7,w+14,h+13,'#fffaf0');
   box(lx-14,ly+h+7,w+28,6,'#b3a898');box(lx-12,ly+h+5,w+24,4,'#fff7e8')
  }
  if(brickHall){
    box(lx-4,ly-6,w+8,5,'#674732');box(lx-6,ly+h+2,w+12,5,'#674732');
    for(let col=0;col<21;col++)box(lx-6+col*7.06,ly-12,6.3,11,'#bd916a')
  }
  if(dorm&&!pale){box(x,y,bu,13,'#958c7f');box(x,y,bu,5,'#ded9cb')}
  const grad=c.createLinearGradient(0,ly,0,ly+h);
  if(glass){grad.addColorStop(0,'#7298a7');grad.addColorStop(1,'#406b75')}
  else if(style==='city'){grad.addColorStop(0,'#798689');grad.addColorStop(1,'#6a6d6d')}
  else{
   grad.addColorStop(0,rand()>.45?'#485862':'#596873');
   grad.addColorStop(.48,rand()>.5?'#526773':'#6b7a80');
   grad.addColorStop(1,rand()>.62?'#344751':'#24383c')
  }
  box(lx,ly,w,h,grad);
  const bars=school?'#d7d5c7':glass?'#263f4a':big?'#bfc5bf':'#d5d2c5';
  const nc=school?3:big?4:style==='city'?3:2;
  for(let z=0;z<nc;z++){
    if(!glass&&rand()<.35){box(lx+z*w/nc,ly,w/nc*.89,h*(.24+rand()*.75),rand()>.5?'rgba(228,216,187,.38)':'rgba(155,175,182,.36)')}
    if(rand()<.44){
      lit.fillStyle=rand()>.55?'#ffba62':'#ffe1a9';lit.fillRect((lx+z*w/nc+3)/2,(ly+4)/2,(w/nc-6)/2,(h-9)/2);
    }
  }
  for(let z=0;z<=nc;z++)box(lx+z*w/nc,ly,school?3:glass?1.3:3.5,h,bars);
  box(lx,ly+h*.30,w,glass?2:3,bars);box(lx,ly+h-4,w,4,bars);
  box(lx,ly,w,glass?2:7,'rgba(18,24,28,.46)');
  if(school){box(lx,ly+h*.67,w,2.8,bars);box(lx-13,ly-10,w+26,3,'#fffdf5')}
  if(!glass){
    box(x,y+bu-5,bu,5,'rgba(85,70,60,.19)');
    box(x,y+bu-8,bu,3,'rgba(255,252,224,.42)');
  }

  if(pale){
    box(lx-5,ly-3,w+10,5,'#75918a');box(lx-2,ly+1,w+4,4,'rgba(20,80,65,.43)')
  }
  if(dorm&&!pale){
    box(x,y+165,bu,10,'#f4f2e8');box(x,y+113,bu,3,'#666563');
    for(let u=0;u<bu;u+=13)box(x+u,y+115,1.9,52,'#767e7d')
  }
 }
 speckle(c,673,12);
 return new T.MeshLambertMaterial({map:texture(c),emissiveMap:texture(lit),emissive:0xffdfb1,emissiveIntensity:0})
}
function roofTexture(){
 const c=drawing(512,512,true);c.fillStyle='#dddacf';c.fillRect(0,0,512,512);
 const ran=prng(311);
 for(let i=0;i<16;i++)for(let j=0;j<16;j++){
  c.fillStyle='rgba(94,83,69,'+ran()*.095+')';c.fillRect(32*i,32*j,32,32)
 }
 for(let j=0;j<=512;j+=128){c.fillStyle='#bdbdb1';c.fillRect(0,j,512,2);c.fillRect(j,0,2,512)}
 speckle(c,398,21);return texture(c)
}
const onStorefront=p=>{const [u,v]=xin.store.local(p);return Math.abs(v)<.002&&u>=-12.5&&u<4.17};
const marketFace=(a,b)=>onStorefront(a)&&onStorefront(b);
function shapeFor(poly){
 const v=p=>new T.Vector2(p[0],p[1]);
 const shape=new T.Shape(poly[0].map(v));
 for(const h of poly.slice(1))shape.holes.push(new T.Path(h.map(v)));
 return shape
}
function blockGeo(rings,h,base,n,width,door=false,market=false,dorm='',court=''){
 const geo=new T.ExtrudeGeometry(shapeFor(rings),{depth:h-base,bevelEnabled:false,curveSegments:1});
 const p=geo.attributes.position,uv=geo.attributes.uv,norm=geo.attributes.normal;
 if(door||market||dorm||court){
   const xy=i=>[p.getX(i),p.getY(i)];
   for(let i=0;i<p.count;i+=3){
     if(Math.abs(norm.getZ(i))>.85)continue;
     const a=xy(i),b=xy(i+1);
     const end=d2(a,b)<.001?xy(i+2):b;
     const cut=court&&courtCut(court,a,end);
     const lift=cut?Math.min(h-base,cut):dorm?Math.min(h-base,xin3Opening(dorm,a,end)):market?(marketFace(a,end)?3.51:0):partitionHeight(a,end);
     if(lift)for(let j=i;j<i+3;j++)if(p.getZ(j)<.01)p.setZ(j,lift)
   }
 }
 for(let j=0;j<p.count;j++){
   const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
   if(Math.abs(norm.getZ(j))>.85){uv.setXY(j,x/10,y/10);continue}
   uv.setXY(j,(x*norm.getY(j)-y*norm.getX(j))/(4*width),z/(h-base)*n/2);
 }
 geo.rotateX(-Math.PI/2);geo.translate(0,base,0);
 return geo;
}
export async function architecture(scene,low,reflection,signs,leaf,batch,limestone,teachingMaps){
 const glazingLOD=glazing(scene,low);
 const palette={},lit=[],pick=[],factory={},caps=roofTexture();
 const roofColors=['#ded8cc','#e8e6dc','#ccc3ad','#d9d9d4','#e1ddd3','#cac8c2'];
 const roofMats=roofColors.map(color=>new T.MeshLambertMaterial({map:caps,color}));
 const fac=key=>{if(!palette[key]){palette[key]=facade(key);lit.push(palette[key])}return palette[key]};
 const peach=courtTile();
 const flat=c=>factory[c]||=new T.MeshLambertMaterial({color:c});
 // Rigid repetitive details share draw calls, including parapets, benches, balustrades and lighting poles.
 const boxes=[],posts=[],roofPieces=[],cityParts=[],cityRoofs=[],streetlamps=[],names=[],subway=[],lobby=[],litPanes=[];
 const temp=new T.Object3D(),color=new T.Color();
 function box(pos,y,w,h,d,az,shade,kind=boxes){
    if(w<=0||h<=0||d<=0)return;
    temp.position.set(pos[0],y,-pos[1]);temp.rotation.set(0,az,0);temp.scale.set(w,h,d);temp.updateMatrix();
    kind.push([temp.matrix.clone(),color.set(shade).clone()])
 }
 const plane=(xy,az)=>{
   const f=basis(xy,az);
   return (u,v,y,w,h,d,c,style=boxes)=>box(f(u,v),y,w,h,d,az,c,style);
 };
 function segment(p,q,y,width,h,c,store=boxes,inset=0){
   const theta=Math.atan2(q[1]-p[1],q[0]-p[0]);
   box([(p[0]+q[0])/2,(p[1]+q[1])/2],y,d2(p,q)-2*inset,h,width,theta,c,store)
 }
 function label(text,xy,az,w,h,y,ink,bg,kind='sans',id){
   const px=kind==='vertical'?96:w<=2.7?256:w<=5.9?512:1024;
   const c=drawing(px,Math.max(64,Math.round(px*h/w)));
   const wh=c.canvas.height;
   if(bg){c.fillStyle=bg;c.fillRect(0,0,px,wh)}
   c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;
   c.font='bold '+Math.min(wh*.89,px*.87/text.length)+'px '+(kind==='kai'?'"STKaiti","KaiTi","Kaiti SC","Songti SC",serif':'"Microsoft YaHei","PingFang SC",sans-serif');
   const letters=Array.from(text),spacing=px*.91/letters.length;
   if(kind==='vertical'){
     c.font='bold '+px*.91+'px "Microsoft YaHei",sans-serif';
     letters.forEach((ch,i)=>c.fillText(ch,px*.5,wh*(i+.52)/letters.length,px*.99))
   }else if(kind==='latin'){
     c.font='bold '+wh*.91+'px Arial, sans-serif';
     c.fillText(text,px/2,wh*.53,px*.95)
   }else letters.forEach((ch,i)=>c.fillText(ch,px/2+(i-(letters.length-1)/2)*spacing,wh*.53,spacing*.96));
   const m=new T.MeshLambertMaterial({map:texture(c,false),transparent:true,alphaTest:.24,side:T.DoubleSide,emissive:ink,emissiveIntensity:0});
   if(id==='C01'||id==='A58'&&bg==='#145c7a'||['L03','L07','L08','L05','L04','L15','L16','L17','L18','L19'].includes(id)){
     m.emissive.set(0xffffff);m.emissiveMap=m.map
   }
   const obj=new T.Mesh(new T.PlaneGeometry(w,h),m);obj.position.copy(v3(xy,y));obj.rotation.y=az;
   if(id){obj.userData.key=id;pick.push(obj)}
   obj.userData.campusStatic=true;names.push(m);scene.add(obj);return obj
 }
 function finishBatch(list,geometry,mat,cast=true){
   if(!list.length)return;
   const mesh=new T.InstancedMesh(geometry,mat,list.length);
   mesh.userData.campusStatic=true;
   if(!staticPack(mesh,list)){
     for(let i=0;i<list.length;i++){mesh.setMatrixAt(i,list[i][0]);mesh.setColorAt(i,list[i][1])}
   }
   // InstancedMesh now owns typed copies. Do not retain thousands of
   // temporary Matrix4 and Color objects in the scene's closures.
   list.length=0;
   mesh.castShadow=cast;mesh.receiveShadow=true;scene.add(mesh);return mesh
 }
 // Instances in a campus-wide mesh share one bounding sphere. Split
 // the largest opaque runs so an eye-level view can reject entire blocks.
 // All cells share geometry and material, including in the shadow pass.
 function localBatches(list,geometry,mat,cast=true,size=112,register){
   const chunks=new Map();
   for(const item of list){
     const e=item[0].elements;
     const u=Math.floor(e[12]/size),v=Math.floor(e[14]/size),key=u+','+v;
     let cell=chunks.get(key);
     if(!cell){cell=[];chunks.set(key,cell)}
     cell.push(item)
   }
   list.length=0;
   for(const cell of chunks.values()){
     const mesh=finishBatch(cell,geometry,mat,cast);
     if(register)register(mesh)
   }
 }
 const rng=prng(2010);
 function addBlock(b,part,poly,base=0){
   if(omitted.includes(b.id))return;
   if(poly[0].length<4)return;
   const n=part||b.levels||Math.min(...(b.partlevels.length?b.partlevels:[Math.round(height(b)/3.8)]))||1;
   const h=height(b,part),isRoof=b.kind==='roof';
   // A surveyed ground plan replaces the lower extrusion. Keep the
   // mapped skyline above the corridors and a single thin roof on A54.
   const sill=b.id==='A51'?(n===5?5.487:4.531):b.id==='A47'?4.582:b.id==='A54'?10.274:0;
   const z0=isRoof?h-.42:Math.max(base,sill);
   const style=styleFor(b);
   const isDining=b.id==='A15'||b.id==='B09';
   if(isDining)poly=openWalls(poly);
   if(b.id==='B06')poly=xin3Skin(poly);
   if(b.id==='A47'&&n===3){
     // Open up the two upper galleries around the court. The old solid
     // followed the *outer* edge of their parapets and even filled the stair.
     const r=poly[0],bay=(u,v)=>main(144+u,v-47);
     poly=[[...r.slice(0,13),bay(50.56,42.993),bay(50.56,13.44),
       bay(19.74,13.44),...r.slice(-8)]]
   }
   const dorm=['B06','B08','B07'].includes(b.id)?b.id:'';
   const court=courtBlocks.includes(b.id);
   const geo=blockGeo(poly,h,z0,n,windowPitch(style),isDining,b.id==='B05',dorm,court||b.id==='B05'?b.id:'');
   const top=roofMats[b.id==='A51'?1:Math.floor(rng()*roofMats.length)];
   const inCourts=/^A0[1-6]$|^A11$/.test(b.id);
   const mesh=new T.Mesh(geo,[top,court?peach:isRoof?flat('#858b85'):b.id==='A58'?flat('#858d92'):b.id==='A47'?flat('#cecfc9'):fac(b.id==='A04'?'brickHall':inCourts?'ivoryHall':style)]);
   mesh.castShadow=mesh.receiveShadow=true;mesh.userData.key=b.id==='A14'?'A12':b.id==='B16'&&part===1?'L20':b.id;
   pick.push(mesh);
   // A58 stays available to picking. Only its open, four-storey model is drawn.
   if(b.id!=='A58')scene.add(mesh);
   if(b.id==='A54'||court||style==='limestone'||isRoof||b.id==='A58'||b.id==='B04'||b.id==='A47'||b.id==='A51')return;
   for(const ring of poly){
    for(let j=1;j<ring.length;j++){
     const p=ring[j-1],q=ring[j],l=d2(p,q);
     if(l<.5||cornerWall(b.id,[(p[0]+q[0])/2,(p[1]+q[1])/2]))continue;
     if(schoolFront(b.id,p,q)||dorm&&xin3Opening(dorm,p,q))continue;
     if(b.id==='B09'&&isCourtWall(p,q))continue;
     if(onDeckWing(b.id,p,q)||b.id==='B05'&&xin.marketFacade(p,q))continue;
     if(b.id==='B16'&&xin.customClubWall(part,p,q))continue;
     if(b.id==='B12'&&Math.abs(xin.reform.local(p)[1])<.1&&Math.abs(xin.reform.local(q)[1])<.1)continue;
     if(['B06','B07','B10','B08','B11'].includes(b.id)&&
        [xin.home,xin.two,xin.one,...xin.backs,...xin.ends].some(f=>Math.abs(f.local(p)[1])<.13&&Math.abs(f.local(q)[1])<.13))continue;
     segment(p,q,h+.23,.29,.47,'#e5dfd2',roofPieces,isDining?.063:0);
     if(l>3.5)segment(p,q,h-.11,.72,.23,'#bfb6a6',roofPieces,.036);
     if(inCourts)continue;
     if(l>5&&style!=='gym'&&!(isDining&&partitionHeight(p,q))){
       const plinth=b.id==='A26'?.536:.98;
       segment(p,q,plinth/2,.39,plinth,style==='cafe'?'#8f6752':'#a19887',boxes,.023);
       // Don't stack a generic ground-floor belt over a storey band.
       const band=l>14&&['dorm','hall','office','cafe'].includes(style);
       if(n>=3&&(!band||Math.abs(h/n-3.755)>.213))segment(p,q,3.7,.45,.19,'#dad3c3',boxes,.023);
     }
     if(l>14&&['dorm','hall','office','cafe'].includes(style)){
       const count=Math.min(n,14);
       // The standard dormitory belt projects through the market's
       // suspended ceiling on the west wing. Keep its profile outside.
       const shopSide=b.id==='B05'&&[p,q].every(pt=>Math.abs(xin.store.local(pt)[0]+12.36)<.20);
       for(let z=1;z<count;z++){
          segment(p,q,h*z/n-.055,shopSide&&z===1?.5:style==='dorm'?1.22:.48,.18,style==='dorm'?'#d7d4c8':'#ebe6d8',boxes,.013);
          if(style==='dorm')segment(p,q,h*z/n+.83,1.22,.07,'#777d7a');
       }

     }
    }
   }
   if(!['A54','A62','A66'].includes(b.id)&&b.area>800&&part===b.levels&&n>=2&&b.id!=='A51'&&b.id!=='A38'){
     const xy=b.xy;
     const f=plane(xy,b.id.startsWith('B')?.53:angle);
     f(0,0,h+.98,4.8,1.95,3.75,'#cac9be',roofPieces);f(0,0,h+2.01,5,.19,4.05,'#b6b1a4',roofPieces);
     for(let a=0;a<3;a++)f(-3.6,-2+a*1.94,h+.52,1.35,.87,1.55,'#989b94',roofPieces)
   }
 }
 for(const [idx,n,polys] of data.solid){
  const site=data.buildings[idx];
  for(const poly of polys){
    if(site.id===data.edits.covered.building){
      for(const side of coveredSides(poly))addBlock(site,n,side);
      cover(plane,streetlamps)
    }else if(site.id==='A47'&&n===7){
      addBlock(site,6,poly);
      addBlock(site,7,secondCrown(poly),height(site,6))
    }else addBlock(site,n,poly)
  }
 }
 for(const [n,poly,id]of data.context.blocks){
   const l=n|| (id%8+3);
   const h=l*3.12;
   if(poly[0].length<4)continue;
   const geo=blockGeo(poly,h,-.05,l,4.1);
   const p=geo.attributes.position,norm=geo.attributes.normal,c=[];
   const base=new T.Color(['#d8d5ca','#bbbeba','#c7c6c2','#d4c8b5'][id%4]);
   for(let j=0;j<p.count;j++){const s=norm.getY(j)>.8?1.28:1;c.push(base.r*s,base.g*s,base.b*s)}
   geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
   for(const {materialIndex,start,count} of geo.groups){
     const fragment=new T.BufferGeometry();
     for(const [name,att] of Object.entries(geo.attributes)){
       const array=att.array.slice(start*att.itemSize,(start+count)*att.itemSize);
       fragment.setAttribute(name,new T.BufferAttribute(array,att.itemSize))
     }
     (materialIndex===0?cityRoofs:cityParts).push(fragment)
   }
   geo.dispose()
 }
 const cityMat=fac('city');cityMat.vertexColors=true;
 if(cityParts.length){
   const ring=new T.Mesh(mergeGeometries(cityParts,false),cityMat);
   const lids=new T.Mesh(mergeGeometries(cityRoofs,false),new T.MeshLambertMaterial({map:caps,vertexColors:true,color:'#c1bfb8'}));
   ring.receiveShadow=lids.receiveShadow=true;lids.castShadow=true;
   scene.add(ring,lids);cityParts.concat(cityRoofs).forEach(g=>g.dispose());
   cityParts.length=cityRoofs.length=0;
 }
 // Extra entrance elements modeled separately for each landmark.
 function canopy({origin,az,w,h,d:depth,shade,sign,id,post,row}){
    const f=basis(origin,az),q=plane(origin,az);
    q(0,depth*.47,h,w,.41,depth,shade);q(0,depth*.48,h+.29,w+.25,.20,depth+.15,'#d5cdbd');
    for(const x of [-post,post])q(x,row,h/2,.53,h,.53,shade);
    if(id==='A15'||id==='B09')return;
    q(0,0,h*.51,w*.94,h*.98,.48,'#414f52');
    const divisions=Math.max(4,Math.round(w/2.7)*2),step=.9*w/divisions;
    for(let j=0;j<=divisions;j++){
      const u=-.45*w+j*step;
      q(u,.26,h*.5,.09,h,.13,'#dedcd2');
      if(j===divisions)break;
      q(u+step/2,.252,h*.43,step-.15,h*.64,.018,j%3===0?'#445963':'#3a535c',j%3===1?lobby:boxes);
      q(u+step/2,.335,.67,step-.11,.21,.035,'#a9a99c');
    }
    q(0,.32,h*.67,.91*w,.085,.067,'#c3c3b9');
    for(const k of [-.14,.14])q(k,.38,1.55,.049,.59,.115,'#e0dfd6');
    q(0,depth/2,.225,w,.45,depth+.36,'#b4ada2');
    for(let i=0;i<3;i++)q(0,depth+.18+i*.31,.08+(2-i)*.16,w+i*.46,.16,.46,'#b4ada2');
    if(id==='A11'||id==='A06'){
      q(0,depth+.08,h-.07,w+.08,.84,.18,'#f2eee3');
      label(sign,f(0,depth+.185),az,3.86,.54,h-.045,'#692e22',null,'sans',id);
      q(0,depth-.27,h-.493,2.25,.051,.23,'#fff6db',streetlamps)
    }else if(sign)label(sign,f(0,.39),az,Math.max(3.38,w*.71),Math.min(1.22,w*.15),h-.85,'#fff2d8','#824935','sans',id)
 }
 // A12 and A15 share the pale ochre dining hall palette, with different entrance proportions.
 for(const site of porticos)if(site.id!=='A58')canopy(site);
 for(const {center,az,width:w,frame} of estimatedDoors){
   const door=plane(center,az);
   door(0,.235,1.58,frame,3.16,.156,'#c8c2b1');
   door(0,.33,1.44,w+.13,2.82,.046,'#304445');
   for(const s of [-1,1]){
     door(s*w/4,.362,1.26,w/2-.066,2.36,.023,'#395563',lobby);
     door(s*.119,.405,1.19,.033,.445,.05,'#e5ddd0');
     door(s*w/4,.378,.847,w/2-.064,.066,.014,'#bdced0');
     door(s*w/4,.374,2.643,w/2-.066,.306,.029,'#678288',lobby)
   }
   door(0,.502,2.986,frame+.12,.107,1.09,'#747873');
   door(0,.843,2.912,1.28,.032,.142,'#fff1df',streetlamps);
   door(0,.802,.051,w+.28,.078,1.01,'#a59f92');
   door(0,.758,.094,w-.117,.017,.665,'#455153')
 }
 {
   const q=plane(fronts.A15[0],angle);
   for(const s of [-1,1]){
    q(s*4.85,2.73,3.59,.44,.54,.44,'#ac3827',posts);
    q(s*4.85,2.73,3.12,.053,.5,.053,'#dca856')
   }
 }
 await batch('正在铺设运动场和校园道路');
 const indoor=[];
 const sunDoors=services(scene,{plane,label,pick,boxes,posts,lobby,glowing:streetlamps,indoor});
 const netFrames=[];
 sports(scene,{plane,segment,netFrames,posts,createTexture:texture,pick});
 const hoops=basketball(scene,{createTexture:texture,pick,grain:speckle});
 for(const [sport,poly,area] of data.grounds){
   if(!['basketball','tennis'].includes(sport))continue;
   const {center:mid,az,at:f,length,width}=courtFrame(poly[0]);
   if(length>45)continue;
   const courtAt=plane(mid,az);
   const court=(u,v,z,...tail)=>courtAt(u,v,z+(sport==='basketball'?grade:0),...tail);
   if(sport==='basketball')hoops.court(mid,az);
   if(sport==='tennis'){
     for(const sv of [-1,1])court(0,sv*width*.42,.57,.095,1.16,.095,'#41524d');
     court(0,0,1.02,.05,.07,width*.85,'#eae7dd');
     netFrames.push([f(0,0),az+Math.PI/2,width*.84,.93,.53]);
   }
   for(const sign of [-1,1]){
     const x=14*sign;
     if(sport==='basketball'){
       court(x+sign*.84,0,1.79,.19,3.6,.32,'#163e68');
       court(x+sign*.84,0,.72,.58,1.45,.81,'#173762');
       court(x,0,3.53,2,.16,.19,'#184774');
       court(x-sign*.98,0,3.57,.079,1.08,1.8,'#e5e8df');
       court(x-sign*1.04,0,3.36,.07,.46,.62,'#bd573f');
       court(x-sign*1.09,0,3.36,.07,.36,.52,'#e7e8df');
       const rim=x-sign*1.575;
       court(x-sign*1.22,0,3.05,.30,.07,.13,'#bd4825');
       hoops.net(f(rim,0));
       for(let i=0;i<16;i++){
         const a=i*Math.PI/8,b=(i+1)*Math.PI/8;
         segment(f(rim+.233*Math.cos(a),.233*Math.sin(a)),f(rim+.233*Math.cos(b),.233*Math.sin(b)),grade+3.05,.034,.034,'#d44825')
       }
     }
   }
 }
 hoops.finish();
 if(netFrames.length){
   const c=drawing(128,128);
   c.fillStyle='#d8dfd8';c.fillRect(0,0,9,128);c.fillRect(0,0,128,9);
   const grid=texture(c);grid.repeat.set(41,11);
   const mat=new T.MeshLambertMaterial({map:grid,alphaTest:.17,side:T.DoubleSide});
   const nets=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,netFrames.length);
   netFrames.forEach(([xy,az,w,h,level],i)=>{
     temp.position.copy(v3(xy,level));temp.rotation.set(0,az,0);temp.scale.set(w,h,1);temp.updateMatrix();nets.setMatrixAt(i,temp.matrix)
   });scene.add(nets)
 }
 // Residence balconies and projecting entrances, aligned to the long facade in each footprint.
 for(const id of residences){
   if(xin.dorms[id])continue;
   const site=indexById[id],edge=residenceEdge(id);
   if(!edge)continue;
   const {cen,az,l}=edge;
   const q=plane(cen,az);
   if(!id.startsWith('B'))continue;
   for(let j=1;j<site.levels;j++)for(let u=-l/2+2;u<l/2-1.6;u+=3.60){
     const y=j*3.15+.31;
     q(u,.62,y,3.33,.23,1.44,'#cfcaba');
     q(u,1.28,y+.95,3.33,.09,.09,'#818a85');
     for(const dx of[-1.56,-.5,.5,1.56])q(u+dx,1.28,y+.50,.053,.9,.055,'#7d8383');
   }
 }
 // Walking passage endpoints.
 for(const [o,az] of portals){
   if(o===portals[1][0])continue;
   const q=plane(o,az),f=basis(o,az);
   q(0,-4,3.45,5.1,.35,portal.roof,'#879793');
   for(let s of[-1,1]){
    q(s*portal.post,-(portal.setback+8.15)/2,1.24,.26,2.42,8.15-portal.setback,'#afada1');
    for(let j=0;j<=4;j++)q(s*portal.post,-portal.setback-j*1.75,2.73,.15,1.31,.17,'#48636a');
   }
   const mainSide=o===portals[0][0],key=mainSide?'T00':'T01';
   if(mainSide){
     const white='#c6cbce',edge='#7c8588';
     for(let i=0;i<6;i++)q(i*.843-2.107,.09,3.01,.83,.72,.21,white);
     q(0,.17,3.47,5.48,.09,.72,'#9b9f9f');
     q(0,.26,3.57,.81,.083,.22,'#e8f4ff',streetlamps);
     for(const side of [-1,1]){
       q(side*2.39,-4.48,1.41,.304,3.59,7.24,white);
       for(let j=0;j<7;j++)q(side*2.229,-1.05-1.13*j,1.42,.018,3.67,.022,edge);
       for(let h=0;h<4;h++)q(side*2.219,-4.49,.25+.84*h,.021,.019,7.2,edge)
     }
     for(let j=0;j<5;j++){
       q(0,-.17-j*1.91,3.19,4.96,.125,.134,edge);
       if(j%2===0)continue;
       q(0,-.17-j*1.91,2.79,.036,.78,.036,'#454945',posts);
       q(0,-.17-j*1.91,2.43,.38,.12,.38,'#606161',posts);
       q(0,-.17-j*1.91,2.35,.31,.062,.31,'#ffdda3',streetlamps)
     }
     q(0,-3.85,3.26,4.92,.04,7.65,'#c7bfa8',subway);
     q(0,-13.86,2.36,5.17,.32,12.01,'#848986');
     q(0,-8.12,2.61,5.12,1.59,.29,'#b6b6a8');
     q(0,-19.64,1.13,5.12,2.73,.27,'#b8b7ac');
     for(const s of [-1,1])q(2.44*s,-13.86,1.12,.21,2.54,11.96,'#999987');
     for(const v of [-8.54,-12.94,-17.56]){
       q(0,v,1.94,.046,.52,.046,'#454741',posts);
       q(0,v,1.67,.46,.124,.46,'#534d43',posts);
       q(0,v,1.58,.39,.068,.39,'#ffdead',streetlamps)
     }
     continue
   }
 }
 underpass(plane,subway,streetlamps);
 // Give groups of instanced details one pick volume, without extra draw calls.
 const hitGeometry=new T.BoxGeometry(),hitMaterial=new T.MeshBasicMaterial();
 function hitBox(id,p,a,w,h,d,y){
   const volume=new T.Mesh(hitGeometry,hitMaterial);
   volume.userData.key=id;volume.position.copy(v3(p,y));
   volume.rotation.y=a;volume.scale.set(w,h,d);volume.updateMatrixWorld();pick.push(volume)
 }
 const portalsGlass=[];
 const localKit={portalsGlass,plane,segment,label,posts,boxes,glowing:streetlamps,lobby,hitBox};
 const guiInside=[],atlas=signage(scene,signs);
 serviceFronts({...localKit,scene});
 const siteTime=buildSite(scene,{...localKit,low,reflection});
 // Street furniture is symbolic. Its placement is independent of the route geometry.
 const lights=[];
 const diningKit={...localKit,low,lights,finishBatch,reflection,fittings:glazingLOD.fittings};
 await batch('正在准备西门与过街天桥');
 const updateCrossings=buildCrossings({...diningKit,scene,localBatches,leaf});
 await batch('正在布置欣苑街区');
 const housing=buildXinyuan(scene,{...diningKit,localBatches,leaf,litPanes,marketMap:signs[2],subway,inside:guiInside,sign:atlas.sign});
 atlas.finish();
 const doorway=(p,eye)=>{sunDoors(p,eye);housing.doors(p,eye);northCampus.doors(p,eye);lib.doors(p,eye)};
 loopStreet(scene,diningKit);
 sunshineStreet(scene,diningKit);
 await batch('正在布置西操场与看台');
 const northCampus=buildNorth({...diningKit,scene,localBatches,limestone,leaf,litPanes,indoor,pick});
 await batch('正在布置主楼广场和教学区');
 await entryGlass(scene,portalsGlass);
 const southCampus=buildSouth({...diningKit,scene,localBatches,leaf,litPanes});
 await batch('正在布置教学楼、天井与长廊');
 const teaching=await teachingInterior(scene,low,teachingMaps);
 await batch('正在准备图书馆和林荫道');
 const lib=libraryInterior(scene,low);
 const libraryTime=buildLibrary(scene,{...localKit,fittings:glazingLOD.fittings,low,leaf,lights,litPanes,finishBatch,localBatches,reflection});
 for(const [u,v,kind]of data.network.edges){
    if(kind!=='service')continue;
    const [x,y]=data.network.nodes[u],b=data.network.nodes[v];
    const az=Math.atan2(b[1]-y,b[0]-x),f=basis([x,y],az),len=d2([x,y],b);
    for(let d=9;d<len;d+=27){
      const p=f(d,3.33);
      const [x0,y0]=streetLocal(p);
      // The photographed streets have individual lights on the kerbs.
      // A generic service-road offset would put poles in the Y junction,
      // in front of the department entrance and through the sports fence.
      if(x0> -241&&x0<351&&y0> -284&&y0<400)continue;
      const [u,v]=localLibrary(p);
      if(southZone(p,1)||inXinRoad(p,.45)||inLoop(p)||!clearOfSite(p,1.5)||Math.abs(u)<34&&v>3&&v<59)continue;
      if(!clearOfCrossing(p,1)||data.edits.services.some(s=>d2(p,s.center)<s.width*.62+1.4)||d2(p,center)<42||d2(p,main(0,43))<28||[...data.edits.shops,data.edits.station,data.edits.rear].some(s=>d2(p,s.center)<s.width*.6+3))continue;
      box(p,2.53,.122,5.06,.122,az,'#505955',posts);box(p,5.07,.31,.42,.31,az,'#fbebc2',streetlamps);lights.push(p)
    }
 }
 const unit=new T.BoxGeometry();
 localBatches(boxes,unit,new T.MeshLambertMaterial());
 finishBatch(subway,unit,new T.MeshBasicMaterial(),false);
 const interior=new T.MeshBasicMaterial();
 // Bake the footprints once in rear-door coordinates, including the inside of the L.
 const shadeMap=drawing(512,640);
 shadeMap.fillStyle='white';shadeMap.fillRect(0,0,512,640);
 const contact=(x,t,w,d)=>{
   for(const [pad,strength] of [[.54,.026],[.35,.05],[.19,.085],[.075,.14],[0,.19]]){
     shadeMap.fillStyle='rgba(0,0,0,'+strength+')';
     shadeMap.fillRect((x+22-w/2-pad)*8,(t+3-d/2-pad)*8,(w+pad*2)*8,(d+pad*2)*8)
   }
 };
 for(const [x,v,,count] of tables)contact(x,-v,1.69,count===2?.95:1.66);
 for(const [x,v] of pillars)contact(x,-v,.79,.79);
 for(const {x,t,w,d} of [...counters,...dividers])contact(x,t,w,d);
 const contacts=new T.CanvasTexture(shadeMap.canvas);
 contacts.flipY=false;
 // Ceiling fill and contact shadows stay lit at night without per-fixture point lights.
 interior.onBeforeCompile=shader=>{
   const vars='varying vec3 roomPos; varying vec3 roomNormal;\n';
   shader.vertexShader=vars+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     roomPos = (instanceMatrix * vec4(position,1.)).xyz;
     roomNormal = normalize(mat3(instanceMatrix)*normal);`);
   shader.uniforms.floorContact={value:contacts};
   shader.fragmentShader='uniform sampler2D floorContact;\n'+vars+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec2 p=roomPos.xz-vec2(${data.edits.rear.center[0]},${-data.edits.rear.center[1]});
     vec2 axis=vec2(${Math.cos(data.edits.rear.az)},${-Math.sin(data.edits.rear.az)});
     float x=dot(p,axis), z=dot(p,vec2(axis.y,-axis.x));
     float tone=.71+.23*roomNormal.y+.10*roomNormal.x+.13*roomNormal.z;
     tone+=.08*smoothstep(0.,2.5,roomPos.y);
     if(roomPos.y>3.98&&roomPos.y<4.04&&roomNormal.y<-.75){
       vec2 lattice=vec2(x,z)*6.25;
       vec2 width=max(fwidth(lattice),vec2(.001));
       vec2 rim=abs(fract(lattice+.5)-.5)/width;
       float bars=1.-smoothstep(.0,.66,min(rim.x,rim.y));
       tone=mix(.19+.82*bars,.46,smoothstep(.2,1.,max(width.x,width.y)));
     }else if(roomPos.y<.1){
       vec2 tile=vec2(x,z)*1.07;
       vec2 edge=abs(fract(tile+.5)-.5)/max(fwidth(tile),vec2(.001));
       float seam=1.-smoothstep(.0,.84,min(edge.x,edge.y));
       float shade=1.-.23*seam;
       shade*=texture2D(floorContact,(vec2(x,z)+vec2(22.,3.))/vec2(64.,80.)).r;
       shade*=.94+.085*cos(1.496*x)*cos(1.775*z);
       shade+=.032*fract(sin(dot(floor(vec2(x,z)*146.),vec2(12.98,78.23)))*4317.);
       vec3 gaze=normalize(roomPos-cameraPosition);
       vec2 reflec=vec2(x,z)-vec2(dot(gaze.xz,axis),dot(gaze.xz,vec2(axis.y,-axis.x)))*3.76/min(gaze.y,-.05);
       vec2 lampEdge=abs(fract(reflec/vec2(4.2,3.54)+.5)-.5);
       float glint=(1.-smoothstep(.1,.31,lampEdge.x))*(1.-smoothstep(.024,.12,lampEdge.y));
       shade+=.46*glint*(1.-smoothstep(9.,26.,distance(cameraPosition,roomPos)));
       shade*=.83+.17*smoothstep(.1,1.65,min(x+19.42,37.47-x));
       tone*=shade;
     }
     tone*=.965+.035*cos(1.91*x)*cos(2.18*(z-1.61));
     diffuseColor.rgb*=max(tone,.18);`);
 };
 finishBatch(indoor,unit,interior,false);
 finishBatch(guiInside,unit,diningMaterial(),false);
 const eveningGlass=new T.MeshLambertMaterial({emissive:0xffbe72,emissiveIntensity:0});
 const doorGlass=new T.MeshLambertMaterial({emissive:0xffd08f,emissiveIntensity:0});
 finishBatch(litPanes,unit,eveningGlass,false);finishBatch(lobby,unit,doorGlass,false);
 finishBatch(roofPieces,unit,new T.MeshLambertMaterial(),false);
 localBatches(posts,new T.CylinderGeometry(.5,.54,1,10),new T.MeshLambertMaterial(),true,180);
 const lampMat=new T.MeshBasicMaterial({color:'#fff9eb'});
 finishBatch(streetlamps,unit,lampMat,false);
 const spr=drawing(64,64);const gl=spr.createRadialGradient(32,32,0,32,32,32);
 gl.addColorStop(0,'#fff7c9');gl.addColorStop(.12,'#ffcd85bb');gl.addColorStop(.32,'#ffac514d');gl.addColorStop(1,'#dc973300');
 spr.fillStyle=gl;spr.fillRect(0,0,64,64);
 const halos=new T.Points(new T.BufferGeometry().setFromPoints(lights.map(p=>v3(p,p[2]??5.3))),new T.PointsMaterial({size:5.2,map:texture(spr,false),transparent:true,depthWrite:false,opacity:0,blending:T.AdditiveBlending}));
 scene.add(halos);
 return {pick,lights,doorway,prepare:lib.prepare,prepareMirror:teaching.prepare,
   update(camera,renderer,flying){
     teaching.update(camera,renderer,flying);
     lib.update(camera);glazingLOD.update(camera);housing.update(camera);
     updateCrossings(camera);southCampus.update(camera);northCampus.update(camera)
   },apply(night){
    glazingLOD.light(night);housing.apply(night);
    siteTime(night);libraryTime(night);lib.apply(night);teaching.apply(night);southCampus.apply(night);northCampus.apply(night);
    eveningGlass.emissiveIntensity=night*.46;doorGlass.emissiveIntensity=night*.54;
    for(const m of lit)m.emissiveIntensity=night*.96;
    for(const m of names)m.emissiveIntensity=night*.43;
    lampMat.color.set(night>.4?'#ffdc91':'#fff7e3');
    halos.visible=night>.02;halos.material.opacity=night;
 }};
}
