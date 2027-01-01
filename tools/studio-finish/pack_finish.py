"""Pack versioned, locally verifiable Studio assets, leaving v1 paths intact."""
from pathlib import Path
from PIL import Image,ImageFilter
from scipy.ndimage import gaussian_filter
import base64,io,json,subprocess,sys,numpy as np
base=Path(__file__).parent
site=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else base.parent/'site';proofdir=Path(sys.argv[2]).resolve() if len(sys.argv)>2 else base.parent/'finish';out=site/'assets/studio/finish-v2';out.mkdir(parents=True,exist_ok=True)
meta=json.loads((site/'assets/studio/living-meta.json').read_text())
def pack(im,name,view=None,q=80):
 w,h=im.size;sw,sh=view or im.size;buf=io.BytesIO();im.save(buf,format='WEBP',quality=q,method=6,exact=False)
 data=base64.b64encode(buf.getvalue()).decode()
 (out/name).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{sw}" height="{sh}" viewBox="0 0 {sw} {sh}"><image width="{sw}" height="{sh}" xlink:href="data:image/webp;base64,{data}"/></svg>')
 print(name,len(data))
def clean(im):
 # Modest joint bilateral (camera-space), retains subtle procedural grain and key edges.
 a=np.asarray(im.convert('RGB'),dtype=np.float32);guide=gaussian_filter(a,sigma=(.65,.65,0))
 pad=np.pad(a,((2,2),(2,2),(0,0)),mode='edge');gpad=np.pad(guide,((2,2),(2,2),(0,0)),mode='edge');h,w=a.shape[:2];out=np.zeros_like(a);weight_sum=np.zeros((h,w),dtype=np.float32)
 for dy in range(-2,3):
  for dx in range(-2,3):
   b=pad[dy+2:dy+2+h,dx+2:dx+2+w];g=gpad[dy+2:dy+2+h,dx+2:dx+2+w]
   wt=np.exp(-(dx*dx+dy*dy)/3.5 - np.mean((g-guide)**2,axis=2)/(2*13**2));out+=b*wt[...,None];weight_sum+=wt
 softened=Image.fromarray(np.clip(out/weight_sum[...,None],0,255).astype('uint8'))
 return Image.blend(im.convert('RGB'),softened,.58).filter(ImageFilter.UnsharpMask(radius=.7,percent=35,threshold=3))
def pathfix(obj):
 if isinstance(obj,str) and obj.startswith('/assets/studio/'):return obj.replace('/assets/studio/','/assets/studio/finish-v2/',1)
 if isinstance(obj,list):return [pathfix(x) for x in obj]
 if isinstance(obj,dict):return {k:pathfix(v) for k,v in obj.items()}
 return obj
# The existing geometry/clip packers remain in source. Shadow QA assumes 1600px backdrop,
# so generate its original-size input from the new web backdrop solely for the contact sheet.
for mode in ('day','night'):
 src=base/'living-studio'/f'backdrop-{mode}.png';im=clean(Image.open(src))
 pack(im,f'living-backdrop-{mode}.svg',q=82)
 im.resize((1600,1480),Image.Resampling.BICUBIC).save(src)
 proof=clean(Image.open(proofdir/f'polished-{mode}.png').resize((1360,1258),Image.Resampling.LANCZOS))
 pack(proof,f'studio-sunset-{mode}.svg',(1600,1480),q=82)
subprocess.run([sys.executable,str(base/'pack-curtain-motion.py'),str(base/'curtain-motion'),str(out)],check=True)
subprocess.run([sys.executable,str(base/'pack_curtain_shadows.py'),str(base/'curtain-shadows'),str(out)],check=True)
subprocess.run([sys.executable,str(base/'pack_keylab_motion.py'),str(base/'keylab-motion'),str(out)],check=True)
cloth=json.loads((out/'curtain-cloth-meta.json').read_text())
shadow=json.loads((out/'curtain-shadows-meta.json').read_text())
session=json.loads((out/'keylab-motion-meta.json').read_text())
for mode,a in meta['modes'].items():
 a['cloth']=pathfix(cloth[mode]);a['session']=pathfix(session[mode]);a['shadow']=pathfix(shadow[mode])
 a['background']=f'/assets/studio/finish-v2/living-backdrop-{mode}.svg'
 # Separate fallback poster: first cloth phase from the new material and exact coordinates.
 pp=cloth[mode]['pieces'];w=max(p['sx']+p['w'] for p in pp)+2;h=max(p['sy']+p['h'] for p in pp)+2
 tile=Image.new('RGBA',(w,h));frame=Image.open(base/'curtain-motion'/f'{mode}-000.png').convert('RGBA')
 for p in pp:
  x,y=p['x']-350,p['y']-95;im=frame.crop((x,y,x+p['w'],y+p['h']))
  rgb=im.convert('RGB').filter(ImageFilter.MedianFilter(3));rgb.putalpha(im.getchannel('A'))
  tile.paste(rgb,(p['sx'],p['sy']))
 pack(tile,f'living-curtains-{mode}.svg',q=82)
 a['curtain']=f'/assets/studio/finish-v2/living-curtains-{mode}.svg';a['pieces']=pp
# Shared unchanged rig atlases, floor/screen/cup anchors and actor proportions are retained.
(out/'living-meta.json').write_text(json.dumps(meta,separators=(',',':')))
# Extra pack metadata is redundant in production; remove only work-generated duplicates.
for n in ('curtain-cloth-meta.json','curtain-shadows-meta.json','keylab-motion-meta.json'):(out/n).unlink()
