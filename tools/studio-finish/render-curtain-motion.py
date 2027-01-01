import bpy, math, sys, json
from pathlib import Path
from math import sin,cos,pi
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:]; mode=args[0];start=int(args[1]);end=int(args[2]);N=72
out=Path(__file__).parent/'curtain-motion';out.mkdir(exist_ok=True)
s=bpy.context.scene;s.use_nodes=False
curtains=sorted([o for o in s.objects if o.name.startswith('Pleated linen curtain')],key=lambda o:o.name)
base=[[v.co.copy() for v in o.data.vertices] for o in curtains]
assert len(curtains)==2 and all(len(v)==609 for v in base)
# Keep the rail and its loops in the static backdrop. Render only flexible fabric.
for o in s.objects:
 if o.type not in ('LIGHT','CAMERA'): o.hide_render=o not in curtains
s.render.engine='CYCLES';s.cycles.samples=12;s.cycles.use_denoising=False;s.render.film_transparent=True
s.render.resolution_x=1600;s.render.resolution_y=1480;s.render.resolution_percentage=100
# Exact original camera, cropped to both curtains with travel clearance.
s.render.use_border=True;s.render.use_crop_to_border=True
x0,x1,y0,y1=350,720,95,590
s.render.border_min_x=x0/1600;s.render.border_max_x=x1/1600
s.render.border_min_y=1-y1/1480;s.render.border_max_y=1-y0/1480
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
s.render.threads_mode='FIXED';s.render.threads=8
# Integrate bending angles from the fixed top down the fabric. Each vertical fiber retains
# its length. A broad shared wind pulse travels down the suspended linen, plus localized
# fold motion; gravity restores a hanging shape between gusts. All frequencies loop.
for f in range(start,end):
 phase=2*pi*f/N
 for k,(o,verts) in enumerate(zip(curtains,base)):
  for i in range(29):
   u=i/28;d=Vector((0,0,0))
   o.data.vertices[i].co=verts[i] # rod attachment stays exact
   for j in range(1,21):
    v=(j-.5)/20
    # Warm air moves into the room predominantly; it does not swing the two panels in opposition.
    th=phase-.52*k-1.4*v
    envelope=.50+.50*sin(th-.8)
    pulse=.04+.25*envelope**2+.052*sin(2*th+.8)+.029*sin(3*th+u*3.5)
    flex=v**.78*(pulse+.075*sin(2*pi*u+th*2-2.8*v))
    # Slight lateral flow and differently delayed folds; never stretch the vertical fiber.
    side=v**1.4*(.075*sin(th+.8+u*.9)+.024*sin(3*th-u*5))
    idx=j*29+i;prev=(j-1)*29+i;seg=verts[idx]-verts[prev]
    length=abs(seg.z)
    dx=length*sin(flex);dy=length*sin(side)
    dz=length*(1-math.sqrt(max(0,1-(dx/length)**2-(dy/length)**2)))
    d+=Vector((dx,dy,dz))
    o.data.vertices[idx].co=verts[idx]+d
  o.data.update()
 s.render.filepath=str(out/f'{mode}-{f:03}.png');bpy.ops.render.render(write_still=True)
print('DONE',mode,start,end,flush=True)
