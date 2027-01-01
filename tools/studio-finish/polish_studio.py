"""Studio finishing pass on the existing cozy scene. No geometry, camera or equipment
changes. Baked web layers should be regenerated from these day/night materials.
Run from original Blender file; output in named folder, leaving originals untouched.
"""
import bpy, sys, math, json
from pathlib import Path
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:]
mode=args[0]; out=Path(args[1]);out.mkdir(parents=True,exist_ok=True)
scene=bpy.context.scene
report={"mode":mode,"wood":[],"plaster":[],"cloth":[],"finish":[],"ao":[],"lights":[],"translucence":[],"glow":[]}
# Physical measurements in scene units, same scale for all objects and tiles.
def pbsdf(m):return m.node_tree.nodes.get('Principled BSDF') if m.node_tree else None
def node(m,typ,name,at):
 n=m.node_tree.nodes.new(typ);n.label=name;n.name="Studio finish · "+name;n.location=at;return n
def link(m,a,b):m.node_tree.links.new(a,b)
def shader(m,color=None,rough=None,bump=None,scale=(1,1,1),coords='world',ao=False,detail=2.0):
 """Noise field stays in real scene coordinates (not repeated on each plank).
 color is a pair of multipliers; rough is absolute deviation around original.
 bump is (distance metres, strength). AO masks just the short-range contact.
 """
 p=pbsdf(m);nt=m.node_tree
 if p is None:return
 tex=node(m,'ShaderNodeTexCoord','Fabric UV' if coords=='uv' else 'Global coordinates',(-1150,220))
 mul=node(m,'ShaderNodeVectorMath','Grain orientation',(-950,220));mul.operation='MULTIPLY';mul.inputs[1].default_value=scale
 if coords=='uv':link(m,tex.outputs['UV'],mul.inputs[0])
 else:
  # Geometry Position is a shared metric-space coordinate, conserving board texture direction.
  geom=node(m,'ShaderNodeNewGeometry','Metric surface position',(-1150,440));link(m,geom.outputs['Position'],mul.inputs[0])
 noise=node(m,'ShaderNodeTexNoise','Fine procedural surface',(-760,220));noise.inputs['Scale'].default_value=1;noise.inputs['Detail'].default_value=detail;noise.inputs['Roughness'].default_value=.58
 link(m,mul.outputs[0],noise.inputs['Vector'])
 source=None
 if color:
  old=tuple(p.inputs['Base Color'].default_value)
  ramp=node(m,'ShaderNodeValToRGB','Understated tonal grain',(-560,340))
  ramp.color_ramp.elements[0].position=.15;ramp.color_ramp.elements[1].position=.85
  for e,fac in zip(ramp.color_ramp.elements,color): e.color=tuple(min(1,max(0,c*fac)) for c in old[:3])+(1,)
  link(m,noise.outputs['Fac'],ramp.inputs['Fac']); source=ramp.outputs['Color']
 if rough:
  cur=p.inputs['Roughness'].default_value
  remap=node(m,'ShaderNodeMapRange','Roughness microvariation',(-540,100));remap.clamp=True
  remap.inputs['From Min'].default_value=.12;remap.inputs['From Max'].default_value=.88
  remap.inputs['To Min'].default_value=max(.05,cur-rough);remap.inputs['To Max'].default_value=min(.98,cur+rough)
  link(m,noise.outputs['Fac'],remap.inputs['Value']);link(m,remap.outputs[0],p.inputs['Roughness'])
 if bump:
  b=node(m,'ShaderNodeBump','Microscopic normal relief',(-340,-150)); b.inputs['Strength'].default_value=bump[1];b.inputs['Distance'].default_value=bump[0];link(m,noise.outputs['Fac'],b.inputs['Height']);link(m,b.outputs['Normal'],p.inputs['Normal'])
 if ao:
  ac=node(m,'ShaderNodeAmbientOcclusion','Contact depth · local',(-570,580));ac.samples=3;ac.inputs['Distance'].default_value=.075
  # Never generate black outlines: 18% upper bound, physically-lit Cycles first.
  blend=node(m,'ShaderNodeMixRGB','Restrained cavity shading',(-330,440));blend.blend_type='MULTIPLY';blend.inputs[0].default_value=.18
  if source:link(m,source,blend.inputs[1])
  else:blend.inputs[1].default_value=p.inputs['Base Color'].default_value
  link(m,ac.outputs['AO'],blend.inputs[2]);source=blend.outputs[0];report['ao'].append(m.name)
 if source:link(m,source,p.inputs['Base Color'])
# Determine wood direction by board type; floor and shelves run along X, vertical slats run upward.
for mat in bpy.data.materials:
 n=mat.name.lower();p=pbsdf(mat)
 if not p:continue
 if mat.name.startswith('Oak floor'):
  shader(mat,color=(.89,1.09),rough=.045,bump=(.00115,.15),scale=(2.3,77,58),ao=True);report['wood'].append(mat.name)
 elif mat.name in ('Zinus light natural top','Amber oak trim','Window warm ash','Reading lamp dark oak','Smoked oak architectural trim','walnut'):
  shader(mat,color=(.88,1.105),rough=.055,bump=(.0011,.16),scale=(3,91,66),ao=mat.name in ('Zinus light natural top','Amber oak trim','Window warm ash'));report['wood'].append(mat.name)
 elif mat.name.startswith('Warm slat grain'):
  shader(mat,color=(.87,1.12),rough=.055,bump=(.00115,.14),scale=(74,80,3.5),ao=True);report['wood'].append(mat.name)
 elif mat.name in ('Sunset almond limewash','Muted terracotta plaster','Dark muted olive brown wainscot','Muted eucalyptus plaster'):
  shader(mat,color=(.955,1.045),rough=.025,bump=(.0009,.14),scale=(43,43,43),ao=True,detail=3);report['plaster'].append(mat.name)
 elif any(k in n for k in ('spruce','mahogany','okoume','fretboard','tinted maple','woodgrain','dark walnut cheek')):
  shader(mat,color=(.91,1.09),rough=.045,bump=(.00055,.13),scale=(72,2.5,74));report['wood'].append(mat.name)
 elif mat.name=='Linen curtain oatmeal':
  shader(mat,color=(.94,1.06),rough=.03,bump=(.00055,.19),scale=(46,124,1),coords='uv',detail=2)
  p.inputs['Sheen Weight'].default_value=.28;p.inputs['Sheen Roughness'].default_value=.64
  nt=mat.node_tree;outnode=next(n for n in nt.nodes if n.type=='OUTPUT_MATERIAL')
  translucent=node(mat,'ShaderNodeBsdfTranslucent','Diffuse light through linen',(-100,-180))
  # The same procedural, warm cloth palette controls reflected and transmitted light.
  if p.inputs['Base Color'].is_linked:link(mat,p.inputs['Base Color'].links[0].from_socket,translucent.inputs['Color'])
  else:translucent.inputs['Color'].default_value=p.inputs['Base Color'].default_value
  mix=node(mat,'ShaderNodeMixShader','Thin fabric · soft transmission',(150,0));mix.inputs[0].default_value=.15
  link(mat,p.outputs['BSDF'],mix.inputs[1]);link(mat,translucent.outputs[0],mix.inputs[2]);link(mat,mix.outputs[0],outnode.inputs['Surface'])
  report['translucence'].append(mat.name);report['cloth'].append(mat.name)
 elif any(k in n for k in ('identity opaque black textile','identity back mesh charcoal','graphite felt','wall moss','wall oatmeal','black textured vinyl')):
  shader(mat,color=(.95,1.05),rough=.035,bump=(.00065,.19),scale=(120,120,120),ao=True);p.inputs['Sheen Weight'].default_value=.20;report['cloth'].append(mat.name)
 elif any(k in n for k in ('lacquer','painted diecast','powdercoat','powder coated','nt1 black satin body','sm57 dark grey enamel','microphone woven metal wire','brushed metal','brushed chrome','anodised aluminium','anodized red','anodised metal','pedal knobs dark abs','dark satin metal')):
  glossy='lacquer' in n and 'orange' not in n
  shader(mat,rough=.06 if not glossy else .035,bump=(.00018,.09) if not glossy else None,scale=(115,115,115))
  if glossy:p.inputs['Coat Weight'].default_value=.16;p.inputs['Coat Roughness'].default_value=.21
  report['finish'].append(mat.name)
 # Tiny practical indicator emission. Existing status LEDs that are already emissive remain small.
 if 'screen ' in n:
  p.inputs['Emission Strength'].default_value=min(.42,p.inputs['Emission Strength'].default_value*1.10)
  report['glow'].append(mat.name)
 elif any(k in n for k in ('green pad led','red pad led','yellow pad led','orange status led')):
  p.inputs['Emission Color'].default_value=p.inputs['Base Color'].default_value
  p.inputs['Emission Strength'].default_value=.20 if mode=='day' else .32
  report['glow'].append(mat.name)
# Stable mesh UV mapping for the curtain; a material-space woven field follows deforming fibers.
for o in scene.objects:
 if o.name.startswith('Pleated linen curtain'):
  assert len(o.data.vertices)==609
  uv=o.data.uv_layers.active or o.data.uv_layers.new(name='Linen pinned fibers UV')
  for face in o.data.polygons:
   for i in face.loop_indices:
    k=o.data.loops[i].vertex_index;uv.data[i].uv=(k%29/28, k//29/20)
  o.data.uv_layers.active=uv
# Original practical-light layout and colors are retained, just slightly softened.
for o in scene.objects:
 if o.type!='LIGHT':continue
 d=o.data
 if d.type=='AREA':d.size*=1.08
 if d.type=='POINT':d.shadow_soft_size*=1.14
 # Original fill and soft warm bounce maintain intended atmosphere.
 if o.name=='Cool fill':d.energy*=.96
 report['lights'].append(o.name)
# Cycles already gives ray-traced bounce/cast shadows; retain realistic transport and use
# short-range AO only above. Unchanged camera and projection are necessary for living web layers.
scene.render.engine='CYCLES';scene.cycles.max_bounces=12;scene.cycles.diffuse_bounces=4
scene.cycles.samples=64;scene.cycles.use_denoising=False
scene.cycles.seed=0;scene.cycles.use_animated_seed=False
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
scene.view_settings.exposure=.10 if mode=='day' else .13
# Tiny compositor glow, only highlights above threshold. Keep it for final still/backdrop.
scene.use_nodes=True;nt=scene.node_tree;nt.nodes.clear();r=nt.nodes.new('CompositorNodeRLayers');r.location=(-320,40)
glare=nt.nodes.new('CompositorNodeGlare');glare.name='Studio restrained emissive halo';glare.glare_type='FOG_GLOW';glare.quality='HIGH';glare.threshold=1.25;glare.size=6;glare.mix=-.93;glare.location=(-40,40)
comp=nt.nodes.new('CompositorNodeComposite');comp.location=(230,40);nt.links.new(r.outputs['Image'],glare.inputs['Image']);nt.links.new(glare.outputs['Image'],comp.inputs['Image'])
report['tone']={'view':scene.view_settings.view_transform,'look':scene.view_settings.look,'exposure':scene.view_settings.exposure}
# No arbitrary volumetrics or artificial mirror effects: the warm small space stays clear.
scene.render.resolution_x=1600;scene.render.resolution_y=1480;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGB';scene.render.film_transparent=False
scene.render.use_border=False;scene.render.threads_mode='FIXED';scene.render.threads=8
scene['Studio finish version']='2 — material depth, linen transmission, local contact shadow, practical bloom'
bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=str(out/f'SoulCity-Studio-Polished-{mode}.blend'),compress=True)
(out/f'finish-{mode}.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
# Proof still, same original camera and scale.
scene.render.filepath=str(out/f'polished-{mode}.png');bpy.ops.render.render(write_still=True)
print('FINISH',mode,report,flush=True)
