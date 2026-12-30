from record import lines
import numpy as np,json,subprocess as sp
from pathlib import Path
sr=48000
sound=np.zeros((sr*30,2),'f')
face=[{} for _ in range(900)]
starts=[.12,4.93,7.8,9.94,11.48,13.88,15.8,18.68,21.52,23.57,26.12]
# Performance phonetic notation: M bilabial, F labiodental, U rounded, O open round, A open, E spread, T teeth.
poses=['','MOET EFEA FU MEE E MUT FU','TE MA MO EEMOE E A MA','TE TU ME ME TE A','A A ATUM','O O FO AFE','','MO U U A A FA','TE O E MA U AFE','TE EFAOATO MOE','TE ME MAT EMEUA A AT TU O MU']
def get(path,filter='anull'):
 return np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',str(path),'-af','aresample=48000,'+filter,'-ar','48000','-ac','1','-f','f32le','-']),np.float32)
def put(t,y,level,pan=0):
 y=y[:len(sound)-round(sr*t)]
 sound[round(sr*t):round(sr*t)+len(y)]+=y[:,None]*level*np.array([1-pan,1+pan])
for i,((role,text),t) in enumerate(zip(lines,starts)):
 path=Path('/tmp/busv3'+str(i));p={'H':1.07,'R':.84,'N':1}[role]
 y=get(path.with_suffix('.mp3'),f'asetrate=48000*{p},aresample=48000,atempo={1/p},highpass=f=80')
 put(t,y,.076/np.sqrt(np.mean(y*y)),{'R':-.12,'H':.12,'N':0}[role])
 if role=='N':continue
 events=json.loads(path.with_suffix('.json').read_text())
 assert len(events)==len(poses[i].split()),(i,events)
 for (at,d,w),seq in zip(events,poses[i].split()):
  for j,s in enumerate(seq):
   mid=t+at+d*(j+.5)/len(seq)-.025
   for f in range(max(0,int(30*(mid-d-.1))),min(900,int(30*(mid+d+.1)))):
    amt=np.exp(-((f/30-mid)/(.033+.48*d/len(seq)))**2)
    if amt>.01:face[f][role+s]=round(max(face[f].get(role+s,0),amt),3)
 for f in range(round(30*t),min(900,round(30*t)+len(y)//1600)):
  j=(f-round(t*30))*1600;face[f][role]=round(min(1,float(np.sqrt(np.mean(y[j:j+1600]**2)))*10),3)
Path('v3/voice.json').write_text(json.dumps(face))
def fx(name,t,g,pan=0):
 y=get('../../video-01/sfx_synth/'+name+'.wav');put(t,y,g/max(abs(y)),pan)
for name,t,g in [('air-brake',1.72,.115),('gasp',11.94,.062),('splash',13.32,.137),('tick',15.59,.19),('tick',20.97,.22),('splash',21.03,.10),('paper',28.91,.06)]:fx(name,t,g)
rng=np.random.default_rng(71)
t=np.arange(sr*30)/sr
def smooth(a,b):return np.clip((t-a)/(b-a),0,1)
speed=1-smooth(1.6,3.1)+smooth(5,9)
rumble=np.sin(np.cumsum((61+22*speed+np.sin(t*2))*2*np.pi/sr))
air=np.interp(t,np.arange(30001)/1000,rng.normal(size=30001))
put(0,(.011*rumble+.009*air)*(.32+.68*speed)*(1-.92*(smooth(13.3,15.6)-smooth(20.9,21.2)))*smooth(0,.25)*(1-smooth(29.6,30)),1)
put(0,np.sin(2*np.pi*(780*t-340*t*t))*np.exp(-((t-1.98)/.19)**2),.021)
for x in [15.6,20.96]:
 put(0,np.sin(2*np.pi*(1200*t+530*(t-x)**2))*np.exp(-((t-x)/.128)**2),.048)
sound[-12000:]*=np.linspace(1,0,12000)[:,None]
sp.run(['ffmpeg','-y','-v','error','-ar','48000','-ac','2','-f','f32le','-i','-','-af','loudnorm=I=-15:TP=-1.5:LRA=7','-ar','48000','-b:a','224k','v3/mix.m4a'],input=sound.tobytes(),check=True)
