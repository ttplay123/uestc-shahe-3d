"""Original Shahe step-through bicycle, in metres. Run with Blender 5 in background.
  blender -b --factory-startup --python scripts/bicycle.py
  ... --python scripts/bicycle.py -- /path/to/editable.blend
Coordinates in this script are glTF (+Z forward, +X rider's left). Every
pivot has identity rotation and unit scale so the game can pose it directly.
"""
import math
import sys
from pathlib import Path
import bpy
from mathutils import Vector
from math import cos, sin, pi, tau

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.render.fps = 30
root = Path(__file__).resolve().parents[1]
material = bpy.data.materials.new('Shahe enamel')
material.use_nodes = True
nodes = material.node_tree.nodes
paint = nodes.new('ShaderNodeVertexColor')
paint.layer_name = 'Col'
paint.location.x = -400
bsdf = nodes.get('Principled BSDF')
material.node_tree.links.new(paint.outputs['Color'], bsdf.inputs['Base Color'])
bsdf.inputs['Metallic'].default_value = .12
bsdf.inputs['Roughness'].default_value = .43

# Enamel is one consistent swatch so the runtime can apply fleet colours.
gold, sun, lime = 'ffba08', 'ffde63', 'f2ffa7'
black, tyre, trim, charcoal = '141824', '212534', '373e4a', '47535d'
steel, chrome, white, red, orange = '8b99a1', 'cfdae1', 'f0f4ec', 'ff352b', 'ff8207'
V = Vector
X, Y, Z = V((1, 0, 0)), V((0, 1, 0)), V((0, 0, 1))
parts = {}


def xyz(v):
    return v.x, -v.z, v.y


def rgb(hex_code):
    def lin(c):
        t = c/255
        return t/12.92 if t <= .04045 else ((t+.055)/1.055)**2.4
    return tuple(lin(c) for c in bytes.fromhex(hex_code)) + (1,)


class Part:
    def __init__(self, name, origin=(0, 0, 0), parent=None):
        self.name, self.origin, self.parent = name, V(origin), parent
        self.p, self.c, self.faces, self.smooth = [], [], [], []
        parts[name] = self

    def loop(self, points, color):
        first = len(self.p)
        self.p.extend(xyz(V(v)-self.origin) for v in points)
        self.c += [rgb(color)]*(len(self.p)-first)
        return list(range(first, len(self.p)))

    def face(self, ids, smooth=False):
        self.faces.append(ids)
        self.smooth.append(smooth)

    def join(self, a, b, smooth=True):
        for i in range(len(a)):
            self.face((a[i-1], a[i], b[i], b[i-1]), smooth)

    def tube(self, path, r, color, n=8, closed=False, radial=None, flat=1):
        ps = list(map(V, path))
        normal = radial
        for j, p in enumerate(ps):
            after = ps[(j+1) % len(ps)] if closed or j < len(ps)-1 else p
            before = ps[j-1] if closed or j else p
            t = ((p-before).normalized()+(after-p).normalized()).normalized()
            if normal is None:
                normal = X if abs(t.x) < .92 else Y
            normal = (normal-t*normal.dot(t)).normalized()
            b = t.cross(normal)*flat
            radius = r[j] if isinstance(r, list) else r
            ring = self.loop([p+(normal*cos(tau*i/n)+b*sin(tau*i/n))*radius
                              for i in range(n)], color)
            if j:
                self.join(last, ring, n > 4)
            else:
                first = ring
            last = ring
        if closed:
            self.join(last, first, n > 4)
        else:
            self.face(first[::-1])
            self.face(last)

    def rod(self, a, b, r, col, n=8):
        self.tube((a, b), r, col, n)

    def box(self, center, size, col, angle=0):
        p = V(center)
        x = X*(size[0]/2)
        y = (Y*cos(angle)+Z*sin(angle))*(size[1]/2)
        z = (Z*cos(angle)-Y*sin(angle))*(size[2]/2)
        a, b = [self.loop([o-x-y, o+x-y, o+x+y, o-x+y], col) for o in (p-z, p+z)]
        self.join(a, b, False)
        self.face(a[::-1])
        self.face(b)

    def bake(self):
        m = bpy.data.meshes.new(self.name)
        m.from_pydata(self.p, [], self.faces)
        m.polygons.foreach_set('use_smooth', self.smooth)
        attr = m.color_attributes.new(name='Col', type='BYTE_COLOR', domain='POINT')
        attr.data.foreach_set('color', [f for color in self.c for f in color])
        m.color_attributes.active_color = attr
        m.update()
        obj = self.obj = bpy.data.objects.new(self.name, m)
        scene.collection.objects.link(obj)
        if self.parent:
            obj.parent = self.parent.obj
        obj.location = xyz(self.origin-(self.parent.origin if self.parent else V()))
        obj.data.materials.append(material)
        obj.rotation_mode = 'XYZ'


rear, front, axle = -.519, .539, .336
crank, pivot = V((0, .307, -.042)), V((0, .776, .416))
frame = Part('Frame')
fork = Part('Fork', pivot, frame)


def arc(x, z, r, count, a=0, span=tau):
    return [(x, axle+r*cos(a+span*i/count), z+r*sin(a+span*i/count))
            for i in range(count+(span != tau))]


def wheel(name, z, parent):
    w = Part(name, (0, axle, z), parent)
    w.tube(arc(0, z, .312, 48), .024, tyre, 10, True)
    w.tube(arc(0, z, .290, 48), .014, steel, 6, True)
    w.tube(arc(0, z, .280, 40), .008, trim, 5, True)
    for s in (-1, 1):
        w.tube(arc(.023*s, z, .308, 48), .0023, chrome, 4, True)
        w.tube(arc(.014*s, z, .294, 48), .0035, gold, 4, True)
        w.rod((.033*s, axle, z), (.039*s, axle, z), .043, charcoal, 12)
        w.rod((.052*s, axle, z), (.076*s, axle, z), .012, steel, 6)
        for i in range(14):
            a = tau*(i+(s+1)/4)/14
            b = a+(.44 if i % 2 else -.44)
            w.rod((.036*s, axle+.039*cos(b), z+.039*sin(b)),
                  (0, axle+.276*cos(a), z+.276*sin(a)), .00165, steel, 4)
    w.rod((-.045, axle, z), (.045, axle, z), .031, chrome, 12)
    w.rod((-.06, axle, z), (.06, axle, z), .018, black, 10)
    for s in (-1, 1):
        w.box((0, axle+s*.214, z), (.012, .023, .082), orange)
        w.box((0, axle+s*.215, z), (.013, .016, .067), sun)
    return w


wheel('RearWheel', rear, frame)
wheel('FrontWheel', front, fork)
# Mudguards with rolled edges and stainless stays
for part, z, start, end in [(frame, rear, -1.6, 1.12), (fork, front, -1.21, .72)]:
    part.tube(arc(0, z, .359, 26, start, end-start), .035, trim, 10, False, X, .16)
    for s in (-1, 1):
        part.tube(arc(.032*s, z, .357, 26, start, end-start), .004, charcoal, 5)
        part.rod((.056*s, axle, z), (.030*s, axle+.14, z-.330), .0038, steel, 5)
for s in (-1, 1):
    frame.tube([(.054*s, axle, rear), (.054*s, .318, -.31),
                (.037*s, .308, -.038)], .0145, gold)
    frame.tube([(.054*s, axle, rear), (.05*s, .584, -.296),
                (.016*s, .694, -.144)], .0115, gold)
    frame.rod((.046*s, axle, rear), (.067*s, axle, rear), .029, gold, 10)
    fork.tube([(.019*s, .746, .43), (.052*s, .669, .438),
               (.056*s, .45, .486), (.055*s, .377, .510),
               (.055*s, axle, front)], [.023, .020, .016, .014, .014], gold)
    fork.rod((.045*s, axle, front), (.064*s, axle, front), .024, gold, 10)
# Step-through monocoque
frame.tube([(0,.315,-.07), (0,.342,-.005), (0,.362,.083), (0,.386,.136),
            (0,.431,.181), (0,.690,.390), (0,.735,.441)],
           [.035,.043,.046,.046,.044,.037,.034], gold, 12, flat=1.32)
frame.rod((0,.298,-.041), (0,.732,-.154), .0315, gold, 12)
frame.rod((0,.674,-.14), (0,.735,-.156), .034, black, 12)
frame.rod((0,.71,-.149), (0,.822,-.178), .022, steel, 10)
frame.rod((0,.721,-.151), (0,.736,-.155), .035, chrome, 12)
frame.rod((0,.721,.435), (0,.89,.39), .036, gold, 12)
frame.rod((0,.874,.395), (0,.899,.388), .038, black, 12)
frame.rod((0,.719,.435), (0,.738,.430), .039, black, 12)
# Side flashes and a double chevron
for s in (-1, 1):
    for i in range(3):
        frame.box((s*(.043-.0009*i), .473+.032*i, .213+.026*i),
                  (.006, .015, .076), white if i < 2 else black, .68)
    frame.rod((s*.035,.798,-.247), (s*.021,.78,-.17), .006, black)
    frame.rod((s*.021,.78,-.17), (s*.02,.789,-.109), .006, black)
# Sculpted saddle with narrow nose, piping and underside
def saddle(col, base, scale):
    for j, (z, w, h, delta) in enumerate([(-.287,.047,.009,.009),(-.268,.085,.021,.009),
                (-.219,.093,.024,.004), (-.171,.068,.022,-.004),(-.146,.042,.016,-.022),
                (-.121,.028,.013,-.033),(-.096,.020,.011,-.036),(-.082,.013,.008,-.038)]):
        ids = frame.loop([(w*cos(i*tau/14)*scale,base+delta+h*sin(i*tau/14)*scale,z)
                          for i in range(14)], col)
        if j:
            frame.join(last, ids)
        else:
            frame.face(ids[::-1])
        last = ids
    frame.face(last)


saddle(charcoal,.812,.86)
saddle(black,.826,1)
# Mechanical lock, rear lamp and side stand
frame.box((0,.680,-.359), (.126,.105,.093), charcoal, -.44)
frame.box((0,.695,-.401), (.106,.068,.037), black, -.44)
frame.box((0,.699,-.422), (.077,.026,.012), red, -.44)
frame.box((0,.737,-.368), (.065,.006,.052), white, -.44)
frame.box((0,.741,-.37), (.053,.005,.04), trim, -.44)
frame.box((0,.581,-.793), (.069,.04,.024), red, -.85)
stand = Part('Kick', (.057,.316,-.418), frame)
stand.rod(stand.origin,(.18,.014,-.589),.009,trim)
stand.box((.181,.016,-.588),(.043,.024,.05),black)
# Chain case and the independently levelled pedals
for z, y, r in [(rear,axle,.052),(-.042,.307,.112)]:
    frame.rod((-.055,y,z),(-.081,y,z),r,trim,24)
frame.tube([(-.067,axle,rear),(-.067,.343,-.275),(-.067,.349,-.044)],
           [.014,.014,.014],trim,8,flat=4.9)
frame.rod((-.073,.292,rear),(-.073,.208,-.042),.009,black)
frame.rod((-.045,.307,-.042),(.045,.307,-.042),.042,black,14)
frame.box((-.081,.363,-.286),(.007,.025,.312),gold,.04)
drive = Part('Crank', crank, frame)
drive.rod((-.103,.307,-.042),(.103,.307,-.042),.027,steel,12)
drive.rod((-.081,.307,-.042),(-.086,.307,-.042),.090,charcoal,24)
for s, letter in [(1,'L'),(-1,'R')]:
    top = crank+X*(.094*s)+Y*(s*.16)
    drive.rod(crank+X*(.093*s),top,.015,steel)
    drive.rod(top-X*(s*.014),top+X*(s*.03),.017,black)
    pedal = Part('Pedal'+letter,top+X*(s*.054),drive)
    pedal.box(pedal.origin,(.092,.018,.097),black)
    for j in (-1,1):
        pedal.box(pedal.origin+Z*(.045*j),(.098,.024,.014),trim)
        pedal.box(pedal.origin+Z*(.052*j),(.068,.014,.004),orange)
# Handlebar stem, bell and brake controls
fork.rod((0,.871,.394),(0,1.038,.349),.019,chrome,12)
fork.rod((0,.96,.369),(0,1.063,.343),.024,trim,10)
fork.rod((-.048,1.055,.346),(.048,1.055,.346),.03,black,10)
fork.box((0,1.074,.346),(.075,.021,.079),trim,.24)
fork.box((0,1.085,.347),(.058,.004,.059),white,.24)
fork.box((0,1.087,.347),(.048,.004,.05),black,.24)
for j in range(5):
    fork.box((-.017+j*.008,1.09,.345),(.003,.003,.023 if j%2 else .037),chrome,.24)
for s in (-1,1):
    fork.tube([(0,1.055,.346),(.10*s,1.055,.346),(.15*s,1.067,.342),
              (.194*s,1.069,.321),(.291*s,1.065,.299)],.013,trim)
    fork.rod((.179*s,1.069,.326),(.294*s,1.065,.298),.020,black,10)
    fork.rod((.288*s,1.065,.300),(.299*s,1.065,.298),.0215,charcoal)
    fork.rod((.163*s,1.067,.334),(.182*s,1.069,.326),.024,steel,10)
    fork.tube([(.157*s,1.062,.336),(.178*s,1.041,.393),
               (.253*s,1.023,.366),(.278*s,1.021,.358)],.006,chrome,6)
    fork.tube([(.161*s,1.048,.363),(.123*s,.960,.424),(.089*s,.852,.454),
              (.076*s,.744,.424),(.036*s,.704,.393),(0,.722,.36)],.0038,black,5)
fork.rod((.12,1.058,.343),(.12,1.089,.343),.013,trim)
fork.tube([(.12,1.081,.343),(.12,1.09,.343),(.12,1.103,.343),
           (.12,1.11,.343)],[.026,.026,.022,.011],chrome,12)
# Rounded, open wire basket, support brackets and reflector
def rim(x,z,h):
    r = .046
    return [((x-r)*sx + r*cos(i*pi/2+t*pi/8), h, .598+(z-r)*sz+r*sin(i*pi/2+t*pi/8))
            for i,(sx,sz) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]) for t in range(5)]


top, bottom = rim(.185,.153,.986), rim(.151,.116,.775)
fork.tube(top,.012,gold,8,True,Y)
fork.tube(bottom,.009,trim,7,True,Y)
fork.tube(rim(.176,.145,.932),.004,trim,5,True,Y)
fork.tube(rim(.165,.133,.86),.003,trim,5,True,Y)
fork.box((0,.776,.598),(.26,.01,.218),charcoal)
for a,b in zip(bottom,top):
    fork.rod(a,b,.0038,trim,5)
for s in (-1,1):
    fork.tube([(.064*s,axle,front),(.071*s,.66,.62),(.082*s,.768,.689),
               (.082*s,.768,.49),(0,.758,.429)],.006,trim,6)
    for i in range(-3,4):
        fork.rod((.031*i,.777,.598+s*.116),(.039*i,.982,.598+s*.153),.0036,trim,5)
    for i in range(-2,3):
        fork.rod((s*.151,.777,.598+.025*i),(s*.185,.978,.598+.036*i),.0036,trim,5)
fork.box((0,.873,.738),(.171,.11,.012),gold,.171)
for x in (-.038, 0):
    fork.tube([(x,.842,.741),(x+.034,.873,.747),(x,.904,.752)],.008,white,6)
fork.box((0,.76,.717),(.092,.051,.062),black)
fork.box((0,.76,.75),(.073,.034,.009),lime)
for item in parts.values():
    item.bake()
bpy.ops.export_scene.gltf(filepath=str(root/'src/art/bicycle.glb'), export_format='GLB',
                          export_yup=True, export_animations=False, export_texcoords=False,
                          export_vertex_color='ACTIVE', export_cameras=False, export_lights=False)
print('Parts', list(parts), 'triangles', sum(len(f)-2 for part in parts.values() for f in part.faces))

# Optional editable source with a 2:1, perfectly looping studio pedal cycle.
# The live game drives the same pivots from actual wheel travel instead.
if '--' in sys.argv and sys.argv.index('--')+1 < len(sys.argv):
    output = Path(sys.argv[sys.argv.index('--')+1]).resolve()
    output.parent.mkdir(exist_ok=True, parents=True)
    scene.frame_start, scene.frame_end = 1, 60
    for name, turns in [('FrontWheel', 2), ('RearWheel', 2), ('Crank', 1),
                        ('PedalL', -1), ('PedalR', -1)]:
        obj = parts[name].obj
        for frame_no in [1,61]:
            obj.rotation_euler.x = tau*turns*(frame_no-1)/60
            obj.keyframe_insert(data_path='rotation_euler',index=0,frame=frame_no)
        for layer in obj.animation_data.action.layers:
            for strip in layer.strips:
                for bag in strip.channelbags:
                    for fc in bag.fcurves:
                        for key in fc.keyframe_points:
                            key.interpolation = 'LINEAR'
    stand.obj.rotation_mode = 'ZXY'
    stand.obj.rotation_euler.x = 1.03
    stand.obj.rotation_euler.z = .304
    scene.frame_set(1)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == 'VIEW_3D':
                space = area.spaces.active
                space.shading.color_type = 'VERTEX'
                space.shading.show_cavity = True
                space.overlay.show_floor = False
                space.overlay.show_axis_x = False
                space.overlay.show_axis_y = False
                space.overlay.show_cursor = False
                space.overlay.show_relationship_lines = False
                space.region_3d.view_distance = 2.8
                space.region_3d.view_location = (0, 0, .565)
                space.region_3d.view_rotation = V((1, .55, -.28)).to_track_quat('-Z','Y')
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(output),compress=True)
