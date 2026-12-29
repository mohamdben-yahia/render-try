"""Tape transport camera and animation regression scene. Blender 4+."""
import bpy as b,math,sys,os
from math import pi,sin,cos
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
S=b.context.scene
S.render.engine='CYCLES';S.cycles.samples=5;S.cycles.use_denoising=True;S.cycles.max_bounces=3
S.render.resolution_x=1152;S.render.resolution_y=486;S.render.resolution_percentage=100;S.render.fps=24
S.render.image_settings.file_format='PNG';S.render.use_persistent_data=True
S.world=b.data.worlds.new('Studio');S.world.color=(.022,.032,.05)
S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
def mat(name,c,m=0,r=.38,glow=0,grain=0):
 a=b.data.materials.new(name);a.use_nodes=True;n=a.node_tree.nodes;L=a.node_tree.links;f=n.get('Principled BSDF')
 for k,v in [('Base Color',(*c,1)),('Metallic',m),('Roughness',r)]:f.inputs[k].default_value=v
 if glow:
  f.inputs['Emission Color'].default_value=(*c,1);f.inputs['Emission Strength'].default_value=glow
 if grain:
  g=n.new('ShaderNodeTexCoord');q=n.new('ShaderNodeVectorMath');q.operation='MULTIPLY';q.inputs[1].default_value=(1,grain,2);L.new(g.outputs['Object'],q.inputs[0])
  a1=n.new('ShaderNodeTexNoise');a1.inputs['Scale'].default_value=8;L.new(q.outputs[0],a1.inputs[0])
  ramp=n.new('ShaderNodeValToRGB');L.new(a1.outputs[0],ramp.inputs[0])
  for h,v in enumerate([.18,1.65]):ramp.color_ramp.elements[h].color=(*(x*v for x in c),1)
  L.new(ramp.outputs[0],f.inputs[0]);u=n.new('ShaderNodeBump');u.inputs['Strength'].default_value=.17;u.inputs['Distance'].default_value=.003;L.new(a1.outputs[0],u.inputs['Height']);L.new(u.outputs[0],f.inputs['Normal'])
 return a
metal=mat('Brushed aluminium',(.46,.48,.48),.85,.31,grain=85);chrome=mat('Nickel',(.61,.64,.67),.95,.18);black=mat('Bakelite',(.014,.017,.02),.22,.32);dark=mat('Graphite',(.045,.056,.058),.64,.34,grain=41);wood=mat('Walnut',(.18,.059,.023),.04,.35,grain=7);ivory=mat('Paint',(.82,.71,.48));red=mat('Vermilion',(.48,.015,.003));amber=mat('Meter',(.98,.49,.143),0,.42,1.35);led=mat('Pilot',(1,.046,.002),0,.4,6);tape=mat('Ferric',(.056,.018,.009),.26,.49,grain=3)
def finish(a,be=0):
 o=b.context.object;o.data.materials.append(a)
 if be:
  mod=o.modifiers.new('Radius','BEVEL');mod.width=be;mod.segments=3
  o.modifiers.new('Face normals','WEIGHTED_NORMAL')
 return o
def box(x,y,z,w,h,l,a,be=.012,ang=0):
 b.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=b.context.object;o.dimensions=(w,h,l);b.ops.object.transform_apply(location=False,rotation=False,scale=True);o.rotation_euler.z=ang;return finish(a,be)
def cyl(x,y,z,r,h,a,be=.004):
 b.ops.mesh.primitive_cylinder_add(vertices=96,radius=r,depth=h,location=(x,y,z));return finish(a,be)
def label(x,y,z,t,s,a=ivory):
 b.ops.object.text_add(location=(x,y,z));o=finish(a);o.data.body=t;o.data.size=s;o.data.align_x='CENTER';o.data.align_y='CENTER';o.data.extrude=.0006
def ring(x,y,z,r,w,a):
 b.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=w,major_segments=112,minor_segments=8,location=(x,y,z));return finish(a)
box(0,0,-.83,25,17,.4,wood);box(0,0,-.32,4.8,3.62,.59,wood,.067);box(0,0,-.014,4.56,3.52,.12,black,.038);box(0,.49,.05,4.42,2.4,.05,dark);box(0,-1.196,.05,4.42,.94,.055,metal)
for x in [-2.12,2.12]:
 for y in [-1.56,-.61,1.59]:
  cyl(x,y,.083,.04,.014,chrome);box(x,y,.092,.058,.009,.003,black,0,.6+x+y)
rot=[]
for x,r in [(-1.045,.819),(1.045,.648)]:
 y=.59;cyl(x,y,.135,.998,.045,black);cyl(x,y,.209,r,.13,tape)
 for j in range(23):ring(x,y,.276,r-j*.015,.0015,dark)
 b.ops.object.empty_add(location=(x,y,0));hub=b.context.object;rot.append(hub)
 def attach(o):
  o.parent=hub;o.matrix_parent_inverse=hub.matrix_world.inverted()
 attach(cyl(x,y,.30,.345,.054,metal));attach(ring(x,y,.309,.96,.042,metal));attach(ring(x,y,.345,.98,.005,chrome))
 for j in range(3):
  a=j*2*pi/3;X=cos(a);Y=sin(a)
  attach(box(x+.625*X,y+.625*Y,.301,.70,.26,.056,metal,.026,a))
  attach(box(x+.686*X,y+.686*Y,.331,.36,.026,.004,dark,.002,a))
  attach(cyl(x+.235*X,y+.235*Y,.332,.032,.012,black))
  attach(cyl(x+.235*X,y+.235*Y,.34,.018,.009,chrome))
 cyl(x,y,.359,.146,.08,black);cyl(x,y,.402,.118,.023,chrome);cyl(x,y,.422,.057,.024,black)
for x in [-.86,.86]:
 cyl(x,-.473,.18,.109,.19,chrome);cyl(x,-.473,.284,.065,.025,black)
box(0,-.565,.17,1.76,.012,.075,tape)
for sign,r in [(-1,.819),(1,.648)]:
 a=math.asin((r-.106)/math.hypot(.185,1.063))+math.atan2(.185,1.063)
 x1=sign*(1.045+r*cos(a));y1=.59-r*sin(a)
 x2=sign*(.86+.106*cos(a));y2=-.473-.106*sin(a)
 box((x1+x2)/2,(y1+y2)/2,.188,math.hypot(x1-x2,y1-y2),.012,.079,tape,0,math.atan2(y2-y1,x2-x1))
box(0,-.411,.194,1.34,.586,.228,black,.065);box(0,-.41,.317,1.265,.47,.04,metal,.028)
label(0,-.365,.343,'A U R E L',.162,black);label(0,-.522,.343,'S T E R E O    •    7 0 2',.052,black)
needles=[]
for x in [-1.60,-.77]:
 box(x,-1.12,.11,.797,.57,.086,black,.04);box(x,-1.12,.158,.69,.438,.022,amber,.021)
 for j in range(29):
  a=(j-14)*.047;l=.055 if j%4==0 else .027
  box(x+sin(a)*.453,-1.399+cos(a)*.453,.173,.008,l,.003,black if j<21 else red,0,-a)
 label(x,-1.193,.177,'VU',.079,black)
 for j,n in enumerate(['20','10','5','0','3']):label(x+(j-2)*.119,-1.04-.019*(j-2)**2,.177,n,.032,black if j<4 else red)
 o=box(x,-1.15,.187,.009,.36,.008,red,0);needles.append((o,x))
 label(x,-1.50,.085,'L   •   OUTPUT' if x<-1 else 'R   •   OUTPUT',.052,black)
for j,n in enumerate(['REW','STOP','PLAY','FWD','REC']):
 x=-.117+j*.261;box(x,-1.286,.117,.257,.451,.083,black);box(x,-1.3,.18,.217,.397,.117 if j!=2 else .064,metal if j!=4 else red,.019);label(x,-.986,.082,n,.053,black)
 for h in range(3):box(x,-1.435+h*.031,.242 if j!=2 else .215,.155,.009,.004,dark,0)
cyl(.407,-.853,.089,.045,.025,black);cyl(.407,-.853,.105,.031,.02,led)
for x in [1.408,1.895]:
 cyl(x,-1.2,.172,.176,.178,black);cyl(x,-1.2,.27,.151,.033,chrome);box(x,-1.10,.293,.018,.096,.009,black)
 for j in range(21):
  a=-2.41+j*.241;box(x+.215*sin(a),-1.2+.215*cos(a),.082,.009,.033,.005,black,0,-a)
 label(x,-1.505,.084,'LEVEL',.048,black)
for j in range(3):
 cyl(3,1,-.55+j*.153,1,.14,black);cyl(3,1,-.476+j*.153,.97,.012,metal)
for j in range(8):box(-3-.05*j,.42,-.59+j*.07,1.15,2,.062,ivory,.009,.16+j*.03)
def aim(o,t):o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
for pos,c,w,size in [((-4,2,4),(1,.51,.22),520,3),((3,4,3),(.31,.62,1),660,4),((0,-4,5),(1,.78,.57),105,4)]:
 b.ops.object.light_add(type='AREA',location=pos);o=b.context.object;o.data.energy=w;o.data.color=c;o.data.size=size;aim(o,(0,0,0))
b.ops.object.camera_add();cam=b.context.object;S.camera=cam;cam.data.dof.use_dof=True;cam.data.dof.aperture_fstop=.65;cam.data.dof.aperture_blades=8
def frame(n):
 t=n/24
 for j,o in enumerate(rot):o.rotation_euler.z=t*(1.1+j*.35)
 for j,(o,x) in enumerate(needles):
  a=.22+.18*sin(14*t+j)+.1*sin(21*t)+.025*sin(t*39) if 6<t<11 else .51+.016*sin(6*t+j)
  o.rotation_euler.z=a;o.location.x=x-.18*sin(a);o.location.y=-1.35+.18*cos(a)
 if t<4:pos=(-2.55+t*.21,-2.15,2.88);target=(-1.04+t*.065,.35,.30);lens=66
 elif t<9:pos=(-1.9+(t-4)*.21,-3.29,1.58);target=(-1.41+(t-4)*.117,-1.1,.183);lens=61
 else:pos=(1.46-(t-9)*.16,-5.98,5.56+(t-9)*.39);target=(0,-.09,.206);lens=49
 cam.location=pos;aim(cam,target);cam.data.lens=lens;cam.data.dof.focus_distance=(Vector(pos)-Vector(target)).length
 S.render.filepath=os.path.abspath('frames/%04d.png'%n);b.ops.render.render(write_still=True)
args=sys.argv[sys.argv.index('--')+1:]
for n in map(int,args):frame(n)
