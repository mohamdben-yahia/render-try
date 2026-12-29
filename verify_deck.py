from PIL import Image,ImageStat,ImageChops
import sys
def check(n):
 im=Image.open('frames/%04d.png'%n)
 assert im.size==(1152,486)
 g=im.convert('L')
 s=ImageStat.Stat(g)
 assert 18<s.mean[0]<230 and s.stddev[0]>15,(n,s.mean,s.stddev)
 return g
p=None
for n in map(int,sys.argv[1:]):
 g=check(n)
 if p is not None:
  assert ImageChops.difference(p,g).getbbox(),n
 p=g
