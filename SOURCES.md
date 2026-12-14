# 数据与素材说明

## 地理数据

[OpenStreetMap 地图贡献者](https://www.openstreetmap.org/copyright) © OpenStreetMap contributors，数据于 2026-12-14 取得。使用 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供本项目衍生地理数据库。地理数据可从 [src/data.json](src/data.json) 和 [楼栋核查表](data/buildings.csv) 获取。网页“关于”内亦可下载同一份地理数据。

- [校园地块 19816230](https://www.openstreetmap.org/relation/19816230) 及周边区域内的公开轮廓、层数、道路、球场、绿地、水体和校门是几何依据。楼栋条目中的 `ref` 用 `w` 或 `r` 标识 way 或 relation。
- `origin` 和 `metresPerDegree` 描述局部近似投影。平面点为相对原点的东向米、北向米。渲染坐标采用 X 向东、Y 向上、Z 向南。面积和长度仅用于本作品。
- `buildings` 保留原始轮廓。整理重叠和分段后得到 `solid`，各项为楼体索引、层数及多边形集合。为防止重复显示，B12 和 B13 重叠部分按 B13 展示。A12、A15 的展示名经校内使用者补充，A14 的原始名称保留在 `osmName`。
- `network.edges` 的每条记录由起点索引、终点索引、路段类型及来源编号组成。`network.anchors` 指向地点附近的路网节点。保留连接两个地块的地下通道。`plaza` 和 `garden` 是补绘的通路，选用仅已记录道路时不参与寻路。
- 公开数据未直接记录主体米制高度。层高、立面比例、窗格、出入口构件、树木、路灯、地面材质、地下通道剖面及周边缺层数的楼体是为可视化估算的。模型未使用室内图纸或精密测绘。

## 外观与实景参考

- [电子科技大学官网](https://www.uestc.edu.cn/) 和 [学校可视化位置服务平台](https://gis.uestc.edu.cn/#/) 提供了校区位置与公开场景的参考。作品在已匹配的地点提供可访问的 [720yun 外部全景](https://720yun.com/t/48e26ma6qli?scene_id=606000) 链接。该服务的内容由原站提供，访问情况取决于原站。
- [Wikimedia Commons 沙河校区分类](https://commons.wikimedia.org/wiki/Category:Shahe_Campus,_University_of_Electronic_Science_and_Technology_of_China) 中的 [桂苑餐厅](https://commons.wikimedia.org/?curid=178613964)、[信息与软件工程学院](https://commons.wikimedia.org/?curid=178302955)、[建筑群](https://commons.wikimedia.org/?curid=178303700) 等公开照片供外观比对。
- 立面、门牌、树冠和局部设施为程序生成。校名使用系统字体绘制。仓库不包含校方全景原图、校园地图底图、官方模型或校徽。
- 天空使用 Poly Haven 的 [Kloofendal 48d Partly Cloudy Pure Sky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) 和 [Qwantani Dusk 2 Pure Sky](https://polyhaven.com/a/qwantani_dusk_2_puresky)，根据 [CC0](https://polyhaven.com/license) 裁剪、调色并转换为 WebP。

## 软件依赖

运行时使用 [Three.js](https://github.com/mrdoob/three.js)、[Lucide](https://github.com/lucide-icons/lucide) 和 [DijkstraJS](https://github.com/tcort/dijkstrajs)。各依赖的版权及许可文本在构建时嵌入 `docs/index.html`。构建工具为 [esbuild](https://github.com/evanw/esbuild)。

各项数据、依赖和外部素材按上述各自的许可使用。仓库中的个人原创代码及独立美术创作未另行指定开源许可。
