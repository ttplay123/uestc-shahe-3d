"""Shahe east plaza. Stone courses, a pierced wall, cut lettering and bollards.
Run through streetscape.py. Axes are metres, with +z towards the viewer.
"""
import math
import random
from pathlib import Path
import bpy


def clipped(poly, a, b, c):
    """Clip a convex tile to a half plane a*x+b*y <= c."""
    if not poly:
        return []
    q = []
    u, v = poly[-1]
    s = a*u+b*v-c
    for x, y in poly:
        e = a*x+b*y-c
        if (s < -1e-9 and e > 1e-9) or (s > 1e-9 and e < -1e-9):
            t = s/(s-e)
            q.append((u+t*(x-u), v+t*(y-v)))
        if e <= 1e-9:
            q.append((x, y))
        u,v,s = x,y,e
    return q


def stone_wall(k):
    patch=k.patch
    rng=random.Random(319)
    palette=['c0bfb9','c9cac5','b2b5b3','c8c7c0','babcbd','d0d0c8','bfc1c0','cccdca']
    def leaf(profile, z, az, half, rows, opening=False):
        ca,sa=math.cos(az),math.sin(az)
        def at(p,d):
            x,y=p
            return (x*ca+d*sa,y,z+d*ca-x*sa)
        def skin(poly,d,col,face):
            patch([at(p,d) for p in poly],col,(sa*face,0,ca*face))
        def sides(A,B,tint):
            for j in range(len(A)):
                patch([A[j-1],A[j],B[j],B[j-1]],tint)
        # Extruded edge slabs, thin silver coping and a deep reveal in
        # the round opening. The viewer can see through it from either side.
        for j in range(4):
            a,b=profile[j-1],profile[j]
            patch([at(a,-half),at(b,-half),at(b,half),at(a,half)],
                  'a8a99e' if j!=3 else 'e0dfd4')
        a,b=profile[3],profile[2]
        top=[a,b,(b[0],b[1]+.047),(a[0],a[1]+.047)]
        k.loft([[at(p,d) for p in top] for d in (-half-.067,half+.067)],'d4d3cb')
        if opening:
            L,R,D,T=-2.67,-1.33,3.758,4.81
            hole=[(-2.02+.337*math.cos(i*math.tau/32),4.298+.337*math.sin(i*math.tau/32)) for i in range(32)]
            def aperture(r,d):
                return [at((-2.02+(x+2.02)*r,4.298+(y-4.298)*r),d) for x,y in hole]
            sides(aperture(1,-half),aperture(1,half),'666a6a')
        for face in [1,-1]:
            core=half*face
            # Leave a physical hole in the recessed joint plane too.
            if opening:
                for region in [[(1,0,L)],[(-1,0,-R)],[(-1,0,-L),(1,0,R),(0,1,D)],
                               [(-1,0,-L),(1,0,R),(0,-1,-T)]]:
                    p=profile
                    for cond in region:
                        p=clipped(p,*cond)
                    if len(p)>2:
                        skin(p,core,'666969',face)
            else:
                skin(profile,core,'6c7070',face)
            for j,(lo,hi) in enumerate(zip(rows,rows[1:])):
                course=clipped(clipped(profile,0,1,hi-.012),0,-1,-lo-.014)
                if len(course)<3:
                    continue
                if opening and lo==D:
                    bounds=[-6,L,R,-.14,1.21,2.48,6]
                else:
                    bounds=[-6]+[n*1.39+.6*(j%2)+rng.uniform(-.22,.18) for n in range(-3,4)]+[6]
                for l,r in zip(bounds,bounds[1:]):
                    stone=clipped(clipped(course,1,0,r-.013),-1,0,-l-.013)
                    if len(stone)<3:
                        continue
                    area=abs(sum(x*stone[m-1][1]-y*stone[m-1][0] for m,(x,y) in enumerate(stone)))*.5
                    if area<.02:
                        continue
                    color=rng.choice(palette)
                    deep=core+face*rng.uniform(.031,.067)
                    if opening and lo==D and l==L:
                        # Convex ring with paired sides. The square's corners
                        # coincide with the diagonal samples of the reveal.
                        outline=[]
                        for i in range(32):
                            a=i*math.tau/32
                            u,v=math.cos(a),math.sin(a)
                            f=max(abs(u),abs(v))
                            outline.append(((L+R)*.5+u/f*((R-L)*.5-.013),
                                            (D+T)*.5+v/f*((T-D)*.5-.015)))
                        outer=[at(p,deep) for p in outline]
                        sides([at(p,core) for p in outline],outer,'818484')
                        sides(outer,aperture(1.036,deep),color)
                        sides(aperture(1.036,deep),aperture(1,core),'898988')
                        continue
                    # A shallower back course and slightly chipped bevels on
                    # the exposed face. Gaps are actual recessed stone joints.
                    U=sum(x for x,y in stone)/len(stone)
                    V=sum(y for x,y in stone)/len(stone)
                    inset=[(x+(U-x)*rng.uniform(.042,.071),y+(V-y)*rng.uniform(.078,.119)) for x,y in stone]
                    outer=[at(p,deep) for p in inset]
                    sides([at(p,core) for p in stone],outer,'939591')
                    skin(inset,deep,color,face)
    k.begin('memorial')
    # The highest blade bears the aperture; two lower blades overlap
    # in depth, one projecting to the viewer's right.
    leaf([(-4.18,.79),(-.47,.79),(-.1,2.69),(-5.13,4.05)],-1.19,.092,.266,
         [.78,1.39,2.02,2.66,3.31,3.88,4.25])
    leaf([(-2.09,.79),(2.42,.79),(2.75,3.62),(-3.24,5.681)],-.17,-.044,.333,
         [.78,1.379,2.001,2.59,3.181,3.758,4.81,5.335,5.85],True)
    leaf([(.76,.79),(4.16,.79),(4.64,3.155),(.93,2.373)],.731,.015,.282,
         [.78,1.325,1.876,2.407,2.967,3.28])
    # Faceted black granite base follows the footprint of the leaves.
    plan=[(-4.55,-1.49),(-4.1,-1.81),(1.33,-1.81),(2.15,-1.18),(4.17,-.95),
          (4.61,.58),(4.36,1.419),(.417,1.419),(-.26,.613),(-2.72,.5),(-3.15,-.069),(-4.43,-.084)]
    def outline(t,y):
        return [(x*t,y,z*t) for x,z in plan]
    for j in range(len(plan)):
        a,b=plan[j-1],plan[j]
        n=max(1,round(math.dist(a,b)/1.33))
        def panel(t,s,h):
            return ((a[0]+t*(b[0]-a[0]))*s,h,(a[1]+t*(b[1]-a[1]))*s)
        for i in range(n):
            l=i/n;r=(i+1)/n
            k.patch([panel(l,.959,.037),panel(r,.959,.037),panel(r,1,.794),panel(l,1,.794)],
                    ['27282b','23272b','2d3135','292e34'][(i+j)%4])
            if n>1 and i:
                k.patch([panel(l-.003,.96,.041),panel(l+.003,.96,.041),
                         panel(l+.003,1.003,.789),panel(l-.003,1.003,.789)],'4c5151')
    k.loft([outline(.956,.018),outline(.961,.074)],'1b2024')
    k.loft([outline(1.006,.769),outline(1.009,.811),outline(1.003,.84)],'1f252b')
    k.finish(-7,-9)


def lettering(k):
    # Convert only these eight glyph outlines to solid low-poly letters.
    # The system font is neither copied nor distributed with the site.
    from os import environ
    fonts=Path(environ.get('WINDIR','C:/Windows'))/'Fonts'
    path=Path(environ.get('SHAHE_CHINESE_FONT',str(fonts/'msyhbd.ttc')))
    font=bpy.data.fonts.load(str(path))
    k.begin('motto')
    k.block(0,.085,2.808,7.93,.17,.432,'232328',.026)
    k.block(0,.18,2.808,7.965,.047,.46,'413d3d',.023)
    for idx,ch in enumerate('爱国力行奋斗逐梦'):
        curve=bpy.data.curves.new('Character','FONT')
        curve.font=font
        curve.body=ch
        curve.align_x='CENTER';curve.align_y='CENTER'
        curve.size=1;curve.extrude=.086;curve.resolution_u=2
        letter=bpy.data.objects.new('Letter',curve)
        bpy.context.scene.collection.objects.link(letter)
        bpy.context.view_layer.update()
        source=letter.to_mesh()
        points=[v.co[:] for v in source.vertices]
        assert len(points)>24,'No Chinese glyph '+ch
        x0,x1=min(p[0] for p in points),max(p[0] for p in points)
        y0,y1=min(p[1] for p in points),max(p[1] for p in points)
        def at(point):
            x,y,z=point
            a=(x-x0)/(x1-x0);b=(y-y0)/(y1-y0)
            return ((idx-3.5)*.89+(-.223 if idx<4 else .223)+(a-.5)*.83+(b-.5)*.12,
                    .197+.821*b,2.806+z)
        for face in source.polygons:
            if face.area<1e-8:
                continue
            col='ce2232' if face.normal.z>.8 else 'ac1b24' if face.normal.z<-.8 else '861926'
            k.patch([at(points[i]) for i in face.vertices],col)
        letter.to_mesh_clear()
        bpy.data.objects.remove(letter,do_unlink=True)
        bpy.data.curves.remove(curve)
    bpy.data.fonts.remove(font)
    k.finish(6,-9)


def bollard(k):
    # Granite ball on a lathe-cut socket. Axis is vertical for all sizes.
    k.begin('granitePost')
    N=16
    def ring(y,r):
        return [(r*math.cos(j*math.tau/N),y,r*math.sin(j*math.tau/N)) for j in range(N)]
    section=[(-.062,.248),(.013,.248),(.032,.257),(.048,.251),(.062,.232),(.104,.226),(.127,.249),(.142,.239)]
    colors=['5f5c56','77776f','979186','aaa59b','746f66','a49d90','b7b4a7']
    for a,b,c in zip(section,section[1:],colors):
        k.loft([ring(*a),ring(*b)],c,caps=False)
    k.patch(ring(*section[-1]),'878279',(0,1,0))
    for j in range(10):
        t0=-1.09+(math.pi/2+1.09)*j/10
        t1=-1.09+(math.pi/2+1.09)*(j+1)/10
        def circle(t):
            return ring(.391+.30*math.sin(t),.30*math.cos(t))
        col=['787469','959080','a49f92','aba79b','b1ac9f','b2ada2','b7b3aa','b8b3ab','bbb7ac','bdb9af'][j]
        if j<9:
            k.loft([circle(t0),circle(t1)],col,caps=False)
        else:
            top=circle(t0)
            for i in range(N):
                k.patch([top[i-1],top[i],(0,.691,0)],col,(0,1,0))
    k.finish(-15)


def understory(k):
    k.begin('sedgeLow')
    # Arc-shaped leaves around street trees, plus fallen ochre leaves;
    # no solid green slab over the mulch.
    for i in range(11):
        a=i*2.39996
        n=(i%7)/6
        l=.08+.106*n
        h=.088+.098*((i*3)%11)/10
        def pt(d,s):
            t=a+.18*d
            x=.018+d*l
            y=.004+h*math.sin(d*2.64)
            w=(1-d*.74)*.019*s
            return x*math.cos(t)-w*math.sin(t),y,x*math.sin(t)+w*math.cos(t)
        c=['42602e','738e43','526733','668042','798d47'][i%5]
        k.patch([pt(0,1),pt(0,-1),pt(.56,-1),pt(.56,1)],c)
        k.patch([pt(.56,1),pt(.56,-1),pt(1.,0)],c)
    for i in range(3):
        a=i*2.475+.481
        x,z=math.sin(a)*.194,math.cos(a)*.194
        def pt(s,t,y):
            return x+t*math.sin(a)-s*math.cos(a),y,z+t*math.cos(a)+s*math.sin(a)
        for k0 in (-1,1):
            k.patch([pt(0,-.058,.021),pt(.029*k0,.006,.014),pt(0,.088,.026)],
                    '957348' if k0==1 else '83603d')
    k.finish(-16)


def build(k):
    stone_wall(k)
    lettering(k)
    bollard(k)
    understory(k)
