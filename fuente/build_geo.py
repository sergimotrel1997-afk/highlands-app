import json,math
from shapely.geometry import shape,box,LineString,mapping
from shapely.ops import unary_union
LON0,LAT0=-4.0,56.7; KX=math.cos(math.radians(LAT0))*111.32; KY=111.32
def P(lon,lat): return ((lon-LON0)*KX, -(lat-LAT0)*KY)
from shapely.ops import transform
def proj(g): return transform(lambda x,y,z=None:(tuple((xx-LON0)*KX for xx in x) if hasattr(x,'__iter__') else (x-LON0)*KX, tuple(-(yy-LAT0)*KY for yy in y) if hasattr(y,'__iter__') else -(y-LAT0)*KY),g)
B=box(-7.2,55.3,-1.0,58.4)
def polys2path(g,tol):
    g=proj(g.intersection(B)).simplify(tol,preserve_topology=True)
    out=[]
    gs=[g] if g.geom_type=='Polygon' else list(getattr(g,'geoms',[]))
    for p in gs:
        if p.geom_type!='Polygon' or p.area<1.5: continue
        for ring in [p.exterior,*p.interiors]:
            c=list(ring.coords)
            out.append('M'+' '.join(f'{x:.1f},{y:.1f}' for x,y in c[:-1])+'Z')
    return ''.join(out)
land=unary_union([shape(f['geometry']) for f in json.load(open('dl/ne_10m_land.geojson'))['features'] if shape(f['geometry']).intersects(B)])
lakes=[]
for f in ['ne_10m_lakes','ne_10m_lakes_europe']:
    for ft in json.load(open('dl/'+f+'.geojson'))['features']:
        s=shape(ft['geometry'])
        if s.intersects(B): lakes.append(s)
lakes=unary_union(lakes)
geo={"land":polys2path(land,0.35),"lakes":polys2path(lakes,0.2)}
g=json.load(open('geo.json')); legs=json.load(open('legs.json'))
geo["pts"]={k:[round(c,1) for c in P(v[1],v[0])] for k,v in g.items()}
L={}
for k,v in legs.items():
    ls=proj(LineString(v["c"])).simplify(0.12)
    L[k]={"km":v["km"],"d":'M'+' '.join(f'{x:.1f},{y:.1f}' for x,y in ls.coords)}
geo["legs"]=L
towns={"Edimburgo":(-3.19,55.95),"Stirling":(-3.94,56.12),"Perth":(-3.43,56.396),"Dundee":(-2.97,56.462),"Aberdeen":(-2.10,57.15),"Inverness":(-4.22,57.48),"Fort William":(-5.105,56.82),"Aviemore":(-3.83,57.195),"Pitlochry":(-3.735,56.703),"Oban":(-5.47,56.415),"Glasgow":(-4.25,55.86)}
geo["towns"]={k:[round(c,1) for c in P(*v)] for k,v in towns.items()}
areas={"Cairngorms":(-3.65,57.08),"Rannoch Moor":(-4.68,56.62),"Great Glen":(-4.95,57.0),"Trossachs":(-4.42,56.24),"Mar del Norte":(-1.75,56.55),"Moray Firth":(-3.6,57.72)}
geo["areas"]={k:[round(c,1) for c in P(*v)] for k,v in areas.items()}
s=json.dumps(geo,separators=(',',':'))
open('geo_out.json','w').write(s); print(len(s), len(geo['land']),len(geo['lakes']))
xs=[c for p in geo['pts'].values() for c in p[:1]]; ys=[p[1] for p in geo['pts'].values()]
print(min(xs),max(xs),min(ys),max(ys))
