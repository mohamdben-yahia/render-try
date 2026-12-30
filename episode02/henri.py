"""Episode 1 Edge voice, one recording per shot."""
import asyncio,json,edge_tts,subprocess
from pathlib import Path
from voice import read
async def main():
    sem=asyncio.Semaphore(4)
    Path('henri').mkdir(exist_ok=True)
    async def generate(i,row):
        p=Path('henri')/f'{i:03}'
        meta=p.with_suffix('.json')
        if meta.exists() and json.loads(meta.read_text())['text']==row['text']:return
        async with sem:
            for j in range(6):
                try:
                    data=bytearray();ev=[]
                    async for c in edge_tts.Communicate(row['text'],'fr-FR-HenriNeural',rate='+35%',boundary='SentenceBoundary').stream():
                        if c['type']=='audio':data.extend(c['data'])
                        if c['type']=='SentenceBoundary':ev.append([c['offset']/1e7,c['duration']/1e7,c['text']])
                    assert ev and data
                    mp=p.with_suffix('.mp3');mp.write_bytes(data)
                    duration=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',mp]))
                    meta.write_text(json.dumps(dict(text=row['text'],duration=duration,events=ev),ensure_ascii=False))
                    print(i,duration,flush=True)
                    return
                except Exception:
                    if j==5:raise
                    await asyncio.sleep(2**j)
    await asyncio.gather(*(generate(i,r) for i,r in enumerate(read())))
if __name__=='__main__':asyncio.run(main())
