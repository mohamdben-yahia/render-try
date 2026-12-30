"""Native thirty-frame timeline. No duplicated frames, interpolation or resizing."""
from pathlib import Path
import json, subprocess as sp
from fractions import Fraction
def probe(file):
    return json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',file]))['streams']
def verify(v,count):
    assert (v['width'],v['height'])==(1920,1080)
    assert int(v['nb_frames'])==count and Fraction(v['avg_frame_rate'])==30
    assert abs(float(v['duration'])-count/30)<.001
def master(count,parts=40):
    names=[]
    for i in range(parts):
        path=Path('rushes')/f'slice{i:02}.mp4'
        verify(probe(path)[0],count*(i+1)//parts-count*i//parts)
        names.append(f"file '{path}'")
    Path('edit.txt').write_text('\n'.join(names))
    assert abs(float(probe('mix.m4a')[0]['duration'])-count/30)<.05
    filt=('[0:v]settb=1/30,setpts=N[frames];'
          '[frames][2:v]overlay=x=0:y=H-h:eof_action=repeat,'
          f'fade=t=in:d=0.17,fade=t=out:st={count/30-.42:.3f}:d=0.42[out]')
    sp.run(['ffmpeg','-hide_banner','-v','error','-stats','-y','-f','concat','-safe','0','-i','edit.txt','-i','mix.m4a','-t',str(count/30),'-i','lettering.mkv','-filter_complex',filt,'-map','[out]','-map','1:a','-frames:v',str(count),'-fps_mode','passthrough','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart','-metadata','title=Et si tu pouvais arrêter le temps à crédit ?','episode-02.mp4'],check=True)
    v,a=probe('episode-02.mp4')
    verify(v,count)
    assert a['codec_name']=='aac' and a['channels']==2 and abs(float(v['duration'])-float(a['duration']))<.05
    sp.run(['ffmpeg','-v','error','-xerror','-i','episode-02.mp4','-vf','fps=1/21,scale=320:180,tile=5x8','-frames:v','1','-y','review.jpg'],check=True)
    print('Verified',v['duration'],'seconds',v['nb_frames'],'native frames')
if __name__=='__main__':
    master(sum(s['frames'] for s in json.loads(Path('plan.json').read_text())))
