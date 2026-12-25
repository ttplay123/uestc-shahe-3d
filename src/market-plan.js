// Plan coordinates are aligned to the opening in Xin 5. +x is right when
// entering from the blue awning. Negative v goes into the shop. Metres are
// estimated from the available wall, the 2 m recess and the 5–6 m noodle bay.
export const market={
 offset:3.82,level:.64,lintel:3.19,ceiling:3.77,halfDoor:1.13,openLeaf:1.39,glassLeft:-2.64,glassRight:3.74,
 left:-12.02,right:3.83,back:-8.95,annex:-14.28,corner:-7.56
};
const {left:L,right:R,back:B,annex:N,corner:C}=market;
export const floorPlan=[[L,0],[L,N],[C,N],[C,B],[R,B],[R,0],[L,0]];
export const marketFixtures=[];
function add(kind,x1,v1,x2,v2,h,details={}){
 const item={kind,x:(x1+x2)/2,v:(v1+v2)/2,w:x2-x1,d:v2-v1,h,...details};
 marketFixtures.push(item);return item
}
// The two wall runs are counted in the five rows. Ends of the three
// freestanding runs share a line, leaving space around the braised snacks.
add('household',-11.86,-.66,-2.64,-.09,1.73,{front:'-',sides:['daily']});
add('chips',-9.83,-2.79,-3.55,-2,1.61,{sides:['chips','snacks']});
add('sweets',-9.83,-4.85,-3.55,-4.09,1.55,{sides:['biscuits','candy']});
add('drinks',-9.83,-6.985,-3.55,-6.275,1.6,{sides:['milk','bottles']});
add('ice',-7.43,-8.9,-1.16,-8.21,2.21);
add('packs',-1.94,-6.49,-.66,-4.7,1.35);
for(const x of [-8.6,-4.3])add('pillar',x-.18,-6.985,x+.18,-6.495,market.ceiling-market.level);
add('hanging',-11.94,-7.15,-11.43,-3.94,1.73,{az:1,sides:['dried']});
add('tissue',-11.94,-3.7,-11.43,-.85,1.76,{az:1,sides:['paper']});
add('cases',-11.91,-8.62,-11.33,-7.4,1.26);
add('noodles',-11.94,-13.64,-11.47,-9.28,1.78,{az:1,sides:['noodle']});
add('noodles',-10.21,-12.53,-9.41,-8.65,1.67,{az:1,sides:['noodle','cups'],end:true});
add('noodles',-8.14,-13.64,-7.65,-9.28,1.78,{az:-1,sides:['cups']});
add('noodles',-11.94,-14.2,-7.65,-13.78,1.37,{sides:['cups']});
// A staff-only door facing the entrance, then water along that wall.
// The return leg of the bread display backs onto the checkouts.
add('water',1.32,-8.87,3.71,-8.15,1.32);
add('bread',3.15,-8.04,3.73,-6.47,1.93,{az:-1,sides:['bread']});
add('bread',1.9,-7.05,3.15,-6.47,1.93,{front:'-',sides:['bread']});
add('divider',1.29,-6.46,3.8,-6.35,2.08);
add('spring',1.13,-7.04,1.86,-6.41,1.92);
// Leave the basket end open and give each stool a real footprint.
add('checkout',1.147,-6.09,2.061,-3.87,.91);
add('checkout',1.147,-3.63,2.061,-1.588,.91);
add('sundries',3.291,-6.18,3.747,-1.14,2.22,{az:-1,sides:['behind']});
add('baskets',1.31,-.839,1.86,-.259,.58);
add('desk',-2.36,-1.61,-1.42,-.15,.9);

// Local rectangles are shared by drawing, map, and both the lens and walker.
// Keep a true disk at the ends so that a diagonal can round the corners.
const blocks=marketFixtures.map(({x,v,w,d})=>[x,v,w*.5,d*.5]);
const tall=blocks.filter((_,i)=>marketFixtures[i].h>1.1);
export const staffStools=marketFixtures.filter(f=>f.kind==='checkout').map(f=>[f.x+.865,f.v+.04]);
for(const stool of staffStools)blocks.push([...stool,.172,.199,stool]);
export const marketRing=f=>floorPlan.map(p=>f.at(...p));
export function insideMarket(x,v){
 return x>=L&&x<=R&&v<=0&&v>=(x<C?N:B)
}
export function shopSpace(x,v,r,ignore,eye=false){
 if(v>.79||v<N||x<L||x>R)return;
 if(v>0&&Math.abs(x)>1.73)return;
 if(v<0&&!insideMarket(x,v))return;
 if(v>-.15-r&&Math.abs(x)>market.halfDoor-r)return false;
 if(x<L+.07+r||x>R-.08-r||v<N+.06+r)return false;
 if(v<B+.08+r&&x>C-.08-r)return false;
 for(const [u,z,w,d,stool] of eye?tall:blocks){
   if(ignore&&ignore===stool)continue;
   if(Math.abs(x-u)>w+r||Math.abs(v-z)>d+r)continue;
   if(Math.max(0,Math.abs(x-u)-w)**2+Math.max(0,Math.abs(v-z)-d)**2<r*r)return false
 }
 return true
}
const staffOnly={name:'校园超市 · 员工通道',message:'仅限工作人员进入'};
export function marketNotice(store,p,heading){
 if(!Number.isFinite(heading)||Math.cos(heading+store.az)<.46)return;
 const [u,v]=store.local(p);
 if(Math.abs(u)<1.27&&v<market.back+1.62&&v>market.back)return staffOnly
}
export function marketPart(x,v){
 if(!insideMarket(x,v))return;
 const name='校园超市 · ';
 if(v<B&&x<C)return name+'泡面区';
 if(v<-6.37&&x>1)return name+'大桶水与面包';
 if(x>-.53&&v>-6.36&&v<-.75)return name+'收银区';
 if(x>-2.88&&x<-.52&&v>-7.19&&v<-3.96)return name+'真空包装卤味';
 if(x<-3.16&&x>-10.04)return name+(v<-7.03?'第 4 道 · 冰柜':v<-4.85?'第 3 道':v<-2.79?'第 2 道':'第 1 道');
 return '校园超市三分店'
}
