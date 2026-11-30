import json,subprocess,time
g=json.load(open('geo.json'))
g.update({"waverley":[55.9519,-3.1904],"buachaille":[56.638,-4.860],"sisters":[56.6694,-5.0052],"commando":[56.8916,-4.9327],"urquhart":[57.3242,-4.4418],"hootananny":[57.4790,-4.2262],"glenshee":[56.8797,-3.4175],"linndee":[56.9893,-3.5465],"crathie":[57.0386,-3.2186],"warmem":[56.9541,-2.2103],"queensview":[56.7155,-3.8086],"dundeevna":[56.4573,-2.9667]})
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
