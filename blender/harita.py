import json,math
t=json.load(open('atlas/package/countries-50m.json'));sx,sy=t['transform']['scale'];tx,ty=t['transform']['translate']
def arc(i):
    a=t['arcs'][i if i>=0 else ~i];x=y=0;o=[]
    for dx,dy in a:x+=dx;y+=dy;o.append((x*sx+tx,y*sy+ty))
    return o if i>=0 else o[::-1]
g=[c for c in t['objects']['countries']['geometries'] if c.get('id')=='792'][0];print(g['properties'])
P=lambda a,b:((a-25.6)*math.cos(math.radians(39))*51.0+10,(42.3-b)*51.0+6)
d=''
for poly in (g['arcs'] if g['type']=='MultiPolygon' else [g['arcs']]):
    for r in poly:
        pts=[]
        for i in r:pts+=arc(i)[(1 if pts else 0):]
        q=[];
        for p in map(lambda p:P(*p),pts):
            if not q or math.hypot(p[0]-q[-1][0],p[1]-q[-1][1])>1.2:q.append(p)
        if len(q)>4:d+='M'+'L'.join(f'{x:.0f} {y:.0f}' for x,y in q)+'Z'
open('tr.txt','w').write(d);print(len(d))
for n,a,b in [('Artvin',41.8,41.18),('Yedigöller',31.74,40.94),('İstanbul',29.02,41.05),('İzmir',27.13,38.42),('Kaş',29.6,36.22),('Kapadokya',34.83,38.64),('Ankara',32.85,39.9),('uç',44.8,39.7),('alt',36,35.8)]:print(n,[round(v) for v in P(a,b)])
