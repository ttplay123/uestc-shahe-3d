"""Shahe Library | Blender 5.2. Plain background execution, no add-ons.
Run: blender -b --factory-startup --python-exit-code 1 -P scripts/library.py
Optionally append -- plan.json output.blend for an editable, layered model.
Coordinates match the approved plan: X right, Y garden, Z height in metres.
"""
import sys, json, struct, random
from pathlib import Path
import bpy, bmesh
from math import cos, sin, pi, sqrt
from mathutils import Matrix, Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
root=Path(__file__).resolve().parent.parent
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.unit_settings.length_unit='METERS'
src=scene.collection
master=bpy.data.collections.new('00   ·   定制构件   /   Masters')
src.children.link(master)
master.hide_render=True
master.hide_viewport=True
objects={}
materials={}
inks={}
def rgb(hexcode):
    s=hexcode.lstrip('#')
    return tuple(pow(int(s[j:j+2],16)/255,2.2) for j in (0,2,4))
def material(c,finish='plain'):
    key=(c,finish)
    if key in materials:return materials[key]
    m=bpy.data.materials.new(finish+' · '+c)
    col=rgb(c)
    m.diffuse_color=(*col,1)
    m.use_nodes=True
    n=m.node_tree.nodes.get('Principled BSDF')
    n.inputs['Base Color'].default_value=(*col,1)
    n.inputs['Roughness'].default_value={'metal':.26,'wood':.41,'stone':.26,'tile':.29,'glass':.14,'floor':.33}.get(finish,.59)
    if finish=='metal':n.inputs['Metallic'].default_value=.69
    if finish=='glass':
        n.inputs['Alpha'].default_value=.22
        m.diffuse_color=(*col,.22)
        m.surface_render_method='DITHERED'
    if finish=='lamp':
        n.inputs['Emission Color'].default_value=(*col,1)
        n.inputs['Emission Strength'].default_value=3.2
    materials[key]=m
    inks[m.name]=(c.lstrip('#'),finish)
    return m
def construct(name,label):
    global key,bm,mats,title
    key=name
    title=label
    bm=bmesh.new()
    mats=[]
def matid(c):
    m=material(*c) if isinstance(c,tuple) else material(c)
    if m not in mats:mats.append(m)
    return mats.index(m)
def finish():
    mesh=bpy.data.meshes.new(key)
    for m in mats:mesh.materials.append(m)
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    obj=bpy.data.objects.new(title+'  ·  '+key,mesh)
    obj['component']=key
    obj['reference']='Shahe Library · photographic proportions'
    master.objects.link(obj)
    objects[key]=obj
    return obj

def block(p,s,c,bevel=0,rot=(0,0,0),cuts=1):
    ids=matid(c)
    from mathutils import Euler
    mat=Matrix.Translation(p)@Euler(rot).to_matrix().to_4x4()@Matrix.Diagonal((*s,1.))
    vs=bmesh.ops.create_cube(bm,size=1,matrix=mat)['verts']
    if bevel:
        edges=list({e for v in vs for e in v.link_edges})
        extra=bmesh.ops.bevel(bm,geom=vs+edges,offset=min(min(s)*.46,bevel),segments=cuts,affect='EDGES')
        vs=vs+extra['verts']
    for v in vs:
        if v.is_valid:
            for f in v.link_faces:f.material_index=ids
def box(x,d,z,a,b,h,c,r=0,angle=0):
    block((x,d,z),(a,b,h),c,r,(0,0,angle))
def pipe(p,q,r,c,r2=None,n=8,smooth=True):
    v=Vector(q)-Vector(p)
    m=Matrix.Translation((Vector(q)+Vector(p))/2)@v.to_track_quat('Z','Y').to_matrix().to_4x4()
    vs=bmesh.ops.create_cone(bm,cap_ends=True,cap_tris=False,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=v.length,matrix=m)['verts']
    k=matid(c)
    for v in vs:
        for f in v.link_faces:
            f.material_index=k
            f.smooth=smooth and len(f.verts)==4
def tube(path,r,c,n=7,loop=False):
    vs=[Vector(v) for v in path]
    last=None
    k=matid(c)
    rows=[]
    for i,v in enumerate(vs):
        t=(vs[(i+1)%len(vs)]-vs[(i-1)%len(vs)] if loop else vs[min(len(vs)-1,i+1)]-vs[max(0,i-1)]).normalized()
        a=last if last is not None else (Vector((0,0,1)) if abs(t.z)<.87 else Vector((1,0,0)))
        u=(a-t*t.dot(a)).normalized()
        last=u
        w=t.cross(u)
        rows.append([bm.verts.new(v+r*(cos(2*pi*j/n)*u+sin(2*pi*j/n)*w)) for j in range(n)])
    for i in range(len(rows) if loop else len(rows)-1):
        a,b=rows[i],rows[(i+1)%len(rows)]
        for j in range(n):
            f=bm.faces.new([a[j-1],a[j],b[j],b[j-1]])
            f.smooth=True; f.material_index=k
    if not loop:
        for row in [rows[0][::-1],rows[-1]]:bm.faces.new(row).material_index=k
def loft(rings,c,n=16,smooth=False,flute=0):
    # Loft a stack of elliptical sections, positive or negative taper.
    k=matid(c);rows=[]
    for p in rings:
        x,d,z,w,b=p[:5]
        q=p[5] if len(p)>5 else 0
        rows.append([bm.verts.new((x+cos(2*pi*j/n)*w,d+sin(2*pi*j/n)*b,
            z+q*sin(2*pi*j/n)+(flute if j%2 else 0))) for j in range(n)])
    for a,t in zip(rows,rows[1:]):
        for j in range(n):
            f=bm.faces.new([a[j-1],a[j],t[j],t[j-1]])
            f.material_index=k; f.smooth=smooth
    for row in (rows[0][::-1],rows[-1]):bm.faces.new(row).material_index=k
def trim(points,x0,x1,c):
    # Extrude in X. Points (d,z) run around the profile.
    k=matid(c)
    rows=[[bm.verts.new((x,d,z)) for d,z in points] for x in [x0,x1]]
    a,b=rows
    for i in range(len(a)):bm.faces.new([a[i-1],a[i],b[i],b[i-1]]).material_index=k
    for row in (a[::-1],b):bm.faces.new(row).material_index=k

iron=('525956','metal');silver=('b3b9b6','metal');shiny=('dce2e2','metal')
brown=('795035','wood');tobacco=('91603b','wood');honey=('ae7e50','wood')
porcelain=('f4f4ef','tile');ink='252b30';rubber='303536'
cream='e6ded0';ash='9da7a9';white='e6e6df'
light=('edffff','lamp')
sides=(-1,1)
# Timber reading chairs have a bent rake and a bowed back. Feet face +Y.
construct('timber','实木靠背椅')
for a in sides:
    x=a*.206
    for b in sides:
        block((x,b*.184,.217),(.04,.046,.426),brown,.004,(b*.056,-a*.019,0))
        box(x,b*.197,.014,.041,.05,.027,rubber)
    block((x,-.206,.651),(.043,.044,.457),brown,.005,(.116,0,0))
    box(x,-.012,.604,.052,.414,.035,tobacco,.006)
    block((x,.162,.531),(.034,.034,.156),brown,.004,(.039,0,0))
    box(x,0,.383,.034,.375,.068,brown)
    box(0,a*.18,.393,.399,.035,.077,brown)
box(0,0,.438,.454,.435,.047,tobacco,.008)
for i in range(3):
    z=.579+i*.121
    for j in range(-1,2):
        box(.135*j,-.225-.013*i+.013*j*j,z,.141,.025,.078 if i<2 else .098,tobacco,.003,j*.177)
finish()
construct('cantilever','灰色钢管悬臂椅')
# A single sled in chrome follows the exact outside U on the photographed chair.
for s in sides:
    x=s*.212
    tube([(x,-.204,.019),(x,.164,.019),(x,.197,.03),(x,.208,.065),(x,.198,.379),(x,.181,.417),(x,.135,.421),(x,-.146,.421),(x,-.192,.459),(x,-.235,.722)],.0126,silver)
    for a in sides:box(x,a*.141,.01,.037,.063,.018,rubber)
pipe((-.222,-.204,.019),(.222,-.204,.019),.012,silver)
block((0,.005,.446),(.46,.446,.047),ash,.014,(.039,0,0))
# Thermoformed curved back, modelled across five chords.
for i in range(-2,3):
    block((.091*i,-.239+.009*i*i,.662),(.095,.029,.29-.006*i*i),ash,.007,(.155,0,.176*i))
finish()

# V04: light ash hoop chairs alternate with slatted dark chairs. The
# curve joins the two arms through a single back, with a black pad below.
construct('bow','一层 B 区 · 黄木弧背扶手椅')
birch=('c39d65','wood')
for sx in sides:
    for sd in sides:
        pipe((sx*.211,sd*.204,.009),(sx*.183,sd*.163,.648),.019,birch,.023,8)
        pipe((sx*.211,sd*.204,0),(sx*.211,sd*.204,.018),.021,rubber)
    box(sx*.181,0,.393,.043,.379,.053,birch,.005)
    box(0,sx*.172,.401,.392,.035,.053,birch,.004)
    block((sx*.191,.059,.642),(.043,.248,.041),birch,.008,(-.189,0,0))
block((0,0,.439),(.419,.419,.068),('332e29','mat'),.032,cuts=2)
for j in range(12):
    t=(j+.5)*pi/12
    block((-.192*cos(t),-.054-.154*sin(t),.67+.042*sin(t)),
        (.052,.034,.057+.024*sin(t)),birch,.004,(0.,-.19*cos(t),t-pi/2))
finish()

construct('slat','二层 B 区 · 弧面三档木椅')
for a in sides:
    for b in sides:
        block((a*.189,b*.174,.213),(.04,.042,.424),brown,.003,(b*.058,0,0))
        box(a*.19,b*.187,.009,.042,.047,.018,rubber)
    block((a*.189,-.192,.651),(.042,.043,.447),brown,.004,(.129,0,0))
    box(a*.191,0,.381,.04,.386,.071,brown)
    box(0,.18*a,.381,.397,.036,.071,brown)
box(0,0,.434,.421,.417,.043,('8f5a36','wood'),.01)
for i in range(3):
    for j in range(-2,3):
        box(.079*j,-.212-i*.016+.007*j*j,.562+i*.123,.083,.029,.093,
            ('865033','wood'),.003,j*.169)
finish()

construct('stool','门厅 · 临窗高脚椅')
for a in sides:
    for b in sides:
        pipe((a*.179,b*.187,.002),(a*.138,b*.148,.656),.021,birch,.024)
    pipe((a*.159,-.156,.263),(a*.159,.156,.263),.014,birch)
    pipe((-.159,a*.162,.268),(.159,a*.162,.268),.013,birch)
    pipe((a*.143,-.147,.607),(a*.147,-.195,.925),.017,birch)
for j in range(-2,3):
    box(j*.077,-.202+j*j*.008,.912,.082,.039,.095,birch,.011,j*.207)
pipe((0,0,.627),(0,0,.668),.207,birch,n=18)
finish()

construct('reader','中厅深木方桌')
box(0,0,.723,2,1,.046,('774932','wood'),.007)
box(0,0,.692,1.979,.982,.023,brown,.004)
for a in sides:
    box(a*.866,0,.348,.063,.889,.678,brown,.005)
    box(a*.866,0,.029,.089,.927,.049,brown,.004)
    for s in sides:
        box(a*.865,s*.432,.351,.086,.06,.677,brown,.004)
    box(0,a*.316,.642,1.711,.04,.082,brown,.003)
box(0,0,.489,1.69,.067,.378,brown)
finish()

# One seat per edge. Diagonal panels support the square rather than
# blocking the legroom between the chair and the edge of a long slab.
construct('square','一楼 B 区 · 十字脚方桌')
gold=('c29a60','wood')
box(0,0,.719,1.246,1.246,.055,gold,.008)
box(0,0,.673,1.205,1.205,.038,('92693e','wood'),.006)
for a in sides:
    box(0,0,.357,1.404,.046,.646,('976d47','wood'),.005,a*pi/4)
    for b in sides:
        box(.498*a,.498*b,.354,.058,.06,.657,gold,.006)
        box(.498*a,.498*b,.039,.079,.079,.064,('72563c','wood'),.008)
        box(.498*a,.498*b,.01,.083,.082,.014,silver)
finish()

construct('history','一层 A 区 · 双联深木桌')
mahogany=('74452d','wood')
for i in sides:
    box(i*.7035,0,.721,1.404,1.088,.051,mahogany,.007)
    box(i*.7035,0,.54,1.366,.048,.269,brown,.004)
    for j in sides:
        x=i*(.7035+j*.606)
        box(x,0,.368,.059,.914,.668,mahogany,.004)
        box(x,0,.034,.086,.987,.066,brown,.008)
    for j in sides:box(.7035*i,j*.473,.674,1.363,.04,.053,mahogany)
finish()

# V04 f552. Two independent dark rectangular steel frames meeting
# along their short ends. The glass carrel uses a shallower wall desk.
for name,label,length,dep,count in [('pair','隔间外 · 黑框双联阅览桌',2.348,1.014,2),
        ('sideDesk','隔间内 · 贴墙双人桌',1.818,.612,1)]:
    construct(name,label)
    frame=('2b2926','metal')
    for j in range(count):
        w=length/count
        cx=w*(.5+j)-length/2
        box(cx,0,.726,w-.004,dep,.04,('a47d58','wood'),.005)
        for a in sides:
            x=cx+a*(w*.5-.048)
            for b in sides:box(x,b*(dep/2-.041),.358,.04,.04,.709,frame,.004)
            box(x,0,.046,.041,dep-.054,.038,frame,.003)
            box(x,0,.685,.044,dep-.042,.044,frame,.003)
            box(cx,a*(dep/2-.041),.683,w-.048,.041,.047,frame,.004)
    finish()

def shaped_top(width,depth,top,thick,color,rim):
    # Subtly bowed short ends and clipped corners in P40–42. A real
    # dark laminate edge follows the top all around the perimeter.
    a=width/2;b=depth/2
    xy=[(sx*(a-.076+.076*cos(pi*i/8)),sx*b*sin(pi*i/8))
        for sx in sides for i in range(-4,5)]
    upper=[bm.verts.new((x,y,top)) for x,y in xy]
    lower=[bm.verts.new((x,y,top-thick)) for x,y in xy]
    bm.faces.new(upper).material_index=matid(color)
    bm.faces.new(lower[::-1]).material_index=matid(rim)
    for i in range(len(xy)):
        bm.faces.new([lower[i-1],lower[i],upper[i],upper[i-1]]).material_index=matid(rim)

# Long banks have two real joined spans at the same height. No scaled
# feet, no coincident faces and no strip of floor through the joint.
for seats in (3,5,6):
    construct('study'+str(seats),'二层 · 浅色连桌 '+str(seats)+' 座边')
    length=.885*seats;steel=('686a66','metal')
    shaped_top(length,1.126,.746,.027,('d5d0be','wood'),'5d5850')
    if seats>3:
        box(0,0,.746,.005,1.121,.0016,'9d978d')
    for x in ([-length/2+.129,length/2-.129] if seats==3 else [-length/2+.129,0,length/2-.129]):
        for s in sides:
            pipe((x,.319*s,.047),(x,.319*s,.697),.0295,steel,n=10)
            pipe((x,.467*s,0),(x,.467*s,.032),.031,rubber)
            block((x,.436*s,.039),(.069,.19,.036),steel,.006,(-.161*s,0,0))
        box(x,0,.057,.077,.742,.045,steel,.008)
        box(x,0,.685,.068,1.022,.066,steel,.004)
    for s in sides:box(0,s*.172,.67,length-.282,.048,.069,steel)
    box(0,0,.594,length-.303,.376,.024,'767470')
    for j in range(seats//3):
        x=(j-(seats//3-1)*.5)*2.655
        box(x,0,.749,.216,.083,.008,'878780',.003)
        for s in sides:box(x+s*.05,0,.753,.078,.052,.004,ink)
    finish()

# V11 f759: warm tops with narrow grey metal legs and a central seam.
construct('joined','二层 B 区 · 木面联排长桌')
for j in range(3):
    x=(j-1)*1.77
    for a in sides:
        box(x,.282*a,.729,1.765,.56,.035,('8b5334','wood'),.004)
        box(x,.496*a,.697,1.696,.038,.046,('57321f','wood'))
        for b in sides:
            xx=x+.79*b
            pipe((xx,.482*a,.018),(xx,.482*a,.711),.021,('555453','metal'),.034,8)
            pipe((xx,.482*a,.002),(xx,.482*a,.027),.028,iron)
            box(xx,.269*a,.674,.039,.519,.078,('555453','metal'))
    box(x,0,.687,1.729,.089,.066,iron)
finish()

construct('round','窗边单人圆桌')
pipe((0,0,.704),(0,0,.747),.528,tobacco,n=28)
pipe((0,0,.747),(0,0,.754),.52,('cab488','wood'),n=28)
for j in range(4):
    a=pi*(.25+j*.5)
    pipe((cos(a)*.328,sin(a)*.328,.023),(cos(a)*.141,sin(a)*.141,.704),.025,iron)
pipe((0,0,.594),(0,0,.68),.19,iron,n=12)
finish()

# Entrance hardware. Screen and card reader are towards the incoming user (-Y).
construct('readerPost','通道闸机 · 刷卡与识别屏')
box(0,0,.067,.218,1.426,.124,'343c40',.023)
block((0,0,.532),(.206,1.395,.923),('adb4b1','metal'),.048,cuts=3)
block((0,0,.987),(.217,1.43,.071),silver,.028,cuts=2)
box(0,0,1.022,.175,1.303,.015,ink,.005)
for s in sides:
    box(0,s*.612,1.034,.115,.15,.013,'303939',.005)
    box(0,s*.57,1.043,.082,.021,.005,('62e280','lamp'))
    box(0,s*.697,.822,.114,.016,.052,'1c2827',.006)
    for j in sides:box(.022*j,.711*s,.824,.056,.007,.011,('6ded82','lamp'),.001)
    for a in sides:box(.104*s,a*.265,.733,.02,.042,.082,ink,.006)
pipe((0,-.272,1.032),(0,-.272,1.314),.024,iron)
block((0,-.272,1.382),(.182,.048,.285),ink,.013,(-.128,0,0),2)
block((0,-.299,1.377),(.163,.011,.241),'293d51',.003,(-.128,0,0))
block((0,-.296,1.456),(.126,.008,.035),('9bc5cd','lamp'),.003,(-.128,0,0))
box(0,-.317,1.305,.073,.006,.016,'67d6b2')
finish()
construct('magnetic','图书磁条检测门')
box(0,0,.022,.122,.603,.042,iron,.006)
for s in sides:
    box(0,s*.221,.883,.061,.059,1.667,white,.014)
box(0,0,1.701,.065,.454,.083,cream,.014)
box(0,0,.151,.065,.441,.172,'e2e5e0',.009)
for z in [.362,1.343]:box(0,0,z,.022,.421,.071,'bec8c5',.004)
box(0,0,1.744,.058,.36,.019,('91eec4','lamp'))
finish()
construct('crank','密集架 · 手轮和锁柄')
# Wheel faces -Y and is perpendicular to the bank of compact stacks.
pipe((0,.012,0),(0,-.061,0),.184,'464d50',n=20)
pipe((0,-.06,0),(0,-.077,0),.172,'d8d9d1',n=20)
pipe((0,-.077,0),(0,-.105,0),.099,iron,n=16)
tube([(.158*cos(j*pi/11),-.107,.158*sin(j*pi/11)) for j in range(22)],.0162,'d5d5ce',6,True)
for i in range(3):
    a=2*pi*i/3
    pipe((0,-.096,0),(.155*cos(a),-.112,.155*sin(a)),.019,'888f91')
pipe((0,-.104,0),(0,-.128,0),.055,ink,n=12)
pipe((0,-.105,-.149),(0,-.223,-.149),.025,'22282a',.033)
pipe((0,-.024,-.279),(0,-.024,-.14),.013,iron)
box(0,-.051,-.303,.129,.077,.045,'1d2225',.007)
finish()

construct('laptop','打开的笔记本电脑')
box(0,0,.012,.354,.235,.021,'6b7478',.005)
box(0,-.002,.025,.333,.206,.006,'40454b',.003)
for i in range(5):box(0,.079-.021*i,.03,.314,.018,.006,ink)
box(0,-.066,.029,.115,.062,.003,'5d676c')
block((0,.136,.134),(.355,.013,.226),'30343a',.005,(-.226,0,0))
block((0,.128,.135),(.332,.006,.203),'698191',.002,(-.226,0,0))
for i in range(6):
    block((-.035,.107+.0038*i,.081+i*.016),(.176,.004,.006),'d6e1da',0,(-.226,0,0))
finish()
construct('desktop','流通台显示器和键盘')
pipe((0,.08,.015),(0,.08,.035),.143,iron,n=12)
box(0,.08,.188,.064,.075,.339,ink,.006)
box(0,.046,.323,.519,.065,.319,ink,.011)
box(0,.012,.332,.488,.009,.281,'436279',.003)
for i in range(6):box(-.044,.005,.406-.03*i,.32,.01,.009,'89a6b4')
box(.206,.005,.18,.021,.012,.005,light)
box(0,-.153,.014,.431,.157,.025,'3b454a',.004)
for i in range(5):box(-.002,-.205+.026*i,.033,.405,.019,.016,ink,.002)
loft([(.287,-.132,.005,.035,.059),(.287,-.132,.023,.036,.059),(.287,-.123,.039,.027,.041)],ink,10,True)
finish()
# P56–58. The grey carts here are empty. They have a tall tray lip,
# recessed shelves, two U-handles and independently modelled castors.
construct('bookCart','流通台 · 三层空书车')
cart=('acb2ad','metal')
for a in sides:
    x=.373*a
    box(x,0,.558,.023,.451,.857,cart,.006)
    tube([(x,-.162,.961),(x,-.162,1.028),(x,-.141,1.064),(x,-.109,1.073),
          (x,.112,1.073),(x,.144,1.064),(x,.162,1.028),(x,.162,.961)],.013,silver,9)
    for b in sides:
        y=b*.151;u=.318*a
        pipe((u,y,.091),(u,y,.14),.024,iron)
        pipe((u-.025,y,.054),(u+.025,y,.054),.053,rubber,n=12)
        pipe((u-.027,y,.054),(u+.027,y,.054),.029,iron,n=10)
for i in range(3):
    z=.153+i*.293
    box(0,0,z,.749,.443,.031,cart,.004)
    box(0,.218,z+.019,.743,.019,.059,cart,.002)
    box(0,.229,z-.004,.725,.004,.013,'888f8f')
    box(0,-.205,z+.117,.742,.02,.247,('989f9a','metal'),.003)
box(0,.213,.885,.727,.023,.194,cart,.004)
box(0,.226,.98,.75,.026,.017,silver,.003)
finish()
# P62. Pedestal, spun-metal foot and open books with a curved paper
# profile. Page and spine shadows stay visible when viewed from above.
construct('guideTable','正门 · 圆台、两本打开的书')
loft([(0,0,.004,.268,.268),(0,0,.019,.268,.268),(0,0,.033,.233,.233),
      (0,0,.046,.083,.083),(0,0,.057,.055,.055)],silver,22,True)
pipe((0,0,.037),(0,0,.911),.046,silver,n=16)
pipe((0,0,.866),(0,0,.901),.123,iron,n=16)
pipe((0,0,.89),(0,0,.915),.446,iron,n=40)
pipe((0,0,.908),(0,0,.93),.438,'ebece7',n=40)
for k,(cx,cy,theta) in enumerate([(-.173,.064,.19),(.166,.083,-.126)]):
    def pt(x,y,z):
        return (cx+x*cos(theta)-y*sin(theta),cy+x*sin(theta)+y*cos(theta),.931+z)
    block(pt(0,0,.004),(.296,.223,.008),'737d80',.003,(0,0,theta))
    for a in sides:
        block(pt(a*.073,0,.011),(.14,.217,.011),'e6e4da',.002,(0,0,theta))
        for j in range(2):
            rows=[]
            for i in range(13):
                f=i/12
                z=.018+.006*j+sin(pi*f)**.85*(.022+j*.011+k*.005)
                rows.append([bm.verts.new(pt(a*(.139-.006*j)*f,y*.109,z)) for y in sides])
            for i in range(12):
                vv=[*rows[i],*rows[i+1][::-1]]
                face=bm.faces.new(vv if a<0 else vv[::-1]);face.material_index=matid('f3f2eb')
                face.smooth=True
        for j in range(8):
            vs=[]
            y=.072-.017*j
            for i in range(8):
                f=.15+(i/7)*(.68 if j<7 else .36)
                z=.0252+sin(pi*f)**.85*(.033+k*.005)
                vs.append([bm.verts.new(pt(a*.133*f,y+l*.0019,z)) for l in sides])
            for i in range(7):
                vv=[*vs[i],*vs[i+1][::-1]]
                face=bm.faces.new(vv if a<0 else vv[::-1]);face.material_index=matid('abb5b6' if j else '4e7380')
box(.02,-.249,.967,.102,.093,.074,ink,.012)
for i in (-1,0,1):
    pipe((i*.024+.02,-.249,.969),(i*.036+.02,-.246,1.104),.005,'613b2e' if i==0 else ink)
box(.02,-.307,1.102,.187,.011,.332,'9cb2bd',.004)
box(.02,-.299,1.142,.142,.005,.184,'ecede2')
for i in range(6):box(.02,-.295,1.192-i*.02,.099,.006,.006,'808a8d')
finish()
construct('thermos','保温杯')
pipe((0,0,0),(0,0,.221),.038,'9aa8a3',.036,12)
pipe((0,0,.219),(0,0,.228),.037,iron,n=12)
pipe((0,0,.228),(0,0,.27),.037,'d9ded7',.035,12)
finish()
construct('volumes','阅览桌书本')
for i in range(3):
    a=sin(i*2.44)*.23
    c=['5e7784','a2795c','5a695c'][i]
    for z in [.002,.038]:box(.004*i,0,.04*i+z,.191,.242,.004,c,0,a)
    box(.004*i,0,.04*i+.02,.185,.238,.032,'efe8d7',0,a)
finish()
# P63 and V04. Small irregular clusters, not wall-to-wall book covers.
construct('books','门厅书架 · 书脊组')
paper=['dad9cb','f1efdf','c6d3d7','e6e0d4','818d91','b39586','d6dfcc','e8e3ca','95aebe','d7d7d5']
x=-.15
for j,c in enumerate(paper):
    w=(.022,.031,.035,.021,.032,.043,.026,.024,.031,.034)[j]
    h=.231+.011*((3*j+1)%5)
    edge=.098+sin(j*1.57)*.008
    box(x+w/2,-edge+.083,h/2,w-.0015,.166,h,c)
    box(x+w/2,-edge-.001,h*.222,w-.002,.003,.026,'f4ead8')
    for z in [.71,.81]:
        box(x+w/2,-edge-.001,h*z,w*.57,.003,.004,'696962')
    x+=w
finish()
for name,color in [('blueStand','536782'),('wineStand','531f2c')]:
    construct(name,'门厅 · 展书桌')
    cloth=(color,'mat')
    for a in sides:
        box(a*.677,0,.417,.072,.091,.804,iron,.004)
        box(a*.677,0,.032,.107,.753,.058,iron,.006)
    box(0,0,.823,1.716,.901,.052,cloth,.015)
    # Joined fabric around all four edges. Each fold deepens towards
    # the hem; the lighter stripe follows the hem instead of floating.
    perimeter=[]
    for a in sides:
        for j in range(40):perimeter.append((-a*.858*(1-j/20),a*.4505,0,a))
        for j in range(22):perimeter.append((a*.858,a*.4505*(1-j/11),a,0))
    stripes='b4babb' if name=='blueStand' else '592338'
    layers=[]
    for z in [0,.163,.549,.958,1]:
        rim=[]
        for j,(x,y,dx,dy) in enumerate(perimeter):
            angle=2*pi*j/len(perimeter)
            m=.009*z+.022*sin(20*angle+.218)*z+.009*cos(9*angle)*z*z
            h=.419+.026*sin(5*angle)+.018*cos(3*angle+.943)
            rim.append(bm.verts.new((x+dx*m,y+dy*m,.833-z*h)))
        if layers:
            prev=layers[-1]
            index=matid(stripes if z==1 else cloth)
            for j in range(len(rim)):
                panel=bm.faces.new([rim[j],rim[j-1],prev[j-1],prev[j]])
                panel.material_index=index;panel.smooth=True
        layers.append(rim)
    finish()

# P63 and the turn at V03 / 36 s. Curved high backs, ash sleds, and small round tables.
for name,label,pigment in [('petrol','阅览角 · 湖蓝高背椅','3d7470'),('marine','阅览角 · 深蓝高背椅','344d63'),('sand','阅览角 · 米色高背椅','b0a17a')]:
    construct(name,label)
    fab=(pigment,'mat')
    birch=('c7ab76','wood')
    for s in sides:
        block((s*.267,.012,.124),(.069,.701,.047),birch,.009,(-.122,0,0))
        block((s*.267,.248,.106),(.056,.049,.218),birch,.006,(.154,0,0))
        block((s*.267,-.294,.132),(.063,.061,.252),birch,.006,(-.139,0,0))
        block((0,s*.254,.146),(.553,.048,.051),birch,.008)
    block((0,0,.239),(.71,.694,.149),fab,.049,(-.061,0,0),3)
    block((0,.061,.374),(.608,.57,.159),fab,.055,(-.084,0,0),3)
    block((0,-.345,.643),(.72,.186,.84),fab,.079,(.196,0,0),4)
    block((0,-.338,.874),(.576,.127,.287),fab,.059,(.195,0,0),3)
    for s in sides:
        block((s*.338,-.067,.437),(.122,.637,.287),fab,.056,(.04,0,0),3)
        block((s*.322,-.29,.674),(.106,.212,.576),fab,.043,(.328,0,s*.121),3)
    finish()
construct('tea','阅览角 · 圆茶几')
pipe((0,0,.007),(0,0,.034),.237,iron,.215,20)
pipe((0,0,.027),(0,0,.535),.039,silver,n=12)
pipe((0,0,.514),(0,0,.541),.348,white,n=30)
pipe((0,0,.507),(0,0,.514),.347,silver,n=30)
finish()
construct('ledge','门廊临窗木台')
box(0,0,.72,2,.529,.052,('966a46','wood'),.008)
for s in sides:
    box(.888*s,0,.359,.064,.444,.673,brown,.005)
    box(.888*s,0,.026,.084,.474,.043,iron)
box(0,-.182,.536,1.766,.044,.267,brown)
finish()
construct('stanchion','闸机 · 不锈钢伸缩带立柱')
pipe((0,0,.001),(0,0,.028),.183,iron,n=24)
pipe((0,0,.026),(0,0,.067),.182,silver,.058,24)
pipe((0,0,.06),(0,0,.868),.026,silver,n=12)
pipe((0,0,.859),(0,0,.941),.041,iron,n=12)
pipe((0,0,.936),(0,0,.958),.042,shiny,n=12)
finish()
construct('signCone','小心地滑 · 折叠警示牌')
for s in sides:
    block((0,.107*s,.317),(.283,.025,.592),'f1bc21',.008,(.321*s,0,0))
    box(0,.209*s,.03,.34,.051,.051,'e6ae1e',.006)
pipe((-.146,0,.613),(.146,0,.613),.021,'d69d1b')
finish()

construct('condenser','空调室外机 · 风叶与网罩')
block((0,0,.407),(.925,.422,.646),'d6d8d1',.016,cuts=2)
for s in sides:box(s*.341,0,.05,.071,.412,.099,iron,.009)
pipe((-.109,-.219,.406),(-.109,-.212,.406),.273,'384143',n=24)
for i in range(4):
    a=i*pi/2+.25
    block((-.109+.121*cos(a),-.226,.406+.121*sin(a)),(.24,.009,.077),'768083',.004,(0,-a-.224,0))
for r in [.071,.152,.205,.266]:
    tube([(-.109+r*cos(j*pi/10),-.242,.406+r*sin(j*pi/10)) for j in range(20)],.0067,'b6bbb6',5,True)
for i in range(4):
    a=pi*i/4
    pipe((-.109-.27*cos(a),-.24,.406-.27*sin(a)),(-.109+.27*cos(a),-.24,.406+.27*sin(a)),.0056,'c4c9c0',n=5)
box(.308,-.215,.412,.006,.013,.59,iron)
box(.331,-.219,.621,.159,.01,.045,'5d8286')
finish()

construct('faucet','弯颈感应龙头')
pipe((0,0,0),(0,0,.036),.039,shiny,n=12)
tube([(0,0,.018),(0,0,.144),(0,.008,.174),(0,.044,.199),(0,.106,.197),(0,.138,.186),(0,.145,.163)],.0165,shiny,10)
pipe((0,.145,.154),(0,.145,.178),.019,iron)
box(0,.017,.092,.021,.012,.027,ink,.003)
finish()
construct('vanity','洗手台陶瓷盆')
# Recessed basin and lip. No glossy black cut-out at the bottom.
loft([(0,0,.49,.225,.147),(0,0,.739,.434,.243),(0,0,.793,.437,.249),(0,0,.811,.422,.237),
       (0,0,.808,.377,.204),(0,0,.662,.315,.163),(0,0,.611,.183,.082)],porcelain,24,True)
pipe((0,0,.61),(0,0,.624),.027,silver,n=12)
tube([(0,0,.562),(0,0,.364),(0,-.037,.292),(0,-.111,.291),(0,-.129,.376),(0,-.305,.404)],.022,shiny)
finish()
construct('urinal','壁挂式小便器')
# Rounded bowl projects forward (-Y); the back is anchored to the tile.
loft([(0,-.086,.284,.107,.076),(0,-.151,.339,.172,.141),(0,-.199,.519,.217,.19,.068),
      (0,-.20,.554,.211,.188,.075),(0,-.219,.552,.158,.134,.071),(0,-.21,.403,.081,.056)],porcelain,18,True)
loft([(0,-.081,.399,.18,.065),(0,-.078,.782,.184,.069),(0,-.06,1.053,.195,.06),
      (0,-.06,1.087,.172,.057)],porcelain,18,True)
box(0,-.124,.978,.071,.029,.066,shiny,.005)
box(0,-.143,.978,.043,.015,.025,ink,.003)
finish()
construct('squat','蹲位 · 陶瓷与冲洗管')
block((0,0,.031),(.462,.702,.057),porcelain,.018,cuts=3)
loft([(0,.02,.06,.119,.234),(0,.02,.088,.137,.268),(0,.02,.091,.096,.219),(0,.02,.062,.088,.187)],porcelain,18,True)
loft([(0,.023,.06,.09,.194),(0,.023,.072,.091,.194)],'b3c4c3',16)
for s in sides:
    for k in range(8):box(.179*s,.051*k-.176,.065,.069,.018,.015,'dfdfd8')
tube([(0,-.24,.059),(0,-.411,.09),(0,-.441,.14),(0,-.441,.826)],.015,silver)
pipe((0,-.441,.765),(0,-.441,.848),.038,shiny)
finish()

construct('water','开水机 · 不锈钢面板')
box(0,0,.636,1.085,.527,1.181,'444f55',.016)
box(0,0,1.346,1.095,.456,.706,silver,.025)
box(0,-.232,1.267,1.008,.017,.572,iron,.004)
box(0,-.224,1.542,1.062,.039,.29,'c5cfce',.006)
box(0,-.253,1.511,.309,.026,.158,ink,.007)
box(0,-.271,1.531,.233,.016,.069,'8fb6c3',.003)
box(0,-.129,.938,1.091,.518,.069,silver,.006)
for j in range(7):box(0,-.36+j*.025,.976,1.003,.009,.007,iron)
for i in range(3):
    x=(i-1)*.339
    tube([(x,-.227,1.256),(x,-.303,1.256),(x,-.336,1.239),(x,-.336,1.193)],.014,shiny)
    pipe((x,-.292,1.253),(x,-.292,1.327),.019,'bb4038' if i<2 else '507f9f')
    pipe((x,-.256,1.348),(x,-.289,1.348),.027,shiny,n=12)
finish()
construct('pail','水桶和提手')
loft([(0,0,0,.136,.136),(0,0,.279,.173,.173),(0,0,.296,.181,.181),
      (0,0,.297,.164,.164),(0,0,.111,.144,.144)],'d7dddc')
tube([(.177*cos(j*pi/12),.098*sin(j*pi/12),.227+.145*sin(j*pi/12)) for j in range(13)],.005,iron)
finish()
construct('extinguisher','手提灭火器')
loft([(0,0,0,.084,.084),(0,0,.454,.082,.082),(0,0,.499,.053,.051),(0,0,.51,.032,.032)],'b62e27',14,True)
pipe((0,0,.144),(0,0,.271),.085,'e4dfcc',n=14)
box(0,0,.521,.227,.052,.034,ink,.006)
tube([(.042,0,.51),(.113,0,.518),(.135,0,.488),(.136,0,.338),(.118,0,.288)],.012,rubber)
finish()
construct('pot','盆栽 · 花槽绿植')
loft([(0,0,0,.092,.092),(0,0,.178,.132,.132),(0,0,.185,.145,.145),
      (0,0,.211,.145,.145),(0,0,.213,.131,.131)],'835343',12)
pipe((0,0,.204),(0,0,.21),.127,'3c342b',n=12)
for i in range(13):
    a=2.401*i
    e=.109+.057*(i%3)
    z=.357+.11*((i*17)%5)/5
    last=[(0,0,.209),(.05*cos(a),.05*sin(a),z-.074),(e*.83*cos(a),e*.83*sin(a),z),(e*cos(a),e*sin(a),z-.067)]
    pipe(last[0],last[1],.006,'65773f',n=5)
    m=matid(['577440','79934d','446635','6a883d'][i%4])
    vs=[bm.verts.new(t) for t in last[1:]]
    for s in sides:
        v=bm.verts.new((e*.69*cos(a)-s*.043*sin(a),e*.69*sin(a)+s*.043*cos(a),z-.043))
        for j in range(2):
            f=bm.faces.new([vs[j],vs[j+1],v] if s>0 else [vs[j+1],vs[j],v])
            f.material_index=m
finish()
construct('shadeTable','花园 · 八角桌与连体凳')
pipe((0,0,0),(0,0,2.825),.043,brown,n=12)
pipe((0,0,.729),(0,0,.788),.827,brown,n=8,smooth=False)
for j in range(8):
    a=2*pi*j/8
    x,y=cos(a),sin(a)
    pipe((.032*x,.032*y,.094),(1.233*x,1.233*y,.185),.043,iron,n=7)
    pipe((.523*x,.523*y,.091),(.523*x,.523*y,.736),.041,iron)
    pipe((1.168*x,1.168*y,.072),(1.168*x,1.168*y,.424),.046,iron)
    for k in range(2):
        r=1.117+k*.177
        box(x*r,y*r,.446,.167,.781,.054,tobacco,.007,a)
    pipe((0,0,2.81),(1.62*x,1.62*y,2.228),.011,silver,n=6)
loft([(0,0,2.221,1.67,1.67),(0,0,2.277,1.65,1.65),(0,0,2.741,.43,.43),(0,0,2.856,.048,.048)],'e3dfce',8)
pipe((0,0,2.831),(0,0,2.916),.051,brown)
finish()
construct('bench','花园 · 木质长椅')
for i in range(5):box(0,.218-i*.102,.448,2.342,.091,.052,tobacco,.006)
for i in range(3):block((0,-.289-i*.017,.586+i*.116),(2.343,.051,.105),tobacco,.006,(.145,0,0))
for s in sides:
    x=s*.897
    block((x,-.181,.431),(.065,.052,.863),iron,.005,(.196,0,0))
    block((x,.191,.218),(.065,.057,.439),iron,.004,(.113,0,0))
    box(x,0,.396,.067,.567,.069,iron,.004)
    tube([(x,-.225,.623),(x,.19,.623),(x,.215,.596),(x,.208,.461)],.02,iron)
finish()

# The garden has both winter branches and evergreen crowns. The templates
# are irregular and shared, so a tree is cheap even when viewed from 4F.
for j,(key,label,palette) in enumerate([
    ('crown','花园 · 常绿枝叶',['314424','40552d','4f6937','536d35','627b3c','728942']),
    ('olive','花园 · 细叶树冠',['39482e','4d5b35','657541','738346','7f914b','859656']),
    ('hedge','花园 · 绿篱',['273826','324725','36502a','415b2d','536e34','64833c'])
]):
    construct(key,label)
    rng=random.Random(23187+j)
    g=bmesh.ops.create_icosphere(bm,subdivisions=2,radius=.463)
    for v in g['verts']:
        x,y,z=v.co
        r=.967+.15*sin(20*x+9*y-4*z)+rng.uniform(-.12,.111)
        v.co=(x*r,y*r,z*r*(.914 if j<2 else 1))
    for f in bm.faces:
        h=f.calc_center_median().z
        f.material_index=matid((palette[max(0,min(4,round(2.2+h*3.4+rng.uniform(-1.1,.8))))],'leaf'))
        f.smooth=True
    for i in range(31 if j<2 else 21):
        a=i*2.3999
        z=rng.uniform(-.31,.374)
        p=Vector((cos(a),sin(a),0))*sqrt(.221-z*z)
        p.z=z
        axis=Vector((-sin(a),cos(a),0))
        q=p*1.264+Vector((0,0,.047 if j==2 else -.059))
        t=p*.784
        w=rng.uniform(.049,.136)
        k=matid((palette[max(1,min(5,round(3.42+z*4.1+rng.uniform(-.84,1.02))))],'leaf'))
        v0,v1,v2,v3=[bm.verts.new(x) for x in (t,p+axis*w,q,p-axis*w+Vector((0,0,.066)))]
        bm.faces.new((v0,v2,v1)).material_index=k
        bm.faces.new((v0,v3,v2)).material_index=k
    finish()
construct('twig','花园 · 细枝')
for i in range(3):
    a=i*2.3999
    p=(.091*cos(a),.091*sin(a),.322)
    q=(.275*cos(a),.275*sin(a),.917-.132*i)
    pipe((0,0,0),p,.015,('534d40','bark'),.011,5)
    pipe(p,q,.011,('554f43','bark'),.003,5)
    pipe(p,(q[0]-.126,q[1]+.167,q[2]-.06),.008,('655c45','bark'),.003,5)
finish()
# A thin laptop cable and a white power brick on the reading tables.
construct('adaptor','自习桌 · 电源线与充电头')
block((0,0,.031),(.084,.051,.061),'e1ddd7',.008,cuts=2)
tube([(.035,0,.019),(.094,0,.009),(.178,.044,.006),(.251,.031,.006),(.308,-.037,.006),(.39,-.064,.006),(.452,-.061,.01)],.003,'393939',5)
finish()
construct('cup','纸杯与杯盖')
pipe((0,0,.0),(0,0,.128),.034,cream,.046,18)
pipe((0,0,.033),(0,0,.095),.039,('b59874','mat'),.044,18)
pipe((0,0,.128),(0,0,.139),.049,white,.047,18)
pipe((0,0,.135),(0,0,.15),.042,white,.039,18)
finish()

def encode():
    # Packed triangles share split normals and colours. A runtime instance
    # needs just its location, heading and stretch. Source stays editable.
    out=bytearray(b'LBR2')
    out+=struct.pack('<H',len(objects))
    code={'metal':1,'wood':2,'tile':3,'lamp':4,'mat':10,'bark':16,'leaf':18}
    for ident,obj in objects.items():
        mesh=obj.data
        mesh.calc_loop_triangles()
        unique={};index=[]
        for face in mesh.loop_triangles:
            c,mode=inks[mesh.materials[face.material_index].name]
            color=bytes.fromhex(c)
            for vi,loop in zip(face.vertices,face.loops):
                v=mesh.vertices[vi]
                norm=mesh.corner_normals[loop].vector
                xyz=[round(k*8000) for k in (v.co.x,v.co.z,-v.co.y)]
                normal=[round(k*127) for k in (norm.x,norm.z,-norm.y)]
                val=struct.pack('<hhhbbb',*xyz,*normal)+color+bytes([code.get(mode,0)])
                if val not in unique:unique[val]=len(unique)
                index.append(unique[val])
        key=ident.encode()
        out+=struct.pack('<BHH',len(key),len(unique),len(index))+key
        out+=b''.join(unique)+struct.pack('<%sH'%len(index),*index)
        print('%s : %s verts · %s triangles'%(ident,len(unique),len(index)//3))
    (root/'src/art/library-fittings.bin').write_bytes(out)
    print('Blender library fittings:',len(objects),'objects /',len(out),'bytes')

if '--' in sys.argv:
    import runpy
    args=sys.argv[sys.argv.index('--')+1:]
    runpy.run_path(str(root/'scripts/library-assembly.py'),init_globals=globals())
else:encode()
