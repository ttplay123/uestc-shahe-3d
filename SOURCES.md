# 数据与素材说明

## 地理数据

[OpenStreetMap 地图贡献者](https://www.openstreetmap.org/copyright) © OpenStreetMap contributors，数据于 2026-12-14 取得。使用 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供本项目衍生地理数据库。地理数据可从 [src/data.json](src/data.json) 和 [楼栋核查表](data/buildings.csv) 获取。网页“关于”内亦可下载同一份地理数据。

- [校园地块 19816230](https://www.openstreetmap.org/relation/19816230) 及周边区域内的公开轮廓、层数、道路、球场、绿地、水体和校门是几何依据。楼栋条目中的 `ref` 用 `w` 或 `r` 标识 way 或 relation。
- `origin` 和 `metresPerDegree` 描述局部近似投影。平面点为相对原点的东向米、北向米。渲染坐标采用 X 向东、Y 向上、Z 向南。面积和长度仅用于本作品。
- `buildings` 保留原始轮廓。整理重叠和分段后得到 `solid`，各项为楼体索引、层数及多边形集合。为防止重复显示，B12 和 B13 重叠部分按 B13 展示。A12、A15 的展示名经校内使用者补充，A14 的原始名称保留在 `osmName`。
- `network.edges` 的每条记录由起点索引、终点索引、路段类型及来源编号组成。`network.anchors` 指向地点附近的路网节点。保留连接两个地块的地下通道。`plaza`、`garden`、`activitySteps`、`wanyouSteps`、`diningHall`、`guiApproach`、`guiEntrance` 和 `guiHall` 是补绘的通路，选用仅已记录道路时不参与寻路。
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
- [四川省公共资源交易网 2023 年设计招标公告](https://ggzyjy.sc.gov.cn/jyxx/002001/002001001/20230719/daba5b45-c977-464e-a8ae-9a0b644bb716.html)第 2.2 节将项目定位在一环路以东、校内道路以西、体育馆以南、图书馆以北。约 5 万平方米是设计阶段总建筑面积。公告列有总平面、施工图和 BIM 设计工作，正文未给出临时便道断面。下载公开招标包时服务端证书有效期校验失败，本次未从附件取值。
- [图书馆塑钢窗及玻璃幕墙更换成交公告转载](https://sc.zhiliaobiaoxun.com/article/70218257)提到另附工程量清单。[2026 年公共建筑维修改造中标公告条目](https://www.ccgp.gov.cn/cggg/zygg/zbgg/202607/t20260727_27012307.htm)涉及图书馆等外墙。未取得该段可核验的尺寸标注图、门窗表或竣工模型。
- [Esri World Imagery 点位元数据](https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/identify?geometry=104.0961%2C30.67655&geometryType=esriGeometryPoint&sr=4326&mapExtent=104.095%2C30.675%2C104.097%2C30.678&imageDisplay=1080%2C1440%2C96&tolerance=2&returnGeometry=false&layers=all&f=pjson)所示 Vantor 影像日期为 2026 年 1 月 10 日，分辨率 0.34 米，标注精度 8.47 米。仅用作地块状态和相对方位的交叉核对。旧图的 [A52 轮廓](https://www.openstreetmap.org/way/544286898)落在已清理的地块内，12 月双向实拍也能从转角直接看到图书馆，故现状模型与地址簿移除 A52。旧数据保存在 `edits.construction.history`，影像未打包。
- 以 [A58](https://www.openstreetmap.org/way/852040273) 与 [主楼](https://www.openstreetmap.org/way/558240049) 的轮廓为平面参照。2026 年 12 月现场日间去程、夜间返程和四楼照片用于判断遮挡、材料与通行方向。原始照片留在本地，仓库只包括程序生成的模型与渲染预览。
- 主区口上台阶后直行受阻，① 右转，去程左侧有竹篱，右侧深绿屏障后为停车场。② 从石柱间左转，沿围挡与桂花带走，右侧为图书馆的常闭侧门。③ 贴近楼角右转走石板路到广场，或直行汇入[校内道路](https://www.openstreetmap.org/way/665501073)。平面约束参照 [701271495](https://www.openstreetmap.org/way/701271495) 和 [701271510](https://www.openstreetmap.org/way/701271510)。`plaza` 段连接既有道路，选用仅走已记录道路时排除该段。`edits.construction.closed` 保留原封闭边和地块，`edits.walkEnds` 保存退至窗台和围挡外侧前的旧终点。
- 两侧各两组双栏阅报架、通向正门平台的坡道、主楼端部拱窗、常绿树支撑杆和单车停放区按照片布置。广场拍照装饰按现场可辨的「启航成电 逐梦远方」和「梦想在成电启航 青春在这里奋斗」建模，摆设会随活动更换。正门中间为玻璃分格，流通服务台属于室内，未在外立面展示。窗后桌面和帘片只供立面表现。

### 尺寸依据与限制

图中每个平面单位约合一米。下表是建模输入和由此得到的距离。路宽按照片里的铺砖、窗格、人体和自行车作相对比较，边界受既有建筑轮廓和道路中心线约束。没有现场量尺或带比例的竣工图，数值仅供作品复核。

| 部位 | 当前模型 | 依据 |
| --- | --- | --- |
| 主区出口至① | 约 12.8 米 | 主区口和原道路转角 |
| ① 至② | 长约 32 米，两侧界线相距约 3.1 米 | 旧路交叉点和红砖路双向照片，通行净宽还受底座影响 |
| ② 至③ | 长约 57.6 米，混凝土铺装宽约 7.2 米 | 图书馆凸出楼梯间、围挡与绿带，局部开阔或收窄 |
| ③ 至广场导航点 | 约 42 米，贴楼石板段宽约 3.9 米 | 楼角、路缘和同一路段的往返照片 |
| 图书馆主体 | 4 层，高约 17.5 米 | 公开轮廓层数与照片比例，屋顶线另计 |
| 正门 | 6 级、总高约 0.9 米，坡道净宽约 1.7 米 | 正面与左侧实拍估算，非无障碍工程验收参数 |

窗格按外墙长度和各楼类型间距生成，远景使用简化立面。树干及窗台碰撞独立于渲染距离。行道树种类、数量、停车场车辆、灯光和临时设施均按照片及场景需要近似布置，实际出行以校园现场标识为准。

## 图书馆与餐厅之间的实景路线

2026 年 12 月 16 日按校内使用者提供的 204 张照片、行进描述和对入口的补充说明校准。转弯顺序由相同路口、建筑和围栏的连续画面交叉核对。文件时间为传输时间，未用来计算朝向、步行距离和速度。原图、照片中人物及其身份信息均未打包，模型、路网与预览图可独立使用。

- 去程经过施工围挡、球网、车库和篮球场。返程经阳光后门外人行道、好邻居、球场东侧、第四教学楼及校车旁。沿途车辆、单车、白色围栏、绿篱和树木按典型位置和比例放置，车库止于入口。
- 专题路线以现有路网节点和新增人行道接点串联，模型内长约 1092 米，其中约 165 米为补绘路段。普通路线仍按路网规划，距离可能不同。
- 依据餐厅前后门的位置推定穿堂通道长约 73 米。浅色前厅、红柱后厅、中间的「美食休闲广场」、回收区和门帘按实景相对顺序建模。58 组桌椅、21 根柱子和 10 段档口用于表现照片中的主要分区和通行范围。档口文字有概括，位置、数量与尺寸未经竣工图或现场量尺验证。
- 风华和阳光之间留路。风华黄色室外梯通往通常不对外开放的万友餐厅，L13 止于二层平台。楼梯参数保存在 `edits.wanyou`，楼层高度和台阶数按照片估算。

## 欣苑与阳光餐厅

2026-12-15 复核，模型中新增的五处店面记录在 `edits.shops`，楼梯几何参数保存在 `edits.activity`，后门与北墙位置保存在 `edits.rear`。

- 在[顺丰官网服务网点查询](https://www.sf-express.com/chn/sc/outlets-query)选择四川省、成都市、成华区，搜索“电子科技大学欣苑学生公寓”。公寓附近的“SF欣苑集装箱店”列为合作商家店，地址为“电子科大继续教育学院欣苑6栋顺丰集装箱”，支持寄、取件。L06 依官网图钉相对位置放在[欣苑 6 栋](https://www.openstreetmap.org/way/617213940)东端的南侧道路旁。箱体尺寸、立面和取件窗朝向为示意。
- L02 为[欣苑 5 栋](https://www.openstreetmap.org/way/684130780)与[桂苑餐厅](https://www.openstreetmap.org/way/543815819)之间的小卖部。位置参考校内使用者提供的截图、楼间空地与地图步道，未查到独立店铺名称。
- L03 的瑞幸咖啡招牌由校内使用者核对。[百度地图](https://map.baidu.com/search/瑞幸咖啡%28电子科技大学沙河校区店%29)收录的沙河校区店地址为建设北路二段 4 号校内易购超市一层，与学校地图的易购标记相符。保留“小卖部”“易购”等检索别名。
- [阳光餐厅旧全景](https://720yun.com/t/48e26ma6qli?scene_id=605980)可见楼梯塔立面、餐厅与学生活动中心招牌。L05 按现场确认在瑞幸右侧。粉色墙面上横写「学生活动中心」，从玻璃门进楼后才上楼。未找到可核实楼梯内部陈设的公开近照。两段楼梯、扶手、灯、平台和约 4.6 米层高均为示意，路线到达二楼门前。
- L07 书亦烧仙草由校内使用者确认店名。L08 阳光餐厅后门与 L07 的相对位置参照使用者提供的截图，在[餐厅北侧轮廓](https://www.openstreetmap.org/way/187759173)上估算。校内使用者核实正门与后门互通。`edits.hall` 记录两端入口，路网的 `diningHall` 段表示推定通路。正门玻璃门和后厅的软帘按靠近距离开合，开启方式为交互模拟。
- [学校可视化位置服务平台](https://gis.uestc.edu.cn/#/)在阳光餐厅面向篮球场一侧标有便利店。L04 按新照片中的店招展示为“好邻居校园超市”，店铺宽度和门位为估计。保留东侧另有公开地图记录的[校园超市 A17](https://www.openstreetmap.org/way/188063883)。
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
