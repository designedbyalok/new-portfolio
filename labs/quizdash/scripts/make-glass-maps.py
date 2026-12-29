"""Draws the three small pictures that bend the background behind glass (web/glass.js). Red moves it sideways, green up and down.
The bend is a ray through a curved rim of window glass (Snell's law). Shape and thickness follow amazing-glass by Ivan Tomac
(MIT, github.com/tomacco/amazing-glass), which was fitted to Apple's own glass."""
import math,struct,zlib,os
H=160; R=H/2; OUT=os.path.join(os.path.dirname(__file__),'../public/glass')
RIM=.421; THICK=1.188; INDEX=1.5   # rim width as a part of the height, thickness of the glass, index of refraction
def png(name,w,f):
    rows=b''.join(b'\0'+bytes(c for x in range(w) for c in f(x,y)) for y in range(H))
    ch=lambda t,d:struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d))
    open(os.path.join(OUT,name),'wb').write(b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',w,H,8,2,0,0,0))+ch(b'IDAT',zlib.compress(rows,9))+ch(b'IEND',b''))
rise=lambda t:(1-(1-t)**4)**.25
def shift(t):
    if t>=1: return 0
    t=max(t,.001); u=min(t+.001,1); a=math.atan((rise(u)-rise(t))/.001*THICK)
    return THICK*math.tan(a-math.asin(math.sin(a)/INDEX))
MOST=shift(0)
def bend(dx,dy):
    r=min(1,math.hypot(dx,dy)); k=shift((1-r)/2/RIM)/MOST/r if r else 0
    return [round(127.5*(1-dx*k)+.5),round(127.5*(1-dy*k)+.5),128]
png('left.png',H//2,lambda x,y:bend((x+.5-R)/R,(y+.5-R)/R))
png('right.png',H//2,lambda x,y:bend((x+.5)/R,(y+.5-R)/R))
png('middle.png',2,lambda x,y:bend(0,(y+.5-R)/R))
print('scale for web/glass.js: height *',round(MOST*RIM*2,3))
