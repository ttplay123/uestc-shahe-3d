import * as T from 'three';

export function mechanicalPlant({draw,rod,posts,sign,low,finishBatch,reflection}){
 const panels=[];
 // Pressed steel water tank. Form one raised face and instance it over the
 // service yard tanks. The rim stays flat so adjoining panels share a seam.
 const face=new T.PlaneGeometry(1,1,low?6:10,low?6:10),p=face.attributes.position;
 for(let i=0;i<p.count;i++){
   const a=Math.abs(p.getX(i)*2),b=Math.abs(p.getY(i)*2);
   p.setZ(i,.19*Math.pow(Math.max(0,1-a*a-b*b),.64))
 }
 face.computeVertexNormals();
 const silver='#a1a6a1',iron='#5d686c';
 function tank(f,n,rows,d,base=0,heat=true){
   const q=draw(f),y=base+.37;
   q(0,0,base+.172,n+.693,.32,d+.36,'#787976');
   q(0,-.26,y+rows/2,n,rows,d-.52,silver);
   for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
     const [x,z]=f.at(i+.5-n/2,d/2-.507);
     const matrix=new T.Matrix4().makeRotationY(f.az);
     matrix.setPosition(x,y+j+.5,-z);
     panels.push([matrix,new T.Color((i+j)%2?'#c4cacb':'#c3c4b9')])
   }
   // End panels are visible first when approaching from the alley or SF.
   const span=d-.52,columns=Math.round(span);
   for(const s of [-1,1]){
     for(let i=0;i<columns;i++)for(let j=0;j<rows;j++){
       const [x,z]=f.at(s*(n/2+.021),-d/2+(i+.5)*span/columns);
       const matrix=new T.Matrix4().makeRotationY(f.az+s*Math.PI/2);
       matrix.scale(new T.Vector3(span/columns,1,1));matrix.setPosition(x,y+j+.5,-z);
       panels.push([matrix,new T.Color('#c7c9c4')])
     }
     for(let i=0;i<=columns;i++)q(s*(n/2+.035),-d/2+i*span/columns,y+rows/2,.037,rows+.066,.035,iron)
   }
   for(let j=0;j<=rows;j++)q(0,-.24,y+j,n+.044,.048,d-.44,iron);
   for(let i=0;i<=n;i++)q(i-n/2,d/2-.492,y+rows/2,.039,rows+.054,.051,iron);
   for(let i=0;i<=n;i++)q(i-n/2,d/2-.008,y+rows/2,.027,rows+.037,.027,silver);
   const front=d/2+.08;
   pipe(f,[[-n/2-.14,front-.13,y+.35],[-n/2+.03,front-.13,y+.22],[n/2-.33,front-.13,y+.22],
     [n/2-.19,front-.13,y+.44],[n/2-.19,front-.13,y+rows+.19],[n*.2,front-.13,y+rows+.19],[n*.2,-.47,y+rows+.19]],.139);
   q(0,front,base+.383,n+.82,.041,.109,'#edbf27');
   for(const x of [-n/2-.34,0,n/2+.34])q(x,front,base+1.484,.075,2.821,.075,iron);
   const count=Math.ceil(n/(low?.22:.124));
   for(let j=0;j<=count;j++)q((j/count-.5)*(n+.62),front,base+1.481,.017,2.722,.017,iron);
   for(let j=0;j<=10;j++)q(0,front+.017,base+.181+j*.269,n+.74,.014,.023,iron);
   for(const s of [-1,1]){
     const x=s*(n/2+.34);
     for(let i=0;i<4;i++)q(x,0,base+.22+i*.88,.049,.053,d+.133,iron);
     for(let v=-d/2;v<d/2;v+=.178)q(x,v,base+1.48,.018,2.67,.019,iron)
   }
   for(let i=0;i<n;i++){
     const k=i-(n-1)/2;
     for(const s of [-1,1]){
       rod(f,[k-.505,front+.029,base+1.228],[k,front+.029,base+1.228+.514*s],.022,silver);
       rod(f,[k,front+.029,base+1.228+.514*s],[k+.505,front+.029,base+1.228],.022,silver)
     }
   }
   if(!heat)return;
   q(n*.183,front+.048,base+1.711,1.13,.374,.066,iron);
   sign(f,n*.183,front+.088,base+1.711,1.074,.33,'heat');
   q(-n*.25,front+.051,base+1.09,.422,.328,.029,'#e1c74e');
   for(let j=0;j<4;j++)q(-n*.25,front+.076,base+1.175-j*.052,.36,.014,.025,iron)
 }
 function pipe(f,path,r=.113){
   for(let j=1;j<path.length;j++){
     const a=path[j-1],b=path[j];
     rod(f,a,b,r,silver,r,posts);
     draw(f)(...a,r*1.12,r*1.14,r*1.15,iron,posts)
   }
 }
 function finish(){
   finishBatch(panels,face,new T.MeshPhongMaterial({envMap:reflection,reflectivity:.217,shininess:65,combine:T.MixOperation}),false)
 }
 return {tank,pipe,finish}
}
