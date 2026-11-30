import tifffile,numpy as np,glob,math,sys
from PIL import Image
LON0,LAT0=-4.0,56.7; KX=math.cos(math.radians(LAT0))*111.32; KY=111.32
W,E,S,N=-6.0,-1.5,55.6,58.0
RES=float(sys.argv[1]) if len(sys.argv)>1 else 0.1  # km per px
nx=int(round((E-W)*KX/RES)); ny=int(round((N-S)*KY/RES))
lon=W+(np.arange(nx)+.5)/nx*(E-W); lat=N-(np.arange(ny)+.5)/ny*(N-S)
Z=np.zeros((ny,nx),np.float32)
for la in (55,56,57):
  for lo in (6,5,4,3,2):
    f=f'dem/Copernicus_DSM_COG_30_N{la}_00_W{lo:03d}_00_DEM.tif'
    try: a=tifffile.imread(f).astype(np.float32)
    except Exception: continue
    h,w=a.shape; lw=-lo
    mx=(lon>=lw)&(lon<lw+1); my=(lat>=la)&(lat<la+1)
    if not mx.any() or not my.any(): continue
    cf=np.clip((lon[mx]-lw)*w-.5,0,w-1.001); rf=np.clip((la+1-lat[my])*h-.5,0,h-1.001)
    c0=cf.astype(int);r0=rf.astype(int);fc=(cf-c0)[None,:];fr=(rf-r0)[:,None]
    A=lambda r,c:a[np.ix_(r,c)]
    Z[np.ix_(my,mx)]=(A(r0,c0)*(1-fc)+A(r0,c0+1)*fc)*(1-fr)+(A(r0+1,c0)*(1-fc)+A(r0+1,c0+1)*fc)*fr
Z[Z<0]=0
# hillshade, multi-direction
d=RES*1000
gy,gx=np.gradient(Z,d,d)
ex=2.0
def hs(az,alt):
  az=math.radians(az);alt=math.radians(alt)
  slope=np.arctan(ex*np.hypot(gx,gy)); aspect=np.arctan2(-gx,gy)
  return np.clip(np.sin(alt)*np.cos(slope)+np.cos(alt)*np.sin(slope)*np.cos(az-aspect),0,1)
H=0.5*hs(315,40)+0.3*hs(270,45)+0.2*hs(0,50)
# hypsometric tint (December: snowy tops)
stops=[(0,(196,214,170)),(150,(180,203,150)),(350,(200,200,148)),(600,(190,170,130)),(850,(176,160,145)),(1000,(225,225,228)),(1350,(247,248,250))]
zs=np.array([s[0] for s in stops],np.float32);C=np.zeros(Z.shape+(3,),np.float32)
for i in range(3): C[...,i]=np.interp(Z,zs,[s[1][i] for s in stops])
shade=(0.45+0.75*H)[...,None]
out=np.clip(C*shade,0,255).astype(np.uint8)
im=Image.fromarray(out)
name=sys.argv[2] if len(sys.argv)>2 else 'relief.jpg'
im.save(name,quality=72,optimize=True,progressive=True)
x0=(W-LON0)*KX;y0=-(N-LAT0)*KY;x1=(E-LON0)*KX;y1=-(S-LAT0)*KY
print(name,im.size,[round(v,2) for v in (x0,y0,x1-x0,y1-y0)])
