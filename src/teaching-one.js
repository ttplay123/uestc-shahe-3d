import {south} from './places.js';

const {first:f,returnBay}=south;
const stone='#d4d1c7',black='#252f31',grey='#9b9f9c';

// The west-facing academic exchange centre has a high glazed bridge
// over the stair. Its wall on the cross street has no ceremonial doors.
export function teachingOne(kit){
 const {draw,block,panes,glowing,put,hitBox,tiny}=kit,q=draw(f);
 const depth=22.16,w=22.96,h=12.57;
 const core=-(depth+3.57)/2;
 q(0,core,8.62,w,7.91,depth-3.57,stone,block);
 q(1.48,core,2.334,w-2.96,4.668,depth-3.57,stone,block);
 q(-10,-17.213,2.332,2.961,4.663,9.89,stone,block);
 q(0,-1.71,8.62,w,7.91,3.59,stone,block);
 q(0,-depth/2,h+.02,w+.22,.29,depth+.34,'#9b9991');
 for(let j=0;j<3;j++)q(0,-depth/2,11.69+j*.218,w+.1+j*.109,.136,depth+.27+j*.081,'#888781');
 const side=draw(returnBay);
 // Facing Teaching 2 there is a covered recess next to a glazed wall.
 // Its square pier is independent of the public entrance on the west.
 for(let i=0;i<2;i++){
   const x=-6.157+i*1.846;
   side(x,.118,7.888,1.279,3.087,.146,'#979892');
   side(x,.213,7.888,1.07,2.893,.065,'#203239',panes);
   side(x,.266,8.391,1.065,.079,.049,black)
 }
 side(-6.101,.124,2.326,9.154,4.571,.179,'#353f42');
 for(let k=0;k<6;k++){
   const x=-9.903+k*1.52;
   side(x,.232,2.121,1.455,4.111,.089,'#1d3032',panes);
   side(x,.289,3.16,1.517,.079,.044,black)
 }
 side(-1.334,.041,2.246,.577,4.463,.651,stone,block);
 side(1.156,.011,2.276,.863,4.519,.671,stone,block);
 side(9.205,-.131,2.316,3.582,4.619,.493,stone,block);
 side(.008,.087,4.58,22.042,.569,.61,stone,block);
 side(3.154,-1.359,4.185,8.613, .244,3.194,'#666861');
 side(3.142,-2.953,2.065,8.561,4.111,.144,'#51514e',block);
 side(3.366,-2.873,.376,8.079,.588,.099,'#353d40');
 for(const x of [.016,4.442]){
   side(x,-1.381,4.023,.681,.044,.17,'#dedecb',glowing);
   side(x+1.531,-1.319,3.939,.17,.287,2.919,'#696861')
 }
 side(1.156,.382,2.776,.478,.227,.037,'#b89c57');
 side(1.156,.412,2.777,.287,.04,.019,'#56462b');
 for(const s of [-1,1]){
   q(9.13*s,-1.762,2.34,4.68,4.68,3.718,stone,block);
   if(s<0){
     q(-7.87,.169,2.071,1.34,2.086,.221,black);
     q(-7.87,.295,2.075,1.192,1.913,.052,'#435357',panes);
     q(-7.87,.34,2.51,1.225,.041,.041,grey);
     continue
   }
   q(7.92*s,.112,2.34,1.68,2.14,.123,black);
   q(7.92*s,.198,2.34,1.56,1.98,.058,'#47555c',panes);
   q(7.92*s,.243,2.679,1.675,.052,.055,black);
   q(7.92*s,.237,2.34,.063,2.047,.054,black)
 }
 // Readable vertical title to the left of the glazed bay, beneath the round seal.
 put('seal',f,-9.37,.134,10.17,1.53,1.53);
 put('exchange',f,-8.92,.145,6.259,.962,6.14);
 const l=-6.67,r=8.26;
 q((l+r)/2,.126,7.807,r-l+.18,6.39,.106,black);
 for(let j=0;j<6;j++){
   const dx=(r-l)/6,x=l+(j+.5)*dx;
   q(x,.229,7.788,dx-.042,6.23,.121,['#56645a','#586661','#5c655a'][j%3],panes);
   q(x-dx*.5,.307,7.788,.038,6.26,.046,'#262f30');
   for(const t of [5.82,9.79])q(x,.298,t,dx-.04,.02,.017,'#809084',tiny)
 }
 for(const x of [-5.597,6.932])q(x,.183,4.522,.268,.251,.442,'#c3bfb0');
 q((l+r)/2,.279,4.615,r-l+.182,.172,.292,black);
 q(0,-1.62,4.413,13.68,.267,3.833,'#595954');
 for(let j=0;j<6;j++){
   const y=.15*(6-j);
   q(0,-.39+.355*(j+.5),y-.087,13.43,.174,.356,'#9f9993',kit.stone);
   q(0,-.39+.355*(j+1),y-.021,13.454,.043,.046,'#c1bbb8')
 }
 q(0,-1.986,.461,13.3,.878,3.21,'#a29a8c',kit.stone);
 q(0,-3.49,2.527,13.434,3.317,.152,'#344040');
 for(let j=-5;j<=5;j++){
   const x=j*1.102;
   q(x,-3.384,2.42,1.038,2.957,.071,'#202d34',panes);
   q(x+.533,-3.32,2.453,.07,3.1,.069,'#76726a');
   q(x,-3.331,1.92,1.029,.081,.026,'#426d94');
   if(j%2)q(x+.335,-3.24,2.13,.045,.556,.142,silver)
 }
 for(const s of [-1,1]){
   for(const x of [3.87,6.7]){
     q(s*x,.06,2.29,.81,4.5,1.09,stone,block);
     q(s*x,.063,.39,.871,.7,1.157,grey);
     q(s*x,.055,4.389,.998,.321,1.282,'#bebdb0')
   }
   q(s*5.29,-1.63,4.245,1.227,.046,.211,'#e6ebd6',glowing)
 }
 hitBox('A54',f.at(0,-depth/2),f.az,w,h,depth,h/2)
}
const silver='#aaafa9';
