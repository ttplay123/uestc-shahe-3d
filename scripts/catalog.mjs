import {data,places,topOf} from '../src/places.js';
import {mkdir,writeFile} from 'node:fs/promises';
const head=['编号','片区','展示名称','原始地图名称','地图主体层数','分段层数','模型主体最高估算（米）','轮廓面积（平方米）','说明','来源网址'];
const quote=x=>'"'+String(x??'').replaceAll('"','""')+'"';
const remarks={
 A12:'校内使用者补充，风华餐厅',A15:'校内使用者补充，阳光餐厅',
 A13:'西端短边设风华新疆菜门面，后勤中心保留在另一端',
 A14:'原图同名附楼。新疆菜门面按校内使用者截图校正在相邻矮楼西端',
 A47:'斜角主入口按实拍，朝一教、主楼的两处侧通道按轮廓和使用者描述估算，室内未开放',
 A48:'第二教学楼弧形雨棚，尺寸按实拍估算',
 A51:'主楼柱廊、拱窗、校训、台阶、坡道及两翼按往返照片与视频校正',
 A60:'南门东侧错层高石墙，按对岸实拍估高',
 A62:'临路端墙竖排图书馆金字，外墙窗层与屋顶亭按实拍复原，保留原地图名称',
 A63:'南门西侧岗亭与挑檐，按对岸实拍估高',
 A65:'校友之家临街雨棚',
 A66:'临路的校友之家招牌和底层窗带按照片补充',
 A54:'第一教学楼（学术交流中心），正门朝图书馆，侧面朝二教',
 B12:'教改楼玻璃雨棚、门禁和绿地按实拍校正，与学院的分界估计',B13:'继续教育学院，红字门头朝桂苑一侧',
 B05:'三面宿舍门，底层设校园超市三分店',B06:'宿舍门朝红砖院道',B18:'平台临隧道口，宿舍门朝顺丰方向的路',
 B04:'单层楼顶按观景台示意，护栏临一环路',B07:'入口朝向欣1，共用红砖院道',
 B10:'入口朝向欣2，共用红砖院道',B08:'院道尽端底层玻璃门，门宽按照片估算',B11:'院道尽端底层入口，开间按相邻楼估算',
 B16:'圆弧段单列为欣苑活动室 L20，其后各层保留员工公寓',
 B09:'院内正门、临街门和侧门连通，首层按照片与现场平面图估算，二楼未开放',
 A49:'地下通道入口附近，采用推定外观',A50:'地下通道入口附近，采用推定外观',
 A55:'入口建筑按照片参考重建',A61:'校名石按照片参考重建',A23:'看台按参考外观分层重建'
};
const rows=data.buildings.map(b=>[
 b.id,b.id.startsWith('B')?'欣苑片区':'沙河主区',b.id==='A14'?b.label:places[b.id]?.name||b.name||'',b.osmName??b.name,
 b.levels,b.partlevels.join(' / '),topOf(b).toFixed(1),Math.round(b.area),
 remarks[b.id]||(b.kind==='roof'?'独立顶棚':!b.levels?'缺主体层数，依分段或外观估计':'按层数估算高度'),
 'https://www.openstreetmap.org/'+(b.ref.startsWith('w')?'way/':'relation/')+b.ref.slice(1)
]);
await mkdir('data',{recursive:true});
await writeFile('data/buildings.csv','\uFEFF'+[head,...rows].map(r=>r.map(quote).join(',')).join('\r\n')+'\r\n');
console.log('Building catalogue:',rows.length);
