from pathlib import Path
import numpy as np
import json,subprocess,sys
# Use the project's licensed audio library locally. Only the finished mix goes into the render.
library=Path(sys.argv[1])
plan=json.loads(Path("plan.json").read_text())
sr=48000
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
 t=r['start']/30
 dur=r['frames']/30
 a=load(Path('henri')/f'{i:03}.mp3')
 assert len(a)/sr+.2<dur
 pitch={'Rivière':.84,'Sam':1.15,'Toi':1.07,'Lina':1.32}.get(r['role'])
 if pitch:
  shift=f'asetrate={sr}*{pitch:.6f},aresample={sr},atempo={1/pitch:.6f}'
  processed=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-af',shift,'-f','f32le','-'],input=a.tobytes(),capture_output=True,check=True)
  a=np.frombuffer(processed.stdout,np.float32)[:len(a)]
 put(speech,t+.20,a,1.)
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
raw=speech+fx
raw*=.98/max(.98,np.max(abs(raw)))
seconds=N/sr
# Same voice normalization and background levels as Episode 1.
filters=(f"[0:a]loudnorm=I=-15:TP=-2:LRA=11,aresample=48000[words];"
 f"[1:a]aresample=48000,pan=stereo|c0=c0|c1=c0,loudnorm=I=-31:TP=-4,"
 f"afade=t=in:d=2,afade=t=out:st={seconds-4:.4f}:d=4[music];"
 "[words][music]amix=inputs=2:duration=first:normalize=0[mix]")
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-stream_loop','-1','-i',str(library/'music/bed-funny.mp3'),'-filter_complex',filters,'-map','[mix]','-c:a','aac','-b:a','192k','-ar','48000','-t',str(seconds),'mix.m4a'],input=np.repeat(raw,2).tobytes(),check=True)
Path('cues.json').write_text(json.dumps(cues))
print(len(cues),seconds)
