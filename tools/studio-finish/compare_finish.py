from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
root=Path(__file__).parent
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def title(draw,text,pos,size=32,color='#f5ece1',weight=False):draw.text(pos,text,font=ImageFont.truetype(bold if weight else font,size),fill=color)
out=root/'finish'
for mode,orig in [('day','SoulCity-Studio-Atardecer.png'),('night','SoulCity-Studio-Atardecer-Noche.png')]:
 a=Image.open(root/orig).convert('RGB');b=Image.open(out/f'polished-{mode}.png').convert('RGB')
 # 2 scenes at 780px each + same-pixel crop pairs.
 c=Image.new('RGB',(1640,1150),'#1f1d1a');d=ImageDraw.Draw(c)
 title(d,'SOULCORP · Studio refinado', (30,18),34,weight=True)
 title(d,'Golden hour' if mode=='day' else 'After hours',(1340,29),24,'#e8b098')
 title(d,'Antes', (30,75),25,weight=True);title(d,'Después', (840,75),25,weight=True)
 for k,im in enumerate([a,b]):
  w=770;h=712;p=im.resize((w,h),Image.Resampling.LANCZOS);c.paste(p,(30+810*k,109))
 title(d,'Detalle · mismas coordenadas en ambos renders', (30,839),25,weight=True)
 for k,im in enumerate([a,b]):
  for j,(label,box) in enumerate([('Lino y madera',(360,280,635,555)),('Acabados y contacto',(495,765,770,1040)),('Veta del piso',(1000,1030,1275,1305))]):
   px=30+810*k+260*j
   title(d,label,(px,879),19,'#e8b098')
   piece=im.crop(box).resize((246,246),Image.Resampling.LANCZOS);c.paste(piece,(px,905))
 c.save(out/f'Comparacion-Studio-{mode}.jpg',quality=94,subsampling=0)
