"""Editable teaching interiors. Invoked by teaching.py after building masters.
Only the node-exported geometry is read here. No personal reference files
or dependencies on the hand-held footage are stored in the .blend.
"""
from collections import defaultdict
from functools import lru_cache
from math import atan2
from mathutils import Quaternion

source, target = (Path(f).resolve() for f in args)
model = json.loads(source.read_text(encoding='utf-8'))
if model['version'] != 1:
    raise ValueError('Unexpected assembly format')
art = root / 'src/art'
width, height, atlas = json.loads((art / 'teaching-print.json').read_text(encoding='utf-8'))
sheet = bpy.data.images.load(str(art / 'teaching-print.webp'))
sheet.name = '沙河 · 指示牌、展板、瓷器纹样'
sheet.pack()
sheet.filepath_raw = '//teaching-print.webp'


def printed(label, matte, masked=False):
    m = bpy.data.materials.new(label)
    m.use_nodes = True
    nodes = m.node_tree.nodes
    links = m.node_tree.links
    node = nodes.get('Principled BSDF')
    img = nodes.new('ShaderNodeTexImage')
    img.image = sheet
    img.location = (-410, 270)
    img.extension = 'EXTEND'
    links.new(img.outputs['Color'], node.inputs['Base Color'])
    node.inputs['Roughness'].default_value = matte
    if masked:
        links.new(img.outputs['Alpha'], node.inputs['Alpha'])
        m.surface_render_method = 'DITHERED'
    return m


def uv(name, u, v, margin=1):
    x, y, w, h = atlas[name]
    return ((x + margin + u * (w - 2 * margin)) / width,
            1. - (y + margin + (1. - v) * (h - 2 * margin)) / height)


paper = printed('导览与展陈 · 彩印', .52, True)
porcelain = printed('釉下青花 · 瓷', .153)
vessel = objects['vase'].data
glaze = vessel.uv_layers.new(name='青花山水')
for j, mat in enumerate(vessel.materials):
    if inks[mat.name][1] != 'porcelain':
        continue
    vessel.materials[j] = porcelain
    for face in vessel.polygons:
        if face.material_index != j:
            continue
        coords = []
        for i in face.vertices:
            x, d, z = vessel.vertices[i].co
            coords.append((atan2(-d, x) / (2 * pi) + .5, z / 2.869))
        seam = max(p[0] for p in coords) - min(p[0] for p in coords) > .5
        for i, (u, v) in zip(face.loop_indices, coords):
            if seam:
                u = 1. if u < .25 else u
            glaze.data[i].uv = uv('vase', u, v, 1.5)


kinds = {1: 'metal', 2: 'wood', 3: 'tile', 4: 'lamp', 5: 'limestone', 6: 'marble',
         7: 'granite', 8: 'tile', 9: 'floor', 10: 'mat', 11: 'paver', 12: 'oak',
         13: 'ceiling', 16: 'glass', 20: 'brushed', 21: 'metal', 22: 'enamel', 23: 'frost', 24: 'glass'}


@lru_cache(None)
def finish_material(style, col):
    if style == 17:
        return paper
    kind = kinds.get(style, 'paint')
    m = material(col, kind)
    nodes = m.node_tree.nodes
    links = m.node_tree.links
    shader = nodes.get('Principled BSDF')
    if kind in ('brushed', 'enamel', 'frost'):
        shader.inputs['Roughness'].default_value = .24 if kind != 'frost' else .57
        shader.inputs['Metallic'].default_value = .74 if kind == 'brushed' else .17
    if kind not in ('granite', 'limestone', 'tile', 'floor', 'paver', 'marble', 'oak', 'wood'):
        return m
    # Use world metres rather than generated coordinates per mesh. A
    # room split into editing bays must keep a continuous stone grain.
    def add(t, x, y):
        node = nodes.new(t)
        node.location = (x, y)
        return node
    tex = add('ShaderNodeNewGeometry', -1250, 220).outputs['Position']
    if kind in ('oak', 'wood'):
        stretch = add('ShaderNodeVectorMath', -1060, 210)
        stretch.operation = 'MULTIPLY'
        stretch.inputs[1].default_value = (.4, 12, 2) if kind == 'oak' else (13, 13, .52)
        links.new(tex, stretch.inputs[0])
        tex = stretch.outputs[0]
    noise = add('ShaderNodeTexNoise', -812, 190)
    noise.inputs['Scale'].default_value = {'granite': 117, 'paver': 88, 'floor': 15,
        'limestone': 4.1, 'marble': 1.71, 'tile': 39}.get(kind, 3.7)
    noise.inputs['Detail'].default_value = 3.2
    links.new(tex, noise.inputs['Vector'])
    ramp = add('ShaderNodeValToRGB', -543, 210)
    spread = {'tile': .047, 'limestone': .121, 'marble': .183}.get(kind, .267)
    for i, stop in enumerate(ramp.color_ramp.elements):
        stop.color = (*(c * (1 + (i * 2 - 1) * spread) for c in rgb(col)), 1)
        stop.position = .18 + .64 * i
    links.new(noise.outputs['Fac'], ramp.inputs[0])
    links.new(ramp.outputs[0], shader.inputs['Base Color'])
    if kind in ('granite', 'paver', 'oak', 'wood'):
        bump = add('ShaderNodeBump', -278, -91)
        bump.inputs['Strength'].default_value = .19
        bump.inputs['Distance'].default_value = .0017
        links.new(noise.outputs['Fac'], bump.inputs['Height'])
        links.new(bump.outputs[0], shader.inputs['Normal'])
    shader.inputs['Roughness'].default_value = {'floor': .197, 'marble': .239, 'tile': .241,
        'limestone': .41, 'oak': .297, 'paver': .66}.get(kind, .36)
    return m


@lru_cache(None)
def prototype(kind, n):
    if kind == 'box':
        return ([(x, d, z) for z in [-.5, .5] for x, d in
                 [(-.5, -.5), (.5, -.5), (.5, .5), (-.5, .5)]],
                [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4),
                 (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
    if kind in ('post', 'rod'):
        pts = [(.5 * sin(2*pi*i/n), -.5 * cos(2*pi*i/n), z) for z in (-.5, .5) for i in range(n)]
        faces = [(i, (i+1) % n, (i+1) % n + n, i+n) for i in range(n)]
        return pts, faces + [tuple(reversed(range(n))), tuple(range(n, 2*n))]
    if kind == 'ball':
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=7, radius=.5)
        bm.verts.index_update()
        pts = [tuple(v.co) for v in bm.verts]
        faces = [tuple(v.index for v in f.verts) for f in bm.faces]
        bm.free()
        return pts, faces
    if kind in ('sign', 'glass'):
        return [(-.5, 0, -.5), (.5, 0, -.5), (.5, 0, .5), (-.5, 0, .5)], [(0, 1, 2, 3)]
    raise ValueError(kind)


def collection(title, parent):
    c = bpy.data.collections.new(title)
    parent.children.link(c)
    return c


class Batch:
    """Separate islands remain selectable with L in edit mode."""
    def __init__(self):
        self.vertices, self.faces, self.ids, self.uvs = [], [], [], []
        self.mats, self.names = [], []
        self.smooth = []
        self.count = 0

    def append(self, o, transform):
        self.count += 1
        material = finish_material(o['style'], o['color'])
        if material not in self.mats:
            self.mats.append(material)
        slot = self.mats.index(material)
        base = len(self.vertices)
        kind = o['type']
        if 'tri' in o:
            pts = o['tri']
            unique = {}
            for j in range(0, len(pts), 9):
                face = []
                for k in range(j, j+9, 3):
                    pt = tuple(pts[k:k+3])
                    if pt not in unique:
                        unique[pt] = len(self.vertices)
                        self.vertices.append(pt)
                    face.append(unique[pt])
                if len(set(face)) == 3:
                    self.faces.append(tuple(face))
                    self.ids.append(slot)
            return
        pts, faces = prototype(kind, o.get('n', 8))
        self.vertices.extend(tuple(transform @ Vector(p)) for p in pts)
        if kind == 'sign':
            self.names.append(o['name'])
            self.uvs.extend(uv(o['name'], x+.5, z+.5) for x, _, z in pts)
        for f in faces:
            if kind == 'ball' or (kind in ('post', 'rod') and len(f) == 4 and o.get('n', 8) > 8):
                self.smooth.append(len(self.faces))
            self.faces.append(tuple(i+base for i in f))
            self.ids.append(slot)

    def store(self, group, name):
        mesh = bpy.data.meshes.new(name)
        for mat in self.mats:
            mesh.materials.append(mat)
        # Small local coordinates for easy selection, rotation and editing.
        center = Vector(tuple((min(v)+max(v))*.5 for v in zip(*self.vertices)))
        mesh.from_pydata([Vector(p) - center for p in self.vertices], [], self.faces)
        mesh.polygons.foreach_set('material_index', self.ids)
        for i in self.smooth:
            mesh.polygons[i].use_smooth = True
        if self.uvs:
            layer = mesh.uv_layers.new(name='导览图集')
            layer.data.foreach_set('uv', [a for loop in mesh.loops for a in self.uvs[loop.vertex_index]])
        mesh.update()
        obj = bpy.data.objects.new(name, mesh)
        obj.location = center
        obj['components'] = self.count
        if self.names:
            obj['atlas'] = ' '.join(self.names)
        group.objects.link(obj)

def zone(o, m):
    if m:
        return m.translation
    tri = o['tri']
    return Vector([(max(tri[i::3]) + min(tri[i::3]))/2 for i in range(3)])


def section(o, transform):
    kind, style = o['type'], o['style']
    if kind == 'sign':
        return '05 · 门牌与展陈'
    if kind == 'glass':
        return '04 · 玻璃'
    if style in (4, 13):
        return '07 · 吊顶与灯带'
    if style == 20 and kind == 'relief':
        return '06 · 金字题壁'
    if kind in ('rod', 'post', 'ball') or style in (1, 20, 21):
        return '03 · 金属与扶手'
    if kind == 'slab' or style in (8, 9, 11, 12):
        return '01 · 铺装与梯段'
    if transform and transform.to_scale().z > 1.7:
        return '02 · 墙身与门窗'
    return '03 · 装修细部'


def build_level(index, level):
    title = level['label'] + (' · 二层' if level['layer'] else ' · 首层')
    parent = collection('%02d   /   %s' % (index, title), src)
    parent['building'] = level['id']
    parent['deck'] = level['layer']
    parent['components'] = len(level['shapes'])
    contents = defaultdict(Batch)
    furniture = collection(title+' · 08 · 独立构件', parent)
    lights = collection(title+' · 09 · 光源', parent)
    lights.hide_viewport = True
    for o in level['shapes']:
        m = None
        if 'matrix' in o:
            m = Matrix([o['matrix'][k:k+4] for k in (0, 4, 8, 12)])
        if o['type'] == 'part':
            master_obj = objects[o['name']]
            inst = master_obj.copy()
            furniture.objects.link(inst)
            inst.matrix_world = m
            inst['components'] = 1
            continue
        pt = zone(o, m)
        # Local editing bays keep ceiling and wall work separate.
        cell = int(pt.x//12), int(pt.y//12)
        category = section(o, m)
        contents[category, cell].append(o, m)
    groups = {}
    for (category, cell), batch in sorted(contents.items()):
        if category not in groups:
            groups[category] = collection(title+' · '+category, parent)
        name = '%s / %s / %02d.%02d' % (title, category[5:], *cell)
        batch.store(groups[category], name)

    for j, light in enumerate(level['lights']):
        warm = light['warm']
        data = bpy.data.lights.new('漫射光 · %s %03d' % (title, j+1), 'AREA')
        data.shape = 'DISK'
        data.energy = max(5., light['power'] * 21.5 * light['r'])
        data.size = min(2.26, max(.29, .415 * light['r']))
        data.color = (1, .991-.117*warm, .998-.317*warm)
        obj = bpy.data.objects.new(data.name, data)
        lights.objects.link(obj)
        obj.location = (light['x'], -light['z'], light['y']-.141)
    print(title, len(level['shapes']), 'components', len(parent.all_objects), 'editable objects')


for i, deck in enumerate(model['levels']):
    build_level(i+1, deck)

world = bpy.data.worlds.new('沙河 · 日间')
world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (.638, .752, .897, 1)
world.node_tree.nodes['Background'].inputs[1].default_value = .584
scene.world = world
survey = collection('05   /   巡览机位', src)
sun_data = bpy.data.lights.new('天井侧光', 'SUN')
sun_data.energy = 2.2
sun_data.angle = .19
sun = bpy.data.objects.new(sun_data.name, sun_data)
sun.rotation_euler = (.338, -.533, -.71)
sun.location = (176, 15, 29)
survey.objects.link(sun)


def camera(title, x, d, h, az, pitch=0):
    data = bpy.data.cameras.new(title)
    data.lens = 25.
    data.clip_start = .03
    data.clip_end = 600
    data.display_size = .34
    view = bpy.data.objects.new(title, data)
    survey.objects.link(view)
    view.location = (x, -d, h)
    view.rotation_euler = (pi*(.5+pitch/180), 0, -az*pi/180)
    return view


scene.camera = camera('01   /   主楼 · 大厅', 0, -1.74, 2.433, 0, 4)
camera('02   /   主楼 · 东梯厅', 57.99, -8.55, 2.433, 166, 2)
camera('03   /   一教 · 首层楼梯', 159.82, 52.02, 2.693, 4, 3)
camera('04   /   一教 · 二层长厅', 169.53, 49.05, 7.253, 90, 4)
camera('05   /   二教 · 大厅', 167.376, -6.49, 1.859, 135)
camera('06   /   二教 · 天井', 166.64, -23.093, 1.624, 92, 9)

scene.name = '沙河校区   /   主楼 · 一教 · 二教'
scene.render.engine = 'CYCLES'
scene.cycles.samples = 32
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 6
scene.render.resolution_x = 1600
scene.render.resolution_y = 900
scene.render.resolution_percentage = 100
scene.view_settings.exposure = .39
scene.render.image_settings.file_format = 'PNG'
scene['units'] = 'metres'
scene['scope'] = '主楼首层、一教两层及二教首层与天井，所有面向校园的高层外立面由网页另行加载。'
scene['components'] = sum(len(l['shapes']) for l in model['levels'])
notes = bpy.data.texts.new('使用说明')
notes.write('''电子科技大学沙河校区  /  教学楼公共空间
主楼一楼 · 一教一、二楼 · 二教一楼与天井。室外总图、人物和碰撞逻辑在网页工程中。
各楼层按空间分区，吊顶、灯带、展陈及玻璃可以单独隐藏。编辑模式将鼠标悬停在构件上，按 L 选择连通部分。
独立家具和灯具共享 00 集合中的网格。修改其中一件前可用「物体 > 关系 > 使其独立化 > 物体及数据」解除共享。
渲染机位位于 05 集合。日间使用 Cycles，灯光为离线预览设置，网页使用烘焙光场与独立材质。
按数字小键盘 0 切换相机与编辑视图。尺寸和未拍摄到的接缝依据视频透视、确认图及外轮廓估计。''')
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type != 'VIEW_3D':
            continue
        space = area.spaces.active
        space.clip_start = .01
        space.clip_end = 1300
        space.shading.type = 'SOLID'
        space.shading.color_type = 'TEXTURE'
        space.shading.show_cavity = True
        space.shading.cavity_type = 'BOTH'
        space.shading.show_specular_highlight = True
        space.overlay.show_extras = False
        space.overlay.show_floor = False
        space.overlay.show_axis_x = False
        space.overlay.show_axis_y = False
        space.region_3d.view_location = (51, 8, 2.8)
        space.region_3d.view_distance = 226.
        space.region_3d.view_rotation = Quaternion((1., 0., 0.), .51)
        space.region_3d.view_perspective = 'CAMERA'
        space.region_3d.view_camera_zoom = 5.
bpy.context.view_layer.update()
target.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(target), compress=True)
