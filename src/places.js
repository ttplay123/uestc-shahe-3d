import data from './data.json' with {type:'json'};
export {data};
export const groups=['全部','教学','生活','宿舍','运动','景观','校门'];
export const center=[120.18,-179.4], angle=.3315;
export function basis(origin,az=angle){
  const [x,y]=origin,c=Math.cos(az),s=Math.sin(az);
  return (u,v)=>[x+u*c+v*s,y+u*s-v*c];
}
export const main=basis(center);
export const d2=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
export const lerpXY=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
export const boxCenter=(polygon)=>{
  const xs=polygon.map(p=>p[0]),ys=polygon.map(p=>p[1]);
  return [(Math.max(...xs)+Math.min(...xs))/2,(Math.max(...ys)+Math.min(...ys))/2];
};
const specs={
 G00:['南校门','校门','南门 正门 校名石 建设北路','隔着题字石墙便能看到主楼。入口两侧的树冠向广场延伸，校门、广场和主楼构成校园南侧的中轴线。',['南校门','主楼广场前']],
 G01:['南二门','校门','南2门','建设北路一侧的另一个校园出入口，靠近第二教学楼和学术报告厅。'],
 G02:['东门','校门','东校门','靠近校园北部的生活区，附近有学生公寓和餐厅。'],
 Y00:['主楼广场','景观','广场 校门广场','从南门进入，开阔的铺装广场朝主楼展开。左右两翼在远处被树木遮住，中央门廊沿轴线正对校门。',['主楼广场前','主楼航拍']],
 Y01:['主楼后花园','景观','后花园 主楼花园','主楼两翼围合的安静绿地。中央步道把主楼背面与北侧教学区连接起来。',['主楼后花园','主楼航拍']],
 T00:['地下通道 · 主区口','校门','地道 西侧通道 欣苑地下通道','主区西侧的地下步行通道入口。通道从一环路下方通往欣苑一侧，两端都有台阶。'],
 T01:['地下通道 · 欣苑口','校门','地道 宿舍通道','靠近桂苑餐厅的地下步行通道入口，穿过一环路便可抵达主区。'],
 B00:['欣苑学生公寓','宿舍','欣苑 男寝 男生宿舍 新村 欣园','一环路另一侧的学生生活区，包含欣苑 1 至 6 栋、桂苑餐厅和留学生宿舍等地点。步行到主区需要经过地下通道。'],
 A51:['主楼','教学','行政楼 主教学楼','面向南门的浅色长楼。较高的中央段以竖向柱列组织窗格，下方是向广场伸出的水平雨棚，东西两翼向后围合花园。',['主楼广场前','主楼后花园','主楼航拍']],
 A58:['图书馆','教学','电子科大图书馆 沙河图书馆 沙河馆','位于主楼西侧。蓝绿色玻璃幕墙夹在浅色翼楼之间，正面入口连接一片带条纹铺装的广场。',['图书馆门前']],
 A47:['第二教学楼','教学','2教 二教 二教学楼 教二','位于主楼东侧，平面内有围合庭院。中部与两翼的高度不同，门前道路连接东侧教学区。',['第二教学楼旁','第二教学楼内']],
 A26:['第三教学楼','教学','3教 三教 教三','靠近逸夫楼北侧，沿校园东侧道路布置。主体和局部高段分别以公开地图的楼层记录为依据。'],
 A33:['第四教学楼','教学','4教 四教 教四','西侧教学区的教学楼，北邻科技实验大楼，向西可到运动场。',['第四教学楼外']],
 A41:['逸夫楼','教学','逸夫','东侧的弧形教学建筑。沿弧形立面排列的窗带与挑出的入口雨棚，是从林荫路上辨认它的线索。',['逸夫楼前','逸夫楼旁']],
 A22:['信软大厦','教学','信息与软件工程学院 信软楼 软件学院','位于校园东北侧，靠近学生生活区。公开照片记录了信息与软件工程学院的入口门头。',['信软大厦旁']],
 A24:['电子通信大楼','教学','通信楼 通信大楼','一座带折线形平面的高楼，临近校园中部绿地。公开地图分别记录了裙房和多个不同高度的塔楼分段。',['通信楼对面']],
 A27:['科技实验大楼','教学','科技实验楼','西操场以东的高层实验楼。与电子通信大楼一起构成沙河校区中部较明显的天际线。'],
 A28:['医学院','教学','医学楼','位于东侧教学区，紧邻第三教学楼，楼体包含不同高度的分段。'],
 A54:['第一教学楼','教学','一教 1教 第1教学楼 教一 学术交流中心 学术报告厅 报告厅','一教位于校园东南侧，靠近南二门，与第二教学楼隔路相望。学校地图标作“第一教学楼（学术交流中心）”。'],
 A12:['风华餐厅','生活','一食堂 万友餐厅 风华食堂 风华餐馆','位于校园北部的餐饮区，靠近阳光餐厅。学校早期全景将风华餐厅与万友餐厅合称为一食堂。',['一食堂（风华餐厅、万友餐厅）外']],
 A15:['阳光餐厅','生活','二食堂 阳光食堂','位于北部生活区，暖黄色立面与深色窗带相间。学校全景也称这里为二食堂。',['二食堂（阳光餐厅）外']],
 A17:['校园超市','生活','超市','靠近风华餐厅和东北侧生活服务区。'],
 A38:['体育馆','运动','球馆','西操场以南的室内体育建筑。宽大的上层体量由底部柱列撑起，入口平台向场地一侧伸出。',['体育馆外','体育馆对面']],
 A23:['西操场看台','运动','看台','沿西侧田径跑道布置的看台，靠近体育馆和足球场。',['足球场']],
 S01:['西操场','运动','田径场 运动场 西足球场 足球场 跑道 操场','西侧的田径运动场，跑道围绕足球场，西侧紧邻看台，东面是篮球场地。',['足球场','篮球场外']],
 S02:['篮球场','运动','球场 篮球','多片相邻的室外球场，位于田径场与北侧生活区之间。',['篮球场','篮球场外']],
 S03:['游泳池','运动','游泳馆 泳池','西北角的室外泳池，邻近跑道和网球场。',['游泳池外']],
 S04:['网球场','运动','网球','西操场北侧的球场，毗邻游泳池和板式网球场。'],
 S05:['五人制足球场','运动','小足球场 南侧足球场 南足球场 足球场 南侧小球场 小球场 小操场 5人制 五人制 五人足球场','西操场跑道南侧有四片并排的小足球场。四片边界来自公开地图，五人制布置参考校内使用者描述。由西向东排序，序号仅供定位。'],
 S06:['板式网球场','运动','板式网球 板式 板网 板式球场 板网球 拍德尔 padel','位于西操场跑道北侧，紧邻网球场。按校园使用者提供的场地用途复原，球场数量和围挡布局为估计。'],
 L01:['菜鸟驿站','生活','快递站 快递 快递点 校园快递 取快递 取件点 菜鸟站 14栋快递 14栋驿站 快递服务中心','位于学生宿舍 14 栋西侧，靠近花园步道。位置参考学校地图的菜鸟驿站标记，路线终点设在棚前路边，实际取件口以现场为准。'],
 B09:['桂苑餐厅','生活','桂苑食堂 欣苑食堂 桂园餐厅','欣苑片区的餐厅。门前有宽玻璃窗和水平雨棚，向南可步行到通往主区的地下通道。'],
 B03:['留学生宿舍','宿舍','留学生公寓','位于欣苑片区北部，邻近欣苑 4 栋与 5 栋。'],
 B13:['继续教育学院','教学','欣苑教改楼 教改楼','在一环路地块内。两条公开轮廓大幅重合，当前合并展示，正式楼名和使用范围仍待核实。']
};
for(const {id,westIndex:n} of data.edits.pitches){
 specs[id]=[data.landmarks[id][0],'运动','小足球场'+n+' 西起第'+n+'片 足球场'+n+' 五人制足球场'+n+' 五人制',
  '西操场跑道南侧，西起第 '+n+' 片。边界取自公开地图，五人制场线和球门为示意。序号仅供定位，路线终点在场地南侧路边。']
}
const dormNo={B10:1,B07:2,B06:3,B02:4,B05:5,B18:6};
for(const [key,n] of Object.entries(dormNo)){
  specs[key]=['欣苑 '+n+' 栋','宿舍','男寝 男生宿舍 欣园'+n+'栋 欣苑'+n+'幢 欣苑'+n+'号楼 欣苑'+('一二三四五六'[n-1])+'栋',
  '一环路地块的学生宿舍。'+(n===5?'平面沿斜向道路转折，主体和局部楼体高度不同。':n===6?'位于宿舍区南侧，邻近桂苑餐厅和教改楼。':'沿欣苑片区的生活道路布置。')+'宿舍外观依据公开轮廓和层数近似复原。'];
}
for(const key of ['A01','A02','A03','A04','A05','A06','A11']){
  const b=data.buildings.find(b=>b.id===key),num=b.name.replace('栋','');
  specs[key]=['学生宿舍 '+num+' 栋','宿舍',num+'栋 '+num+'幢 '+num+'号楼','主区北侧的学生宿舍，靠近运动场和校园生活服务区。',num==='12'||num==='13'?['学生宿舍'+num+'栋外']:[]];
}
const primary=['G00','A51','Y00','Y01','A58','A54','A47','A41','A24','A22','A38','S01','S05','S06','S02','A15','A12','L01','B00','B09','B10','B07','B06','B02','B05','B18','T00','T01','G01','G02'];
const fallbackCategory=b=>['dormitory','apartments'].includes(b.kind)?'宿舍':b.kind==='school'||b.name.includes('研究院')||b.name.includes('楼')?'教学':'生活';
export const indexById=Object.fromEntries(data.buildings.map(b=>[b.id,b]));
export const places={};
for(const key of new Set([...primary,...Object.keys(specs),...Object.keys(indexById)])){
  const b=indexById[key];
  if(['B12','A14'].includes(key)||!b?.name&&!specs[key])continue;
  const [name,kind,aliases,detail,refs=[]]=specs[key]||[b.name,fallbackCategory(b),'',''];
  const xy=b?b.xy:data.landmarks[key][1],zone=key.startsWith('B')||key==='T01'?'欣苑片区':'校本部';
  const intro=detail||name+'位于'+(zone==='校本部'?'沙河主区':'一环路欣苑片区')+'，'+(b.levels?'公开轮廓标注主体 '+b.levels+' 层。':'公开地图未记录主体层数。');
  const label={A51:[120,-176],A47:[279,-112],A58:[-65,-203],A24:[94,61],A15:[15,176],A12:[98,192],A41:[310,-55],T00:[-140,-149]}[key]||xy;
  places[key]={id:key,name,kind,aliases,detail:intro,refs:refs.filter(r=>data.panorama[r]),zone:zone==='校本部'?'沙河主区':zone,xy,label,entry:data.network.nodes[data.network.anchors[key]],b};
}
export const list=Object.values(places);
export const keyFor=b=>b.id==='B12'?'B13':b.id;
export const popular=['A51','A58','A54','A47','A41','A12','A15','B00','S01','L01','S05','S06','A22','A24','A38','G00','Y00','B09','S02','G02','Y01','B10','B05'];
export const itinerary=['G00','A51','Y01','A47','A41','A22','A12','A15','S01','A38','A58','B00','B09'];
export function match(q,kind='全部'){
 const norm=s=>s.toLowerCase().replace(/[\s·]/g,'').replace(/幢|号楼/g,'栋');
 const key=norm(q);
 return list.filter(p=>kind==='全部'||p.kind===kind).map(p=>{
    const a=norm(p.name),arr=p.aliases.split(' ').map(norm);
    const rank=!key?1:a===key||p.id.toLowerCase()===key?8:arr.some(x=>x===key)?7:a.startsWith(key)?5:a.includes(key)?4:arr.some(x=>x.includes(key))||p.id.toLowerCase().includes(key)?2:0;
    return[p,rank];
 }).filter(([,n])=>n).sort((a,b)=>b[1]-a[1]).map(([p])=>p);
}
export function panoramaUrl(name){
 const id=data.panorama[name];
 return Number.isInteger(id)?'https://720yun.com/t/48e26ma6qli?scene_id='+id:null;
}
export function osmLink(b){
 return 'https://www.openstreetmap.org/'+(b.ref[0]==='w'?'way/':'relation/')+b.ref.slice(1);
}
export function height(b,levels=b.levels){
 if(b.kind==='roof')return b.id==='A55'?5.4:3.25;
 if(b.id==='A38')return 16;
 if(b.id==='A23')return 5;
 if(b.id==='A21')return 9;
 if(['A60','A63'].includes(b.id))return 4.1;
 if(b.id==='A61')return 2.25;
 if(['A49','A50'].includes(b.id))return 3.65;
 if(b.id==='A51')return levels===5?21.5:levels===2?9:17.1;
 if(b.id==='A15')return (levels||2)*4.6;
 if(b.id==='A12'||b.id==='B09')return 9.5;
 const h=levels??(b.partlevels.length?Math.min(...b.partlevels):b.area>640?2:1);
 return h*(b.kind==='dormitory'||b.kind==='apartments'?3.15:b.id==='A58'?4.25:3.78)+.45;
}
export const topOf=b=>Math.max(height(b),...b.partlevels.map(z=>height(b,z)));
