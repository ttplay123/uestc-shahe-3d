import * as T from 'three';
import model from './art/medical-stone.json' with {type:'json'};
import {medStone as f,plinth,parkingSign} from './medical-plan.js';

// The lettering is in the stone material itself. Share the normals
// across the UV cut, but put plain marble on the back of the stone.
function sculpture(k){
 const [mm,index]=model,xyz=Float32Array.from(mm,v=>v*.001);
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.BufferAttribute(xyz,3));
 geometry.setIndex(index);geometry.computeVertexNormals();
 const normals=geometry.attributes.normal.array;
 const pos=[],uv=[],normal=[];
 for(let i=0;i<index.length;i+=3){
   const back=(xyz[index[i]*3+2]+xyz[index[i+1]*3+2]+xyz[index[i+2]*3+2])<.87;
   for(let j=i;j<i+3;j++){
     const a=index[j]*3,x=xyz[a],y=xyz[a+1],z=xyz[a+2];
     pos.push(x,y,z);normal.push(normals[a],normals[a+1],normals[a+2]);
     uv.push(.5+(x+z*.055)/6.88,(back?0:.5)+(y+.17)/5.5)
   }
 }
 geometry.setIndex(null);
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geometry.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const map=k.limestone;
 map.anisotropy=4;
 const rock=new T.Mesh(geometry,new T.MeshLambertMaterial({map,color:'#fffdfa'}));
 rock.name='Medicine Square · inscribed stone';
 rock.position.set(f.center[0],.038,-f.center[1]);rock.rotation.y=f.az;
 rock.castShadow=true;rock.receiveShadow=true;rock.userData.campusStatic=true;
 k.scene.add(rock);
 k.hitBox('A41',f.center,f.az,6.28,2.36,1.422,1.22)
}

function planting(k){
 const q=k.draw(f),{width:w,depth:d}=plinth;
 q(0,0,.086,w-.024,.076,d-.023,'#5c5137',k.stone);
 // The low groundcover is broken by russet foliage on the left
 // and a fan of longer, arching leaves below the centre of the text.
 for(const j of [-1,1])for(let i=0;i<13;i++){
   const x=(i-6)*.552,z=j*(1.356+.064*Math.cos(i*7.42));
   const col=['#637330','#414d24','#72833a','#4e6225'][(i+2+j)%4];
   k.tuft(f,x,z,.197+.027*Math.sin(i*2.46),.429,.133+.037*(i%3),.396,col)
 }
 for(const s of [-1,1])for(let i=-1;i<=1;i++)
   k.tuft(f,3.373*s,i*.725,.287,.349,.278,.549,'#626e2d');
 for(const [x,y,r,tint] of [[-3.049,.445,.519,'#728139'],[-2.775,.277,.478,'#753d28'],
   [-2.148,.258,.513,'#6c3021'],[-1.638,.236,.401,'#575f27'],[-.018,.327,.573,'#485228']])
   k.tuft(f,x,1.055,y,r,y*.93,.444,tint);
 const p=(x,z,y)=>k.pt(f.at(x,z),y);
 for(let j=0;j<21;j++){
   const a=j*2.3996,s=.332+.27*Math.sin(8.02*j),b=.098*Math.cos(a),c=.092*Math.sin(a);
   const mid=p(-.741+s*Math.sin(a)*.427,1.101+s*Math.cos(a)*.395,.669+.124*Math.sin(j*.87));
   const left=p(-.741+s*Math.sin(a)*.427-b,1.097+s*Math.cos(a)*.395+c,.596+.121*Math.sin(j*.87));
   const tip=p(-.741+s*Math.sin(a),1.125+s*Math.cos(a),.672+.201*Math.sin(j*.89));
   const tint=['#839337','#97a24a','#607b2e','#9baa4c'][j%4];
   k.tri(p(-.74,1.083,.17),left,mid,tint);k.tri(mid,left,tip,tint)
 }
}
export function medicalSquare(k,art){
 sculpture(k);planting(k);
 const q=k.draw(parkingSign);
 q(0,0,.09,.672,.098,.439,'#495250');
 q(0,0,.707,.628,1.183,.099,'#37454c');
 q(0,.058,.866,.544,.762,.045,'#ddc74a');
 art.sign(parkingSign,0,.091,.964,.478,.497,'P','#202931',undefined,145);
 art.sign(parkingSign,0,.091,.591,.499,.124,'停车场','#30353c',undefined,158);
 q(0,.083,.321,.404,.044,.021,'#f7f8eb',k.bars)
}
