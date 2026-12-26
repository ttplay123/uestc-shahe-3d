"""Shahe teaching buildings, furniture and fittings.
blender -b --factory-startup --python-exit-code 1 -P scripts/teaching.py
Append -- scene.json teaching.blend for the editable architectural assembly.
Blender X / -Y / Z = game x / z / height, metres. Furniture faces -Y.
"""
import sys, struct, math, random, json
from pathlib import Path
import bpy, bmesh
from math import sin,cos,pi,sqrt
from mathutils import Vector,Matrix
sys.path.insert(0,str(Path(__file__).resolve().parent))
sys.dont_write_bytecode=True
import blender_parts as kit
from blender_parts import (src,root,scene,master,objects,materials,inks,material,
    block,box,loft,pipe,tube,trim,matid,finish,rgb)
def construct(name,label):
    global bm
    bm=kit.construct(name,label)


iron=('333839','metal');stainless=('bbc2c6','metal');gun=('5e686e','metal')
ivory=('eceae1','tile');china=('e6e6e3','tile')
coal='272c2b';black='1d2225';gold=('b5995a','metal')
walnut=('67482f','wood');rose=('784434','wood')
cream='e8e7df';white='eeefeb';off='cecbc2';silk=('f9f5da','lamp')
navy=('183256','tile');pair=(-1,1)
def revolution(c,rings,n=24):
    loft([(0,0,z,r,r) for r,z in rings],c,n,True)
def patch(rows,c,smooth=True,reverse=False):
    vs=[[bm.verts.new(p) for p in row] for row in rows]
    k=matid(c)
    for a,b in zip(vs,vs[1:]):
        for j in range(1,len(a)):
            q=[a[j-1],a[j],b[j],b[j-1]]
            f=bm.faces.new(q[::-1] if reverse else q)
            f.material_index=k;f.smooth=smooth
def elliptic(r,z,w,c,n=32):
    tube([(r*cos(i*2*pi/n),r*sin(i*2*pi/n),z) for i in range(n)],w,c,6,True)

# M1 01:32. A tall flared mouth, narrow neck and tapered foot. The
# cobalt landscape is shaded in the renderer, never a photographic cutout.
construct('vase','青花山水 · 大花瓶')
vase=[(.198,0),(.229,.018),(.234,.049),(.219,.081),(.227,.11),(.246,.185),
      (.26,.36),(.275,.71),(.287,1.131),(.292,1.479),(.29,1.638),(.28,1.73),
      (.261,1.811),(.219,1.872),(.161,1.93),(.141,2.016),(.127,2.17),
      (.114,2.339),(.112,2.483),(.121,2.61),(.143,2.715),(.165,2.764),
      (.211,2.807),(.24,2.842),(.242,2.858),(.229,2.867),(.207,2.847),
      (.168,2.813),(.14,2.774),(.108,2.684),(.086,2.538)]
revolution(('f3f3ee','porcelain'),vase,40)
for r,z in [(.235,.05),(.246,.185),(.281,1.725),(.262,1.811),(.122,2.611),(.24,2.854)]:
    pipe((0,0,z-.005),(0,0,z+.005),r+.0024,navy,n=36)
pipe((0,0,2.539),(0,0,2.541),.089,'505863',n=24)
finish()

# M2 00:00. Inverted bowl with a brass collar and radial ribs.
construct('pendant','主楼 · 乳白玻璃吊灯')
revolution(iron,[(.055,-.432),(.034,-.399),(.018,-.35),(.017,-.069),(.093,-.035),(.091,0)],18)
revolution(('f1f6ff','lamp'),[(.04,-.711),(.167,-.684),(.292,-.647),(.406,-.592),(.512,-.501),(.528,-.465),(.524,-.437)],28)
revolution(('b59a71','metal'),[(.484,-.496),(.538,-.474),(.54,-.435),(.523,-.424),(.501,-.402)],32)
revolution(gold,[(.016,-.771),(.042,-.749),(.029,-.731),(.085,-.706),(.095,-.69)],12)
for i in range(10):
    a=i*pi/5
    tube([(r*cos(a),r*sin(a),z) for r,z in [(.047,-.716),(.237,-.673),(.369,-.621),(.507,-.518),(.531,-.463)]],.0048,('bec1c3','metal'),4)
finish()

# A1 porch, black spokes and a shallow faceted bowl, seen unlit at noon.
construct('porchLamp','一教 · 门廊悬灯')
revolution(iron,[(.036,-.41),(.014,-.33),(.024,-.087),(.126,-.037),(.129,-.005)],14)
revolution(('d8d7c8','tile'),[(.15,-1.138),(.375,-1.065),(.618,-.97),(.855,-.828),(.889,-.717)],24)
revolution(iron,[(.04,-1.232),(.104,-1.171),(.232,-1.135),(.241,-1.098)],16)
revolution(iron,[(.872,-.79),(.923,-.769),(.935,-.703),(.917,-.682),(.879,-.67)],24)
for i in range(12):
    a=i*pi/6
    tube([(r*cos(a),r*sin(a),z) for r,z in [(.018,-.288),(.45,-.576),(.895,-.698),(.883,-.816),(.624,-.978),(.367,-1.075),(.139,-1.158)]],.013,iron,5)
finish()

# Splayed moulded chairs and small tulip tables at both teaching halls.
construct('shell','白色弧背休闲椅')
for s in pair:
    for t in pair:
        p=(s*.217,t*.203,.014)
        pipe(p,(.128*s,.119*t,.403),.0145,('90806d','wood'),.022,9)
        pipe((p[0],p[1],0),p,.017,coal,n=8)
    pipe((s*.202,-.179,.089),(-s*.129,.121,.385),.006,iron,n=6)
    pipe((s*.202,.179,.089),(s*.128,-.121,.385),.006,iron,n=6)
loft([(0,.012,.382,.172,.151),(0,0,.407,.24,.229),(0,-.026,.438,.248,.216),
      (0,-.018,.451,.231,.203)],ivory,20,True)
def shell_section(t,v,inner):
    w=.253+.024*sin(v*pi)-.034*v**4-inner*.024
    x=sin(t)*w
    d=cos(t)*(.229-.022*inner)+.03*v
    z=.414+(.379-.217*abs(t/2.06)**2)*v
    return x,d,z
for s in (0,1):
    patch([[shell_section(i/13*2.06,v,s) for i in range(-13,14)] for v in [0,.28,.69,.94,1]],ivory,True,not s)
tube([shell_section(i/13*2.06,1,.5) for i in range(-13,14)],.0125,ivory,6)
for i in pair:tube([shell_section(i*2.06,v,.5) for v in [0,.28,.69,.94,1]],.0124,ivory,6)
finish()

construct('tea','白色圆桌')
revolution(('deddcf','tile'),[(.212,.009),(.231,.019),(.218,.031),(.14,.05),(.084,.083),(.053,.13),(.041,.208),(.038,.541),(.053,.631),(.104,.666),(.141,.675)],24)
revolution(ivory,[(.31,.678),(.328,.687),(.33,.709),(.32,.72)],28)
finish()
construct('tub','主厅 · 米色皮质沙发椅')
leather=('d7cbb8','mat')
for s in pair:
    for t in pair:pipe((s*.284,t*.284,.014),(s*.28,t*.28,.135),.021,iron,.029)
block((0,.009,.195),(.683,.672,.29),('b9ac98','mat'),.057,cuts=2)
block((0,-.073,.355),(.606,.619,.162),leather,.061,cuts=3)
block((0,.286,.513),(.785,.214,.639),leather,.074,(-.066,0,0),3)
block((0,.17,.615),(.598,.108,.402),('ddcfbc','mat'),.048,(-.137,0,0),2)
for s in pair:
    block((s*.337,-.039,.396),(.122,.675,.438),leather,.043,cuts=2)
    tube([(s*.337,-.379,.352),(s*.337,-.379,.561),(s*.337,-.365,.605),(s*.337,-.32,.622),(s*.337,.229,.622)],.006,'a69682')
finish()
construct('shortTable','主厅 · 茶几')
for s in pair:
    tube([(-.253,.396*s,.397),(-.253,.396*s,.027),(.253,.396*s,.027),(.253,.396*s,.397)],.012,stainless,6)
box(0,0,.404,.569,.896,.047,('968167','wood'),.013)
box(0,0,.211,.535,.771,.025,rose,.007)
finish()

construct('ruby','法语联盟 · 红色等候椅')
box(0,0,.295,.62,.088,.095,gun,.008)
for s in pair:
    tube([(s*.219,-.237,.39),(s*.219,-.238,.343),(s*.219,.143,.324),(s*.219,.235,.406),(s*.219,.287,.858)],.018,stainless,6)
    pipe((s*.211,.004,.049),(s*.211,.004,.292),.027,stainless)
    pipe((s*.211,-.247,.039),(s*.211,.218,.039),.023,gun)
    for d in [-.246,.219]:box(s*.211,d,.019,.047,.063,.036,coal,.007)
block((0,-.039,.4),(.479,.469,.073),('b24750','mat'),.028,cuts=2)
block((0,.214,.665),(.478,.077,.424),('bb5156','mat'),.037,(-.112,0,0),2)
finish()

construct('staff','一教 · 长台办公椅')
for i in range(5):
    a=i*pi*.4;x=.208*cos(a);d=.208*sin(a)
    pipe((0,0,.128),(x,d,.069),.023,gun,.013,6)
    pipe((x-.019,d,.031),(x+.019,d,.031),.032,coal,n=8)
pipe((0,0,.108),(0,0,.342),.035,stainless)
pipe((0,0,.288),(0,0,.404),.068,iron)
block((0,-.014,.409),(.486,.43,.094),('353333','mat'),.034,cuts=2)
for s in pair:pipe((s*.151,.166,.398),(s*.151,.206,.648),.013,gun)
block((0,.19,.67),(.454,.063,.373),('343535','mat'),.046,(-.097,0,0),2)
finish()

construct('patio','二教天井 · 铁艺木条椅')
for s in pair:
    tube([(s*.228,-.244,.018),(s*.22,-.168,.403),(s*.217,.201,.414),(s*.217,.228,.467),(s*.22,.293,.851)],.014,iron,7)
    tube([(s*.227,.262,.018),(s*.217,.161,.399),(s*.23,.249,.579),(s*.235,.21,.63),(s*.256,-.167,.659),(s*.253,-.204,.635),(s*.219,-.213,.163)],.0128,iron,7)
    box(.247*s,-.01,.656,.054,.366,.027,'423932',.007)
    for z in [-.243,.26]:pipe((s*.227,z,0),(s*.227,z,.035),.016,coal,n=7)
for i in range(5):
    d=(i-2)*.091
    box(0,d,.453+.003*(i-2)**2,.482,.074,.034,('4a433a','wood'),.004)
for i in range(4):
    block((0,.22+.017*i,.546+i*.092),(.458,.031,.061),('514338','wood'),.006,(-.163,0,0))
finish()
construct('patioTable','二教天井 · 深色方桌')
for i in range(7):box(0,(i-3)*.141,.732,.986,.136,.044,('4c433b','wood'),.004)
for t in pair:
    box(.422*t,0,.668,.048,.869,.109,iron)
    box(0,.41*t,.675,.795,.047,.097,iron)
    for s in pair:
        pipe((s*.416,t*.41,.016),(s*.416,t*.41,.682),.023,iron,.037,7)
        box(s*.416,t*.41,.017,.052,.052,.033,black)
finish()

# Main lobby vending and service machines. A separate sign batch carries
# the legible faces, so they stay sharp at oblique angles on mobile.
for i,body in enumerate([('4265b4','metal'),('ddddde','metal')]):
    construct('terminal'+str(i),'主楼 · 自助终端')
    box(0,.04,.066,.675,.625,.117,iron,.012)
    block((0,.027,.523),(.717,.71,.855),body,.023,cuts=2)
    box(0,.274,1.309,.71,.202,1.154,'394559',.022)
    for s in pair:
        trim([(-.381,.838),(.403,.838),(.403,1.806),(.148,1.759),(-.348,1.14)],s*.343-.028,s*.343+.028,body)
    block((0,-.096,1.336),(.678,.159,.719),body,.034,(-.674,0,0))
    block((0,-.172,1.411),(.576,.055,.408),black,.011,(-.674,0,0))
    block((0,-.195,1.431),(.51,.019,.339),('a2c7f4','lamp'),.006,(-.674,0,0))
    box(0,.165,1.797,.715,.127,.331,iron,.014)
    box(0,.093,1.797,.667,.034,.288,('bcc5ff','lamp'))
    box(0,-.334,.942,.636,.045,.127,'b2bec3',.011)
    box(0,-.363,.942,.306,.016,.062,'111719')
    box(.246,-.367,.942,.076,.014,.027,'406c5c')
    box(0,-.344,.394,.522,.024,.517,body,.009)
    box(.224,-.361,.516,.019,.017,.043,stainless)
    finish()

construct('litter','不锈钢分类桶')
revolution(stainless,[(.174,.008),(.207,.027),(.204,.062),(.196,.581),(.216,.603),(.215,.653),(.177,.681),(.127,.672),(.121,.63)],18)
pipe((0,0,.608),(0,0,.632),.125,black,n=16)
pipe((0,0,.498),(0,0,.546),.201,'316592',n=18)
finish()
construct('warning','小心地滑 · 折叠牌')
for s in pair:
    block((0,s*.078,.307),(.309,.025,.591),'e0b736',.009,(s*.252,0,0))
    for t in pair:block((t*.126,s*.142,.055),(.041,.036,.104),'b5942e',.004,(s*.252,0,0))
pipe((-.151,0,.598),(.151,0,.598),.021,'c39217')
finish()

construct('pot','门厅 · 绿植')
revolution(('ebe3d5','tile'),[(.119,.006),(.15,.042),(.195,.241),(.216,.414),(.225,.449),(.215,.46),(.189,.441)],18)
pipe((0,0,.409),(0,0,.433),.192,'514234',n=16)
rng=random.Random(412)
for i in range(37):
    a=i*2.39996;x=cos(a);d=sin(a)
    r=rng.uniform(.11,.357);h=(1.23-r)*rng.uniform(.75,1.18)
    w=rng.uniform(.031,.096)
    data=[]
    for j in range(7):
        t=j/6;span=w*sin(t*pi)**.7
        s=.026+.083*t+r*t*t
        z=.424+h*(1-(1-t)**1.97)-.431*r*t**4
        data.append([(x*s+d*k*span,d*s-x*k*span,z-.022*abs(k)) for k in [-1,0,1]])
    patch(data,(rng.choice(['5b853e','5a8041','426934','3d652c','627c3c']),'leaf'))
finish()

# Curving cabinet. Body is half-scale along X for the portable 16-bit
# packing range. A single shared instance restores the measured span.
construct('counter','二楼 · 弧形接待台')
path=[]
for i in range(10):
    a=i*pi/18
    path.append((-3.475-.79*cos(a),-.518-.79*sin(a),cos(a),sin(a)))
path.insert(0,(-4.265,1.519,1,0))
path.append((3.429,-1.308,0,1))
for i in range(1,10):
    a=i*pi/18
    path.append((3.429+.861*sin(a),-.447-.861*cos(a),-sin(a),cos(a)))
path.append((4.29,.448,-1,0))
def ribbon(low,high,width,offset,c,normal=True):
    rings=[]
    for x,d,dx,dd in path:
        rings.append([bm.verts.new(((x+dx*(u+offset))*.5,d+dd*(u+offset),z)) for u,z in [(-width/2,low),(width/2,low),(width/2,high),(-width/2,high)]])
    k=matid(c)
    for a,b in zip(rings,rings[1:]):
        for i in range(4):
            f=bm.faces.new([a[i-1],a[i],b[i],b[i-1]])
            f.material_index=k;f.smooth=normal
    for r in [rings[0][::-1],rings[-1]]:bm.faces.new(r).material_index=k
ribbon(0,.119,.49,.028,iron)
ribbon(.116,1.114,.51,0,('8b623c','wood'))
ribbon(.11,.146,.541,0,gold)
ribbon(1.04,1.074,.547,0,('815b37','wood'))
ribbon(1.113,1.167,.718,0,('c0aa83','stone'),False)
for i in range(23):box((i-11)*.15,-1.567,.589,.008,.014,.879,('62452d','wood'))
finish()
if '--' not in sys.argv:
    kit.encode('teaching-fittings',{'porcelain':19,'stone':3})
else:
    import runpy
    args=sys.argv[sys.argv.index('--')+1:]
    runpy.run_path(str(root/'scripts/teaching-assembly.py'),init_globals=globals())
