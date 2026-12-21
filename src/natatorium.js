import * as T from 'three';
import {poolRings} from './field-plan.js';
import {offset} from './north-grid.js';

function water(kit){
 // Ripple normals only. The lane markings remain visible in the glazed
 // tile floor; the near edge of the water never fights a painted lane.
 const n=192,pixels=new Uint8Array(n*n*4),w=2*Math.PI/n;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const p=(x+n*y)*4;
  pixels[p]=127+42*Math.sin(w*(x*2+y*3)+.4*Math.cos(y*5*w))+23*Math.sin(w*(7*x-y));
  pixels[p+1]=127+36*Math.cos(w*(5*x-6*y))+41*Math.cos(w*(x+y*7)+Math.sin(11*w*x));
  pixels[p+2]=238;pixels[p+3]=255
 }
 const ripples=new T.DataTexture(pixels,n,n);
 ripples.magFilter=T.LinearFilter;ripples.minFilter=T.LinearMipmapLinearFilter;
 ripples.generateMipmaps=true;ripples.needsUpdate=true;ripples.wrapS=ripples.wrapT=T.RepeatWrapping;ripples.repeat.set(16,9);
 return new T.MeshPhongMaterial({color:'#64c5e1',normalMap:ripples,normalScale:new T.Vector2(.23,.22),
  envMap:kit.reflection,reflectivity:.38,shininess:89,transparent:true,depthWrite:false,opacity:.54,combine:T.MixOperation})
}
export function natatorium(k){
 const {draw,scene,rod,rail,hitBox,posts,stainless,stone,bars,glowing,fine,label,lights}=k;
 const waterMat=water(k);
 for(const f of poolRings){
  const q=draw(f),big=f.w>40,a=f.w/2,b=f.d/2,N=big?10:6;
  const tile='#ebeadf',rim='#cbc8b9',chrome='#adb8b9';
  q(0,0,.044,f.w+.6,.081,f.d+.72,'#2896b6');
  const reflection=new T.Mesh(new T.PlaneGeometry(f.w-.03,f.d-.03).rotateX(-Math.PI/2),waterMat);
  reflection.rotation.y=f.az;reflection.position.set(f.center[0],.419,-f.center[1]);scene.add(reflection);
  hitBox('S03',f.center,f.az,f.w,1.1,f.d,.5);
  for(const s of [-1,1]){
   q(a*s+s*.38,0,.261,.77,.521,f.d+.8,rim,stone);
   q(a*s+s*.37,0,.537,.77,.048,f.d+.8,tile);
   q(0,(b+.34)*s,.247,f.w,.49,.699,rim,stone);
   q(0,(b+.34)*s,.512,f.w,.044,.682,tile);
   q(0,(b+.78)*s,.248,f.w+1.55,.071,.26,'#586b6b');
   q(0,(b+1.16)*s,.141,f.w+1.58,.28,.54,rim,stone);
   q(0,(b+.713)*s,.355,f.w,.121,.062,'#dacdad');
   for(let x=-a+.33;x<a;x+=.51){
    q(x,(b+.34)*s,.537,.009,.006,.687,'#797e7b',fine);
    q(x,(b+1.16)*s,.282,.009,.005,.53,'#797e7b',fine)
   }
   for(const x of [-a*.81,a*.81]){
    for(const side of [-1,1]){
     const X=x+side*.34;
     for(let j=0;j<8;j++){
      const p=i=>[X,(b+.044+.406*Math.cos(i*Math.PI/8))*s,1.139+.32*Math.sin(i*Math.PI/8)];
      rod(f,p(j),p(j+1),.047,chrome,stainless)
     }
     for(const z of [b+.45,b-.362])rod(f,[X,s*z,1.14],[X,s*z,z>b?.5:.17],.045,chrome,stainless)
    }
    for(const h of [.24,.49,.74])q(x,(b-.36)*s,h,.698,.038,.117,chrome,bars)
   }
  }
  for(let i=0;i<N;i++){
   const z=(i+.5)*f.d/N-b;
   q(0,z,.097,f.w-3.76,.018,.19,'#174a69',bars);
   for(const s of [-1,1])q(s*(a-1.88),z,.097,.205,.018,.91,'#174a69',bars);
   if(!big)continue;
   q(a+.33,z,.756,.35,.427,.437,'#b6c8c6');
   q(a+.257,z,1.01,.69,.108,.665,'#689dab')
  }
  const count=Math.ceil(f.w/.62);
  for(let j=1;j<N;j++){
   const z=j*f.d/N-b;
   for(let i=0;i<count;i++){
    const x=f.w*(i+.5)/count-a,col=(i<5||i>=count-5)?'#ce5b4e':i%2?'#c8ded8':'#254e79';
    rod(f,[x-.296,z,.441],[x+.296,z,.441],.112,col,k.soft)
   }
  }
  if(!big)continue;
  // Seen through the palisade, opposite the path. Concrete bleachers
  // over a tiled service wall, with a clear centre aisle and handrails.
  const back=offset(f,0,-b-2.73),p=draw(back);
  p(0,-3.5,1.63,38.8,3.26,7.63,'#b0aca2',stone);
  for(let i=0;i<7;i++){
   const z=-i*.85-.11,y=3.32+i*.358;
   p(0,z,(y+3.21)/2,38.79,y-3.21,.86,i%2?'#bfbdb3':'#c9c9c2',stone);
   for(const sign of [-1,1])p(sign*9.7,z,y+.091,15.68,.143,.41,i%3===0?'#647988':'#c8c7b7',bars)
  }
  for(let j=-3;j<=3;j++){
   p(j*5.67,.345,1.59,4.93,2.24,.134,'#737f82',k.glass);
   p(j*5.67,.444,2.895,5.43,.142,.174,chrome);
   if(j%2===0){
    p(j*5.67,1.1,3.08,1.57,.091,.25,'#faf2da',glowing);
    lights.push([...back.at(j*5.67,1.13),3.09])
   }
  }
  rail(back,-19.24,.34,19.24,.34,3.26);
  for(const sign of [-1,1]){
   rail(back,19.23*sign,.3,19.23*sign,-5.6,3.26,5.62);
   rail(back,sign*1.09,.3,sign*1.09,-5.6,3.26,5.62);
   p(21.63*sign,1.8,4.5,.148,9,.148,'#939d9e',posts);
   p(21.63*sign,1.8,9,.94,.46,.25,'#fbfff9',glowing)
  }
 }
}
