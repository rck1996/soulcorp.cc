from PIL import Image,ImageFilter
from pathlib import Path
import base64,io,json,sys
src=Path(sys.argv[1]);out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
metadata={}
for mode in ('day','night'):
 frames=[Image.open(src/f'{mode}-{f:03}.png').convert('RGBA') for f in range(72)]
 bounds=[]
 for x0,x1 in [(0,180),(180,370)]:
  boxes=[im.crop((x0,0,x1,495)).getbbox() for im in frames]
  box=(max(0,min(b[0] for b in boxes)+x0-2),max(0,min(b[1] for b in boxes)-2),min(370,max(b[2] for b in boxes)+x0+2),min(495,max(b[3] for b in boxes)+2))
  bounds.append(box)
 pieces=[];tileW=0;tileH=0
 for l,t,r,b in bounds:
  pieces.append(dict(sx=tileW,sy=0,w=r-l,h=b-t,x=350+l,y=95+t));tileW+=r-l+2;tileH=max(tileH,b-t)
 sheets=[];locations=[]
 for group in range(3):
  cols,rows=6,4
  atlas=Image.new('RGBA',(cols*(tileW+2),rows*(tileH+2)))
  for i in range(24):
   x=(i%cols)*(tileW+2);y=(i//cols)*(tileH+2)
   for piece,box in zip(pieces,bounds):
    im=frames[group*24+i].crop(box)
    # Reduce sample grain without changing the rendered silhouette/alpha.
    rgb=im.convert('RGB').filter(ImageFilter.MedianFilter(3));rgb.putalpha(im.getchannel('A'))
    atlas.paste(rgb,(x+piece['sx'],y+piece['sy']))
   locations.append({'atlas':group,'x':x,'y':y})
  f=io.BytesIO();atlas.save(f,format='WEBP',quality=75,method=4,exact=True)
  w,h=atlas.size;name=f'curtain-cloth-{mode}-{group}.svg';data=base64.b64encode(f.getvalue()).decode('ascii')
  (out/name).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><image width="{w}" height="{h}" xlink:href="data:image/webp;base64,{data}"/></svg>')
  sheets.append('/assets/studio/'+name);print(name,len(data),w,h,flush=True)
 metadata[mode]={'fps':12,'sheets':sheets,'frames':locations,'pieces':pieces}
(out/'curtain-cloth-meta.json').write_text(json.dumps(metadata,separators=(',',':')))
