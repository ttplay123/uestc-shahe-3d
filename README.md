# 沙河漫游

电子科技大学沙河校区的个人三维复原作品。主楼广场、图书馆、教学区、西操场与一环路另一侧的欣苑都可以步行探索。网页从主楼上空开始，能切换到南门前的行人视角，沿地下通道或过街天桥走到宿舍区。

[![初冬银杏与主楼广场的三维鸟瞰图](preview/shahe.jpg)](https://ttplay123.github.io/uestc-shahe-3d/)

## 浏览

[在线漫游](https://ttplay123.github.io/uestc-shahe-3d/) · [五人制足球场](https://ttplay123.github.io/uestc-shahe-3d/#place=S05) · [板式网球场](https://ttplay123.github.io/uestc-shahe-3d/#place=S06) · [菜鸟驿站](https://ttplay123.github.io/uestc-shahe-3d/#place=L01) · [第一教学楼](https://ttplay123.github.io/uestc-shahe-3d/#place=A54)

也可在本地浏览器直接打开 [docs/index.html](docs/index.html)。脚本、模型数据、纹理与图标都放在这个文件中。校园实景全景由外部站点提供。

| 操作 | 电脑 | 手机 |
| --- | --- | --- |
| 三维视图 | 左键旋转，右键平移，滚轮缩放 | 单指旋转，双指平移或缩放 |
| 选择地点 | 点楼体、标签或按 `/` 搜索 | 点楼体、标签或搜索框 |
| 自由漫游 | WASD 移动，镜头跟随行进方向，可用左右方向键或拖动转向 | 左下角摇杆移动，轻微偏斜时保持直行，明显斜推或横推可转向。拖动画面也可控制视角 |
| 步行与跑步 | 按 R 切换，按住 Shift 临时跑步 | 点底部的步行或跑步按钮 |
| 第一与第三人称 | 按 V 或点视角按钮 | 点底部的视角按钮 |
| 退出漫游 | Esc 或关闭按钮 | 关闭按钮 |

- 90 个地点支持名称、别名或编号搜索。试试“西门侧门”“桂苑侧门”“欣苑活动室”“观景台”“欣苑 5 栋”“校园超市三分店”“继续教育学院”“教改楼”“南北小味”“阳光餐厅右侧门”“顺丰”“五人制”“工地”“文创店”。
- 自由漫游时向未开放的门走近，会显示地点名和「室内场景暂未开放」。沿墙经过和沿路漫游不会触发提示。
- 路线支持交换起终点、逐段指引和两种视角的回放。蓝线为已记录步道，绿色虚线为推定通路，橙色虚线为地下段，青色实线为天桥。
- 13 站导览可以暂停、前进、后退。日间、黄昏和夜晚是三组光照预设。
- “分享视角”提供镜头链接和 PNG 导出。自由漫游链接保留位置、朝向、视角与步行或跑步档位。链接数据只在 URL 片段中保存。无 WebGL 2 时自动切换到平面图，保留地点和路线。如果浏览器中途暂停三维渲染，网页会临时显示所在位置的平面图，恢复后自动重绘原视角。

[![欣苑宿舍院道、教改楼、活动室和大门外街景](preview/xinyuan.jpg)](https://ttplay123.github.io/uestc-shahe-3d/#place=L20)

### 在欣苑走一圈

[从欣3走到隧道口](https://ttplay123.github.io/uestc-shahe-3d/#from=B06&to=T01)。门口有蓝色楼牌和红色自动售货机。出门左拐沿两排停车架之间的铺砖院道走，到丁字路口右转。欣5内院三面各有一组宿舍门，靠欣3的一翼是茶室玻璃窗，靠桂苑的一翼是[校园超市三分店](https://ttplay123.github.io/uestc-shahe-3d/#place=L02)。

也可以在丁字路口左转，[上观景台](https://ttplay123.github.io/uestc-shahe-3d/#from=B06&to=B04)，走到[护栏边看一环路](https://ttplay123.github.io/uestc-shahe-3d/#place=B04&labels=0&view=w,-333.4884,-60.82913,0.85778,-0.156,0,0)，再原路下楼。[欣1与欣2的入口隔路相对](https://ttplay123.github.io/uestc-shahe-3d/#place=B10&labels=0&view=w,-365.80576,-135.02398,-2.09379,0.12,0,0)，和欣3门前一样铺了灰褐、砖红相间的联锁砖。

[从隧道往欣3走](https://ttplay123.github.io/uestc-shahe-3d/#from=T01&to=B06)。右拐前看到的是欣6平台。右拐后，左手是[继续教育学院](https://ttplay123.github.io/uestc-shahe-3d/#place=B13)，右手是桂苑餐厅。前方能看到超市橙色侧招，转弯后可以从蓝棚下走到玻璃门。

[从大门去顺丰](https://ttplay123.github.io/uestc-shahe-3d/#from=G04&to=L06)。左手的[停车位先沿围墙横排](https://ttplay123.github.io/uestc-shahe-3d/#place=L06&labels=0&view=w,-281.29739,-205.19305,-2.2976,0.027,0,0)，绕过[伸到路边的绿地](https://ttplay123.github.io/uestc-shahe-3d/#place=L06&labels=0&view=w,-293.18863,-208.87256,-1.97984,-0.066,0,0)后转为垂直车位。右手是欣6的宿舍入口，走到尽头右转前，左手靠墙就是顺丰。面向苑外，左侧蓝棚进苑，右侧蓝棚出苑。出门左转可以上天桥，右转是沿街小店。

默认路线回放在欣苑主路上靠右走，转弯时逐渐回到路口。自由漫游时可以自己选方向，也能走进空车位。去[超市对面的路口](https://ttplay123.github.io/uestc-shahe-3d/#place=B12&labels=0&view=w,-340.64678,-153.49726,1.1084,-0.126,0,0)看标线，或从[欣5旁](https://ttplay123.github.io/uestc-shahe-3d/#place=B05&labels=0&view=w,-349.44841,-111.90553,2.52927,-0.195,0,0)看红砖、灰砖和沥青的接缝。

桂苑院内一侧的爆炒店旁有[两棵大树和一间铁皮房](https://ttplay123.github.io/uestc-shahe-3d/#place=B09&labels=0&view=w,-292.55057,-185.61475,1.34165,0.068,0,0)。沿桂苑一楼走到临街门，回头可以看到[电子科技大学和桂苑餐厅两行立体字](https://ttplay123.github.io/uestc-shahe-3d/#place=L11&labels=0&view=w,-246.8152,-152.67979,-1.34077,0.445,0,0)。

从超市对面，经过[教改楼](https://ttplay123.github.io/uestc-shahe-3d/#place=B12)门前草坪，可走到[欣苑活动室](https://ttplay123.github.io/uestc-shahe-3d/#place=L20)。圆弧墙旁的门上有两块铭牌，后方带走廊的楼属于[员工公寓](https://ttplay123.github.io/uestc-shahe-3d/#place=B16)。还可以[沿棕榈树走到顺丰](https://ttplay123.github.io/uestc-shahe-3d/#from=L20&to=L06)。

### 走进欣苑 3 栋

[![欣三实机画面，正门与大厅、折返楼梯、走廊、花窗和两端公共卫浴](preview/xin3.jpg)](https://ttplay123.github.io/uestc-shahe-3d/#place=B06&view=w,-395.214,-105.986,-0.52,-0.126,0,0)

从[欣三门口](https://ttplay123.github.io/uestc-shahe-3d/#place=B06)沿台阶进楼，或选「进入一楼大厅」。穿过闸机，正前方是 116。右转后沿左手边楼梯的右半幅上楼，到花窗前向左折返。另一端的楼梯也可上下六层。

走到走廊端窗附近，洗漱间和卫生间分居两侧。穿过洗漱间内的软帘可进淋浴室。往 37 至 45 号房走，连廊一侧是房门，另一侧是院道窗。各层房间、院道侧门、消防门和连接欣2的通道暂不开放。

点击小地图查看当前楼层和局部布局。分享视角可保留所在楼层、朝向、步行或跑步状态及第一或第三人称视角。布局根据实拍估算，仅供线上漫游，现场通行请看楼内指引。

### 走进欣苑校园超市

[![从欣5蓝棚走进校园超市，经过货架、冰柜和泡面区，再走到桂苑侧巷和欣苑外卖柜](preview/xinyuan-market.jpg)](https://ttplay123.github.io/uestc-shahe-3d/#place=L02&labels=0&view=w,-322.25624,-131.96382,0.06448,-0.11,0,0)

从[蓝色雨棚](https://ttplay123.github.io/uestc-shahe-3d/#place=L02&labels=0&view=w,-331.32278,-140.86761,0.81076,0.117,0,0)上台阶，走过两扇敞开的玻璃门，透明软帘会向两侧折起。也可以搜索“欣苑小卖部”，点 **进店逛逛**。店内点小地图能看到走道、分区、蓝点和朝向，点 **继续漫游** 回到原位。

- [进门看向货架](https://ttplay123.github.io/uestc-shahe-3d/#place=L02&labels=0&view=w,-322.25624,-131.96382,0.06448,-0.11,0,0)。右侧是两处收银台，左边五列货架之间有四条走道。第三条走道尽头的木架陈列真空包装的卤蛋、鸡腿等，两端都能绕行。
- 走到员工门前右转，靠墙放大桶水，旁边是 L 形面包架。回身沿第四条走道走，右手经过冷藏冰柜后转入泡面区。三列泡面架之间有两条走道，绕过中间货架后可沿第二条走道返回收银区。
- [从桂苑外摆区走向藤架](https://ttplay123.github.io/uestc-shahe-3d/#place=B09&labels=0&view=w,-293.54543,-139.95888,-0.58861,-0.083,0,0)，可沿花坛去超市，也可从热泵机组旁下短坡到[电动车棚](https://ttplay123.github.io/uestc-shahe-3d/#place=B09&labels=0&view=w,-298.34084,-131.13285,-0.20724,-0.125,0,0)。车棚处需原路返回。
- [欣苑大门外卖柜](https://ttplay123.github.io/uestc-shahe-3d/#place=G04&labels=0&view=w,-248.01617,-196.26892,0.28795,-0.088,0,0)从进门方向依次是美团和淘宝闪购。停车位留在院内，围墙沿车后绿篱布置。朝向欣苑边缘的围栏走近时会提示边界。

## 图书馆旁施工便道

从[欣苑口穿过地下通道](https://ttplay123.github.io/uestc-shahe-3d/#from=T01&to=A58&via=tunnel)，也可以[直接从主区出口开始走](https://ttplay123.github.io/uestc-shahe-3d/#place=T00&view=w,-137.84,-149.36,1.239,0.022,1,0)。上完台阶，左侧和前方已封闭，右侧是停车场。

1. ① 右转进[红砖便道](https://ttplay123.github.io/uestc-shahe-3d/#place=T00&view=w,-121.5694,-157.4880,2.8086,0.01,1,0)，右侧绿围板后是停车场。
2. ② 从石柱之间左转，[沿围挡走过桂花树和图书馆侧门](https://ttplay123.github.io/uestc-shahe-3d/#place=T00&view=w,-106.5493,-172.5243,1.2378,0.024,0,0)。
3. ③ 在图书馆楼角右转，沿[石板路](https://ttplay123.github.io/uestc-shahe-3d/#place=A58&view=w,-57.6163,-166.0540,2.8086,0.028,0,0)走到图书馆正门前的小广场。也可[直行汇入校内道路](https://ttplay123.github.io/uestc-shahe-3d/#from=T00&to=A38)，前往体育馆方向。

[正门白天](https://ttplay123.github.io/uestc-shahe-3d/#place=A58&view=w,-28.4742,-191.6333,4.3794,0.15,0,0) · [门前夜景](https://ttplay123.github.io/uestc-shahe-3d/#place=A58&light=2&view=w,-28.4742,-191.6333,4.3794,0.15,0,0) · [尺寸依据](SOURCES.md#尺寸依据与限制)

[回放这段路线](https://ttplay123.github.io/uestc-shahe-3d/#from=T00&to=A58) · [四楼看工地](https://ttplay123.github.io/uestc-shahe-3d/#shot=libraryWindow&labels=0&light=2) · [停车场与便道](https://ttplay123.github.io/uestc-shahe-3d/#shot=libraryLane&labels=0) · [施工区鸟瞰](https://ttplay123.github.io/uestc-shahe-3d/#place=C01)

[![从隧道出口到图书馆正门的八个视角](preview/library-walk.jpg)](https://ttplay123.github.io/uestc-shahe-3d/#from=T01&to=A58&via=tunnel)

[施工区、停车场及便道鸟瞰图](preview/construction.jpg)

此处复原的是 2026 年 12 月的施工场景。平面图用斜线标出禁入区，导航至施工区会停在围挡外。模型中的出口到小广场约 145 米，转弯顺序经现场核对，距离和围挡边界按照片估算。实际通行请以现场指引为准。

## 过街天桥与校门

[站在欣苑桥头看西门](https://ttplay123.github.io/uestc-shahe-3d/#place=T02&labels=0&view=w,-237.73961,-168.68957,1.12706,-0.074,0,0) · [下桥回望桂苑](https://ttplay123.github.io/uestc-shahe-3d/#place=T02&labels=0&view=w,-211.13126,-150.49263,-1.56242,-0.063,0,0) · [从欣苑大门走到西门侧门](https://ttplay123.github.io/uestc-shahe-3d/#from=G04&to=G05)

从欣苑过桥，左转沿花藤旁的短梯下到一环路人行道。右转下长梯到招生咨询处，也能从[桥下人行道走到西门](https://ttplay123.github.io/uestc-shahe-3d/#place=T02&labels=0&view=w,-198.18834,-186.07323,-0.42125,-0.062,0,1,2)。沿街一侧可直行，靠围挡一侧需在门楼前向左绕过墙角。桥墩旁净空足够处可以横穿到另一侧。临街护栏和尽头的提示牌标出漫游范围。

施工期间，[西门门楼](https://ttplay123.github.io/uestc-shahe-3d/#place=G03&labels=0)靠体育馆的人行口可双向通行。沿花坛经过[斜置的校名石碑](https://ttplay123.github.io/uestc-shahe-3d/#place=G05&labels=0&view=w,-237.86943,-99.81873,-0.47601,0.025,0,0)，石碑左侧的[小路](https://ttplay123.github.io/uestc-shahe-3d/#place=G05&labels=0)也可以进出。中间车道和工地专用通道不供行人通行。返回欣苑时，在桥头右转去桂苑，左转去公寓大门。

[![欣苑桥头、回看桂苑、桥下人行道、西门门楼和体育馆前的校名石碑](preview/west-gate.jpg)](https://ttplay123.github.io/uestc-shahe-3d/#place=T02&labels=0)

从体育馆旁的[西门](https://ttplay123.github.io/uestc-shahe-3d/#place=G03)到[欣苑学生公寓](https://ttplay123.github.io/uestc-shahe-3d/#place=B00)，可在路线面板切换三种走法，也可以交换起终点。

| 路线 | 走法 |
| --- | --- |
| [公寓大门](https://ttplay123.github.io/uestc-shahe-3d/#from=G03&to=B00&via=gate) | 过天桥走南段楼梯，从[欣苑学生公寓大门](https://ttplay123.github.io/uestc-shahe-3d/#place=G04)外卖柜旁的蓝棚进苑 |
| [穿桂苑](https://ttplay123.github.io/uestc-shahe-3d/#from=G03&to=B00&via=gui) | 过天桥走北段楼梯，从[桂苑餐厅临街门](https://ttplay123.github.io/uestc-shahe-3d/#place=L11)穿过一楼，到[院内门](https://ttplay123.github.io/uestc-shahe-3d/#place=B09) |
| [地下通道](https://ttplay123.github.io/uestc-shahe-3d/#from=G03&to=B00&via=tunnel) | 从[主区口](https://ttplay123.github.io/uestc-shahe-3d/#place=T00)下行，穿过一环路后从[欣苑口](https://ttplay123.github.io/uestc-shahe-3d/#place=T01)上行 |

### 桂苑餐厅一楼

[查看一楼动线、座位和窗口顺序](preview/guiyuan-plan.png)　·　[三维预览](preview/guiyuan.jpg)

[餐具回收处](https://ttplay123.github.io/uestc-shahe-3d/#place=B09&labels=0&view=w,-281.1562,-137.98618,-0.62126,0.043,0,0)和熊猫糕升前增补了九组木色桌椅，沿横向通道可以走到侧门。回收台左侧有托盘车和蓝桶。室内共布置 66 组四人桌，排布和尺寸按实拍估计。

从临街门旁的[自选区出口](https://ttplay123.github.io/uestc-shahe-3d/#place=B09&labels=0&view=w,-265.85527,-148.55188,2.12216,0.024,0,0)沿绿色招牌走，到了斜墙上的「自由搭配」就能看到[自选区入口](https://ttplay123.github.io/uestc-shahe-3d/#place=B09&labels=0&view=w,-260.94853,-159.87453,2.23279,0.031,0,0)。向右依次经过四川蘸水菜、粉汤面、炉火烧腊、盖码饭、照烧套餐。再向右沿着[另一排窗口](https://ttplay123.github.io/uestc-shahe-3d/#place=B09&labels=0&view=w,-273.95393,-152.60945,2.83556,0.032,0,0)回正门，依次是蒸好吃、蜀味快、桂苑·小厨和砂锅煲。「蜀味快」右端被立柱挡住，暂按能辨认的三个字标注。

面向[桂苑院内门](https://ttplay123.github.io/uestc-shahe-3d/#place=B09&labels=0&view=w,-298.41359,-155.1502,1.31365,0.181,0,0)，[左侧折角](https://ttplay123.github.io/uestc-shahe-3d/#place=B09&labels=0&view=w,-301.70485,-151.60512,1.2513,0.163,0,0)依次为欣苑里小火锅、南北小味。沿[右侧外廊](https://ttplay123.github.io/uestc-shahe-3d/#place=B09&labels=0&view=w,-285.40535,-155.18643,3.05343,0.012,0,0)走过固定玻璃和两幅照片，就到红色横招下的店铺。「江湖爆炒」和「铁板食堂」是同一家店。

从[院内正门穿过一楼](https://ttplay123.github.io/uestc-shahe-3d/#from=B09&to=L11)，直行约 24 米就能到临街门。进门左侧是[熊猫糕升和通往侧门的走道](https://ttplay123.github.io/uestc-shahe-3d/#place=B09&labels=0&view=w,-277.70889,-148.77276,-0.28033,0.025,0,0)。[木色餐桌旁](https://ttplay123.github.io/uestc-shahe-3d/#place=B09&labels=0&view=w,-282.0055,-142.15081,-0.11435,-0.035,0,0)可以看到餐具回收处、侧门和旁边的楼梯。进门右侧是[拱门内的楼梯和扶梯](https://ttplay123.github.io/uestc-shahe-3d/#place=B09&labels=0&view=w,-282.34371,-151.30334,2.68361,0.031,0,0)。[右侧就餐区](https://ttplay123.github.io/uestc-shahe-3d/#place=B09&labels=0&view=w,-274.32574,-150.9189,2.8386,-0.014,0,0)可以绕桌椅一圈，经过打餐窗口和[沿斜墙延伸的自选餐台](https://ttplay123.github.io/uestc-shahe-3d/#place=B09&labels=0&view=w,-268.93003,-149.97267,2.49324,0.044,0,0)。两处上楼入口都只展示一层可见的部分，靠近会提示二楼暂未开放。

| 出口 | 走法 |
| --- | --- |
| [侧门到校园超市](https://ttplay123.github.io/uestc-shahe-3d/#from=L21&to=L02) | 侧门在楼梯和餐具回收处之间。出门正对墙，右转约 5 米到头。左转沿红砖墙走，经过花架、洗手池和热泵机组，回到校园超市旁的院子 |
| [临街门上天桥](https://ttplay123.github.io/uestc-shahe-3d/#from=L11&to=T02) | 从临街门走到盲道交叉处，向右对准楼梯。左侧花箱与楼梯第一级沿街相隔约 14 米，留作上下桥的转身空间 |
| [临街门到欣苑大门](https://ttplay123.github.io/uestc-shahe-3d/#from=L11&to=G04) | 出门右前方是天桥。向右沿盲道走，经过地下通道上方，直达欣苑大门。左侧在花箱和护栏处止步 |

[![桂苑门楣、外廊、扶梯、左右就餐区、侧巷和临街步道](preview/guiyuan.jpg)](https://ttplay123.github.io/uestc-shahe-3d/#from=B09&to=L11)

### 东门

在[东门附近步行](https://ttplay123.github.io/uestc-shahe-3d/#place=G02&view=w,58.079,241.949,0.760,0.048,1,0)，朝校外走近岗亭会询问是否离开。选择“继续漫游”可留在原地，选择“确认离开”会回到初始日间主楼广场视角。沿路漫游到东门只显示抵达状态。

![过街天桥、东门、风华旁的新疆菜小餐厅与文印中心](preview/crossings.jpg)

## 图书馆往返阳光餐厅

[打开往返路线](https://ttplay123.github.io/uestc-shahe-3d/#tour=meal)后，点“沿路漫游”走完全程，也可以点任意一行从该路口开始。沿实景顺序走一圈在模型里约 1.12 公里，步行用时估计 15 分钟。

1. 从图书馆穿过小广场，左转沿绿围挡直行，经过五人制球场，到车库入口附近右转。
2. 沿篮球场白色围栏走到路口左转，经瑞幸旁的广场进入阳光正门。直走到横排窗口前右转，到 L 形打餐台旁左转，穿过美食休闲广场和后厅。
3. 出后门左转，经过书亦、炸鸡店和自助银行，到路口左转。沿中国电信、校园小卖部、理发店和好邻居一侧继续直行，经过篮球场，右转经过第四教学楼，左转沿围挡回到图书馆。

[![图书馆、球场、阳光餐厅和风华餐厅实景路线模型](preview/meal-loop.jpg)](https://ttplay123.github.io/uestc-shahe-3d/#tour=meal)

## 阳光餐厅一楼

[正门进入](https://ttplay123.github.io/uestc-shahe-3d/#place=A15&view=w,30.98259,122.47997,-0.33475,0.063,1,1) · [右侧门进入](https://ttplay123.github.io/uestc-shahe-3d/#place=L14&view=w,49.50862,142.55396,-0.3315,0.13,1,1) · [后门进入](https://ttplay123.github.io/uestc-shahe-3d/#place=L08&view=w,9.01339,223.88437,2.80685,0.052,1,1)

从[正门进入前厅](https://ttplay123.github.io/uestc-shahe-3d/#place=A15&view=w,23.06599,145.23951,-0.33475,0.008,0,0)，左侧是誉淳豆语，继续向里可见[靠窗座位](https://ttplay123.github.io/uestc-shahe-3d/#place=A15&view=w,15.63206,166.61142,-1.73362,0.008,0,0)。右侧是餐具回收台和[大就餐区](https://ttplay123.github.io/uestc-shahe-3d/#place=A15&view=w,37.16711,177.47736,-2.65305,-0.038,0,0)。[熊猫糕升的 L 形糕点柜](https://ttplay123.github.io/uestc-shahe-3d/#place=A15&view=w,31.15024,175.51683,0.17382,-0.012,0,0)就在通道右侧，长边与对面横排窗口齐平，内侧留有[两组双人桌](https://ttplay123.github.io/uestc-shahe-3d/#place=A15&view=w,36.27556,184.91048,-1.63634,-0.1,0,0)。

[从美食休闲广场横穿到 16、13 号窗口](https://ttplay123.github.io/uestc-shahe-3d/#place=A15&view=w,23.18032,183.59837,1.23605,0.1,0,0)，从蓝色吊顶下经过糕点柜背侧。也可以[从窗口往回走](https://ttplay123.github.io/uestc-shahe-3d/#place=A15&view=w,34.71981,187.61222,-1.90554,0.04,0,0)。

穿过[美食休闲广场](https://ttplay123.github.io/uestc-shahe-3d/#place=A15&view=w,25.73027,173.23448,-0.21101,0.004,0,0)，左手是[红柱后厅](https://ttplay123.github.io/uestc-shahe-3d/#place=A15&view=w,17.79289,198.86543,-1.72022,0.008,0,0)和另一处餐具回收台。穿过软帘，进入[后门通道](https://ttplay123.github.io/uestc-shahe-3d/#place=L08&view=w,13.24365,207.67438,0.43612,-0.051,0,0)。右手先是女洗手间，再是男洗手间，直走即可出门。站在室外面向后门，右侧是[书亦烧仙草](https://ttplay123.github.io/uestc-shahe-3d/#place=L07)。

[正门到后门](https://ttplay123.github.io/uestc-shahe-3d/#from=A15&to=L08)与[右侧门到后门](https://ttplay123.github.io/uestc-shahe-3d/#from=L14&to=L08)两条路线在模型中均约 99 米，含门外步道。门位、柱距、桌椅数量及档口尺寸按照片与手绘图估算。

[![阳光餐厅前厅、大就餐区、熊猫糕升、横向通路、后厅和后门](preview/yangguang.jpg)](https://ttplay123.github.io/uestc-shahe-3d/#from=A15&to=L08)

## 阳光餐厅周边

[从后门沿街走到好邻居](https://ttplay123.github.io/uestc-shahe-3d/#from=L08&to=L04)，依次经过书亦、[炸鸡店](https://ttplay123.github.io/uestc-shahe-3d/#place=L15)和 [ATM](https://ttplay123.github.io/uestc-shahe-3d/#place=L16)。转角之后是[中国电信](https://ttplay123.github.io/uestc-shahe-3d/#place=L17)、[校园小卖部](https://ttplay123.github.io/uestc-shahe-3d/#place=L18)、[理发店](https://ttplay123.github.io/uestc-shahe-3d/#place=L19)和好邻居。[沿前厅外窗往前走](https://ttplay123.github.io/uestc-shahe-3d/#from=L04&to=L03)，拐过楼角就到瑞幸咖啡。

后门对面是[学生宿舍 13 栋](https://ttplay123.github.io/uestc-shahe-3d/#from=L08&to=A11)，过斑马线即可到门前。往里走可到[学生宿舍 14 栋](https://ttplay123.github.io/uestc-shahe-3d/#from=L08&to=A06)，两栋宿舍的入口都朝向餐厅。

[![后门街铺、转角、中国电信、好邻居和两栋宿舍的入口](preview/sunshine-street.jpg)](https://ttplay123.github.io/uestc-shahe-3d/#from=L08&to=L04)

## 校园生活

[校园文创店](https://ttplay123.github.io/uestc-shahe-3d/#place=L12)在风华餐厅新疆菜小餐厅旁。可从[两店之间的步行路线](https://ttplay123.github.io/uestc-shahe-3d/#from=A14&to=L12)前往门前，或[查看夜间招牌](https://ttplay123.github.io/uestc-shahe-3d/#place=L12&light=2)。

[阳光餐厅](https://ttplay123.github.io/uestc-shahe-3d/#place=A15)正面左侧是[瑞幸咖啡](https://ttplay123.github.io/uestc-shahe-3d/#place=L03)。瑞幸右侧的粉色墙面上有斜线装饰和金色的「学生活动中心」。[玻璃门](https://ttplay123.github.io/uestc-shahe-3d/#place=L05&view=w,14.04266,134.2155,-0.3315,0.073,0,0)与瑞幸的店门齐平，进门后才到[室内楼梯](https://ttplay123.github.io/uestc-shahe-3d/#place=L05&view=w,12.00527,140.13467,-0.3315,0.182,0,0)。楼梯通向二楼[学生活动中心](https://ttplay123.github.io/uestc-shahe-3d/#place=L05)，可以[从正门沿楼梯上楼](https://ttplay123.github.io/uestc-shahe-3d/#from=A15&to=L05)。[好邻居校园超市](https://ttplay123.github.io/uestc-shahe-3d/#place=L04)面朝[蓝色篮球场](https://ttplay123.github.io/uestc-shahe-3d/#place=S02)，风华餐厅东侧另有[校园超市](https://ttplay123.github.io/uestc-shahe-3d/#place=A17)。

[风华餐厅](https://ttplay123.github.io/uestc-shahe-3d/#place=A12)旁的[新疆菜小餐厅](https://ttplay123.github.io/uestc-shahe-3d/#place=A14)门口有烧烤架。沿[风华的黄色室外楼梯](https://ttplay123.github.io/uestc-shahe-3d/#from=A12&to=L13)可走到二楼[万友餐厅](https://ttplay123.github.io/uestc-shahe-3d/#place=L13)门前，餐厅通常不对外开放。餐厅后方靠近东门的是[文印中心](https://ttplay123.github.io/uestc-shahe-3d/#place=L10)，可搜索“打印”或“补办学生卡”。[西北美食屋](https://ttplay123.github.io/uestc-shahe-3d/#place=L09)在阳光餐厅的东侧单层凸出部分，搜索“西北美食坊”也能找到。


[校园超市三分店](https://ttplay123.github.io/uestc-shahe-3d/#place=L02)位于欣5底层。[欣苑顺丰驿站](https://ttplay123.github.io/uestc-shahe-3d/#place=L06)在欣6对面，可查看[从地下通道欣苑口到顺丰的路线](https://ttplay123.github.io/uestc-shahe-3d/#from=T01&to=L06)。主区学生宿舍 14 栋西北角、步道靠楼一侧为[菜鸟驿站](https://ttplay123.github.io/uestc-shahe-3d/#place=L01)。

[![瑞幸和学活玻璃门、室内楼梯、阳光餐厅后门和前厅、书亦烧仙草与菜鸟驿站](preview/walking.jpg)](https://ttplay123.github.io/uestc-shahe-3d/#place=L05&view=w,13.60389,123.75307,-0.3315,0.185,0,0)

![阳光餐厅、篮球场、欣苑小卖部和欣苑顺丰驿站的模型预览](preview/services.jpg)

## 西操场

跑道南侧的四片小足球场可以分别选中、分享和规划路线。在[场地总览](https://ttplay123.github.io/uestc-shahe-3d/#place=S05)点击中圈数字，或直接前往[西起第 1 片](https://ttplay123.github.io/uestc-shahe-3d/#place=S05A)、[第 2 片](https://ttplay123.github.io/uestc-shahe-3d/#place=S05B)、[第 3 片](https://ttplay123.github.io/uestc-shahe-3d/#place=S05C)、[第 4 片](https://ttplay123.github.io/uestc-shahe-3d/#place=S05D)。数字按由西到东的顺序标注，仅供作品内定位。

[![西操场跑道南侧四片小足球场](preview/futsal.jpg)](https://ttplay123.github.io/uestc-shahe-3d/#place=S05)

## 复原依据

- 按 [OpenStreetMap 校园范围](https://www.openstreetmap.org/relation/19816230) 的两个地块、周边道路和建筑轮廓制作。84 条现状主体记录含独立顶棚及重叠轮廓，实际建筑数量与记录数有差别。主楼、南校门、图书馆等按公开影像单独制作入口与局部构件。
- 欣苑 1 至 6 栋依次为 B10、B07、B06、B02、B05、B18。校内使用者补充 A12 为风华餐厅、A15 为阳光餐厅。新疆菜小餐厅保留原分享编号 A14，店面已校正到相邻矮楼西端，朝向两楼之间的小路。
- [楼栋核查表](data/buildings.csv) 中的高度是按层数与外观估算的模型值。树木、楼门、台阶、灯光及交通设施位置均为示意。校园全景可能反映较早年份。
- 南侧四片场地各有独立的公开地图轮廓，五人制场线按校内使用者描述绘制。北侧板式网球场按两片示意。第一教学楼与菜鸟驿站参考学校地图。沙河主区和欣苑用金黄的银杏表现初冬，未逐株核实树种。
- 校准后的路网含 524 个节点、567 条边。默认允许部分推定广场通路、西门校名墙外侧步道、施工便道、阳光餐厅室内楼梯和风华餐厅室外楼梯。阳光餐厅附近地点间可经一楼通道，进出欣苑时可选穿过桂苑餐厅。只走地图已记录道路时，起终点可能移动到附近的已记录节点，施工封路仍生效。路线用时按步速 1.27 米每秒估计，台阶另计。路线用于虚拟参观，现场通行、施工、开放时间和无障碍条件以实地为准。
- 作品为个人项目，与学校无隶属或背书关系。详细数据说明、授权和素材链接见 [SOURCES.md](SOURCES.md)。

## 构建与测试

天桥和隧道投影重合处，分享链接保留人物所在层。调整主区梯口、桥下人行道或西门石碑后，运行 `node --test test/bridge-pass.test.js test/crossings.test.js test/west-gate.test.js` 检查通行、净空、镜头、铺装和刻字。

超市的门中心为局部坐标原点，面向店内时右手为正 x，往里走为负 v。调整货架时先改 `src/market-plan.js`，保持店内图、模型、人物与镜头碰撞一致。用 `node --test test/market.test.js test/xin-refine.test.js` 快速检查四条走道、绕行、门窗、车棚和欣苑边界。改动地面、墙体或公用移动逻辑后再运行全量测试。

在欣苑近地行走时，渲染器会跳过被宿舍墙面完全挡住的远处静态物体。超市室内模型在镜头靠近时创建，离远后停止绘制。店内只有整扇门和两侧固定玻璃都在视野外时，才会跳过室外场景。更新日照阴影时仍保留完整场景。手机采用较少的包装分面，货架位置和可通行宽度与电脑一致。

使用 Node.js 22.12 或更新版本和 npm。在项目根目录运行以下命令。

```sh
npm ci
npm test
npm run build
```

构建输出为 `docs/index.html`、`docs/.nojekyll` 与 `data/buildings.csv`。无需后端。需要通过 HTTP 调试时，可选运行 `npm start`，在本机访问 `http://127.0.0.1:4173/`。

| 文件 | 内容 |
| --- | --- |
| `src/data.json` | 地块、楼体、分段、环境和路网 |
| `src/places.js` | 地名、搜索别名、导览次序、层高规则 |
| `src/architecture.js`、`src/entrances.js`、`src/porticos.js` | 建筑立面、门廊边界、入口与取景 |
| `src/sports.js` | 篮球场蓝色地面与篮网、五人制场线与球门、板式网球场的中网与围挡 |
| `src/loop-layout.js`、`src/loop-street.js` | 往返路段的铺装、围栏、树列、场边设施与碰撞边界 |
| `src/meal-fronts.js`、`src/square-type.js` | 风华室外楼梯、侧街店铺与广场立体字 |
| `src/services.js`、`src/activity.js` | 阳光餐厅入口、学生活动中心楼梯、商店和欣苑集装箱驿站 |
| `src/drinks.js`、`src/dining.js`、`src/dining-details.js`、`src/hall.js` | 饮品店、餐厅后门、室内布置与通行边界 |
| `src/closed-doors.js` | 未开放入口的位置、接近方向及触发范围 |
| `src/student.js`、`src/walking.js` | 人物动作、移动速度、镜头跟随与避障、落脚高度 |
| `src/environment.js`、`src/art/` | 天空、地面、植被、光照与线路 |
| `scripts/terrain.py` | 更新原始底图 `terrain.webp` 时，用 Python 和 Pillow 重建校内及远景两张 WebP。两张图已经随仓库提供，日常构建只用 Node.js |
| `src/gui-front.js`、`src/gui-terrace.js`、`src/gui-gallery.js` | 桂苑折角立面、檐下平台、店面、桌椅及碰撞 |
| `src/gui.js`、`src/gui-room.js` | 桂苑一楼三门、通道、立柱、楼梯和二楼未开放提示 |
| `src/gui-surfaces.js`、`src/gui-counters.js`、`src/gui-street.js` | 桂苑顶棚与地面、档口和桌椅、临街立面与侧巷 |
| `src/gui-service-yard.js`、`src/art/gui-letters.json` | 爆炒店旁的铁皮房、老树和桂苑临街题字轮廓 |
| `src/xin-surface-plan.js`、`src/xin-ground.js`、`src/xin-verges.js` | 构建时裁切欣苑的铺装，共用花坛、路缘和车位边线 |
| `src/xin-lanes.js`、`src/xin-markings.js` | 欣苑主路靠右回放、车道标线和箭头 |
| `src/xin-survey.js`、`src/xin-layout.js` | 欣苑实拍修正、入口和分层路线、通行范围 |
| `src/xin-community.js`、`src/xin-fronts.js`、`src/xin-neighbours.js` | 活动室、教改楼、宿舍门廊和大门外建筑 |
| `src/xin3-plan.js`、`src/xin3-map.js` | 欣三楼层、房号、楼梯高程、可通行区域及楼层图 |
| `src/xin3-hall.js`、`src/xin3-stairs.js`、`src/xin3-wet.js` | 欣三入口、走廊、折返楼梯、花窗和公共卫浴 |
| `src/xin3-skin.js`、`src/xin3-scene.js`、`src/xin3-kit.js`、`src/xin3-view.js` | 欣三外墙开口、分层显示、室内材质、镜面和窗外可见性 |
| `src/xin-garden.js`、`src/xin-leaves.js`、`src/xin-parking.js`、`src/xin-plant.js` | 花坛、藤架、车辆、设备和水箱 |
| `src/xin-boundary.js`、`src/xin-lockers.js`、`src/xin-five.js` | 欣苑边缘的栏杆、提示与碰撞，外卖柜和欣5临街立面 |
| `src/xin-details.js` | 售货机、院内停车架和车辆 |
| `src/market-plan.js`、`src/market-view.js` | 店内局部坐标、货架与通道、碰撞、分区名、店内图和门窗视野判断 |
| `src/market-room.js`、`src/market-kit.js`、`src/market-stock.js`、`src/market-checkouts.js` | 进店时按需创建的模型、包装图集坐标、货架、冰柜及收银区 |
| `src/xin-signs.js`、`src/art/*-signs.webp`、`src/art/*-signs.json` | 招牌图集与像素坐标，原片不参与运行或构建 |
| `src/crossings.js`、`src/overpass.js`、`src/bridge-structure.js` | 天桥高程、四段楼梯、桥面与栏杆、东门岗亭 |
| `src/west-layout.js`、`src/west-entrance.js`、`src/west-signs.js` | 西门两处行人通道、门楼、施工围挡、现场标牌和通行提示 |
| `src/west-gym.js`、`src/art/gym-letters.json`、`src/west-street.js` | 体育馆临街面、金色题字、桥下沿街建筑与护栏 |
| `src/west-monument.js`、`src/art/west-letters.json` | 西门斜面石碑、花岗岩材质与凹刻校名 |
| `src/west-ground.js`、`src/west-surface-plan.js`、`src/west-garden.js`、`src/west-kit.js` | 西门铺装、路面标线、灯具、绿化与共用材质 |
| `src/west-sight.js`、`src/xin-occlusion.js` | 西门、体育馆与欣苑的静态遮挡判断，保留玻璃和通道的视线 |
| `src/neighbourhood.js` | 新疆菜小餐厅、西北美食屋、校园文创店及文印中心 |
| `src/routes.js`、`src/passage.js` | 路径规划、碰撞检测与地下通道 |
| `src/construction.js`、`src/worksite.js` | 基坑、塔吊、停车场、施工围挡与便道通行边界 |
| `src/library.js`、`src/library-layout.js`、`src/plaza.js` | 图书馆幕墙、台阶、坡道、门前广场与设施边界 |
| `src/osmanthus.js`、`src/paving.js` | 桂花带、砖路、石板与广场铺装 |
| `src/trees.js`、`src/woodland.js`、`src/windows.js`、`src/glazing.js` | 树干和窗格位置、近景模型与远景简化 |
| `src/solids.js` | 人物和镜头使用的空间索引 |
| `src/camera.js`、`src/movement.js` | 相机、平面图、小地图和漫游控制 |
| `src/site.html`、`src/site.css`、`src/app.js`、`src/ui.js`、`src/panels.js` | 界面和交互 |

## 发布

将包含构建产物的提交推送到 `main` 后，在 [Pages 设置](https://github.com/ttplay123/uestc-shahe-3d/settings/pages) 选择 **Deploy from a branch**，再选择 **main** 和 **/docs**，保存。后续更新时运行测试与构建，提交源码和构建产物后推送即可。
