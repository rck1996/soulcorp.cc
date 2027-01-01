"""Render real camera-space shadow receivers for the exact linen deformation.
The curtain is invisible to primary camera rays, not to shadow or bounce rays.
Then pack_curtain_shadows derives a soft receiver-only opacity layer relative to
the same render with the curtain entirely hidden. Original backdrop stays unchanged.
"""
import bpy, math, sys
from pathlib import Path
from math import sin,cos,pi
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:]; mode=args[0];frames=[int(x) for x in args[1:]];N=72
out=Path(__file__).parent/'curtain-shadows';out.mkdir(exist_ok=True)
s=bpy.context.scene;s.use_nodes=False
curtains=sorted([o for o in s.objects if o.name.startswith('Pleated linen curtain')],key=lambda o:o.name)
base=[[v.co.copy() for v in o.data.vertices] for o in curtains]
assert len(curtains)==2 and all(len(v)==609 for v in base)
c=next(c for c in s.collection.children if c.name.startswith('22 •'));c.hide_render=True
# Same source scene and orthocamera. Half-resolution receiver sampling, intentionally
# larger than the cloth crop to capture moving cast/contact shadow on adjacent receivers.
s.render.engine='CYCLES';s.cycles.samples=24;s.cycles.use_denoising=False
s.cycles.seed=0;s.cycles.use_animated_seed=False
s.render.film_transparent=False;s.render.resolution_x=1600;s.render.resolution_y=1480;s.render.resolution_percentage=50
s.render.use_border=True;s.render.use_crop_to_border=True
x0,x1,y0,y1=300,800,58,740
s.render.border_min_x=x0/1600;s.render.border_max_x=x1/1600
s.render.border_min_y=1-y1/1480;s.render.border_max_y=1-y0/1480
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB'
s.render.threads_mode='FIXED';s.render.threads=8
for o in curtains:o.visible_camera=False;o.visible_shadow=True
for f in frames:
 if f==-1:
  for o in curtains:o.hide_render=True
 else:
  phase=2*pi*f/N
  for k,(o,verts) in enumerate(zip(curtains,base)):
   o.hide_render=False
   for i in range(29):
    u=i/28;d=Vector((0,0,0));o.data.vertices[i].co=verts[i]
    for j in range(1,21):
     v=(j-.5)/20;th=phase-.52*k-1.4*v;envelope=.50+.50*sin(th-.8)
     pulse=.04+.25*envelope**2+.052*sin(2*th+.8)+.029*sin(3*th+u*3.5)
     flex=v**.78*(pulse+.075*sin(2*pi*u+th*2-2.8*v));side=v**1.4*(.075*sin(th+.8+u*.9)+.024*sin(3*th-u*5))
     idx=j*29+i;prev=(j-1)*29+i;seg=verts[idx]-verts[prev];length=abs(seg.z)
     dx=length*sin(flex);dy=length*sin(side)
     dz=length*(1-math.sqrt(max(0,1-(dx/length)**2-(dy/length)**2)))
     d+=Vector((dx,dy,dz));o.data.vertices[idx].co=verts[idx]+d
   o.data.update()
 s.render.filepath=str(out/f'{mode}-{"base" if f==-1 else f"{f:03}"}.png');bpy.ops.render.render(write_still=True)
 print('RECEIVER',mode,f,flush=True)
