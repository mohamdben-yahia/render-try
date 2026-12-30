from voice import read
import math,json,pathlib
from pathlib import Path
plan=[];subs=[];pos=0;chapters=[]
def stamp(t):
 ms=round(t*1000)
 return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
for i,r in enumerate(read()):
 a=json.loads(Path(f'audio/{i:03}.json').read_text())
 if not plan or r['ch']!=plan[-1]['ch']: chapters.append(f"{pos//900:02}:{pos//15%60:02} {r['title']}")
 frames=math.ceil((a['duration']+.273)*15)
 for start,length,text in a['events']:
  b=pos/15+.12+start
  subs.append((b,b+length,text))
 plan.append(dict(r,id=i,frames=frames,start=pos))
 pos+=frames
Path('plan.json').write_text(json.dumps(plan,ensure_ascii=False,indent=1))
Path('chapitres.txt').write_text('\n'.join(chapters))
Path('fr.srt').write_text('\n'.join(f'{j+1}\n{stamp(a)} --> {stamp(b)}\n{t}\n' for j,(a,b,t) in enumerate(subs)))
print(len(plan),pos,pos/15,len(subs))
