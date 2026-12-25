"""Build the editable scene from the game's layout. Called by library.py."""
import time
stamp=time.monotonic()
data=json.loads(Path(args[0]).read_text(encoding='utf-8'))
scene.name=data['title']
scene['portal_origin']=data['origin']
scene['orientation_radians']=data['az']
scene['units']='metres, +Y towards the garden, +X to the right facing the entrance'
scene['floor_levels']=[.954,5.094,9.234,13.374]
zones={}
def sub(parent,name):
    x=bpy.data.collections.new(name);parent.children.link(x);return x
for n in range(5):zones[n]=sub(src,'0'+str(n+1)+'   ·   '+['建筑外缘及花园','一楼阅览与流通','二楼阅览与书库','三楼公共走廊','四楼公共走廊'][n])
views=sub(src,'06   ·   灯光与实拍视线')
lights=sub(views,'室内补光')
parts={}
colLabel={'skin':'银灰金属板','wall':'内墙','metal':'五金','wood':'木饰面','slat':'格栅顶','tile':'瓷砖','floor':'水磨石','walkway':'地砖',
           'stone':'棕纹石材','drape':'窗帘','frost':'磨砂窗','pane':'窗板','glass':'玻璃','lamp':'灯具','mat':'织物','leaf':'叶簇',
           'shell':'封边','lawn':'草地','strip':'条板','bark':'树干','mirror':'镜面','plank':'木地板','paper':'纸','punched':'冲孔钢板'}
def geom(t,col,style):
    k=(t,col,style)
    if k in parts:return parts[k]
    g=bmesh.new()
    if style=='punched':
        g.faces.new([g.verts.new(pos) for pos in [(-.5,0,-.5),(.5,0,-.5),(.5,0,.5),(-.5,0,.5)]])
    elif t=='b':bmesh.ops.create_cube(g,size=1)
    elif t=='c':bmesh.ops.create_cone(g,segments=16,radius1=1,radius2=1,depth=1,cap_ends=True)
    else:bmesh.ops.create_icosphere(g,subdivisions=2,radius=.5)
    m=bpy.data.meshes.new(colLabel.get(style,'构造')+' · '+t)
    g.to_mesh(m);g.free()
    m.materials.append(material(col,style or 'plain'))
    parts[k]=m
    return m
def place(c,g,name,x,d,z,w=1,b=1,h=1,az=0,pitch=0):
    o=bpy.data.objects.new(name,g)
    o.location=(x,d,z);o.scale=(w,b,h);o.rotation_euler=(pitch,0,az)
    c.objects.link(o)
    return o
def prism(ring,z,t,col,style):
    top=[(*q,z) for q in ring]
    bottom=[(*q,z-t) for q in ring]
    count=len(top)
    area=sum(p[0]*q[1]-q[0]*p[1] for p,q in zip(top,top[1:]+top[:1]))
    if area<0:top.reverse();bottom.reverse()
    faces=[tuple(range(count)),tuple(reversed(range(count,2*count)))]
    for a in range(count):
        b=(a+1)%count
        faces.append((a,a+count,b+count,b))
    g=bpy.data.meshes.new('异形楼板与花坛');g.from_pydata(top+bottom,[],faces)
    g.materials.append(material(col,style));g.update()
    return g

maps=[]
for name in data.get('plates',[]):
    image=bpy.data.images.load(name,check_existing=True)
    image.pack()
    image.name='馆内标识 · '+str(len(maps)+1)
    image.filepath='//packed/signs-'+str(len(maps)+1)+'.png'
    m=bpy.data.materials.new(image.name);m.use_nodes=True
    tex=m.node_tree.nodes.new('ShaderNodeTexImage');tex.image=image
    tex.location=(-420,270)
    b=m.node_tree.nodes.get('Principled BSDF')
    m.node_tree.links.new(tex.outputs['Color'],b.inputs['Base Color'])
    b.inputs['Roughness'].default_value=.78
    maps.append(m)
def lettering(c,v):
    _,x,d,z,w,h,az,text,bg,fg,subname,kind,tilt,*tex=v
    if tex:
        page,u,r,du,dr=tex
        obj=bpy.data.meshes.new('牌面 · '+text)
        obj.from_pydata([(-.5,0,-.5),(.5,0,-.5),(.5,0,.5),(-.5,0,.5)],[],[(0,1,2,3)])
        uv=obj.uv_layers.new(name='图集')
        for i,xy in enumerate([(u,r),(u+du,r),(u+du,r+dr),(u,r+dr)]):uv.data[i].uv=xy
        obj.materials.append(maps[page]);obj.update()
        plate=place(c,obj,('书脊组' if kind=='books' else '标识 · '+text),x,d,z,w,1,h,az,-tilt)
        plate['type']=kind
        return
    place(c,geom('b',bg,'paper'),'标牌底',x,d,z,w,.002,h,az,-tilt)

def inscription(c):
    letters=json.loads((root/'src/art/library-letters.json').read_text(encoding='utf-8'))
    for j,(wid,hei,comps) in enumerate(letters):
        curve=bpy.data.curves.new('图书馆'[j],'CURVE')
        curve.dimensions='2D';curve.fill_mode='BOTH';curve.extrude=.067;curve.bevel_depth=.003
        for paths in comps:
            for pts in paths:
                p=curve.splines.new('POLY');p.points.add(len(pts)//2-1);p.use_cyclic_u=True
                for i,t in enumerate(p.points):t.co=((pts[2*i]-wid/2)*1.869/hei,(hei/2-pts[2*i+1])*1.869/hei,0,1)
        curve.materials.append(material('#dfbc67','metal'))
        a=place(c,curve,'正门金字 · '+'图书馆'[j],-3.23+(j-1)*3.12,-3.63,7.393)
        a.rotation_euler.x=pi/2
    a=bpy.data.curves.new('LIBRARY','FONT');a.body='LIBRARY';a.size=1.19;a.align_x='CENTER';a.align_y='CENTER';a.extrude=.045;a.space_character=1.14
    a.materials.append(material('#dfbc67','metal'))
    place(c,a,'正门金字 · LIBRARY',5.04,-3.63,6.997).rotation_euler.x=pi/2

def make(zone):
    c=sub(zones[zone['n']],zone['name'])
    c['role']=zone['role']
    for v in zone['items']:
        t=v[0]
        if t=='s':continue # Cycles and Eevee have their own contact shadows.
        if t=='l':
            lettering(c,v);continue
        if t=='m':
            _,obj,x,d,z,az,w,b,h=v
            template=objects[obj]
            a=place(c,template.data,template.name.split('  ·')[0],x,d,z,w,b,h,az)
            a['component']=obj
            continue
        if t=='p':
            _,ring,z,h,col,mode=v
            place(c,prism(ring,z,h,col,mode),'异形板 · '+colLabel.get(mode,mode),0,0,0)
            continue
        if t=='r':
            _,x,d,z,X,D,Z,rad,col,style,square=v
            ray=Vector((X-x,D-d,Z-z))
            thick=2*rad if square else rad
            o=place(c,geom('b' if square else 'c',col,style),'杆件 · '+colLabel.get(style,style),
                (x+X)/2,(d+D)/2,(z+Z)/2,thick,thick,ray.length)
            o.rotation_mode='QUATERNION';o.rotation_quaternion=ray.to_track_quat('Z','Y')
            continue
        if t=='k':
            _,kind,i,x,d,z,w,b,h,col,style,az=v
            if kind=='flap':
                g=prism(data['bladeProfile'],.5,1.,col,style)
                g.transform(Matrix.Rotation(pi/2,4,'X'))
                if (1 if x>0 else -1)*(1 if i%2 else -1)<0:az+=pi
            else:g=geom('o' if kind=='knob' else 'b',col,style)
            o=place(c,g,kind+' · '+str(i+1),x,d,z,w,b,h,az)
            o['control']=kind;o['channel']=i
            continue
        _,x,d,z,w,b,h,col,style,az,pitch=v
        place(c,geom(t,col,style),colLabel.get(style,'建筑构件'),x,d,z,w,b,h,az,pitch)
    if zone['role']=='porch':inscription(c)
for z in data['zones']:make(z)
print('Created',len(bpy.data.objects),'objects in',round(time.monotonic()-stamp,1),'seconds',flush=True)

# Metre-space procedures. Reinstancing a desk or moving a wall never
# stretches the grain with the relative scale of the object.
for (hexcol,style),m in materials.items():
    if style=='punched':
        # A single plane with the same offset rows of round perforations
        # as the game. A linked shader keeps the thin slots open on both
        # faces without modelling tens of thousands of tiny cylinders.
        face=data['rearGate']
        nt=m.node_tree
        def gate_node(kind,x,y,op=None):
            node=nt.nodes.new('ShaderNode'+kind)
            node.location=(x,y)
            if op is not None:node.operation=op
            return node
        def gate_vec(op,p,v,x,y):
            node=gate_node('VectorMath',x,y,op)
            nt.links.new(p,node.inputs[0])
            if v is not None:node.inputs[1].default_value=v
            return node.outputs['Value' if op=='LENGTH' else 'Vector']
        coord=gate_node('TexCoord',-1820,150)
        pitch=face['holes']
        a=gate_vec('MULTIPLY',coord.outputs['Object'],(pitch*face['columns'],0,pitch*face['rows']),-1610,150)
        choose=gate_node('Math',-536,150,'MINIMUM')
        for row in range(2):
            y=425-406*row
            p=gate_vec('ADD',a,(row*.5,0,row*.5),-1390,y)
            p=gate_vec('FRACTION',p,None,-1174,y)
            p=gate_vec('SUBTRACT',p,(.5,0,.5),-963,y)
            nt.links.new(gate_vec('LENGTH',p,None,-745,y),choose.inputs[row])
        cut=gate_node('Math',-327,150,'GREATER_THAN')
        cut.inputs[1].default_value=face['radius']
        nt.links.new(choose.outputs[0],cut.inputs[0])
        bsdf=nt.nodes.get('Principled BSDF')
        bsdf.inputs['Metallic'].default_value=.57
        bsdf.inputs['Roughness'].default_value=.49
        nt.links.new(cut.outputs[0],bsdf.inputs['Alpha'])
        m.surface_render_method='DITHERED'
        continue
    if style=='mirror':
        bsdf=m.node_tree.nodes.get('Principled BSDF')
        bsdf.inputs['Metallic'].default_value=1;bsdf.inputs['Roughness'].default_value=.045
        continue
    if style not in ['wood','drape','stone','leaf','tile','lawn','walkway','floor','skin','bark','plank','mat','slat']:continue
    nt=m.node_tree
    new=nt.nodes.new
    surface=nt.nodes.get('Principled BSDF')
    pos=new('ShaderNodeNewGeometry');pos.location=(-1090,20)
    mul=new('ShaderNodeVectorMath');mul.operation='MULTIPLY';mul.location=(-858,40)
    scales={'wood':(1.75,18,2.77),'stone':(1.89,1.36,1.24),'tile':(2.4,2.1,2.0),
            'walkway':(5,5,5),'plank':(2.75,41,5.2),'lawn':(19,19,19),'leaf':(3,3,3),
            'floor':(75,75,15),'bark':(11,11,1),'mat':(73,73,10),'drape':(4,4,.3)}
    mul.inputs[1].default_value=scales.get(style,(2,2,2))
    nt.links.new(pos.outputs['Position'],mul.inputs[0])
    if style=='stone':
        # Stretch the striations diagonally across the entrance floor.
        rot=new('ShaderNodeVectorRotate');rot.rotation_type='Z_AXIS';rot.location=(-1336,120)
        rot.inputs['Angle'].default_value=-.624
        nt.links.new(pos.outputs['Position'],rot.inputs['Vector'])
        nt.links.new(rot.outputs['Vector'],mul.inputs[0])
        mul.inputs[1].default_value=(.592,2.238,1.02)
        surface.inputs['Roughness'].default_value=.189
    elif style=='tile':
        # P36–39. Pale seams and slanting veins in grey porcelain,
        # much softer than the strongly figured stone of the lobby.
        rot=new('ShaderNodeVectorRotate');rot.rotation_type='AXIS_ANGLE';rot.location=(-1336,120)
        rot.inputs['Axis'].default_value=(.7071,-.7071,0.)
        rot.inputs['Angle'].default_value=.784
        nt.links.new(pos.outputs['Position'],rot.inputs['Vector'])
        nt.links.new(rot.outputs['Vector'],mul.inputs[0])
        mul.inputs[1].default_value=(.892,.843,3.425)
        surface.inputs['Roughness'].default_value=.247
    if style in ['drape','slat']:
        gen=new('ShaderNodeTexWave')
        gen.bands_direction='DIAGONAL' if style=='drape' else 'Y'
        gen.inputs['Scale'].default_value=1.436 if style=='slat' else 1.09
        gen.inputs['Distortion'].default_value=.155 if style=='drape' else 0
    else:
        gen=new('ShaderNodeTexNoise')
        gen.inputs['Scale'].default_value=1.21
        gen.inputs['Detail'].default_value=4.4
        gen.inputs['Roughness'].default_value=.707
    gen.location=(-640,12)
    nt.links.new(mul.outputs['Vector'],gen.inputs['Vector'])
    base=rgb(hexcol)
    ramp=new('ShaderNodeValToRGB');ramp.location=(-413,155)
    nt.links.new(gen.outputs['Fac'],ramp.inputs['Fac'])
    lo,hi={'skin':(.96,1.035),'walkway':(.72,1.2),'drape':(.527,1.076),'wood':(.474,1.371),
           'leaf':(.5,1.51),'floor':(.495,1.171),'stone':(.397,1.42),'tile':(.754,1.23)}.get(style,(.61,1.29))
    ramp.color_ramp.elements[0].color=(*[min(1.,v*lo) for v in base],1.)
    ramp.color_ramp.elements[1].color=(*[min(1.,v*hi) for v in base],1.)
    if style=='stone':
        v=ramp.color_ramp.elements.new(.489)
        v.color=(*[f*.746 for f in base],1.)
        v=ramp.color_ramp.elements.new(.517)
        v.color=(*[min(1,f*1.96) for f in base],1.)
        v=ramp.color_ramp.elements.new(.534)
        v.color=(*[f*.838 for f in base],1.)
    color=ramp.outputs[0]
    if style=='tile' and max(base)<.67:
        for p,gain in [(.468,.942),(.504,1.154),(.523,.994)]:
            edge=ramp.color_ramp.elements.new(p)
            edge.color=(*[min(1.,f*gain) for f in base],1.)
        # Use the same world-space tile sizes as the WebGL material.
        # Mask the axis normal to the surface so the wall never darkens
        # when it happens to be placed at an exact multiple of a tile.
        def math_node(op,source,other,x,y):
            node=new('ShaderNodeMath');node.location=(x,y);node.operation=op
            nt.links.new(source,node.inputs[0])
            if isinstance(other,float):node.inputs[1].default_value=other
            else:nt.links.new(other,node.inputs[1])
            return node.outputs[0]
        xyz=new('ShaderNodeSeparateXYZ');xyz.location=(-1750,-460)
        nt.links.new(pos.outputs['Position'],xyz.inputs[0])
        normal=new('ShaderNodeSeparateXYZ');normal.location=(-1750,-780)
        nt.links.new(pos.outputs['Normal'],normal.inputs[0])
        gaps=[]
        for i,dim in enumerate((.62,.62,.60)):
            at=-470-i*340
            units=math_node('DIVIDE',xyz.outputs[i],dim,-1540,at)
            seam=math_node('PINGPONG',units,.5,-1330,at)
            facing=math_node('ABSOLUTE',normal.outputs[i],0.,-1330,at-155)
            gaps.append(math_node('ADD',seam,facing,-1130,at))
        shortest=math_node('MINIMUM',gaps[0],gaps[1],-935,-492)
        gap=math_node('MINIMUM',shortest,gaps[2],-727,-687)
        mask=new('ShaderNodeMapRange');mask.location=(-530,-543)
        mask.inputs['From Min'].default_value=.0013;mask.inputs['From Max'].default_value=.0041
        mask.clamp=True
        nt.links.new(gap,mask.inputs['Value'])
        shade=new('ShaderNodeMixRGB');shade.location=(-167,116)
        shade.inputs[1].default_value=(*[f*.53 for f in base],1.)
        nt.links.new(mask.outputs[0],shade.inputs[0]);nt.links.new(color,shade.inputs[2])
        color=shade.outputs[0]
    nt.links.new(color,surface.inputs['Base Color'])
    bump=new('ShaderNodeBump');bump.location=(-326,-164)
    bump.inputs['Strength'].default_value=.113 if style!='drape' else .427
    bump.inputs['Distance'].default_value={'stone':.0025,'drape':.067,'tile':.0011}.get(style,.012)
    nt.links.new(gen.outputs['Fac'],bump.inputs['Height']);nt.links.new(bump.outputs[0],surface.inputs['Normal'])
def camera(name,eye,target,focal):
    cam=bpy.data.cameras.new(name);cam.lens=focal;cam.clip_start=.049;cam.clip_end=510.
    obj=place(views,cam,name,*eye)
    obj.rotation_euler=(Vector(target)-Vector(eye)).to_track_quat('-Z','Y').to_euler()
    return obj
for i,(title,eye,target,focal) in enumerate([
 ('01 · 正门外观',(3.7,-36.223,5.221),(0,2,7.265),21),
 ('02 · 入馆右侧',(4.618,3.284,2.522),(3.009,11.078,2.336),18.5),
 ('03 · 楼梯回看左翼',(-4.219,9.265,2.545),(-20.88,7.149,2.101),18),
 ('04 · 下楼看流通台',(-.36,15.62,3.482),(.02,5.6,1.509),21),
 ('05 · 隔间前的拼桌',(22.879,7.963,2.53),(30.1,7.662,2.014),20),
 ('06 · 密集书库',(22.943,12.54,2.531),(23.226,20.133,2.055),18),
 ('07 · 临院小径',(9.884,27.853,1.784),(18.916,24.667,1.973),16.8),
 ('08 · 二层中厅',(0,12.667,6.873),(0,1.416,5.943),18),
 ('09 · 二层中厅右转 · A区',(-8.592,4.487,6.687),(-23.225,4.635,5.58),20.5),
 ('10 · 二楼书库',(21.769,12.143,6.809),(23.91,25.122,6.093),17.4),
 ('11 · 临院廊转角',(-19.511,32.125,6.688),(-19.447,40.189,6.467),18),
 ('12 · 俯瞰花园',(19.583,31.945,11.031),(-5,26.426,3.6),19),
 ('13 · 楼梯平台',(-4.411,21.277,4.622),(-3.426,11.847,6.56),19),
 ('14 · 卫生间与台盆',(29.526,41.537,2.532),(26.755,40.743,2.083),19),
 ('15 · 中庭鸟瞰',(-46,73,47),(2,19,6),38),
 ('16 · 一层入口右转 · B区方桌',(7.127,7.917,2.573),(21.546,7.075,1.319),20),
 ('17 · 一层展墙与方桌',(8.235,7.047,2.548),(12.839,5.388,1.879),19),
 ('18 · 隔间内侧的贴墙桌',(29.401,7.647,2.555),(30.775,8.464,1.658),16.85),
 ('19 · 左侧报刊休息区',(-7.788,2.591,2.569),(-22.547,1.166,1.189),20),
 ('20 · 右侧展书桌和窗边座位',(7.713,2.568,2.561),(23.385,1.283,1.348),20),
 ('21 · 回看靠窗休息区',(24.707,2.611,2.537),(13.917,1.088,1.41),18),
 ('22 · 二层中厅左转 · B区',(8.883,4.531,6.673),(22.724,4.58,5.324),20.5),
 ('23 · A区回看门和窗角隔间',(-13.153,4.49,6.613),(-7.492,4.236,6.175),19),
 ('24 · 书架转角的临窗桌',(25.655,2.67,6.691),(28.714,-5.565,5.873),19),
 ('25 · 从后巷看双扇铁门',(28.116,47.032,1.78),(32.75,46.91,1.38),29),
 ('26 · 外墙转角与铁门',(36.424,46.301,1.615),(32.75,46.84,1.265),26)]):
    obj=camera(title,eye,target,focal)
    if i==15:scene.camera=obj
def light(name,xyz,energy,w,b,temp):
    source=bpy.data.lights.new(name,'AREA')
    source.shape='RECTANGLE';source.size=w;source.size_y=b
    source.energy=energy;source.color=temp
    return place(lights,source,name,*xyz)
for n in range(4):
    z=.954+n*4.14
    if n<2:
        for x in [-27,-18,-9,0,9,18,27]:
            light('阅览区面光',(x,6.795,z+3.391),351,7.12,8.16,(1,.97,.904))
            if n==0 and abs(x)>7:
                light('临窗休息区面光',(x*.855,1.596,z+3.364),123,5.9,2.872,(1,.967,.925))
            if n==1 and abs(x)>25:light('窗边区面光',(x,-3.815,z+3.411),281,7.99,8.771,(.94,.968,1))
    light('楼梯间面光',(0,12.412,z+3.53),123,7.9,1.9,(1,.98,.959))
    if n<3:light('平台面光',(0,20.557,z+3.85),87,7.9,1.5,(1,.971,.912))
    for s in sides:
        for i in range(4):
            if n<2:light('书库面光',(26.322*s,14.926+i*6.14,z+3.411),242,9.31,6.26,(1,.988,.945))
            light('回廊面光',(19.812*s,15.774+i*7.211,z+3.542),56,1.721,6.95,(.943,.989,1))
        if n<2:light('卫生间面光',(29.35*s,39.77,z+2.61),115,3.29,3.45,(.974,.991,1))
        light('窗端面光',(25.093*s,43.616,z+3.412),93,9.651,1.703,(.981,.989,1))
daylight=bpy.data.lights.new('庭院日光','SUN');daylight.energy=2.44;daylight.angle=.145
sun=place(views,daylight,'庭院日光',0,0,50)
sun.rotation_euler=(.37,-.42,-.64)
scene.world=bpy.data.worlds.new('蓝灰天空')
scene.world.use_nodes=True
bg=scene.world.node_tree.nodes.get('Background')
bg.inputs['Color'].default_value=(.61,.738,.928,1);bg.inputs['Strength'].default_value=.674
scene.render.engine='CYCLES';scene.cycles.samples=32;scene.cycles.use_denoising=True
scene.cycles.max_bounces=5;scene.cycles.transparent_max_bounces=11
scene.render.resolution_x=1600;scene.render.resolution_y=900;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.filepath='//library-view.png'
scene.view_settings.view_transform='AgX'
scene.view_settings.exposure=.62
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active
            space.shading.type='SOLID';space.shading.color_type='MATERIAL'
            space.shading.show_cavity=True;space.shading.cavity_type='WORLD'
            space.clip_start=.034
            space.overlay.show_extras=False
            space.region_3d.view_distance=55.
            space.region_3d.view_location=(0,18,5)
            space.region_3d.view_perspective='CAMERA'
notes=bpy.data.texts.new('阅读说明')
notes.write('沙河图书馆 · 同源可编辑场景\n正对图书馆时 X 向右，Y 向花园，Z 向上，单位为米。\n'
    '按楼层和区域组织。桌椅和设备链接同一网格，修改单件前可按需要将其单用户化。\n'
    '01 为建筑外围和内花园，02 至 05 分别为一至四楼，06 有预设镜头。\n'
    '镜头 16 至 21 记录一楼方桌、过道、隔间和两侧临窗休息区。二楼从中厅右转看 09，左转看 22。\n'
    '镜头 23 回看窗角小隔间。镜头 24 位于浅色桌椅区。\n'
    '镜头 25 和 26 从内外看同一道双扇铁门。切换材质预览或渲染视图可查看冲孔钢板。馆外施工便道和车辆由网页场景单独绘制。\n'
    '桌数、尺寸和未完整拍到的细部为画面估计。左翼一楼书库参照对侧，楼上未拍房间仅保留界面。\n'
    '从正门入馆。中央为锁闭玻璃，顺两翼走廊至中段可进入花园。停车场方向不通行。\n'
    '本工程保留静态构件和机位。闸门感应、门帘摆动、人物操作和楼层图在网页内运行。\n')
target=Path(args[1]).resolve()
bpy.ops.wm.save_as_mainfile(filepath=str(target),compress=True,relative_remap=False)
print('Saved',target,len(bpy.data.materials),'materials',len(maps),'packed page(s)',round(time.monotonic()-stamp,1),'s')
