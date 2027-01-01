"""Replace the original vertical mullion with a mechanically open double-hung ash sash."""
import bpy,sys,math,json
from pathlib import Path
from mathutils import Vector
mode,out=sys.argv[sys.argv.index('--')+1:]
out=Path(out);s=bpy.context.scene
original={o.name:(tuple(o.matrix_world[i][j] for i in range(4) for j in range(4)),tuple(o.dimensions)) for o in s.objects}
old=bpy.data.objects['Window center mullion'];coll=old.users_collection[0];wood=bpy.data.materials['Window warm ash']
bpy.data.objects.remove(old,do_unlink=True)
def box(name,xyz,dim,mat,bevel=.0025):
 bpy.ops.mesh.primitive_cube_add(size=1,location=xyz);o=bpy.context.object;o.name=name;o.dimensions=dim
 for c in list(o.users_collection):c.objects.unlink(o)
 coll.objects.link(o);bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 o.data.materials.append(mat)
 if bevel:
  b=o.modifiers.new('Soft sash joinery','BEVEL');b.width=bevel;b.segments=3
  o.modifiers.new('Corner normals','WEIGHTED_NORMAL')
 return o
# Fixed outside scenery is a stylized matte painting behind the wall, not glass.
# Preserve its original framing; camera-only visibility leaves the real aperture clear for lighting.
for name in ('Sky beyond the window','Distant mountains','Low city horizon','Setting sun outside frame','Moon outside frame'):
 o=bpy.data.objects.get(name)
 if o:
  o.location.x-=.025
  o.visible_shadow=False;o.visible_diffuse=False;o.visible_glossy=True;o.visible_transmission=True;o.visible_volume_scatter=False
# Original opening inside fixed outer frame: y=.013 to .947; z=1.198 to 1.987.
# The fixed upper sash and fully raised lower sash overlap on separate tracks.
glass=bpy.data.materials.new('Sash • clear thin glazing');glass.use_nodes=True
n=glass.node_tree.nodes;n.clear();l=glass.node_tree.links
t=n.new('ShaderNodeBsdfTransparent');t.inputs[0].default_value=(.94,.97,1,1)
g=n.new('ShaderNodeBsdfGlossy');g.inputs['Roughness'].default_value=.12;g.inputs['Color'].default_value=(.79,.91,1,1)
f=n.new('ShaderNodeFresnel');f.inputs['IOR'].default_value=1.45
mix=n.new('ShaderNodeMixShader');l.new(f.outputs[0],mix.inputs[0]);l.new(t.outputs[0],mix.inputs[1]);l.new(g.outputs[0],mix.inputs[2]);dest=n.new('ShaderNodeOutputMaterial');l.new(mix.outputs[0],dest.inputs['Surface'])
def sash(label,x,z0,z1):
 w=.926;rail=.033;side=.028
 box(label+' • bottom rail',(x,.48,z0+rail/2),(.024,w,rail),wood)
 box(label+' • top rail',(x,.48,z1-rail/2),(.024,w,rail),wood)
 for y in (.48-w/2+side/2,.48+w/2-side/2):
  box(label+' • side stile',(x,y,(z0+z1)/2),(.024,side,z1-z0-rail*2),wood)
 box(label+' • thin pane',(x,.48,(z0+z1)/2),(.002,w-side*2,z1-z0-rail*2),glass,0)
# Outer fixed top pane ~39cm tall; inner lower sash rises ~36cm; clear opening ~36cm.
sash('Window fixed upper sash',-1.462,1.591,1.986)
sash('Window lower sash raised',-1.422,1.557,1.952)
# Real exposed side running channels and small lift grip on raised lower meeting rail.
for y in (.022,.938):
 box('Window sash vertical track',(-1.438,y,1.592),(.013,.010,.779),wood,.0015)
brass=bpy.data.materials.get('Amber oak trim')
metal=bpy.data.materials.new('Sash • aged bronze lift');metal.diffuse_color=(.22,.12,.055,1);metal.use_nodes=True
p=metal.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(.22,.12,.055,1);p.inputs['Metallic'].default_value=.68;p.inputs['Roughness'].default_value=.38
for y in (.434,.526):box('Window lift pull mount',(-1.405,y,1.574),(.021,.014,.018),metal)
box('Window lift pull grip',(-1.390,.48,1.574),(.009,.094,.01),metal,.003)
# No curtain/furniture/lighting transformations.
bpy.context.view_layer.update()
allowed={'Window center mullion','Sky beyond the window','Distant mountains','Low city horizon','Setting sun outside frame','Moon outside frame'}
after={o.name:(tuple(o.matrix_world[i][j] for i in range(4) for j in range(4)),tuple(o.dimensions)) for o in s.objects}
changed=[name for name,v in original.items() if name not in allowed and (name not in after or max(abs(x-y) for a,b in zip(v,after[name]) for x,y in zip(a,b))>1e-5)]
assert not changed,changed
s.render.engine='CYCLES';s.cycles.samples=64;s.cycles.use_denoising=False
s.render.resolution_x=1600;s.render.resolution_y=1480;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB';s.render.film_transparent=False;s.render.use_border=False
s.render.filepath=str(out/f'polished-{mode}.png')
bpy.ops.wm.save_as_mainfile(filepath=str(out/f'SoulCity-Studio-Polished-{mode}.blend'))
bpy.ops.render.render(write_still=True)
print('Validated unchanged non-window objects:',len(original)-len(allowed),'Clear vertical gap: 359 mm, dual sash tracks, no pane across lower opening',flush=True)
