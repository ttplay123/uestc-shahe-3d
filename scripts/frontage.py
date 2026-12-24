"""Original profiled frames, sun screens, cooling and service hardware.
A window uses a normalised aperture, with real depths in metres.
All other assemblies, including drainpipe clips, use metres.
"""
from math import sin,cos,pi,tau


def sash(k, n):
    # All profile rings share the same aperture so there are no duplicate
    # front faces between the recessed gasket and painted frame.
    k.begin('sash'+str(n))
    def ring(x,y,d):
        return [(-x,-y,d),(x,-y,d),(x,y,d),(-x,y,d)]
    profiles=[
        (.516,.525,.002),(.516,.525,.149),(.509,.518,.164),
        (.488,.489,.164),(.484,.483,.136),(.484,.483,.108),
        (.477,.476,.106),(.477,.476,.059)]
    colors=['a4aaab','f7f7ef','e3e7e5','b7bcb9','b2bab9','777f80','4d585b']
    for a,b,c in zip(profiles,profiles[1:],colors):
        k.loft([ring(*a),ring(*b)],c,caps=False)
    # Sloping cast-stone sill with a projecting drip edge. Inset underside
    # keeps the shadow line darker, even on low-power/no-shadow devices.
    ledge=[(.002,-.518),(.002,-.564),(.211,-.564),(.239,-.572),
           (.264,-.57),(.264,-.542),(.247,-.529),(.165,-.518)]
    k.loft([[(x,y,d) for d,y in ledge] for x in (-.524,.524)],'c9cbbe')
    k.block(0,-.564,.213,1.014,.011,.022,'7e827e')
    k.block(0,.529,.115,1.042,.023,.221,'e3e3d7')
    k.block(0,.491,.162,.962,.018,.022,'9b9e98')
    def line(x,y,w,h):
        k.block(x,y,.099,w,h,.078,'a3adac')
        k.block(x,y,.141,w*.88,h*.91,.014,'e6ebe7')
    for i in range(1,n):
        x=i/n-.5
        line(x,0,.018 if n!=3 else .024,.961)
    for i in range(n):
        a=-.477 if i==0 else i/n-.5+.009
        b=.477 if i==n-1 else (i+1)/n-.5-.009
        line((a+b)/2,.19,b-a,.026)
    # A sliding section has two offset tracks and one dark lock.
    if n==2:
        k.block(-.018,-.151,.117,.014,.653,.053,'c5cccc')
        k.block(-.044,-.117,.147,.009,.087,.032,'545c5d')
    if n==3:
        for i in (-1,0,1):
            k.block(i/3,-.195,.086,.316,.023,.041,'ced3cf')
    k.finish(2.2*(n-2),-15)


def casement(k):
    # One partially open upper pivoting light for the dormitory rows.
    k.begin('transom')
    def at(x,t,z=0):
        return x,-t,.455*t+z
    k.patch([at(-.5,0),at(.5,0),at(.5,1),at(-.5,1)],'5a7278')
    for s in (-1,1):
        k.patch([at(s*.5,0,.023),at(s*.461,0,.023),at(s*.461,1,.023),at(s*.5,1,.023)],'cdd2d1')
        k.patch([at(s*.5,0,0),at(s*.5,1,0),at(s*.5,1,.026),at(s*.5,0,.026)],'878d8e')
        k.rod(at(.425*s,.73,0),(.425*s,-.56,-.02),.019,'959797',5)
    k.block(0,-1,.455,1,.075,.064,'ccd2d1')
    k.finish(6,-15)


def air_handler(k):
    k.begin('condenser')
    # Enamelled steel enclosure, electrical cover, handles and feet.
    light,metal,dark='d9d9cf','aeb1a9','526366'
    k.block(0,.015,.271,.931,.641,.393,light,.042,'z')
    k.block(0,.349,.268,.954,.039,.427,'e2e3d9',.012)
    k.block(.336,.017,.472,.222,.559,.02,'c6cbc5',.015,'z')
    k.block(.334,.164,.486,.13,.055,.011,'516e7c')
    k.block(.336,-.178,.487,.143,.044,.01,'ecede5')
    k.block(.334,.003,.489,.089,.027,.018,metal)
    k.block(.479,.131,.239,.041,.214,.139,'bcbfb7')
    k.block(-.478,.036,.228,.024,.463,.236,'716f69')
    for i in range(7):
        k.block(-.49,.224-.064*i,.237,.012,.025,.239,'c1c5b9')
    # Axial fan, dark interior, radiating struts and circular guard.
    k.rod((-.119,.013,.461),(-.119,.013,.48),.272,'344043',18)
    def at(t,r,z):
        return -.119+cos(t)*r,.013+sin(t)*r,z
    for i in range(5):
        t=tau*i/5
        k.patch([at(t,.049,.49),at(t+.357,.223,.49),at(t+.94,.244,.49),
                 at(t+1.149,.18,.49),at(t+.477,.049,.49)],'778287')
    k.rod((-.119,.013,.486),(-.119,.013,.517),.054,'9faaaa',10)
    for r in (.091,.132,.174,.216,.26):
        for j in range(16):
            a=tau*j/16;b=tau*(j+1)/16
            k.patch([at(a,r,.507),at(b,r,.507),at(b,r+.008,.507),at(a,r+.008,.507)],metal)
    for i in range(8):
        a=i*tau/8+.121
        k.patch([at(a-.078,.043,.513),at(a+.078,.043,.513),
                 at(a+.017,.268,.513),at(a-.017,.268,.513)],metal)
    for s in (-1,1):
        x=s*.311
        k.block(x,-.333,.262,.066,.054,.463,'777f7d')
        k.block(x,-.489,.039,.057,.312,.065,'7b807a')
        k.rod((x,-.354,.413),(x,-.623,.055),.021,'888d87',5)
    k.rod((.43,-.185,.167),(.585,-.185,.172),.036,metal,6)
    k.rod((.585,-.185,.172),(.614,-.283,-.023),.033,'bab7a3',6)
    k.finish(9,-15)
    # The silhouette survives at a distance without rendering the fan.
    k.begin('unitFar')
    k.block(0,.012,.269,.953,.659,.406,light)
    k.rod((-.119,.013,.467),(-.119,.013,.482),.259,'697478',10)
    k.block(.336,.017,.481,.222,.559,.02,'c6cbc5')
    k.finish(10.5,-15)


def service(k):
    k.begin('rainPipe')
    k.rod((0,0,.115),(0,1,.115),.058,'b0b4aa',8)
    for y in (.051,.577):
        k.rod((0,y-.012,.115),(0,y+.012,.115),.071,'8c9691',8)
        k.block(0,y,.036,.057,.014,.109,'8e9588')
    k.rod((0,.973,.115),(0,.995,.115),.065,'c4c7bb',8)
    k.finish(-2,-15)
    k.begin('drainElbow')
    k.rod((0,.41,.115),(0,.19,.115),.058,'a3ada6',8)
    k.rod((0,.19,.115),(0,.097,.257),.064,'929e97',8)
    k.rod((0,.098,.255),(0,.094,.261),.048,'36433b',8)
    k.finish(-3,-15)
    k.begin('airSlots')
    k.block(0,0,.029,1,.19,.071,'2b3336')
    for h in (-.107,.107):
        k.block(0,h,.048,1.049,.028,.11,'dad8c9')
    for i in range(11):
        x=i*.098-.49
        k.patch([(x-.021,-.093,.109),(x+.008,-.093,.077),(x+.008,.093,.077),(x-.021,.093,.109)],'c9c9bc')
        k.patch([(x-.021,-.093,.109),(x-.036,-.093,.087),(x-.036,.093,.087),(x-.021,.093,.109)],'929486')
    k.finish(-5,-15)
    k.begin('securityGrid')
    # The showroom level is fitted with square-tube guards.
    for i in range(19):
        k.block((i-9)*.054,0,.101,.007,1.015,.023,'777f7d')
    for y in (-.48,-.138,.167,.48):
        k.block(0,y,.121,1,.013,.031,'858b87')
    for s in (-1,1):
        k.block(s*.491,0,.072,.014,1.02,.128,'a3aaa5')
    k.finish(-7,-15)


def entry(k):
    # The same door closer can be mounted left or right. Door height
    # and handle diameter remain in metres even as the leaf width varies.
    k.begin('pull')
    for y in (-.414,.414):
        k.rod((0,y,-.027),(0,y,.045),.042,'5a6669',10)
        k.rod((0,y,.036),(0,y,.119),.018,'bac1bf',8)
        k.rod((0,y,.044),(0,y,.053),.033,'e0e0d8',10)
    k.rod((0,-.456,.109),(0,.456,.109),.022,'cdd1ce',10)
    for y in (-.456,.456):
        k.rod((0,y-.005,.109),(0,y+.005,.109),.0228,'929e9c',10)
    k.finish(2.2,-18)
    k.begin('closer')
    k.block(0,-.036,.028,.266,.074,.067,'a5adab',.011,'z')
    k.block(0,-.048,.064,.184,.036,.007,'818888')
    k.rod((-.081,-.04,.044),(-.081,.012,.044),.021,'5f6769')
    k.rod((-.081,.012,.044),(.069,.015,.116),.009,'949f9e',5)
    k.rod((.069,.015,.116),(.147,.081,.041),.008,'959c97',5)
    k.block(.147,.079,.023,.053,.034,.055,'8c9290')
    k.finish(3.1,-18)
    # Fluted insert and flex seal at the foot of the glazing.
    k.begin('threshold')
    section=[(-.005,.007),(-.005,.032),(.074,.032),(.168,.012),(.168,0),(.016,0)]
    k.loft([[(x,y,z) for z,y in section] for x in (-.5,.5)],'a6a9a3')
    for j in range(3):
        k.block(0,.033,.017+.021*j,.976,.004,.011,'576366')
    k.finish(4.1,-18)


def hood(k):
    # Folded sheet canopy fitted above the windows in the housing courts.
    k.begin('rainHood')
    profile=[(-.015,.049),(.018,.049),(.021,.021),(.617,-.113),(.652,-.108),
             (.664,-.219),(.639,-.224),(.627,-.158),(.004,-.015),(-.015,-.017)]
    k.loft([[(x,y,z) for z,y in profile] for x in (-.5,.5)],'568677')
    k.block(0,-.201,.664,1.013,.035,.025,'416d65')
    for x in (-.436,-.142,.142,.436):
        k.rod((x,.032,.018),(x,-.102,.629),.009,'88aba0',5)
    for s in (-1,1):
        x=s*.461
        k.block(x,-.196,.013,.013,.43,.052,'899995')
        k.rod((x,-.366,.018),(x,-.143,.576),.012,'96a5a0',5)
        k.rod((x,-.04,.014),(x,-.17,.596),.014,'839690',5)
    k.finish(5.5,-18)


def root_collar(k):
    # Flare into the soil within the existing tree well. Top radius
    # matches the lower end of the shaft. Ring heights are real metres,
    # horizontal distances are relative to the individual trunk radius.
    k.begin('treeFoot')
    n=11
    for i,((y,r,swell),(Y,R,S)) in enumerate(zip(
            [(-.12,1.195,.187),(.127,1.095,.119),(.312,.987,.057),(.69,.964,.024)],
            [(.127,1.095,.119),(.312,.987,.057),(.69,.964,.024),(1.265,.947,0)])):
        def at(j,y,r,s):
            a=tau*(j%n)/n
            radius=r+s*(.74*sin(4*a)+.45*cos(5*a))
            return radius*cos(a),y,radius*sin(a)
        for j in range(n):
            colors=['a49d8a','d2cfc5','efeee7','fcfbf6']
            k.patch([at(j,y,r,swell),at(j,Y,R,S),at(j+1,Y,R,S),at(j+1,y,r,swell)],colors[i])
    k.loft([[(r*cos(tau*j/n),y,r*sin(tau*j/n)) for j in range(n)]
            for r,y in [( .947,1.265),(.791,1.267)]],'ecebe6',caps=False)
    k.finish(-10,-18)


def teaching_details(k):
    # Cast screen on the east side of the third teaching hall. Its
    # narrow tongue stops short of the sill, leaving a real U-shaped
    # opening. A one-cell mesh repeats with a thin recessed mortar joint.
    k.begin('breezeBlock')
    def rim(a,b,t,d):
        return [(-a,-b,d),(a,-b,d),(a,t,d),(-a,t,d)]
    skins=[rim(.496,.492,.495,-.114),rim(.496,.492,.495,.118),
           rim(.478,.475,.477,.130),rim(.356,.373,.369,.130),
           rim(.348,.362,.36,.118),rim(.348,.362,.36,-.114)]
    for i,shade in enumerate(['b9bbae','d2d5c9','ebece3','d4d3c4','a4a79f','bdbeb4']):
        k.loft([skins[i],skins[(i+1)%6]],shade,caps=False)
    k.block(0,.099,-.002,.138,.573,.228,'d7d8cf')
    k.block(0,.097,.116,.112,.565,.012,'e5e7da')
    k.finish(6,-18)

    # Pale fixed curtains at the first hall. Both the gathered top and
    # the irregular lower edge are visible in the recess of each bay.
    k.begin('linen')
    n=63
    def point(i,j):
        u=i/n
        v=(0,.128,.73,.943,1)[j]
        a=tau*10*u+.76*sin(29*u)+v*.37*sin(15*u)
        hem=.009*cos(u*15)+.035*sin(u*pi)**8+.012*sin(28*u)
        return (u-.5,.5-v+hem*v**6,.057+(.045+.011*v)*sin(a))
    for i in range(n):
        for j in range(4):
            col=('a1b298','b1c1a7','adbea5','94a38e')[j]
            k.patch([point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j)],col,(0,0,1))
    k.finish(7.5,-18)

    k.begin('louvre')
    k.block(0,0,0,.99,.946,.083,'292d31')
    for i in range(11):
        y=i*.082-.408
        k.patch([(-.479,y+.028,.044),(-.479,y-.032,.084),
                 (.479,y-.032,.084),(.479,y+.028,.044)],'626763',(0,.5,1))
    for j in [-1,1]:
        k.block(0,.486*j,.038,1,.041,.113,'8f938c')
        k.block(.493*j,0,.038,.014,.943,.112,'9c9e99')
    k.finish(9,-18)

    # Cantilever ties connect the drain clips to the wall, including
    # the deep service edge that projects over the residence windows.
    k.begin('pipeTie')
    for y in (.051,.577):
        k.block(0,y,-.245,.051,.012,.514,'929c98')
        k.block(0,y,-.487,.127,.047,.038,'7f8684')
        k.rod((0,y-.017,-.476),(0,y-.006,-.218),.013,'666f69',5)
    k.finish(-4,-15)

    # Sago palm for the low planted ledges, with two alternating whorls
    # of arching fronds and separate folded leaflets along a curved midrib.
    k.begin('cycadFan')
    k.rod((0,-.14,0),(0,.771,0),.147,'544831',9,.911)
    for i in range(8):
        y=.04+.087*i
        k.rod((0,y,0),(0,y+.069,0),.145,'685b40' if i%2 else '5e4d37',9,1.124)
    for i in range(17):
        a=2.39996*i
        top=i%2==0
        length=(.74 if top else .983)*(.96+.09*cos(i*4.4))
        rise=(1.46 if top else 1.061)+.108*cos(2*i)
        fall=.78 if top else 1.17
        def pt(t,w=0,y=0):
            r=t*length
            return (r*cos(a)-w*sin(a),.648+rise*t-fall*t*t+y,r*sin(a)+w*cos(a))
        for j in range(4):
            k.patch([pt(j/4,-.018),pt(j/4,.018),pt((j+1)/4,.017),pt((j+1)/4,-.017)],
                    '63713e' if top else '434e2f',(0,1,0))
        for j in range(11):
            t=.12+.076*j
            size=.135*sin(.373+2.53*t)
            for s in [-1,1]:
                shade=(('36532c','4a652d','425d31') if top else ('324823','294325','3c5726'))[(i+j)%3]
                w=s*size
                A=pt(t,0,.004)
                B=pt(t+.052,0,.015)
                C=pt(t+.145,w*.836,-.037)
                D=pt(t+.078,.48*w,.008)
                k.patch([A,D,C],shade,(0,1,0))
                k.patch([D,B,C],shade if j%4 else '526c2e',(0,1,0))
                k.patch([A,B,D],shade,(0,1,0))
    k.finish(11,-18)


def library_details(k):
    # The clear PVC curtain hangs in a rail rather than a hinged frame.
    # An aluminium edge on each flexible strip catches the window light.
    k.begin('stripRail')
    section=[(-.088,.084),(-.084,.098),(.064,.098),(.081,.086),
             (.081,-.081),(.064,-.097),(.048,-.097),(.048,-.063),
             (.032,-.063),(.032,-.085),(-.088,-.085)]
    k.loft([[(x,y,z) for z,y in section] for x in (-.5,.5)],'adb4b6')
    k.block(0,-.083,-.001,1,.032,.065,'485358')
    for i in range(14):
        x=(i-6.5)/14
        k.block(x,-.111,.006,.057,.032,.026,'757e80')
        for j in (-1,1):
            k.rod((x+j*.017,-.109,.019),(x+j*.017,-.109,.024),.0057,'c0c7c4',6)
    k.finish(13,-18)

    k.begin('stripLip')
    # A strip has a normalised height and a real width of about 320mm.
    def curve(t):
        return .014*sin(t*5)+.033*t**4
    for i in range(5):
        a,b=i/5,(i+1)/5
        for x,col,width in ((-.004,'758685',.007),(.0026,'c9d7ce',.006)):
            k.patch([(x,-a,curve(a)),(x,-b,curve(b)),(x+width,-b,curve(b)+.005),
                     (x+width,-a,curve(a)+.005)],col,(0,0,1))
    k.finish(13.82,-18)
    k.begin('shadeRail')
    k.rod((-.5,.02,.016),(.5,.02,.016),.026,'b8c1bd',9)
    k.block(0,.043,0,.993,.027,.033,'929b94')
    for x in (-.493,.493):
        k.block(x,.021,.018,.014,.058,.058,'777d7b',.009,'x')
    k.finish(14.5,-18)

    # A small row of books by the glazed reading-room windows. Tapered
    # blocks and individual spine labels are kept within the reveal.
    k.begin('books')
    hues=['465568','54635e','aea57b','8b5944','b0b2aa','415569','795749']
    x=-.497
    for i in range(16):
        w=.055+.012*sin(i*3.71)
        h=.253+.029*sin(7.26*i)+.014*sin(.91*i)
        z=.042+.005*cos(3.26*i)
        k.block(x+w*.5,h*.5,0,w-.002,h,2*z,hues[(3*i+i//6)%7])
        k.block(x+w*.5,.055,z+.0004,w*.78,.039,.002,'d5d3c7')
        if i%3==2:
            k.block(x+w*.5,h-.033,z+.0004,w*.91,.012,.002,'b4a674')
        x+=w+.004
    k.finish(16,-18)


def build(k):
    library_details(k)
    teaching_details(k)
    for n in (2,3,4):
        sash(k,n)
    casement(k)
    air_handler(k)
    service(k)
    entry(k)
    hood(k)
    root_collar(k)
