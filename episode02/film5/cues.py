"""Estimate vowel rounding and consonant emphasis on the existing French performances."""
import numpy as np, subprocess as sp,json
from pathlib import Path
out={}
for r in json.loads(Path('plan.json').read_text()):
 if r['role'] not in ('Rivière','Toi'):continue
 i=r['id']
 x=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',f'henri/{i:03}.mp3','-ar','24000','-ac','1','-f','f32le','-']),np.float32)
 x=np.pad(x,(4800,r['frames']*800-4800-len(x))).reshape(-1,800)
 mag=np.abs(np.fft.rfft(x*np.hanning(800)))**1.3
 total=mag[:,4:260].sum(1)+1e-8
 out[i]=[np.rint(255*np.convolve(mag[:,a:b].sum(1)/total,[.22,.56,.22],mode='same')).astype(int).tolist() for a,b in [(4,36),(48,97),(110,260)]]
Path('film5/spectral.json').write_text(json.dumps(out))
