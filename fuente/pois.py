import json,math
from shapely.geometry import LineString,Point
from shapely.ops import unary_union
LON0,LAT0=-4.0,56.7;KX=math.cos(math.radians(LAT0))*111.32;KY=111.32
P=lambda lon,lat:((lon-LON0)*KX,-(lat-LAT0)*KY)
legs=json.load(open('legs.json'));g=json.load(open('geo.json'))
route=unary_union([LineString([P(*c) for c in v['c']]) for v in legs.values()])
stops=[Point(P(v[1],v[0])) for v in g.values()]
d=json.load(open('pois_raw.json'))['elements'];out=[]
for e in d:
    t=e.get('tags',{});lat=e.get('lat') or e['center']['lat'];lon=e.get('lon') or e['center']['lon']
    pt=Point(P(lon,lat));dr=route.distance(pt);ds=min(s.distance(pt) for s in stops)
    if t.get('amenity')=='fuel':
        if dr>0.8 or t.get('disused') : continue
        name=t.get('name') or t.get('brand') or ''
        if t.get('brand') and t.get('brand') not in name: name=(name+' ('+t['brand']+')').strip() if name else t['brand']
        out.append(['f',round(lat,5),round(lon,5),name,t.get('opening_hours','')])
    else:
        if t.get('access') in ('private','no','customers','permissive_no'): continue
        if not (dr<0.4 or ds<0.8): continue
        extra=[]
        if t.get('fee')=='no': extra.append('gratis')
        elif t.get('fee')=='yes': extra.append('de pago')
        if t.get('opening_hours'): extra.append(t['opening_hours'])
        out.append(['w',round(lat,5),round(lon,5),t.get('name',''),' · '.join(extra)])
# dedupe close fuel/wc within 50m same type
res=[]
for o in out:
    if any(r[0]==o[0] and abs(r[1]-o[1])<0.0005 and abs(r[2]-o[2])<0.0008 for r in res): continue
    res.append(o)
print(len(res),sum(1 for r in res if r[0]=='f'),sum(1 for r in res if r[0]=='w'))
json.dump(res,open('pois.json','w'),ensure_ascii=False,separators=(',',':'))
