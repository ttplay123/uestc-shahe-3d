# 数据与素材说明

## 地理数据

[OpenStreetMap 地图贡献者](https://www.openstreetmap.org/copyright) © OpenStreetMap contributors，数据于 2026-12-14 取得。使用 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供本项目衍生地理数据库。地理数据可从 [src/data.json](src/data.json) 和 [楼栋核查表](data/buildings.csv) 获取。网页“关于”内亦可下载同一份地理数据。

- [校园地块 19816230](https://www.openstreetmap.org/relation/19816230) 及周边区域内的公开轮廓、层数、道路、球场、绿地、水体和校门是几何依据。楼栋条目中的 `ref` 用 `w` 或 `r` 标识 way 或 relation。
- `origin` 和 `metresPerDegree` 描述局部近似投影。平面点为相对原点的东向米、北向米。渲染坐标采用 X 向东、Y 向上、Z 向南。面积和长度仅用于本作品。
- `buildings` 保留原始轮廓。整理重叠和分段后得到 `solid`，各项为楼体索引、层数及多边形集合。为防止重复显示，B12 和 B13 重叠部分按 B13 展示。A12、A15 的展示名经校内使用者补充，A14 的原始名称保留在 `osmName`。
- `network.edges` 的每条记录由起点索引、终点索引、路段类型及来源编号组成。`network.anchors` 指向地点附近的路网节点。保留连接两个地块的地下通道。`plaza`、`garden`、`activitySteps`、`diningHall`、`guiApproach`、`guiEntrance` 和 `guiHall` 是补绘的通路，选用仅已记录道路时不参与寻路。
- 公开数据未直接记录主体米制高度。层高、立面比例、窗格、出入口构件、树木、路灯、地面材质、地下通道剖面及周边缺层数的楼体是为可视化估算的。模型未使用室内图纸或精密测绘。图书馆 A57 顶棚按 A58 门廊的模型高度对齐。门板、立柱、雨棚和台阶按人物漫游所需的通行空间校正。

## 沙河校区地点核对

以下内容于 2026-12-15 整理。公开地图记录可能早于现状。场地位置与用途的依据分开列出。

| 西操场跑道南侧，由西到东 | 地图轮廓 | 项目地点 |
| --- | --- | --- |
| 第 1 片 | [OSM 488588529](https://www.openstreetmap.org/way/488588529) | S05A |
| 第 2 片 | [OSM 665501092](https://www.openstreetmap.org/way/665501092) | S05B |
| 第 3 片 | [OSM 665501093](https://www.openstreetmap.org/way/665501093) | S05C |
| 第 4 片 | [OSM 665501094](https://www.openstreetmap.org/way/665501094) | S05D |

- 四条独立的“小足球场”记录分别保留在 `edits.pitches`，每片外轮廓长约 44 米、宽约 19 至 21 米。S05 是四片场地的总览。序号为作品按地理顺序添加。五人制用途来自校内使用者描述，球门、球网和场线为示意。跑道内的大足球场仍归西操场 S01。
- 四片小场地未查到各自的门禁或出入口标注。每片路线终点设在南侧约 19 米处的[校内道路](https://www.openstreetmap.org/way/543809184)上，与对应场地的中心对齐。
- 跑道北侧紧邻网球场的两块区域在 [OSM 842355652](https://www.openstreetmap.org/way/842355652) 和 [OSM 842355653](https://www.openstreetmap.org/way/842355653) 上仍记作足球场。根据校内使用者对现用途的描述，作品按板式网球场 S06 展示，暂绘两片 20 米 × 10 米的场地。当前片数、朝向、玻璃墙和围网布置待现场核对。
- [学校可视化位置服务平台](https://gis.uestc.edu.cn/#/) 的沙河校区地图标有“菜鸟驿站”。L01 依据校内使用者提供的画面校正到 14 栋西北角，与宿舍同在楼西步道的东侧。蓝顶棚、货架和招牌为自主建模，取件口与到达点为估计位置。
- 同一平台将一教列作“第一教学楼（学术交流中心）”。[OSM 187759167](https://www.openstreetmap.org/way/187759167) 的别名为“第一教学楼”。A54 以“第一教学楼”展示，保留原名“学术报告厅”及“学术交流中心”等检索入口。
- 校内两个地块采用程序生成的金黄银杏树冠与落叶，表现初冬景色。树种、树位和叶色按校园印象近似复原，未进行逐株调查。外围街区保留绿色树冠。

## 图书馆旁施工区

- [四川省公共资源交易信息网的施工评标公示](https://ggzyjy.sc.gov.cn/jyxx/002001/002001006/20260610/b4cd02df-2050-40bb-b4b4-66f1abc13154.html)列出电子科技大学沙河校区工业软件孵化中心项目。结合[2026 年 9 月项目报道中的位置示意](https://www.sina.cn/news/detail/5343031844931902.html)，作品将图书馆与体育馆之间的工地标为 C01。项目示意图只能用于大致定位。
- 2026 年 12 月 15 日，校内使用者提供四楼现场照片并核对通行示意图。地下通道主区出口正前方已封闭。去图书馆先右转、再左转、最后右转。① 至 ② 为两排绿色围挡间的便道，右侧是停车场。照片仅作建模参考，未收录在仓库内。
- `edits.construction` 中的 `ring` 为估算围挡边界，`parkingFence` 为停车场一侧围挡，`turns` 对应三个转弯节点。基坑、两台塔吊、工棚、三辆车及邻近矮楼按可见特征建模。没有现场测绘数据，基坑深度、设备尺寸与位置、转角间距、灯光、标识和四楼取景点均为近似值。
- 施工期间停用的 7 条旧路段和原绿地保存在 `edits.construction.closed`，不参与当前路线计算。新增的 `detour` 路段为照片推定便道，选择仅走地图已记录道路时也会排除这部分路段。路线终点 C01 落在围挡外。
- 使用者补充③可以沿围挡直行汇入校内道路。模型在 `junction` 接入[既有道路](https://www.openstreetmap.org/way/665501073)，保留去图书馆的右转支路，移除该处路牌。直行段约 21 米，汇入位置按两条路的中心线推定。
- 图书馆一侧的地块据使用者描述改为桂花树，`osmanthus` 记录地块和树位。暂绘五株常绿桂花，树冠、树池、数量和地面铺装均为估计。树干参与人物与跟随镜头的碰撞检测。

## 欣苑与阳光餐厅

2026-12-15 复核，模型中新增的五处店面记录在 `edits.shops`，楼梯几何参数保存在 `edits.activity`，后门与北墙位置保存在 `edits.rear`。

- 在[顺丰官网服务网点查询](https://www.sf-express.com/chn/sc/outlets-query)选择四川省、成都市、成华区，搜索“电子科技大学欣苑学生公寓”。公寓附近的“SF欣苑集装箱店”列为合作商家店，地址为“电子科大继续教育学院欣苑6栋顺丰集装箱”，支持寄、取件。L06 依官网图钉相对位置放在[欣苑 6 栋](https://www.openstreetmap.org/way/617213940)东端的南侧道路旁。箱体尺寸、立面和取件窗朝向为示意。
- L02 为[欣苑 5 栋](https://www.openstreetmap.org/way/684130780)与[桂苑餐厅](https://www.openstreetmap.org/way/543815819)之间的小卖部。位置参考校内使用者提供的截图、楼间空地与地图步道，未查到独立店铺名称。
- L03 的瑞幸咖啡招牌由校内使用者核对。[百度地图](https://map.baidu.com/search/瑞幸咖啡%28电子科技大学沙河校区店%29)收录的沙河校区店地址为建设北路二段 4 号校内易购超市一层，与学校地图的易购标记相符。保留“小卖部”“易购”等检索别名。
- [阳光餐厅旧全景](https://720yun.com/t/48e26ma6qli?scene_id=605980)可见楼梯塔立面、餐厅与学生活动中心招牌。L05 按校内使用者描述从瑞幸右侧上楼。未找到可核实楼梯内部陈设的公开近照。两段楼梯、扶手、楼层牌、灯、公告栏、平台和约 4.6 米层高均为示意，路线到达二楼门前。
- L07 书亦烧仙草由校内使用者确认店名。L08 阳光餐厅后门与 L07 的相对位置参照使用者提供的截图，在[餐厅北侧轮廓](https://www.openstreetmap.org/way/187759173)上估算。校内使用者核实正门与后门互通。`edits.hall` 记录两端入口，路网的 `diningHall` 段表示推定通路。滑动门、主通道、门厅、档口名称、柱位与桌椅布置均为虚拟参观设计，未取得实测平面图。
- [学校可视化位置服务平台](https://gis.uestc.edu.cn/#/)在阳光餐厅面向篮球场一侧标有便利店。L04 按校内使用者描述展示为“校园超市”，店铺宽度和门位为估计。保留东侧另有公开地图记录的[校园超市 A17](https://www.openstreetmap.org/way/188063883)。
- S02 保留地图上十片篮球场的边界和朝向。校方旧地图与旧全景可能体现其他年份的场地配色。本作品按校内使用者描述使用蓝色面层，按 28 米 × 15 米的比赛区绘制球场线，未实测面层色值或球架。

## 餐厅与文印中心

- 校园文创店 L12 参照校内使用者的截图和描述，暂置于新疆菜旁[两层建筑的临路侧](https://www.openstreetmap.org/way/188063883)。保留该建筑原有的校园超市 A17 记录。招牌配色、门窗、展示品和店前步道为示意，文创店室内尚未建模。

- [风华餐厅主体 A12](https://www.openstreetmap.org/way/187759175)东侧的[单层轮廓 A14](https://www.openstreetmap.org/way/665501072)在公开地图也标为“风华餐厅”。校内使用者指正新疆菜店面朝向两楼间的小路。招牌、入口与烤架按截图移到[右侧矮楼](https://www.openstreetmap.org/way/479198055)西端，保留后勤中心和原始两栋轮廓。A14 作为原有分享编号指向校正后店面。
- [西北美食坊](https://www.openstreetmap.org/node/6442973779)的点位落在[阳光餐厅 A15](https://www.openstreetmap.org/way/187759173)东翼。[学校地图](https://gis.uestc.edu.cn/#/)也使用“西北美食坊”。按校内使用者描述，单层东立面使用“西北美食屋”招牌，保留原名供搜索。导航点移到门前步道。
- 学校地图的沙河校区图层在风华餐厅后部标注“文印中心”。校内使用者补充东门与风华餐厅之间的范围、打印和补办学生卡服务。后侧单层建筑和窗口为示意，没有独立实测轮廓，未计入 85 栋原始建筑目录。

## 三处校门与天桥

- [东门](https://www.openstreetmap.org/node/6228930797)为具名出入口，岗亭按校内使用者描述绘制。出校询问是作品交互。体育馆南侧的[西门](https://www.openstreetmap.org/node/6868728844)对应主路出口，门柱和岗亭参考[校方历史全景](https://720yun.com/t/48e26ma6qli?scene_id=606007)。[欣苑学生公寓大门](https://www.openstreetmap.org/node/6868807344)位于桂苑餐厅南侧，校内使用者确认岗亭归属。后两处的原始节点未标正式门名。
- [桂苑餐厅](https://www.openstreetmap.org/way/543815819)沿一环路的临街门根据使用者截图和天桥北段楼梯估计位置，院内门沿用原门廊位置。两侧门洞、通道、家具、自动开门动画均为示意。未核实实际开放时间。
- 门前落脚点的少量调整保存在 `edits.walkAlignment`。翰海楼旁[约 6 米的通道](https://www.openstreetmap.org/way/780896389)沿用原连接线，处理为有顶通道，净高、宽度和断面为估计。
- [桥面](https://www.openstreetmap.org/way/558240062)长约 33 米。[主区侧楼梯](https://www.openstreetmap.org/way/558240061)、[欣苑侧楼梯](https://www.openstreetmap.org/way/558240063)各分南北两段。[主区北](https://www.openstreetmap.org/way/1241967259)、[主区南](https://www.openstreetmap.org/way/1241967258)、[欣苑北](https://www.openstreetmap.org/way/733459021)、[欣苑南](https://www.openstreetmap.org/way/733459020)步道沿用公开中心线。
- 天桥估高 5.8 米，宽约 3.6 米。坡度、平台、净空、栏杆、标牌与铺装为视觉估计。楼梯采用 `bridgeSteps`，桥面采用 `bridge`，同坐标处的地道单独通行。欣苑一侧地道开口按楼梯投影缩短，地下通道的路线和两端坐标未改。

## 外观与实景参考

- [电子科技大学官网](https://www.uestc.edu.cn/) 和 [学校可视化位置服务平台](https://gis.uestc.edu.cn/#/) 提供了校区位置与公开场景的参考。作品在已匹配的地点提供可访问的 [720yun 外部全景](https://720yun.com/t/48e26ma6qli?scene_id=606000) 链接。该服务的内容由原站提供，访问情况取决于原站。
- [Wikimedia Commons 沙河校区分类](https://commons.wikimedia.org/wiki/Category:Shahe_Campus,_University_of_Electronic_Science_and_Technology_of_China) 中的 [桂苑餐厅](https://commons.wikimedia.org/?curid=178613964)、[信息与软件工程学院](https://commons.wikimedia.org/?curid=178302955)、[建筑群](https://commons.wikimedia.org/?curid=178303700) 等公开照片供外观比对。
- 立面、门牌、树冠和局部设施为程序生成。校名使用系统字体绘制。仓库不包含校方全景原图、校园地图底图、官方模型或校徽。
- 天空使用 Poly Haven 的 [Kloofendal 48d Partly Cloudy Pure Sky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) 和 [Qwantani Dusk 2 Pure Sky](https://polyhaven.com/a/qwantani_dusk_2_puresky)，根据 [CC0](https://polyhaven.com/license) 裁剪、调色并转换为 WebP。

## 软件依赖

运行时使用 [Three.js](https://github.com/mrdoob/three.js)、[Lucide](https://github.com/lucide-icons/lucide) 和 [DijkstraJS](https://github.com/tcort/dijkstrajs)。各依赖的版权及许可文本在构建时嵌入 `docs/index.html`。构建工具为 [esbuild](https://github.com/evanw/esbuild)。

各项数据、依赖和外部素材按上述各自的许可使用。仓库中的个人原创代码及独立美术创作未另行指定开源许可。
