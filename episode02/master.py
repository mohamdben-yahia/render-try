"""Assemble, caption and verify the twenty render slices."""
from pathlib import Path
import json, subprocess as sp, sys, os
ff=os.environ.get("FFMPEG","ffmpeg")
plan=json.loads(Path('plan.json').read_text())
N=sum(s['frames'] for s in plan)
def ass_time(t):
    n=round(100*t)
    return f"{n//360000}:{n//6000%60:02}:{n//100%60:02}.{n%100:02}"
def seconds(t):
    h,m,s=t.replace(',','.').split(':')
    return int(h)*3600+int(m)*60+float(s)
def captions():
    head="""[Script Info]
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 0
ScaledBorderAndShadow: yes
YCbCr Matrix: TV.709
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Talk,DejaVu Sans,62,&H00FFFFFF,&H000000FF,&H00180D12,&H75130605,-1,0,0,0,100,100,0,0,1,5,3,2,97,97,57,1
Style: Chapter,DejaVu Sans,40,&H00FFFFFF,&H000000FF,&H001A1621,&H78140712,-1,0,0,0,100,100,1,0,1,3,1,7,61,61,48,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    events=[]
    def add(a,b,style,txt):
        events.append(f"Dialogue: 0,{ass_time(a)},{ass_time(b)},{style},,0,0,0,,{txt}")
    last=0
    for s in plan:
        if s['ch']!=last:
            t=s['start']/15
            last=s['ch']
            add(t+.07,t+3.52,'Chapter',r'{\fad(180,380)\c&H5EDCFF&}'+f"{last:02}   "+r'{\c&HFFFFFF&}'+s['title'].upper())
    for row in Path('fr.srt').read_text().strip().split('\n\n'):
        _,stamp,text=row.split('\n')
        a,b=map(seconds,stamp.split(' --> '))
        assert b>a and b<N/15
        if len(text)>51:
            p=min([j for j,c in enumerate(text) if c==' '],key=lambda j:abs(j-len(text)/2))
            text=text[:p]+r'\N'+text[p+1:]
        prefix=r'{\fs53}' if len(text)>84 else ''
        add(a,b+.035,'Talk',prefix+text)
    Path('episode.ass').write_text(head+'\n'.join(events)+'\n')
def probe(file):
    return json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-of','json',file]))['streams']
if __name__=='__main__':
    captions()
    if '--captions' in sys.argv:sys.exit()
    names=[]
    for i in range(20):
        p=Path('rushes')/f'slice{i:02}.mp4'
        expected=N*(i+1)//20-N*i//20
        v=probe(p)[0]
        assert int(v['nb_frames'])==expected and (v['width'],v['height'])==(1280,720),(i,v)
        names.append(f"file '{p}'")
    Path('edit.txt').write_text('\n'.join(names))
    filt=f'fps=30,scale=1920:1080:flags=lanczos,setsar=1,ass=episode.ass,fade=t=in:d=0.17,fade=t=out:st={N/15-.44:.3f}:d=0.44'
    sp.run([ff,'-hide_banner','-loglevel','error','-stats','-y','-f','concat','-safe','0','-i','edit.txt','-i','mix.m4a','-map','0:v','-map','1:a','-vf',filt,'-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart','-metadata','title=Et si tu pouvais arrêter le temps à crédit ?','episode-02.mp4'],check=True)
    v,a=probe('episode-02.mp4')
    assert int(v['nb_frames'])==2*N and abs(float(v['duration'])-float(a['duration']))<.1
    assert v['width']==1920 and v['height']==1080 and a['codec_name']=='aac'
    sp.run([ff,'-loglevel','error','-xerror','-i','episode-02.mp4','-vf','fps=1/22,scale=320:180,tile=5x8','-frames:v','1','-y','review.jpg'],check=True)
    print('Verified',v['duration'],'seconds',v['nb_frames'],'frames')
