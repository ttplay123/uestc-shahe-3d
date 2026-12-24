"""Author the reusable street furniture in Blender 5 (metric).
blender -b --factory-startup --python-exit-code 1 --python scripts/streetscape.py -- streets.blend

Each named object is editable in the native scene. Bake the triangulated
meshes in tenths of a millimetre, sharing positions and face colours. The
web client can instance them without a second glTF loader or network trip.
"""
import bpy
import bmesh
import sys
import json
from math import sin, cos, pi, tau
from mathutils import Vector
from pathlib import Path

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
root = Path(__file__).resolve().parents[1]
materials = {}
output = {}
def material(rgb):
    if rgb in materials:
        return materials[rgb]
    mat = bpy.data.materials.new('#'+rgb)
    mat.diffuse_color = tuple((v/255/12.92 if v < 11 else ((v/255+.055)/1.055)**2.4) for v in bytes.fromhex(rgb))+(1,)
    mat.roughness = .58
    if rgb in ('aeb9bb','d1d5d1','7d8d91'):
        mat.metallic = .64
        mat.roughness = .38
    materials[rgb] = mat
    return mat

# Artwork uses +Y up and +Z facing the viewer, converted on each vertex.
def point(v):
    x, y, z = v
    return (x,-z,y)

def begin(name):
    global model, bm, colors, mesh
    bm = bmesh.new()
    model = name
    colors = []
    mesh = bpy.data.meshes.new(name+' mesh')

def patch(poly, tint, normal=None):
    if tint not in colors:
        mesh.materials.append(material(tint))
        colors.append(tint)
    f = bm.faces.new([bm.verts.new(point(p)) for p in poly])
    f.material_index = colors.index(tint)
    f.normal_update()
    if normal and f.normal.dot(Vector(point(normal)))<0:
        f.normal_flip()
    return f

def finish(x,z=0,weld=True):
    if weld:
        bmesh.ops.remove_doubles(bm, verts=list(bm.verts), dist=.00004)
    bmesh.ops.triangulate(bm,faces=list(bm.faces),quad_method='BEAUTY',ngon_method='BEAUTY')
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    assert not mesh.validate(),model
    mesh.update()
    obj=bpy.data.objects.new(model,mesh)
    scene.collection.objects.link(obj)
    obj.location=point((x,0,z))
    xyz=[round(v*10000) for vert in mesh.vertices for v in (vert.co.x,vert.co.z,-vert.co.y)]
    triangles=[]
    for face in mesh.polygons:
        if face.area>1e-9:
            triangles.extend((*face.vertices,face.material_index))
    output[model]=[xyz,triangles,colors]
    print(model,len(xyz)//3,len(triangles)//4)

def loft(rings,col,closed=True,caps=True):
    for a,b in zip(rings,rings[1:]):
        for j in range(len(a) if closed else len(a)-1):
            i=(j+1)%len(a)
            patch([a[j],a[i],b[i],b[j]],col)
    if caps:
        patch(rings[0][::-1],col)
        patch(rings[-1],col)

def block(x,y,z,w,h,d,col,r=0,axis='y',angle=0):
    # Extrude a rounded plan or end section along the local normal.
    a,b,l=((w,d,h) if axis=='y' else (w,h,d) if axis=='z' else (h,d,w))
    a/=2;b/=2;l/=2
    r=min(a-.0001,b-.0001,r)
    def t(u,v,s):
        i,j,k=(u,s,-v) if axis=='y' else (u,v,s) if axis=='z' else (s,u,v)
        return x+i,y+j*cos(angle)-k*sin(angle),z+j*sin(angle)+k*cos(angle)
    ring=[]
    for j,(sx,sy) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))):
        if r<=0:
            ring.append((sx*a,sy*b))
        else:
            for n in range(4):
                theta=pi*.5*(j+n/3)
                ring.append((sx*(a-r)+r*cos(theta),sy*(b-r)+r*sin(theta)))
    loft([[t(u,v,s) for u,v in ring] for s in (-l,l)],col)

def rod(a,b,r,col,n=7,taper=1):
    a,b=Vector(a),Vector(b)
    up=(b-a).normalized()
    x=up.orthogonal().normalized()
    z=up.cross(x)
    loft([[p+(x*cos(i*tau/n)+z*sin(i*tau/n))*s for i in range(n)] for p,s in ((a,r),(b,r*taper))],col)

silver,light,gun,dark='aeb9bb','d1d5d1','7d8d91','263637'
glass,blue='405e6a','2164a1'
begin('reader')
block(0,.06,0,.306,.118,1.15,gun,.055)
block(0,.527,0,.272,.884,1.097,silver,.071)
block(0,.961,0,.286,.061,1.121,light,.079)
block(0,.997,0,.244,.027,1.065,dark,.07)
for s in (-1,1):
    block(0,.704,s*.554,.15,.179,.024,dark,.029,'z')
    for k in (-1,1):
        rod((-.038*k,.666,s*.57),(.038*k,.742,s*.57),.009,'ec5144',6)
    block(0,.373,s*.549,.13,.32,.011,gun,.017,'z')
    for i in range(5):
        block(0,.342+i*.03,s*.556,.108,.008,.004,dark)
    block(s*.139,.794,0,.006,.032,.864,gun)
    block(s*.14,.189,0,.007,.01,.922,light)
block(0,1.017,.32,.159,.019,.222,'317e9f',.019)
for s in (-1,1):
    block(0,1.027,.32+s*.062,.093,.003,.009,'c0eee7')
rod((0,.971,.037),(0,1.372,.037),.042,gun,10)
block(0,1.42,.052,.223,.327,.079,dark,.037,'z',-.19)
for h,w,l,c in [(1.405,.193,.209,'448597'),(1.549,.056,.027,'818888'),(1.477,.151,.014,'d2ede8'),(1.346,.084,.039,'bfe8d4')]:
    block(0,h,.104-(h-1.428)*.192,w,l,.008,c,0,'z',-.19)
finish(0)

def tent(name,cloth,trim):
    begin(name)
    # Sloped polypropylene panels, sagged seams and a taut white rib cage.
    for j in range(4):
        def pos(x,y,z):
            return (x*cos(pi*j/2)-z*sin(pi*j/2),y,x*sin(pi*j/2)+z*cos(pi*j/2))
        for i in range(10):
            def top(k,t):
                x=-1+2*k/10
                edge=1.45*(1-t)+.072*t
                wrinkle=sin(k*4.53+j*.81)*.014*(1-t)
                return pos(x*edge,2.492+.795*t-.11*sin(t*pi)*(1-abs(x))+wrinkle,edge)
            for k in range(3):
                patch([top(i,k/3),top(i+1,k/3),top(i+1,(k+1)/3),top(i,(k+1)/3)],cloth,(0,1,0))
            def hem(k):
                return pos(-1.45+k*.29,2.188+.017*sin(k*4.53+j*.81),1.454)
            patch([hem(i),hem(i+1),top(i+1,0),top(i,0)],trim)
        rod(pos(-1.33,.012,1.33),pos(-1.33,2.487,1.33),.028,light,6)
        rod(pos(-1.33,2.274,1.33),pos(1.33,2.274,1.33),.018,light,5)
        rod(pos(-1.33,2.41,1.33),(0,3.19,0),.024,silver,5)
        for s in (1,-1):
            rod(pos(1.33*s,1.59,1.33),pos(.786*s,2.339,1.33),.013,silver,5)
    block(0,3.288,0,.153,.029,.153,trim)
    finish(3 if name=='canopy' else 7)
tent('canopy','2b71be','245d9a')
tent('shelter','54526d','474961')

begin('booth')
shell,panel='d7d4c6','eee9d9'
block(0,.059,0,1.913,.117,2.155,gun,.09)
block(0,.5,0,1.846,.956,2.093,shell,.086)
block(0,1.574,0,1.76,1.216,2.008,glass,.052)
for y in (.91,2.201):
    block(0,y,0,1.92,.079,2.171,light,.112)
for x in (-.877,.877):
    for z in (-1.003,1.003):
        block(x,1.264,z,.096,2.421,.096,panel,.023)
    for z in (-.27,.37):
        block(x,1.541,z,.056,1.202,.051,shell)
    block(x,1.928,0,.052,.055,2.048,shell)
for s in (-1,1):
    for i in range(1,6):
        block(0,.161+.112*i,s*1.05,1.692,.011,.014,'adb1a4')
    block(0,1.968,s*1.028,1.823,.064,.046,shell)
    block(-.26,1.543,s*1.035,.06,1.21,.065,shell)
block(0,2.329,0,1.918,.204,2.141,shell,.114)
block(0,2.489,0,2.114,.126,2.338,panel,.139)
block(0,2.562,0,2.084,.033,2.306,gun,.143)
block(.125,.9,1.147,1.329,.059,.318,gun,.024)
finish(10)

# Keep each lane arrow in one plane with its nose along local +Z.
begin('arrow')
patch([(x,0,z) for x,z in [(-.095,-1.815),(.095,-1.815),(.095,.696),
                           (.458,.696),(0,1.83),(-.458,.696),(-.095,.696)]],
      'edebdf',(0,1,0))
finish(-15)

# One 204 mm pitch, based on the repeated marks in clip 12.2 at 18.4 s.
# Save the modelled section with the geometry
# for the wheel contact solver, including the eased toe at both ends.
profile=[(-.24,0),(-.212,.007),(-.182,.019),(-.137,.039),(-.09,.055),(-.045,.065),(0,.068)]
profile=profile+ [(-x,h) for x,h in profile[:-1][::-1]]
output['profile']=profile
begin('hump')
rubber='343b40'
def surface(z):
    for (u,h),(v,k) in zip(profile,profile[1:]):
        if u<=z<=v:
            return h+(k-h)*(z-u)/(v-u)
def section(x,scale=1):
    return [(x,h*scale,z) for z,h in profile]+[(x,-.011,.24),(x,-.011,-.24)]
loft([section(.101),section(-.101)],rubber)
# Recessed fixings, chevron-shaped tread, and yellow reflectors.
for z in (-.17,.17):
    slope=.43 if z>0 else -.43
    block(0,surface(z)+.001,z,.036,.006,.035,'1e2427',0,'y',slope)
    block(0,surface(z)+.004,z,.018,.006,.019,gun,0,'y',slope)
for side in (-1,1):
    for z0,z1 in zip([-.137,-.09,-.045,0,.045,.09],[-.09,-.045,0,.045,.09,.137]):
        def chevron(z,t):
            outer=.059 if z<.045 else (.137-z)*.059/.092
            inner=max(0,(-z-.09)*.059/.047)
            return (side*(inner if t else outer),surface(z)+.002,z)
        patch([chevron(z0,0),chevron(z1,0),chevron(z1,1),chevron(z0,1)],'efc33e',(0,1,0))
    for i in range(2):
        for (z0,h),(z1,k) in zip(profile,profile[1:]):
            x=.079+i*.014-.122*abs(z0)
            v=.079+i*.014-.122*abs(z1)
            patch([(side*x,h+.001,z0),(side*(x+.007),h+.001,z0),
                   (side*(v+.007),k+.001,z1),(side*v,k+.001,z1)],'545d61',(0,1,0))
finish(-2)
begin('end')
loft([section(.112,.01),section(.064,.61),section(.001)],rubber)
finish(-1.3)

# Curved fescue blades with narrower tips. The compact LOD uses three
# bent ribbons plus a sprout. Random yaw/height come from their roots.
for name,n in [('tuft',7),('sprig',4)]:
    begin(name)
    for j in range(n):
        a=2.4*j
        c,s=cos(a),sin(a)
        t=j/(n-1)
        r=.008+t*.039
        h=.113-t*.048+.016*sin(j*41)
        w=(.0125 if n==4 else .009)*(.93+.23*t)
        bend=.017+.053*t
        def blade(k,l):
            X=r+bend*k*k
            W=w*(1-.27*k-.73*k*k)*l+.006*sin(a)*k
            return (X*c+W*s,h*k-.006,X*s-W*c)
        tint=['668137','69813d','727e39','6a853f','70853a'][j%5]
        patch([blade(0,1),blade(0,-1),blade(.61,-1),blade(.61,1)],tint)
        patch([blade(.61,1),blade(.61,-1),blade(1,0)],tint)
    finish(-3 if n==7 else -3.3)

# The kebab trolley stands broadside against the entrance wall.
begin('grill')
for x in (-.946,.946):
    for z in (-.285,.285):
        rod((x-.048,.073,z),(x+.048,.073,z),.072,'252d2d',12)
        rod((x-.052,.073,z),(x+.052,.073,z),.034,light,8)
        block(x,.421,z,.061,.692,.061,gun)
    block(x*1.16,.81,0,.057,.359,.78,silver)
    block(x*1.095,1.537,-.355,.058,1.366,.057,gun)
block(0,.29,0,2.061,.063,.663,silver,.027)
block(0,.79,0,2.189,.262,.688,'3a3430')
for s in (-1,1):
    block(0,.806,s*.356,2.222,.345,.048,gun,.018,'z')
    block(0,.966,s*.379,2.264,.036,.049,light,.014,'x')
    for i in range(-9,10):
        block(i*.107,.78,s*.381,.055,.042,.006,dark)
for j in range(-8,9):
    x=j*.114
    rod((x,.978,-.34),(x,.978,.368),.009,silver,5)
    rod((x,.99,-.311),(x,1.017,.514),.011,'bc8b56',5)
    for k in range(4):
        col=['985035','c17d4a','ac4c30','b76333','864832'][(j+3*k)%5]
        z=-.193+.114*k
        rod((x,.991+.009*k,z-.049),(x+.005*cos(j*k),.995+.005*k,z+.054),.051,col,5,.79)
block(0,1.165,-.373,2.234,.425,.043,gun)
for j in range(-4,5):
    block(j*.24,1.166,-.356,.028,.424,.063,silver)
block(0,2.223,-.065,2.371,.119,.875,gun,.037)
def rim(y,x,z):
    return [(-x,y,-z-.065),(-x,y,z-.065),(x,y,z-.065),(x,y,-z-.065)]
loft([rim(2.276,1.158,.423),rim(2.51,.821,.249)],silver)
block(-.663,2.637,-.131,.316,.258,.343,gun,.039)
block(-.663,2.763,-.131,.366,.033,.378,light,.018)
finish(-5.5)

# Pressed white boundary panel. The solid lower portion conceals the
# service sheds, with a short open row of welded diamonds at the top.
begin('screen')
frost='dedfd9'
block(0,.144,0,3,.287,.198,'96958c')
block(0,.31,0,3,.071,.22,'c7c8be')
block(0,1.058,0,3,1.451,.051,frost)
for i in range(17):
    x=(i-8)*.175
    for s in (-1,1):
        block(x,1.082,s*.03,.019,1.471,.032,'c7cccb')
for y in (.352,1.812,2.174):
    block(0,y,0,3,.061,.091,'ebece7')
for i in range(9):
    x=-1.5+i/3
    rod((x,1.81,.009),(x+1/3,2.165,.009),.014,'d8dad8',4)
    rod((x,2.165,-.009),(x+1/3,1.81,-.009),.014,'d8dad8',4)
block(-1.444,1.139,0,.112,2.278,.134,'ecece7')
block(-1.444,2.272,0,.137,.054,.161,'ced0cd')
finish(14)

# Drain frames on the asphalt side of the kerb, with recessed slots
# and an inset cast iron grille. Origin is at the pavement joint.
begin('drain')
block(0,.003,0,.732,.012,.322,'353d3c',.017)
for s in (-1,1):
    block(0,.01,s*.145,.727,.014,.023,'737977')
    block(s*.353,.01,0,.021,.014,.271,'777c7b')
for i in range(13):
    x=(i-6)*.054
    block(x,.012,0,.021,.014,.273,'666e6c')
block(0,.016,0,.693,.011,.017,'777c7a')
finish(-8)

# Four blue moulded seats, pressed stainless top and triangular welded
# supports from the left-hand side of the ground floor dining entrance.
begin('canteen')
ink='293639'
block(0,.751,0,1.346,.048,.653,'d4d8d6',.042)
block(0,.718,0,1.291,.027,.584,gun)
for s in [-1,1]:
    x=s*.478
    block(x,.044,0,.061,.051,1.264,ink)
    block(x,.372,0,.056,.692,.063,ink)
    for side in [-1,1]:
        block(x,.022,side*.59,.081,.041,.081,'19272b')
        block(x,.218,side*.566,.049,.394,.052,ink)
        rod((x,.148,side*.555),(x,.623,side*.01),.026,ink,5)
        rod((x,.666,side*.017),(x,.711,side*.281),.018,ink,5)
for side in [-1,1]:
    block(0,.388,side*.567,1.224,.039,.051,'38444a')
    for sign in [-1,1]:
        x=sign*.347
        # Profile is specified relative to the seat, back to the outside.
        trace=[(-.198,.408,.192),(-.18,.439,.205),(-.157,.444,.213),
               (.025,.423,.213),(.127,.429,.211),(.159,.457,.21),
               (.171,.504,.207),(.188,.672,.204),(.21,.731,.179),(.219,.741,.157)]
        tint='739fbe' if side==sign else '648ca9'
        skin=[]
        for i,(z,h,w) in enumerate(trace):
            rim=[]
            for t in (-1,-.63,0,.63,1):
                curve=.019*t*t
                rim.append((x+w*t,h+(curve if i<6 else 0),side*(.547+z-(curve if i>4 else 0))))
            skin.append(rim)
        for a,b in zip(skin,skin[1:]):
            for i in range(4):
                patch([a[i],a[i+1],b[i+1],b[i]],tint)
        for i in (0,-1):
            for a,b in zip(skin,skin[1:]):
                def down(p):
                    return (p[0],p[1]-.019,p[2]+side*.012)
                patch([a[i],b[i],down(b[i]),down(a[i])],'52778b')
        rod((x-.168,.417,side*.552),(x+.168,.417,side*.552),.017,ink,5)
finish(-10)

# A dense splay of long leaves beside the tree trunks. Lower veins and
# arching tips make the silhouette visible against the white boundary.
begin('sedge')
for i in range(19):
    phi=i*2.39996
    w=.012+.006*(i%3)
    length=.14+.146*(i%7)/6
    height=.195+.118*(i%5)/4
    tip=.052+.081*(i%4)/3
    color=['41612b','687f38','5f793a','506831','6a843c'][i%5]
    def edge(t,s):
        r=.032+length*t
        y=.008+height*sin(t*2.86)+tip*t
        a=phi+.133*t
        u=w*(1.07-.7*t)*s
        return (r*cos(a)-u*sin(a),y,r*sin(a)+u*cos(a))
    for start,end in [(0,.32),(.32,.6),(.6,.83)]:
        patch([edge(start,-1),edge(start,1),edge(end,1),edge(end,-1)],color)
    patch([edge(.83,-1),edge(.83,1),edge(1,0)],color)
finish(-11.4)

# Segregated campus waste station photographed beside the checkpoint.
begin('sorting')
block(0,.553,0,1.672,1.011,.559,'373f40',.026)
block(0,1.098,0,1.741,.082,.606,'58625e',.026)
block(0,.055,0,1.619,.11,.512,'1c2222')
for i,col in enumerate(('238ba9','b64034','567c46','7c8380')):
    x=(i-1.5)*.401
    for s in (-1,1):
        block(x,.43,s*.287,.391,.681,.017,col,.019,'z')
        block(x,.905,s*.284,.346,.181,.025,'1e2323',.024,'z')
        block(x,.909,s*.302,.327,.147,.011,'111919',.013,'z')
        block(x,.391,s*.3,.118,.12,.013,'e6e9d9',.014,'z')
        block(x,.522,s*.3,.159,.045,.013,'e6e9d9')
        block(x,.685,s*.3,.202,.028,.012,'d6dacc')
finish(-13)

# These subassemblies share this scene, its metric axes and mesh baker.
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
import stonework
import frontage
for group in [stonework,frontage]:
    group.build(sys.modules[__name__])

dst=root/'src'/'art'/'streetscape.json'
dst.parent.mkdir(parents=True,exist_ok=True)
dst.write_text(json.dumps(output,separators=(',',':'))+'\n',encoding='utf-8')
if '--' in sys.argv:
    target=Path(sys.argv[sys.argv.index('--')+1]).resolve()
    target.parent.mkdir(parents=True,exist_ok=True)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(target))
