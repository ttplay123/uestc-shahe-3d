"""Rebuild the Medicine Square stone in Blender 5, without source footage.

blender -b --factory-startup --python-exit-code 1 --python scripts/medical-stone.py
An optional -- filename.blend saves an editable copy with the painted map.
The packed surface is in millimetres, in the game's Y-up, +Z-outward frame.
"""
import bpy
import bmesh
import sys
import json
import math
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.unit_settings.system = 'METRIC'
art = Path(__file__).resolve().parents[1] / 'src' / 'art'

# Surveyed contour. The broad face has a low shoulder at its left,
# two shallow saddles and a rather more vertical edge at the right.
outline = [
    (-3.16, -.07), (-3.23, .23), (-3.16, .91), (-3.00, 1.54),
    (-2.83, 1.84), (-2.58, 2.05), (-2.24, 2.14), (-1.86, 2.25),
    (-1.57, 2.32), (-1.17, 2.29), (-.79, 2.39), (-.47, 2.485),
    (-.18, 2.46), (.13, 2.39), (.48, 2.455), (.77, 2.449),
    (1.06, 2.393), (1.43, 2.429), (1.81, 2.313), (2.16, 2.31),
    (2.38, 2.245), (2.62, 2.042), (2.97, 1.853), (3.114, 1.63),
    (3.213, 1.294), (3.241, .946), (3.215, .33), (3.15, -.075),
    (1.53, -.111), (.34, -.072), (-1.44, -.103), (-2.64, -.13)
]
bm = bmesh.new()
rings = []
for level, (scale,depth) in enumerate([
        (.59,.816),(.812,.815),(.931,.798),(.983,.738),
        (1.0,.543),(.995,.115),(.973,-.342),(.922,-.656),(.739,-.842)
]):
    ring = []
    for i, (x,y) in enumerate(outline):
        u = x*scale
        v = (y-1.19)*scale+1.19
        s = math.sin(2.11*i + level*.83)
        z = depth + (.004 if level <= 2 else .042)*s
        if level >= 4:
            # Different profile on the rear, visible on the return journey.
            t = min(1.,(level-3)*.45)
            u += (.036*s-.07)*t
            v += (.063*math.sin(i*1.64)+.04*s)*t
            if 5 <= i <= 11:
                v += .16*t
        ring.append(bm.verts.new((u,-z,v)))
    if rings:
        previous = rings[-1]
        for j in range(len(ring)):
            bm.faces.new((previous[j-1],previous[j],ring[j],ring[j-1]))
    rings.append(ring)
bm.faces.new(rings[0])
bm.faces.new(rings[-1])
bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
mesh = bpy.data.meshes.new('Inscribed limestone')
bm.to_mesh(mesh)
bm.free()
obj = bpy.data.objects.new('Medicine Square',mesh)
bpy.context.collection.objects.link(obj)
bpy.context.view_layer.objects.active = obj
mod = obj.modifiers.new('Weathered shoulders','SUBSURF')
mod.levels = mod.render_levels = 1
bpy.ops.object.modifier_apply(modifier=mod.name)
mesh = obj.data
bm = bmesh.new()
bm.from_mesh(mesh)
bmesh.ops.triangulate(bm, faces=list(bm.faces))
bm.to_mesh(mesh)
bm.free()
mesh.update()
uv = mesh.uv_layers.new(name='Stone')
faces = []
for face in mesh.polygons:
    face.use_smooth = True
    # Do not mirror the inscription onto the rear half of the stone.
    back = face.center.y > -.29
    for loop in face.loop_indices:
        idx = mesh.loops[loop].vertex_index
        x,y,z = mesh.vertices[idx].co
        uv.data[loop].uv = (.5+(x-y*.055)/6.88, .5+(z+.17)/5.5-.5*back)
        faces.append(idx)
verts = [round(a*1000) for v in mesh.vertices for a in (v.co.x,v.co.z,-v.co.y)]
assert len(faces) % 3 == 0 and len(verts)<6000
with (art / 'medical-stone.json').open('w',encoding='utf-8',newline='\n') as fd:
    json.dump([verts,faces],fd,separators=(',',':'))
    fd.write('\n')
print('Stone:',len(verts)//3,'vertices and',len(faces)//3,'triangles')
if '--' in sys.argv:
    material = bpy.data.materials.new('Warm marble and cinnabar')
    material.use_nodes = True
    nodes = material.node_tree.nodes
    graphic = nodes.new('ShaderNodeTexImage')
    graphic.image = bpy.data.images.load(str(art/'medicine.webp'))
    material.node_tree.links.new(graphic.outputs['Color'],nodes.get('Principled BSDF').inputs['Base Color'])
    mesh.materials.append(material)
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(Path(sys.argv[sys.argv.index('--')+1]).resolve()))
