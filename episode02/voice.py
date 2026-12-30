from pathlib import Path
def read():
    ch=0
    for line in Path('script.md').read_text().splitlines():
        if line.startswith('## '):
            ch+=1;title=line[3:]
        if ' | ' not in line: continue
        tags,text=line.split(' | ',1)
        label=tags[2:]
        role=label if label in ['Lina','Toi','Sam','Rivière'] else ''
        yield dict(ch=ch,title=title,kind=tags[0],label='' if role else label,role=role,text=text)
