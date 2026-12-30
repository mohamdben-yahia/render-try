from piper_tts import PiperVoice,SynthesisConfig
from voice import read
import json,sys,re,subprocess
from pathlib import Path
m=PiperVoice.load(sys.argv[1])
Path("audio").mkdir(exist_ok=True)
for i,row in enumerate(read()):
    name='audio/%03d'%i
    if Path(name+'.json').exists():continue
    scale={'Lina':1.112,'Rivière':.804,'Sam':.99,'Toi':.917}.get(row['role'],.92)
    sr=int(m.config.sample_rate*scale)
    config=SynthesisConfig(length_scale=.94*scale,noise_scale=.54,noise_w_scale=.58)
    events=[];data=bytearray()
    for line in re.split(r'(?<=[.!?]) +',row['text']):
        start=len(data)/2/sr
        for c in m.synthesize(line,config):
            data.extend(c.audio_int16_bytes)
        events.append([start,len(data)/2/sr-start,line])
        data.extend(bytes(int(sr*.105)*2))
    assert len(data)>sr
    subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(sr),'-i','-','-ar','24000','-b:a','96k',name+'.mp3'],input=data,check=True)
    dur=len(data)/2/sr
    Path(name+'.json').write_text(json.dumps(dict(duration=dur,events=events),ensure_ascii=False))
    print(i,round(dur,2),flush=True)
