import bpy,sys
from pathlib import Path
mode=sys.argv[sys.argv.index('--')+1];s=bpy.context.scene
# Retain the actual matte artwork as a light-receiving exterior environment.
# A narrow gap separates it from the outer wall. It doesn't cast shadows into the opening.
for name in ('Sky beyond the window','Distant mountains','Low city horizon','Setting sun outside frame','Moon outside frame'):
 o=bpy.data.objects.get(name)
 if o:
  o.visible_transmission=True;o.visible_glossy=True;o.visible_diffuse=True;o.visible_volume_scatter=True
# Use glass as single-surface glazing rather than two solid slabs (four transparent interfaces).
m=bpy.data.materials['Sash • clear thin glazing'];n=m.node_tree.nodes
mix=next(x for x in n if x.type=='MIX_SHADER')
# Tinted reflected fraction; shallow-angle reflection still physically motivated, but no high-loss double glazing.
for li in list(mix.inputs[0].links):m.node_tree.links.remove(li)
mix.inputs[0].default_value=.05
for o in list(bpy.data.objects):
 if o.name.startswith(('Window fixed upper sash • thin pane','Window lower sash raised • thin pane')):
  w,h=o.dimensions.y,o.dimensions.z
  old=o.data;mesh=bpy.data.meshes.new('Single sheet • '+o.name)
  mesh.from_pydata([(0,-w/2,-h/2),(0,w/2,-h/2),(0,w/2,h/2),(0,-w/2,h/2)],[],[(0,1,2,3)]);mesh.update();mesh.materials.append(m);o.data=mesh
  for mod in list(o.modifiers):o.modifiers.remove(mod)
s.cycles.transparent_max_bounces=16
# Quick window-only render to verify sky through glass before further render tasks.
bpy.ops.wm.save_as_mainfile(filepath=bpy.data.filepath)
s.render.resolution_x=1600;s.render.resolution_y=1480;s.render.resolution_percentage=100;s.cycles.samples=32
s.render.use_border=True;s.render.use_crop_to_border=True
s.render.border_min_x=.21;s.render.border_max_x=.42;s.render.border_min_y=.61;s.render.border_max_y=.94
s.render.filepath=str(Path(__file__).parent/'finish'/f'crop-{mode}.png');bpy.ops.render.render(write_still=True)
