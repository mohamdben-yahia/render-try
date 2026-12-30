from pathlib import Path
import edge_tts,asyncio,json
lines=[
('N',"Il est huit heures moins deux. Le bus freine. Et là, tu reconnais ton prof de maths."),
('H',"Monsieur Rivière ? Vous prenez le bus, vous ?"),
('R',"Seulement quand mon hélicoptère est en panne."),
('R',"Tiens, tu peux me tenir ça ?"),
('R',"Ah... Ah... Atchoum !"),
('H',"Oh non ! Votre café !"),
('N',"Tu appuies sur la montre. Même les gouttes s'arrêtent."),
('H',"Bon. Une goutte à la fois."),
('R',"Dis donc... il manque du café."),
('H',"C'est... l'évaporation, monsieur."),
('R',"Très bien. Maintenant, explique-moi la tache sur ton pull.")]
async def main():
 for i,(role,line) in enumerate(lines):
  f=Path('/tmp/busv3'+str(i))
  if f.with_suffix('.json').exists():continue
  events=[];data=bytearray()
  async for c in edge_tts.Communicate(line,'fr-FR-HenriNeural',rate='+35%',boundary='WordBoundary').stream():
   if c['type']=='audio':data.extend(c['data'])
   if c['type']=='WordBoundary':events.append([c['offset']/1e7,c['duration']/1e7,c['text']])
  assert events
  f.with_suffix('.mp3').write_bytes(data)
  f.with_suffix('.json').write_text(json.dumps(events))
  print(i,events[-1],flush=True)
if __name__=='__main__':asyncio.run(main())
