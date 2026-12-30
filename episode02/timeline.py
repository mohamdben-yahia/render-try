from voice import read
import math,json,subprocess,re
from pathlib import Path
import numpy as np
plan=[];subs=[];pos=0;chapters=[]
def stamp(t):
 ms=round(t*1000)
 return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
for i,r in enumerate(read()):
 a=json.loads(Path(f'henri/{i:03}.json').read_text())
 if not plan or r['ch']!=plan[-1]['ch']:chapters.append(f"{pos//1800:02}:{pos//30%60:02} {r['title']}")
 frames=math.ceil((a['duration']+.45)*30)
 for j,(start,length,text) in enumerate(a['events']):
  lines=re.split(r'(?<=[.!?]) +',text)
  end=min(start+length,a['events'][j+1][0] if j+1<len(a['events']) else a['duration'])
  weights=[max(9,len(l)) for l in lines]
  times=start+(end-start)*np.cumsum([0]+weights)/sum(weights)
  for k,l in enumerate(lines):
   subs.append((pos/30+.2+times[k],pos/30+.2+times[k+1]-.045,l))
 speech=[]
 if r['role'] or r['kind']=='K':
  signal=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',f'henri/{i:03}.mp3','-ar','24000','-ac','1','-f','f32le','-']),np.float32)
  rms=np.sqrt((np.pad(signal,(4800,frames*800-4800-len(signal))).reshape(-1,800)**2).mean(axis=1))
  speech=np.round(np.convolve(np.clip((rms-.008)/.151,0,1),[.22,.53,.25],mode='same')*255).astype(int).tolist()
 plan.append(dict(r,id=i,frames=frames,start=pos,speech=speech))
 pos+=frames
assert len(subs)==384 and all(t[1]>t[0] for t in subs),len(subs)
for file in Path('.').glob('*.srt'):
 lines=file.read_text().strip().split('\n\n')
 texts=[r.split('\n',2)[2] for r in lines]
 assert len(lines)==len(subs)
 if file.stem=='fr':
  assert [s[2] for s in subs]==texts,[(x,s[2]) for s,x in zip(subs,texts) if x!=s[2]]
 file.write_text('\n'.join(f'{j+1}\n{stamp(a)} --> {stamp(b)}\n{t}\n' for j,((a,b,_),t) in enumerate(zip(subs,texts))))
Path('plan.json').write_text(json.dumps(plan,ensure_ascii=False,indent=1))
Path('chapitres.txt').write_text('\n'.join(chapters))
for f in Path('youtube').glob('description-*.txt'):
 it=iter(chapters)
 f.write_text(re.sub(r'^\d\d:\d\d ',lambda _:next(it)[:6],f.read_text(),flags=re.M))
print(len(plan),pos,pos/30,len(subs))
