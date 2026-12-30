from pathlib import Path
import numpy as np
import json,subprocess,sys
# Use the project's licensed audio library locally. Only the finished mix goes into the render.
library=Path(sys.argv[1])
plan=json.loads(Path("plan.json").read_text())
sr=24000
N=sum(r['frames'] for r in plan)*1600
speech=np.zeros(N,np.float32)
fx=speech.copy()
def load(f):
 return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(f),'-ar',str(sr),'-ac','1','-f','f32le','-']),np.float32)
def put(channel,t,a,level):
 left=round(sr*t);b=a[:len(channel)-left]
 channel[left:left+len(b)]+=level*b
clips={p.stem:load(p) for p in (library/'sfx_synth').glob('*.wav')}
cues=[]
for i,r in enumerate(plan):
 t=r['start']/15
 dur=r['frames']/15
 a=load(Path('audio')/f'{i:03}.mp3')
 assert len(a)/sr+.1<dur
 put(speech,t+.12,a,min(1.24,.142/a.std()))
 def cue(name,delay=.04,level=.158):
  cues.append([i,name,round(t+delay,3)])
  clip=clips[name]
  put(fx,t+delay,clip,level/max(.001,np.max(abs(clip))))
 if r['kind']=='D':cue('phone',.01,.108)
 if r['kind']=='W':
  for j in range(min(4,int(dur))):cue('tick',j+.02,.125-j*.019)
 if r['kind']=='T':cue('paper')
 if r['kind']=='F' or i in (52,112):cue('boom',.17,.205);cue('tick',.01,.185)
 if i in [4,22,123]:cue('engine',.11,.138)
 if i in [5,14,48,61,88,96,124]:cue('boing',dur*.47,.106)
 if i in [11,32,50,69,107,117]:cue('beep',.296,.119)
 if i in [36,54,73,91]:cue('scratch',.03,.104)
 if i in [23,42,62,75,102,105]:cue('paper',.31,.081)
 if i in [38,70,100,115]:cue('gasp',.27,.12)
 if i in [78,97,110]:cue('laugh',.235,.073)
 if i in [112,113,121,122]:cue('applause',dur*.63 if i in [112,121] else 0,.201)
 if i==55:
  for j in range(5):cue('beep',.27*j,.06)
 if i==42:cue('whistle',.01,.071)
 if i==87:cue('door-slam',.02,.101)
 if i==16:
  for j in range(5):
   cue('boom',j*.904,.095);cue('boom',j*.904+.192,.045)
bed=load(library/'music/bed-funny.mp3')
# Separate music automation from dialogue and effects
music=np.zeros(N,np.float32)
for i in range(0,N,len(bed)-sr):
 part=bed[:N-i].copy()
 d=min(sr,len(part)//2)
 part[:d]*=np.linspace(0,1,d);part[-d:]*=np.linspace(1,0,d)
 put(music,i/sr,part,1)

levels=[]
for r in plan:
 i=r['id'];v=.085
 if 62<=i<=86 or 90<=i<=96 or 106<=i<120:v=.038
 if i in [1,15,16,17,32,39,53,70,91,92,111,112,118,119]:v=.001
 if i in [120,121,122,125]:v=.121
 levels.extend([(r['start']*1600,v),((r['start']+r['frames']-7)*1600,v)])
music*=np.interp(np.arange(N),*zip(*levels))
mix=.923*np.tanh((speech+music+fx)*1.15)
mix[-sr:]*=np.linspace(1,0,sr)
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-ar','48000','-b:a','160k','mix.m4a'],input=mix.astype('f').tobytes(),check=True)
Path('cues.json').write_text(json.dumps(cues))
print(len(cues),len(mix)/sr)
