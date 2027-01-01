import bpy,math,sys,json
from mathutils import Vector,Matrix,Quaternion
from pathlib import Path
from math import pi,sin,cos
args=sys.argv[sys.argv.index('--')+1:];mode=args[0];start=int(args[1]);end=int(args[2]);out=Path(__file__).parent/'keylab-motion';out.mkdir(exist_ok=True)
s=bpy.context.scene;s.use_nodes=False;root=bpy.data.objects['22 • Soul — original Atlas rig · ROOT'];rig=bpy.data.objects['Atlas · Rig'];chair=next(c for c in s.collection.children if c.name.startswith('03 • Form'));av=next(c for c in s.collection.children if c.name.startswith('22 •'))
# Object-local source transforms, preserving source dimensions.
chair_roots=[o for o in chair.objects if o.parent not in chair.objects[:]];chair_start={o.name:o.location.copy() for o in chair_roots};delta=Vector((-.08,.44,0));home=Vector((.85,-.64,.09));side=Vector((.53,-.19,.09));seat=Vector((.12,-.186,.57))
for o in s.objects:
 if o.name.startswith('Pleated linen curtain'):o.hide_render=True
if bpy.data.objects.get('Icosphere'):bpy.data.objects['Icosphere'].hide_render=True
s.render.engine='CYCLES';s.cycles.samples=12;s.cycles.use_denoising=False;s.cycles.seed=11;s.cycles.use_animated_seed=False;s.render.film_transparent=False
s.render.use_persistent_data=True
# 1/2 original resolution for the small website patch, same orthographic camera.
W,H=800,740;x0,x1,y0,y1=284,565,250,640;s.render.resolution_x=W;s.render.resolution_y=H;s.render.resolution_percentage=100;s.render.use_border=True;s.render.use_crop_to_border=True;s.render.border_min_x=x0/W;s.render.border_max_x=x1/W;s.render.border_min_y=1-y1/H;s.render.border_max_y=1-y0/H
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB';s.render.threads_mode='FIXED';s.render.threads=8
smooth=lambda t:t*t*(3-2*t)
def aim(name,worldtarget):
 b=rig.pose.bones[name];target=rig.matrix_world.inverted()@Vector(worldtarget);head=b.head.copy();direction=target-head
 if direction.length<1e-8:return
 q=(b.tail-b.head).rotation_difference(direction)
 b.matrix=Matrix.Translation(head)@q.to_matrix().to_4x4()@Matrix.Translation(-head)@b.matrix
 bpy.context.view_layer.update()
def pose_arm(side,wrist,tip):
 a=rig.pose.bones['UpperArm.'+side];b=rig.pose.bones['LowerArm.'+side]
 shoulder=rig.matrix_world@a.head;elbow=rig.matrix_world@b.head;l1=(rig.matrix_world@a.tail-shoulder).length;l2=(rig.matrix_world@b.tail-elbow).length
 d=Vector(wrist)-shoulder;dist=min(d.length,l1+l2-.0002);d=d.normalized();x=(l1*l1-l2*l2+dist*dist)/(2*dist);h=math.sqrt(max(0,l1*l1-x*x));out=Vector((-.33 if side=='L' else .33,-.1,-1));out=(out-d*out.dot(d)).normalized();target=shoulder+d*x+out*h
 aim('UpperArm.'+side,target);aim('LowerArm.'+side,wrist);aim('Hand.'+side,tip)
def hands(amount,phase=None):
 for name,xx,offset in [('L',-.069,0),('R',.164,pi)]:
  b=rig.pose.bones['Hand.'+name];w0=rig.matrix_world@b.head;t0=rig.matrix_world@b.tail
  lift=0 if phase is None else .021*(.5+.5*sin(phase*2+offset))**1.7
  wrist=Vector((xx,.352,.796+lift));tip=Vector((xx,.393,.771+lift))
  pose_arm(name,w0.lerp(wrist,amount),t0.lerp(tip,amount))
# A natural seated variant of the original pose, using the real chair and keypad size.
# enter: 0..35, play: 36..55, walk home: 56..69. Exit reuses the mount in reverse except the final walk.
def configure(f):
 scroll=0;reach=0;play=None
 if f<4:
  t=f/3;pos=home;frame=81;yaw=16+(-151)*smooth(t)
 elif f<14:
  t=(f-4)/9;pos=home.lerp(side,smooth(t));frame=93+((f-4)*3)%24;yaw=-135
 elif f<18:
  t=(f-14)/3;pos=side;frame=81 if f<16 else 208+(f-16)*3;yaw=-135-45*smooth(t)
 elif f<27:
  t=(f-18)/8;u=smooth(t);pos=side.lerp(seat,t**1.25);pos.z=.09+.48*t+.32*sin(pi*t);frame=211+21*u;yaw=180
 elif f<36:
  t=(f-27)/8;scroll=smooth(t);pos=seat+delta*scroll;frame=232;yaw=180;reach=smooth(max(0,(t-.59)/.41))
 elif f<56:
  scroll=1;pos=seat+delta;frame=232;yaw=180;reach=1;play=2*pi*(f-36)/20
 else:
  t=(f-56)/13;pos=side.lerp(home,smooth(max(0,min(1,(t-.23)/.62))));yaw=225-180*smooth(t/.23) if t<.23 else (45+(16-45)*smooth((t-.85)/.15) if t>.85 else 45);frame=81 if t<.23 or t>.85 else 93+((f-56)*3)%24
 for o in chair_roots:o.location=chair_start[o.name]+delta*scroll
 s.frame_set(int(frame),subframe=frame-int(frame));root.location=pos;root.rotation_euler.z=math.radians(yaw);bpy.context.view_layer.update()
 if reach>0:hands(reach,play)
 # For the playing loop, depress the contacted white key by tiny, plausible amounts.
 for key,offset in [('White key 14',0),('White key 24',pi)]:
  o=bpy.data.objects.get(key)
  if o:o.location.z=key_start[key]-(.0018*(.5-.5*sin(play*2+offset)) if play is not None else 0)
 bpy.context.view_layer.update()
key_start={n:bpy.data.objects[n].location.z for n in ['White key 14','White key 24'] if bpy.data.objects.get(n)}
if start==0:
 av.hide_render=True;s.render.filepath=str(out/f'{mode}-baseline.png');bpy.ops.render.render(write_still=True);av.hide_render=False
for f in range(start,end):
 configure(f);s.render.filepath=str(out/f'{mode}-{f:03}.png');bpy.ops.render.render(write_still=True)
print('DONE',mode,start,end,flush=True)
