import {data} from './places.js';
import {span,offset} from './north-grid.js';

export const hallSide=(()=>{
 const [a,b,c,d]=data.buildings.find(b=>b.id==='A21').rings[0][0];
 return span(a,d)
})();

export const hallDoors=[{side:hallSide,door:-24.78},{side:offset(hallSide,0,-17.35,Math.PI),door:-6.5}];

export function badminton(k){
 const {draw,pt,quad,hitBox,fine,bars,stone,litPanes,glowing,label,reveal}=k;
 const f=hallSide,q=draw(f),w=f.len,d=17.35;
 const tin='#667580',roof='#b5b7b3';
 q(0,-d/2,.21,w,.42,d,'#8c8d87',stone);
 q(0,-d/2,2.51,w,4.18,d,tin);
 q(0,-d/2,6.36,w,3.52,d,'#b4b6b3');
 const p=(s,z,h)=>pt(f.at(s*w/2,z),h);
 const upper=[[0,8.12],[-4.1,10.77],[-d+4.1,10.77],[-d,8.12]];
 for(let j=1;j<upper.length;j++){
  const a=upper[j-1],b=upper[j];
  quad(p(-1,...a),p(1,...a),p(1,...b),p(-1,...b),j===2?'#a6acae':roof)
 }
 for(const s of [-1,1]){
  quad(...upper.map(v=>p(s,...v)),'#cccac1');
  q(s*(w/2+.04),-d/2,4.51,.114,.19,d+.16,'#8f9695');
  for(let j=0;j<93;j++)q(s*(w/2+.036),-d*j/92,2.458,.07,4.02,.053,'#52606a',fine)
 }
 for(const {side,door} of hallDoors){
  const b=draw(side);
  for(let u=-w/2+.11;u<w/2;u+=.198){
   if(Math.abs(u-door)<2.02)continue;
   b(u,.022,2.487,.061,4.101,.081,'#526371',fine)
  }
  for(let j=-4;j<=4;j++)b(j*7.35,.082,4.8,.134,7.55,.12,'#838a8e',bars);
  b(0,.08,4.53,w,.134,.17,'#919b9e');
  b(0,.137,8.175,w+.4,.164,.358,'#979d9c');
  reveal(side,door,.111,4.12,.09,3.4,litPanes,'#617980',4,'#ccceca');
  b(door,.91,3.69,5.78,.142,2.17,'#434a4c');
  b(door,.192,1.205,4.05,.136,.083,'#cbad4a');
  b(door,.82,3.574,1.27,.079,.24,'#fffada',glowing);
  label('羽毛球馆',side.at(door,.293),side.az,1.759,.32,3.182,'#e9e6db','#3d555d','sans','A21');
  for(const x of [-16,-3,10,23])if(Math.abs(x-door)>4.6){
   reveal(side,x,.095,3.42,3.14,1.067,k.glass,'#445b65',4)
  }
 }
 hitBox('A21',f.at(0,-d/2),f.az,w,9.1,d,4.6)
}
