"""Draw the teaching area's tiny artwork into a single atlas. Uses Pillow
and local Chinese fonts when RE-BUILDING the artwork. Normal builds reuse the
WebP. No phone frames, scanned codes, photographs or font data are shipped.
"""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from math import sin,cos,pi
import json,os,random
out=Path(__file__).resolve().parents[1]/'src/art'
fonts=Path(os.environ.get('WINDIR','C:/Windows'))/'Fonts'
K=2
ink='#272d39';pale='#edece7';burg='#8f3033';blue='#1b467b';deep='#202838';seagreen='#176759'
pieces={}
def card(name,w,h,tone):
 global image,d,W,H
 W,H=w,h
 image=Image.new('RGBA',(K*w,K*h),tone)
 d=ImageDraw.Draw(image)
 pieces[name]=image
def xy(v):return tuple(round(i*K) for i in v)
def line(p,c=ink,w=1):
 d.line([xy(t) for t in p],c,round(w*K),joint='curve')
def rect(x,y,w,h,c):
 d.rectangle(xy((x,y,x+w,y+h)),fill=c)
def poly(p,c):
 d.polygon([xy(t) for t in p],c)
def ring(x,y,r,c,n=0):
 d.ellipse(xy((x-r,y-r,x+r,y+r)),fill=c if not n else None,outline=c,width=max(1,round(n*K)))
def label(t,x,y,size,c=ink,font='msyhbd.ttc',maxw=None):
 f=ImageFont.truetype(str(fonts/font),round(size*K))
 l,t0,r,b=f.getbbox(t,anchor='lt')
 w=r-l
 if w>K*(maxw or W*.94):return label(t,x,y,size*K*(maxw or W*.94)/w*.99,c,font,maxw)
 xy0=xy((x-w/(2*K)-l/K,y-(b-t0)/(2*K)))
 d.text(xy0,t,c,font=f,anchor='lt')
def lines(y,n=5,x=.09,w=.82):
 for j in range(n):
  for i in range(4):
   rect(W*(x+w*.251*i),y+j*H*.054,W*w*(.181+.042*cos(i*18+j)),1.8,'#919397')
def school(x,y,w,h,color,accent):
 def b(X,Y,B,A,c=color):rect(x+X*w,y+Y*h,B*w,A*h,c)
 for s in [-1,1]:
  X=.22+(s+1)*.284
  b(X-.199,.268,.181,.602)
  b(X+.009,.351,.164,.496)
  for i in range(7):
   for j in range(3):
    b(X-.178+i*.05,.409+j*.135,.019,.077,accent)
 b(.368,.154,.264,.707)
 for i in range(8):
  for j in range(3):b(.381+.031*i,.209+.14*j,.016,.103,accent)
 b(.347,.601,.306,.075)
 for i in range(7):b(.386+.036*i,.69,.019,.151,accent)
 b(.347,.853,.314,.047)
 b(.008,.906,.984,.023)
def pine(x,y,h,c,th=.06):
 line([(x+.06*h,y),(x-.008*h,y-.69*h),(x,y-h)],c,max(.53,h*th))
 for j in range(7):
  a=y-h*(.272+j*.094);w=h*(.31-.037*j)
  poly([(x-w,a),(x,a-h*.214),(x+w,a-h*.026),(x+.11*w,a-h*.018),(x-w*.32,a-h*.032)],c)
def hills(w,h,offset=0,blues=False):
 for i in range(4):
  c=(['#a1b2c8','#8499b5','#536f93','#2d496e'] if blues else ['#c2cbcd','#adbeb9','#7e9f97','#577776'])[i]
  k=(offset+i)*2.4
  path=[]
  for x in range(0,w+3,2):
   t=x/w*pi*2
   v=.536+.089*i+.132*sin(2*t+k)+.047*sin(t*4+k*8)+.033*cos(t*7-k)+.022*sin(17*t+i)+.018*cos(26*t)+.007*sin(t*57)
   path.append((x,v*h))
  poly(path+[(w,h),(0,h)],c)
def medal(x,y,r,c,bg):
 ring(x,y,r,c);ring(x,y,.91*r,bg);ring(x,y,.86*r,c,.05*r);ring(x,y,.66*r,c,.03*r)
 for i in range(-2,3):
  rect(x+r*(i*.18-.049),y-r*.177,r*.096,r*.434,c)
 rect(x-r*.54,y-.262*r,1.08*r,r*.063,c)
 rect(x-r*.554,y+.272*r,1.108*r,r*.057,c)
 label('1956',x,y+.482*r,.189*r,c,'arialbd.ttf')
def tcard(k,t,col=ink,bg=pale,w=133,h=51,ft='msyhbd.ttc'):
 card(k,w,h,bg);label(t,w*.5,h*.49,h*.51,col,ft)
for k,t in [('silent','请勿吸烟'),('stripe','电 子 科 技 大 学'),('step','小 心 台 阶'),('office','办公室'),('utility','设备间'),('way','←    安全出口    ←'),('exit','安全出口   EXIT'),('hall','学术交流中心'),('center','电 子 科 技 大 学    ·    学 术 交 流 中 心')]:
 w={'stripe':284,'center':512,'step':173,'way':171,'exit':158,'hall':154}.get(k,118)
 bg=dict(silent=burg,stripe='#354989',step='#f4cf59',way=seagreen,exit=seagreen,hall=burg).get(k,deep)
 tcard(k,t,ink if k=='step' else 'white',bg,w,44 if k!='stripe' else 34)
card('seal',134,134,(0,0,0,0))
medal(67,67,63,'#957137','#e5d7a7')
card('crest',86,86,deep);medal(43,43,39,'#ab5855',deep)
card('trash',64,56,deep);label('♻',32,27,32,pale,'seguisym.ttf')
card('wet',101,88,'#e5be40')
line([(48,6),(16,56),(83,56),(48,6)],ink,3)
label('!',49,39,29);label('小心地滑',51,71,17)
card('one',91,138,deep);label('1F',45,45,64,pale,'arial.ttf')
rect(0,96,91,42,pale);label('主 楼',46,115,17)
card('floorplan',301,174,deep)
label('主 楼 一 层 平 面 图',151,22,18,pale)
for x in [14,249]:
 rect(x,49,39,93,'#88919c');rect(x+2,51,35,89,deep)
 for y in range(62,138,11):rect(x,y,39,.91,'#9c9fa4')
rect(50,90,204,44,'#9297a5');rect(51,91,202,42,deep)
for i in range(19):rect(51+i*11.2,90,1.1,41,'#8195a1')
rect(28,109,239,6,'#bac3ca');rect(131,85,42,59,'#d1b78b')
ring(153,116,5,burg);label('1F',240,57,18,pale)
card('fire',119,147,burg)
for y,t in [(33,'消 火 栓'),(110,'119')]:label(t,60,y,22,pale)
ring(60,70,21,pale,2);ring(60,70,13,pale,2)
card('lift',42,131,deep);label('▲',21,21,17,pale,'seguisym.ttf');label('1',21,49,24,'white')
ring(21,99,13,pale,2);ring(21,99,7,'#32c4a9')
for i,t in enumerate(['电子科技大学','沙河校区','主     楼']):
 card('plaque'+str(i),142,65,'#baa16e')
 label(t,71,29,19,ink,'simsun.ttc');label('U E S T C',71,48,9,ink,'arial.ttf')
for j,t in enumerate(['春风送暖百花开','万象更新迎新岁']):
 card('couplet'+str(j),39,326,'#ac2922')
 for i,c in enumerate(t):label(c,19,23+i*46,32,'#edbe67','simkai.ttf')
card('spring',84,84,(0,0,0,0));poly([(42,1),(83,42),(42,83),(1,42)],'#a92029');label('福',42,42,45,'#ecbd6b','simkai.ttf')
card('allianceWall',468,211,(0,0,0,0))
label('Alliance Française',234,71,47,deep,'georgiab.ttf')
label('Chengdu',235,128,33,deep,'georgiai.ttf')
card('af',322,182,'#e2e0dc')
label('af',46,71,74,'#812635','georgiai.ttf')
label('Alliance Française',197,63,23,ink,'georgia.ttf')
label('成都法语联盟',193,94,19,ink);rect(0,136,322,46,deep)
label('A L L I A N C E     F R A N Ç A I S E',161,158,13,pale,'arialbd.ttf')
card('code',50,50,pale)
medal(25,25,22,burg,pale)
for j in range(2):
 card('terminal'+str(j),178,74,'#d1d9f7')
 rect(1,0,178,14,blue);label('电子科技大学',90,34,16,blue)
 label('自 助 服 务',90,58,12,blue)
for i,t in enumerate(['公共教学','第二教学楼','智慧教室']):
 card('class'+str(i),144,85,'#817ccc');rect(0,0,144,17,blue);rect(98,21,39,56,'#b7bdf6')
 label('电子科技大学',51,9,12,pale);label(t,49,37,14,pale);label('课程信息',48,56,11,pale)
card('exchange',195,91,'#cdb47c');medal(97,52,31,blue,pale);label('学 术 交 流 中 心',97,11,13,ink)
card('wc',170,57,blue);label('卫生间   WC',85,28,25,pale)
for j in range(5):
 card('picture'+str(j),183,209,'#f8f3e9')
 ring(115,77,26,['#d7a068','#ba7245','#bd5d52'][j%3])
 hills(183,209,j)
 for i in range(5):pine(25+i*13,201,32+(i*j*5)%36,'#31464c')
 label(['求实','求真','大气','大为','成电'][j],37,36,22,ink,'simkai.ttf')
 rect(35,54,9,8,burg)
# Original illustrations for the comic strip gallery on the east corridor.
for j in range(7):
 card('art'+str(j),171,221,'#f7f4ec')
 label(['清 风','同行','守正','一叶知秋','勤学','笃行','书香'][j],85,23,17,ink,'simkai.ttf')
 line([(18,39),(151,39)],ink)
 ring(104,87,29,'#efc575')
 for k in range(3):
  x=48+k*37;y=116+8*sin(j+3*k)
  c=['#638e8d','#c99060','#496c94','#c6a256','#b86556'][(j+k)%5]
  line([(x-12,y+46),(x-5,y+21),(x+6,y+21),(x+12,y+46)],ink,3)
  rect(x-12,y-2,23,32,c);ring(x,y-18,14,ink);ring(x,y-14,12,'#f1cda4')
  line([(x-13,y-17),(x-6,y-23),(x+13,y-18)],ink,5)
  line([(x-12,y+6),(x-18,y+16),(x,y+12),(x+16,y+18),(x+12,y+5)],ink,2)
  poly([(x-12,y+4),(x,y+8),(x+12,y+4),(x+10,y+19),(x-9,y+18)],'#eef0e8')
  for t in [-1,1]:ring(x+4*t,y-14,1.3,ink)
  rect(x-5,y-6,9,1,burg)
 line([(13,174),(158,173)],ink)
 label('成 电 · 校 园',85,194,12,ink)
for j in range(4):
 card('history'+str(j),223,198,['#babaaa','#bdaf5e','#c7ccbf','#a6b4b7'][j])
 rect(12,11,199,73,'#d5ddda');school(14,13,195,67,'#747978','#dbe0d8')
 label(['1956','1988','成电','沙河'][j],61,116,32,ink,'georgia.ttf' if j<2 else 'simkai.ttf')
 lines(144,4)
for j in range(3):
 card('exhibit'+str(j),340,215,['#a4b8b9','#d1ad86','#b2c6b4'][j])
 hills(340,215,j);school(32,93,274,107,'#eeeadc','#747979')
 label(['成都电讯工程学院','电子科技大学','沙河校区'][j],170,41,23,ink,'simkai.ttf')
 label('U E S T C',170,69,12,ink,'arial.ttf')
card('policy',128,178,'#2e497a');label('教学楼管理',64,19,16,pale)
lines(44,12)
card('index',209,94,pale);label('楼 层 导 引',104,12,14);lines(32,6)
card('event',153,320,'#9e2027');label('电子科技大学',77,26,19,pale);rect(0,224,153,96,'#293561')
for j in range(3):
 y=52+j*64
 rect(0,y,153,42,'#d1d3d7');school(6,y,139,42,'#473d40',pale)
label('沙 河 校 区',77,246,17,pale)
label('U E S T C',77,277,16,pale,'arial.ttf')
# Continuous underglaze landscape on the tapered 2.87 m porcelain body.
card('vase',504,687,'#efefe8');rng=random.Random(6742)
light='#c4cce0';dark='#203554';navy='#293f62'
for low,hi in [(77,219),(247,637)]:
 for j in range(4):
  wave=[(x,low+(hi-low)*(.18+j*.168+.12*sin(x*pi/126+2.7*j)+.063*cos(x*pi/42+6*j)+.014*sin(x*pi/7))) for x in range(505)]
  tone=['#aebed6','#7089a9','#536584','#314f79'][j]
  poly(wave+[(504,hi),(0,hi)],tone)
  for i in range(190):
   u,v=rng.choice(wave)
   if 13<u<490:
    line([(u,v),(u+rng.uniform(-4,8),v+rng.uniform(2,24))],['#c2d0e1','#384f70'][i%2],rng.uniform(.5,1.3))
 for i in range(41):
  u=rng.randint(13,489);v=rng.uniform(low+(hi-low)*.6,hi)
  pine(u,v,rng.randint(10,55),dark)
 for j in range(3):
  x=66+j*163;y=hi-35-65*(j%2)
  for i in range(4):
   r=27-3*i;rect(x-r*.67,y-13,r*1.34,15,'#d1d7e0')
   for k in [-1,0,1]:rect(x+k*8-2,y-12,4,13,navy)
   poly([(x-r,y-9),(x,y-26),(x+r,y-9)],dark);y-=14
 for i in range(141):
  u=rng.uniform(0,504);v=rng.uniform(hi-53,hi)
  line([(u,v),(u+rng.uniform(3,47),v)],'#a8b8ce',1)
for y in [5,17,63,76,221,228,241,249,630,643,657,678]:
 rect(0,y,504,1.5,navy)
for y in [25,230,644]:
 for j in range(36):ring(j*14+7,y+5,4,navy,1)
for i in range(24):line([(i*21,60),(i*21+11,33),(i*21+21,60)],navy,2)

# Gutters are deliberately generous for oblique text and mip levels.
size=1792
atlas=Image.new('RGBA',(size,size),(0,0,0,0));coords={}
columns=[0]*(size//4)
for name,im in sorted(pieces.items(),key=lambda p:-p[1].height):
 w,h=im.width//K,im.height//K
 n=(w+15)//4
 t,i=min((max(columns[i:i+n]),i) for i in range(len(columns)-n+1))
 x=i*4+6;y=t+6
 columns[i:i+n]=[t+h+12]*n
 assert y+h<size,(name,y+h)
 art=im.resize((w,h),Image.Resampling.LANCZOS)
 atlas.paste(art,(x,y));coords[name]=[x,y,w,h]
 for j in range(1,5):
  atlas.paste(art.crop((0,0,w,1)),(x,y-j))
  atlas.paste(art.crop((0,h-1,w,h)),(x,y+h-1+j))
  atlas.paste(art.crop((0,0,1,h)),(x-j,y))
  atlas.paste(art.crop((w-1,0,w,h)),(x+w-1+j,y))
height=((max(columns)+7)//8)*8
atlas.crop((0,0,size,height)).save(out/'teaching-print.webp',quality=87,method=6)
(out/'teaching-print.json').write_text(json.dumps([size,height,coords],separators=(',',':'))+'\n')
print(len(coords),'plates',size,'x',height)
