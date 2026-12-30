"""Build the transparent caption layer using Episode 1's local typography."""
from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import subprocess,re,tempfile
def tick(t):
    h,m,s,ms=map(int,re.split('[:,]',t))
    return round(((h*60+m)*60+s+ms/1000)*30)
font=ImageFont.truetype('/System/Library/Fonts/Avenir Next.ttc',40,index=0)
with tempfile.TemporaryDirectory() as d:
    root=Path(d)
    def blank():return Image.new('RGBA',(1920,192))
    blank().save(root/'blank.png')
    marks={0:'blank.png'}
    for i,row in enumerate(Path('fr.srt').read_text().strip().split('\n\n')):
        _,stamp,text=row.splitlines()
        start,end=map(tick,stamp.split(' --> '))
        assert end>start
        img=blank()
        pen=ImageDraw.Draw(img)
        lines=['']
        for w in text.split():
            phrase=(lines[-1]+' '+w).strip()
            if font.getlength(phrase)>1080:lines.append(w)
            else:lines[-1]=phrase
        assert len(lines)<=4
        for j,line in enumerate(reversed(lines)):
            pen.text((960,154-48*j),line,font=font,fill='white',anchor='mm',stroke_width=4,stroke_fill='black')
        marks[start]=f'{i}.png'
        marks[end]='blank.png'
        img.save(root/marks[start])
    keys=sorted(marks)
    listing=[]
    for j,k in enumerate(keys):
        listing.extend(['file '+marks[k],'option framerate 30'])
        if j+1<len(keys):listing.append(f'duration {(keys[j+1]-k)/30:.9f}')
    (root/'frames.txt').write_text('\n'.join(listing)+'\n')
    subprocess.run(['ffmpeg','-v','error','-y','-safe','0','-f','concat','-i',root/'frames.txt','-fps_mode','vfr','-pix_fmt','bgra','-c:v','ffv1','lettering.mkv'],check=True)
    pts=subprocess.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','packet=pts_time','-of','csv=p=0','lettering.mkv'],text=True)
    assert [round(float(t)*30) for t in pts.splitlines()]==keys
    print('Caption layer verified',len(keys),'events')
