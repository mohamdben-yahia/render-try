"""Reusable left arm in rest pose. Blender Z up, glTF Y up."""
import bpy,math,os
from math import sin,cos,pi,exp
bpy.ops.wm.read_factory_settings(use_empty=True)
a=bpy.data.armatures.new('Sleeve')
rig=bpy.data.objects.new('BusArm',a);bpy.context.collection.objects.link(rig)
bpy.context.view_layer.objects.active=rig
bpy.ops.object.mode_set(mode='EDIT')
def bone(name,x,d,z,length,parent=None):
 b=a.edit_bones.new(name);b.head=(x,-z,-d);b.tail=(x,-z,-d-length)
 if parent:b.parent=a.edit_bones[parent]
bone('Shoulder',0,0,0,1.21)
bone('Elbow',0,1.21,0,1.14,'Shoulder')
bone('Wrist',0,2.35,0,.35,'Elbow')
for j in range(5):
 z=(j-1.5)*.121 if j<4 else -.21
 bone('Finger'+str(j),0,2.65 if j<4 else 2.46,z,.19,'Wrist')
 bone('Tip'+str(j),0,2.84 if j<4 else 2.65,z,.15,'Finger'+str(j))
bpy.ops.object.mode_set(mode='OBJECT')
def mesh(name,func,n=64,k=32):
 vs=[];fs=[];weights=[]
 for i in range(n+1):
  for j in range(k):
   x,d,z,w=func(i/n,j*2*pi/k)
   vs.append((x,-z,-d));weights.append(w)
   h=i*k+j;l=i*k+(j+1)%k
   if i:fs.append((h-k,l-k,l,h))
 m=bpy.data.meshes.new(name);m.from_pydata(vs,[],fs);m.update()
 uv=m.uv_layers.new()
 for p in m.polygons:
  p.use_smooth=True
  for q in p.loop_indices:
   b,c=divmod(m.loops[q].vertex_index,k)
   uv.data[q].uv=(1 if c==0 and p.index%k==k-1 else c/k,b/n)
 obj=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(obj)
 obj.parent=rig;obj.modifiers.new('Skin','ARMATURE').object=rig
 for i,w in enumerate(weights):
  assert abs(sum(w.values())-1)<.0001
  for key,val in w.items():
   if val:(obj.vertex_groups.get(key) or obj.vertex_groups.new(name=key)).add([i],val,'REPLACE')
def smooth(x):
 t=min(1,max(0,x));return t*t*(3-2*t)
def jacket(t,u):
 d=t*2.69-.33;w=smooth((d-.82)/.78)
 r=(.391-.061*t+.032*sin(4*pi*t)+.012*cos(8*u+5*t)+.045*sin(d*28+2*sin(u*2))*exp(-((d-1.24)/.36)**2))*(.03+.97*math.sqrt(max(0,1-min(0,d/.33)**2)))
 if d>2.12:r=.293+.009*cos(u*24)
 return r*cos(u),d,r*sin(u),{'Shoulder':1-w,'Elbow':w}
mesh('Knit',jacket,110,64)
def palm(t,u):
 r=sin(pi*t)**.44
 return r*.129*cos(u),2.19+.58*t,r*.254*sin(u),{'Wrist':1}
mesh('Palm',palm,28)
for j in range(5):
 def digit(t,u):
  z=(j-1.5)*.121 if j<4 else -.21
  r=(.069-.016*t if j<4 else .084)*sin(pi*t)**.28
  d=(2.54 if j<4 else 2.38)+t*(.49-.042*abs(j-1) if j<4 else .419)
  w=smooth((d-(2.77 if j<4 else 2.58))/.14)
  return r*cos(u)-(.08 if j==4 else 0),d,z+r*sin(u),{'Finger'+str(j):1-w,'Tip'+str(j):w}
 mesh('Digit'+str(j),digit,25,16)
bpy.ops.export_scene.gltf(filepath=os.path.abspath('v3/arm.glb'),export_animations=False)
