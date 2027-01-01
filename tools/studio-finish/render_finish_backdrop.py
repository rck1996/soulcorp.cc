from pathlib import Path
import bpy,sys
mode=sys.argv[sys.argv.index('--')+1];s=bpy.context.scene
out=Path(__file__).parent/'living-studio';out.mkdir(exist_ok=True)
c=next(c for c in s.collection.children if c.name.startswith('22 •'));c.hide_render=True
if bpy.data.objects.get('Icosphere'):bpy.data.objects['Icosphere'].hide_render=True
for o in s.objects:
 if o.name.startswith('Pleated linen curtain'):o.hide_render=True
s.render.engine='CYCLES';s.cycles.samples=48;s.cycles.use_denoising=False
s.render.film_transparent=False;s.render.resolution_x=1360;s.render.resolution_y=1258;s.render.resolution_percentage=100;s.render.use_border=False
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB'
s.render.threads_mode='FIXED';s.render.threads=8
s.render.filepath=str(out/f'backdrop-{mode}.png');bpy.ops.render.render(write_still=True)
