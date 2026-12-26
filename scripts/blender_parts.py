"""Common metric mesh tools for the Shahe buildings, Blender 5.2."""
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
    return bm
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
    obj['reference']='Shahe · photographic proportions'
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

def encode(name='library-fittings',extra=None):
    # Packed triangles share split normals and colours. A runtime instance
    # needs just its location, heading and stretch. Source stays editable.
    out=bytearray(b'LBR2')
    out+=struct.pack('<H',len(objects))
    code={'metal':1,'wood':2,'tile':3,'lamp':4,'mat':10,'bark':16,'leaf':18}
    if extra:code.update(extra)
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
    (root/'src/art'/(name+'.bin')).write_bytes(out)
    print(name,len(objects),'objects /',len(out),'bytes')
