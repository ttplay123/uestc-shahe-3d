import {level,pi,quarter as Q,secondLayer} from './teaching-grid.js';

// One continuous two-storey building. A and B meet on one open porch,
// C is the recessed glazed entrance. D is next to the far stair.
export const firstHall=level('A54','一教'),firstUpper=level('A54','一教',secondLayer);
export const firstY=1.16,upperY=5.72,firstTop=5.043,upperTop=10.042,roofY=10.71;
export const lobbyStair={x:162.665,z:37.319,X:169.505,Z:41.96,w:2.43};
export const endStair={x:200.974,z:48.499,X:205.58,Z:46.291,w:2.184};
const y=firstY,H=firstTop,Y=upperY,K=upperTop,porch=.9,front=152.038;
const light='一楼门厅',foyer='学术交流中心 · 门廊',long='一楼长廊',D='二教侧小门';
const {wall,door,floor,item,stair}=firstHall;
const north=35.034,south=63.42;
const outside={outside:true};
// Front faces A (west) and B (north). A1 0:00–0:14 heads
// straight through B across the porch, then turns left at the lights.
floor(139.46,40.56,front,south,porch,4.87,'basalt',foyer,outside);
stair(137.72,52.04,139.46,52.04,15.34,0,porch,6,Infinity,'porch',foyer,outside);
stair(146.061,38.171,146.061,40.56,8.231,0,porch,6,Infinity,'porch',foyer,outside);
wall(139.46,40.56,139.46,44.37,0,5.19,'exchange',.296);
wall(139.46,59.71,139.46,south,0,5.19,'exchange',.296);
wall(139.46,40.56,141.945,40.56,0,5.19,'exchange',.316);
wall(150.177,40.56,front,40.56,0,5.19,'exchange',.316);
wall(139.46,south,front,south,porch,5.19,'porchGlass',.187);
for(const z of [48.172,55.91])item('square',139.47,z,0,porch,.824,.795,3.968);
for(const z of [44.38,59.7])for(const x of [142.16,148.976])item('square',x,z,0,porch,.821,.823,3.968);
item('square',144.682,40.579,0,porch,1.079,.93,3.97,{plaque:true});
// C. Blue bands continue across both open glass leaves.
for(const z of [40.56,63.42])wall(front,z,front,z>50?55.917:48.053,porch,5.12,'foyerGlass',.162);
door('学术交流中心正门',front,52.04,-Q,7.875,porch,'foyer',{clear:2.691,leaf:1.287});
stair(front,52.04,front+.813,52.04,7.875,porch,y,2,H,'graphite',light);
// The foyer rises two shallow treads inside C, not at the turn from B.
floor(front,40.56,front+.813,48.102,y,H,'exchange',light);
floor(front,55.978,front+.813,south,y,H,'exchange',light);
floor(front+.813,40.56,161.45,south,y,H,'exchange',light);
floor(161.45,41.96,170.72,south,y,H,'exchange',light);
wall(front,40.56,161.45,40.56,y,H,'foyerGlass',.156);
wall(161.45,40.56,161.45,41.96,y,H,'stone',.214);
wall(front,south,170.72,south,y,H,'stone',.22);
wall(170.72,41.96,170.72,45.2,y,H,'stone',.221);
wall(170.72,49.61,170.72,south,y,H,'stone',.222);
// At the south end only the mouth of the opposite flight was seen.
item('endFlight',167.014,61.452,0,y,2.91,3.71,2.043,{shadowed:true});
item('darkDoor',161.93,south-.126,pi,y,1.42,.1,2.422,{decor:true});
item('darkDoor',170.592,57.24,-Q,y,1.23,.12,2.458,{decor:true});
for(const z of [46.78,56.774])item('square',157.234,z,0,y,1.087,1.078,H-y,{black:true});
item('registration',168.443,52.912,-Q,y,5.508,1.033,.816);
for(let i=0;i<5;i++)firstHall.seat('staff',169.309,50.803+i*1.057,-Q,y,.507,.42,.458,.816);
for(const [x,z] of [[168.218,44.532],[167.222,50.321],[159.38,61.545]])item('pot',x,z,-Q,y,.554,.554,1.503,{round:.293});
item('directory',167.226,44.11,-Q,y,1.092,.427,2.073);
item('bin',170.292,45.534,-Q,y,.363,.387,.504,{blue:true});
item('darkDoor',169.417,42.093,0,y,1.221,.127,2.497,{decor:true});
item('fire',170.584,43.17,-Q,y,.683,.132,.986,{decor:true});
door('一楼长廊',170.712,47.405,-Q,4.41,y,'dark',{leaf:0,internal:true});
floor(170.72,45.2,endStair.x,49.61,y,4.533,'nightStone',long);
wall(170.72,45.2,195.188,45.2,y,4.612);
wall(170.72,49.61,endStair.x,49.61,y,4.612);
for(const x of [173.952,179.533,186.306,193.237])item('darkDoor',x,45.293,0,y,1.436,.154,2.368,{decor:true});
for(let i=0;i<8;i++)item('backlit',172.743+i*3.667,49.468,pi,y,2.917,.061,1.883,{variant:i,decor:true});
// D and its ramp share a real landing.
const small=198.011,d=.617;
floor(195.188,32.827,200.711,35.533,d,4.147,'porch',D,outside);
stair(small,31.237,small,32.827,5.418,0,d,4,Infinity,'porch',D,outside);
stair(206.651,33.513,200.711,33.513,1.302,0,d,0,Infinity,'porch',D,{...outside,ramp:true});
for(const dir of [-1,1]){
 firstHall.collision(203.681,33.513+dir*.624,5.94,.062);
 firstHall.collision(198.011+dir*2.491,35.205,.749,.799)
}
floor(195.188,35.533,endStair.x,37.733,d,4.319,'basalt',D);
stair(198.081,37.733,198.081,39.362,5.786,d,y,4,4.445,'graphite',D);
floor(195.188,39.362,endStair.x,45.2,y,4.522,'nightStone',long);
wall(195.188,35.533,195.188,45.2,d,4.523,'paint',.234);
wall(endStair.x,35.533,endStair.x,45.2,d,4.524,'paint',.225);
wall(195.188,35.533,196.283,35.533,d,4.427,'exchange',.423);
wall(199.739,35.533,endStair.x,35.533,d,4.427,'exchange',.423);
door(D,small,35.533,pi,3.456,d,'darkGlass',{leaf:1.024});
item('caution',199.312,46.584,-Q,y,.33,.342,.621);

// Upper foyer faces the stairs; gapped tables abut the frosted inner
// slots. The desk and round columns are on the timber side of the hall.
{
 const {floor,wall,item}=firstUpper;
 const hall='二楼前厅',windows='二楼窗边长厅',aisle='二楼长廊';
 floor(145.272,40.56,161.45,south,Y,K,'upper',hall);
 floor(161.45,41.96,170.72,south,Y,K,'upper',hall);
 floor(170.72,52.515,171.095,south,Y,K,'upper',hall);
 floor(170.72,north,196.41,45.689,Y,K,'oak',windows);
 floor(170.72,45.689,196.41,52.515,Y,K,'upper',aisle);
 floor(196.41,39.047,endStair.x,52.515,Y,K,'upper',aisle);
 floor(endStair.x,39.047,205.727,45.199,Y,K,'upper',aisle);
 floor(endStair.x,49.591,205.727,52.515,Y,K,'upper',aisle);
 wall(145.272,40.56,161.45,40.56,Y,K,'foyerGlass',.19);
 wall(145.272,40.56,145.272,south,Y,K);
 wall(145.272,south,171.095,south,Y,K);
 wall(171.095,south,171.095,52.515,Y,K);
 wall(171.095,52.515,205.727,52.515,Y,K);
 wall(170.72,north,196.41,north,Y,K,'tallGlass',.248);
 wall(196.41,north,196.41,39.047,Y,K);
 wall(196.41,39.047,205.727,39.047,Y,K);
 wall(205.727,39.047,205.727,45.199,Y,K);
 wall(205.727,49.591,205.727,52.515,Y,K);
 // A3, 00:01.0. Bright WC at the end. Stair is to the right.
 item('wc',205.579,42.541,-Q,Y,2.776,.143,2.469,{decor:true});
 item('darkDoor',200.999,39.177,0,Y,1.196,.106,2.453,{decor:true});
 item('halo',154.206,55.326,0,Y,1.459,1.459,K-Y,{round:.764});
 for(const z of [47.038,54.448])item('darkDoor',145.392,z,Q,Y,1.447,.067,2.543,{decor:true});
 for(const x of [150.895,157.352,166.953])item('darkDoor',x,south-.13,pi,Y,1.392,.067,2.469,{decor:true});
 for(const x of [153.72,155.34])item('picture',x,south-.147,pi,Y,1.025,.042,1.489,{decor:true,variant:2});
 item('partition',167.484,58.721,pi,Y,4.94,.554,2.484);
 item('darkDoor',172.285,52.417,pi,Y,1.421,.096,2.524,{decor:true});
 for(const x of [174.43,180.29,188.54,194.38,198.092,202.781])item('frost',x,52.391,pi,Y,1.133,.082,2.32,{decor:true});
 for(const [x,w] of [[176.723,8.995],[187.163,4.426]])item('longDesk',x,51.388,pi,Y,w,.772,.914);
 item('bin',196.584,51.862,pi,Y,.48,.504,.691,{blue:true});
 item('fire',201.377,52.354,pi,Y,.875,.163,.936,{decor:true});
 for(const x of [184.21,192.743])item('drum',x,42.567,0,Y,1.366,1.366,K-Y,{round:.707});
 // The curved reception is open at the rear. Short swept segments
 // keep its rounded ends walkable rather than blocking the whole bay.
 item('counter',177.014,40.826,0,Y,9.333,3.148,1.169,{decor:true});
 firstUpper.collision(176.939,42.093,7.452,.79);
 firstUpper.collision(172.745,40.146,.784,3.062);
 firstUpper.collision(181.371,41.143,.78,1.559);
 for(const s of [-1,1])firstUpper.collision(177.021+3.969*s,41.695,1.48,.808,s*.65)
}

// Both flights are single physical voids. There is no floor stacked in
// the shaft, so one continuous height field serves the two landings.
{
 const {x,z,X,Z,w}=lobbyStair,h=w/2,l=x+h,r=X-h,b=z+h;
 const name='门厅主梯',cfg={shaft:true},p=y+1.592,q=Y-1.592;
 stair(x,Z,x,b,w,y,p,9,K,'speckle',name,cfg);
 floor(x-h,z-h,l,b,p,K,'speckle',name,cfg);
 stair(l,z,r,z,w,p,q,8,K,'speckle',name,cfg);
 floor(r,z-h,X+h,b,q,K,'speckle',name,cfg);
 stair(X,b,X,Z,w,q,Y,9,K,'speckle',name,cfg);
 wall(x-h,z-h,x-h,40.56,y,K,'paint',.242,{shaft:true});
 wall(x-h,z-h,X+h,z-h,y,K,'paint',.239,{shaft:true});
 wall(X+h,z-h,X+h,Z,y,K,'paint',.227,{shaft:true});
 // Vertical safety rails at the two lips; the other end is walkable.
 wall(x-h,Z,l,Z,Y,Y+1.005,'rail',.085,{upperOnly:true,decor:true});
 firstUpper.collision(x,Z,w,.085);
 wall(r,Z,X+h,Z,y,Y-.25,'paint',.201,{shaft:true,decor:true});
 // Guard the centre well on both storeys. The two flights meet the
 // same line in plan, separated vertically by a whole storey.
 wall(l,b,l,Z,y,p+1.04,'rail',.092,{shaft:true,base:[p,y]});
 wall(l,b,r,b,p,q+1.04,'rail',.092,{shaft:true,base:[p,q]});
 wall(r,b,r,Z,q,Y+1.04,'rail',.092,{shaft:true,base:[q,Y]});
 wall(l,Z,r,Z,y,Y+1.005,'rail',.106,{shaft:true,base:[Y,Y],upperJoin:true});
 firstUpper.collision((l+r)/2,Z,r-l,.106);
}
{
 const {x,z,X,Z,w}=endStair,mid=(z+Z)/2,r=X-1.061,h=w/2,half=y+(Y-y)*.5;
 const name='侧门楼梯',cfg={shaft:true};
 stair(x,z,r,z,w,y,half,14,K,'speckle',name,cfg);
 floor(r,Z-h,X+1.061,z+h,half,K,'speckle',name,cfg);
 stair(r,Z,x,Z,w,half,Y,14,K,'speckle',name,cfg);
 wall(x,z+h,X+1.061,z+h,y,K,'paint',.193,{shaft:true});
 wall(X+1.061,z+h,X+1.061,Z-h,y,K,'paint',.201,{shaft:true});
 wall(x,Z-h,X+1.061,Z-h,y,K,'paint',.192,{shaft:true});
 wall(x,mid,r,mid,y,Y+.35,'paint',.093,{shaft:true});
 wall(x,Z-h,x,mid,y,Y-.198,'paint',.178,{shaft:true,decor:true});
 firstUpper.collision(x,z,.087,w);
 wall(x,mid,x,z+h,Y,K,'paint',.179,{decor:true,upperOnly:true})
}
