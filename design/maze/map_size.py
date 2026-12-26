import random,gzip,json,base64
from maze_samples import make
r=random.Random(3);out=[]
D={(0,1):0,(1,0):1,(0,-1):2,(-1,0):3}
def bits(b):
    b+=[0]*(-len(b)%8);return bytes(sum(v<<i for i,v in enumerate(b[k:k+8])) for k in range(0,len(b),8))
while len(out)<20:
    m=make(20,15,r) 
    if not m: continue
    n=15
    walls=[int(frozenset(((x,y),(x+dx,y+dy))) in m['links']) for x in range(n) for y in range(n) for dx,dy in((1,0),(0,1))]
    path=[]
    for a,b in zip(m['p'],m['p'][1:]): d=D[(b[0]-a[0],b[1]-a[1])];path+=[d&1,d>>1]
    rooms=[m['p'].index(c) for c in m['rooms']]
    # one picture id per choice, up to 5 treasures (room, id), date, stars, two-word name
    extra=bytes(rooms+[r.randrange(60) for _ in rooms]+[r.randrange(60) for _ in range(10)]+[r.randrange(256) for _ in range(8)])
    raw=bits(walls)+bytes([len(m['p'])])+bits(path)+extra
    out.append((len(bits(walls)),len(raw),base64.b64encode(raw).decode()))
print('walls',out[0][0],'whole map bytes',min(o[1] for o in out),max(o[1] for o in out))
z=len(gzip.compress(json.dumps([o[2] for o in out]).encode()))
print('20 maps gzipped',z,'per map',z/20,'maps in 64KB',65536/(z/20))
