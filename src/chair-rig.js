import * as T from 'three';

// A row may be one draw call, but the selected chair (and its contact
// shadow) owns a small, stable set of instance slots. Keep the rest pose
// immutable. Delayed room construction must also pick up a pull in progress.
const worlds=new WeakMap();
const key=([x,y,n])=>Math.round(x*1000)+'/'+Math.round(y*1000)+'/'+(n||0);
function bank(root){
 while(root.parent)root=root.parent;
 if(!worlds.has(root))worlds.set(root,{slots:new Map(),id:null,x:0,z:0});
 return worlds.get(root)
}
export function bindChair(parent,p,move){
 const w=bank(parent),id=key(p);
 if(!w.slots.has(id))w.slots.set(id,[]);
 const bins=w.slots.get(id);
 const a=parent.getWorldQuaternion(new T.Quaternion()).invert();
 const X=new T.Vector3(1,0,0).applyQuaternion(a),Z=new T.Vector3(0,0,1).applyQuaternion(a);
 const set=(x,z)=>move(X.x*x+Z.x*z,X.z*x+Z.z*z);
 bins.push(set);
 if(w.id===id)set(w.x,w.z)
}
export function chairInstance(parent,p,mesh,i){
 const attr=mesh.instanceMatrix,start=i*16;
 attr.setUsage(T.DynamicDrawUsage);
 const x=attr.array[start+12],z=attr.array[start+14];
 bindChair(parent,p,(dx,dz)=>{
   attr.array[start+12]=x+dx;attr.array[start+14]=z+dz;
   // Limit pending ranges as well when this room is temporarily culled.
   if(attr.updateRanges.length<32)attr.addUpdateRange(start+12,3);
   else {attr.clearUpdateRanges();attr.addUpdateRange(0,attr.array.length)}
   attr.needsUpdate=true
 })
}
export function moveChair(scene,state){
 const w=bank(scene),id=state?.seat.loose&&state.draw>0?key(state.seat.p):null;
 if(id!==w.id&&w.id)for(const set of w.slots.get(w.id)||[])set(0,0);
 const x=id?state.chair[0]-state.seat.p[0]:0,z=id?state.seat.p[1]-state.chair[1]:0;
 if(id===w.id&&x===w.x&&z===w.z)return;
 w.id=id;w.x=x;w.z=z;
 if(id)for(const set of w.slots.get(id)||[])set(x,z)
}

// Free-standing chairs made from several boxes cannot go into staticPack:
// that optimisation reorders static instances as the camera moves.
export function chairBoxes(scene){
 const boxes=[],points=[];
 function draw(p,put){
   return (x,z,y,w,h,d,c)=>{
     put(x,z,y,w,h,d,c,boxes);
     points.push(p)
   }
 }
 function finish(){
   const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),boxes.length);
   mesh.name='可拉动座椅';
   boxes.forEach(([m,c],i)=>{
     mesh.setMatrixAt(i,m);mesh.setColorAt(i,c);
     chairInstance(scene,points[i],mesh,i)
   });
   mesh.computeBoundingSphere();mesh.boundingSphere.radius+=.8;
   mesh.receiveShadow=true;scene.add(mesh)
 }
 return {draw,finish}
}
