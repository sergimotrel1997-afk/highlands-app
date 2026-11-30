import json,subprocess,time
g=json.load(open('geo.json'))
# (coordenadas en geo.json)
json.dump(g,open('geo.json','w'))
legs={}
def leg(a,b):
    k=a+">"+b
    if k in legs: return
    u=f"https://router.project-osrm.org/route/v1/driving/{g[a][1]},{g[a][0]};{g[b][1]},{g[b][0]}?overview=full&geometries=geojson"
    for t in range(4):
        s=subprocess.run(["curl","-s",u],capture_output=True,text=True).stdout
        try:
            r=json.loads(s)["routes"][0]; break
        except Exception: time.sleep(2)
    legs[k]={"km":round(r["distance"]/1000,1),"min":round(r["duration"]/60),"c":r["geometry"]["coordinates"]}
    print(k,legs[k]["km"],legs[k]["min"],len(legs[k]["c"]))
    time.sleep(0.3)
R={"d1":["waverley","lubnaig","dochart","welly","tulla","buachaille","sisters","lochan","fortwilliam","commando","augustus","urquhart","clava","nessbank","waverley"],
"d2":["waverley","queensferry","meikleour","blairgowrie","spittal","glenshee","braemar","linndee","crathie","ballater","dunnottar","warmem","harbour","dundeevna","waverley"],
"b":["waverley","queensferry","dunkeld","hermitage","killiecrankie","queensview","pitdam","dunnottar","warmem","harbour","dundeevna","waverley"],
"aber":["harbour","marischal","waverley"]}
for k,seq in R.items():
    for a,b in zip(seq,seq[1:]): leg(a,b)
json.dump(legs,open('legs.json','w'))
