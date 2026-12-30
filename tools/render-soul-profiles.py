"""Run with Blender 4.x:
blender -b -P tools/render-soul-profiles.py -- /path/to/Atlas_Rostro_Poses.glb /tmp/soul-profiles
"""
import bpy, math, pathlib, sys
from mathutils import Vector, Matrix

source, target = map(pathlib.Path, sys.argv[sys.argv.index('--')+1:])
target.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.fps=24
bpy.ops.import_scene.gltf(filepath=str(source.resolve()))
s.frame_set(81)
bpy.context.view_layer.update()
dg=bpy.context.evaluated_depsgraph_get()
pts=[]
for o in s.objects:
    if o.type=='MESH' and o.name!='Icosphere':
        ev=o.evaluated_get(dg)
        pts.extend(ev.matrix_world @ Vector(c) for c in ev.bound_box)
mn=Vector(tuple(min(p[i] for p in pts) for i in range(3)))
mx=Vector(tuple(max(p[i] for p in pts) for i in range(3)))
center=(mn+mx)/2
height=mx.z-mn.z
bpy.ops.object.camera_add(location=center+Vector((height*.35,-height*4,height*.42)))
cam=bpy.context.object
cam.data.type='ORTHO'
cam.data.ortho_scale=height*1.46
s.camera=cam
world=bpy.data.worlds.new('Soft world')
s.world=world
world.use_nodes=True
world.node_tree.nodes.get('Background').inputs[0].default_value=(.72,.77,.83,1)
world.node_tree.nodes.get('Background').inputs[1].default_value=.55
def area(name,xyz,energy,color,size):
    bpy.ops.object.light_add(type='AREA',location=center+Vector(xyz)*height)
    o=bpy.context.object
    o.name=name
    o.data.energy=energy*height**2
    o.data.color=color
    o.data.shape='DISK'
    o.data.size=size*height
area('Key',(-3,-4,5),160,(1,.88,.71),4)
area('Fill',(3,-2,2),90,(.8,.88,1),3)
area('Rim',(1,3,4),120,(1,.91,.78),3)
s.render.engine='CYCLES'
s.cycles.samples=48
s.cycles.use_denoising=False
s.render.resolution_x=s.render.resolution_y=320
s.render.resolution_percentage=100
s.render.film_transparent=True
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGBA'
s.view_settings.view_transform='Standard'
s.view_settings.exposure=.35
rig=[cam]+[o for o in s.objects if o.type=='LIGHT']
locations={o.name:o.location.copy() for o in rig}
def frame(name,i,f,deg):
    rot=Matrix.Rotation(math.radians(deg),3,'Z')
    for o in rig:
        o.location=center+rot@(locations[o.name]-center)
        o.rotation_euler=(center-o.location).to_track_quat('-Z','Y').to_euler()
    s.frame_set(f)
    bpy.context.view_layer.update()
    s.render.filepath=str(target.resolve()/f'{name}-{i:02}.png')
    bpy.ops.render.render(write_still=True)
for side,deg in [('left',80),('right',-90)]:
    for name,frames in {
        'idle-side':[81],
        'walk':list(range(93,117)),
        'sitdown':list(range(208,233,3))+[232],
        'sitting':[232],
        'stand':list(range(244,265,3))+[265],
    }.items():
        for i,f in enumerate(frames):
            frame(name+'-'+side,i,f,deg)
    for i,t in enumerate([0,.035,.10,.22,.38,.56,.73,.87,.96,1]):
        frame('turn-'+side,i,81,deg*t)
