"""Pack receiver opacity sampled from the real curtain-cast Cycles shadows.
Both lighting modes, 12 directly rendered phases per six-second curtain cycle.
The browser linearly blends adjacent, registered samples at the current phase.
"""
from pathlib import Path
from PIL import Image,ImageFilter
import base64,io,json,sys
import numpy as np
src=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).parent/'curtain-shadows'
out=Path(sys.argv[2]) if len(sys.argv)>2 else src/'packed';out.mkdir(parents=True,exist_ok=True)
meta={}
def luma(image):
 a=np.array(image.convert('RGB').filter(ImageFilter.GaussianBlur(1.5))).astype(np.float32)
 return a@np.array([.2126,.7152,.0722],dtype=np.float32)
phases=list(range(0,72,6))
for mode in ('day','night'):
 base=luma(Image.open(src/f'{mode}-base.png'))
 h,w=base.shape;assert (w,h)==(250,341)
 y,x=np.indices((h,w));edge=np.minimum.reduce([x,w-1-x,y,h-1-y])
 feather=np.clip(edge/18.,0,1)
 alphas=[]
 for frame in phases:
  s=luma(Image.open(src/f'{mode}-{frame:03}.png'))
  # An sRGB-space opacity reproduces the relative luminance reduction from
  # the paired renders without changing or re-rendering the static backdrop.
  # Ignore tiny uncertain differences from Monte Carlo sampling.
  alpha=np.clip((base-s)/np.maximum(base,15)-.018,0,.78)*feather
  alphas.append(alpha)
 A=np.stack(alphas)
 # Suppress isolated Monte Carlo specks: if opacity never differs significantly
 # from noise in any phase, use zero instead of flickering over static objects.
 confidence=np.clip((A.max(axis=0)-.025)/.035,0,1)
 A*=confidence[None,:,:]
 # Modest circular smoothing of successive frames to keep sample noise
 # stable; large displacements from actual cloth geometry stay intact.
 A=.83*A+.085*np.roll(A,1,axis=0)+.085*np.roll(A,-1,axis=0)
 # 4 columns × 3 rows, 2px transparent gutters.
 tw,th=w+2,h+2
 atlas=Image.new('RGBA',(4*tw,3*th))
 locations=[]
 for i,alpha in enumerate(A):
  frame=np.zeros((h,w,4),dtype=np.uint8)
  frame[...,3]=np.round(alpha*255).astype(np.uint8)
  px,py=(i%4)*tw+1,(i//4)*th+1
  atlas.paste(Image.fromarray(frame),(px,py))
  locations.append(dict(x=px,y=py))
 # Lossless alpha preserves the shadow contours; RGB is consistently black.
 f=io.BytesIO();atlas.save(f,format='WEBP',lossless=True,method=6,exact=True)
 name=f'curtain-shadows-{mode}.svg';data=base64.b64encode(f.getvalue()).decode('ascii')
 aw,ah=atlas.size
 (out/name).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{aw}" height="{ah}" viewBox="0 0 {aw} {ah}"><image width="{aw}" height="{ah}" xlink:href="data:image/webp;base64,{data}"/></svg>')
 meta[mode]=dict(src='/assets/studio/'+name,frames=locations,fps=2,w=w,h=h,x=300,y=58,dw=500,dh=682)
 print(mode,'alpha max',A.max(),'opacity delta peak',np.max(np.ptp(A,axis=0)),'nonzero',np.count_nonzero(A>.05),'SVG chars',len(data))
 # QA contact sheet using original registered backdrop + exact curtain phase.
 bg=Image.open(Path(__file__).parent/'living-studio'/f'backdrop-{mode}.png').convert('RGBA')
 cells=[]
 for i in (0,4,8):
  comp=bg.copy()
  frame=np.zeros((h,w,4),dtype=np.uint8);frame[...,3]=np.round(A[i]*255).astype(np.uint8)
  comp.alpha_composite(Image.fromarray(frame).resize((500,682),Image.Resampling.BICUBIC),(300,58))
  comp.alpha_composite(Image.open(Path(__file__).parent/'curtain-motion'/f'{mode}-{phases[i]:03}.png').convert('RGBA'),(350,95))
  cells.append(comp.crop((340,90,720,615)).convert('RGB').resize((380,525)))
 sheet=Image.new('RGB',(380*len(cells),525))
 for i,im in enumerate(cells):sheet.paste(im,(380*i,0))
 sheet.save(src/f'{mode}-qa-sheet.jpg',quality=95)
(out/'curtain-shadows-meta.json').write_text(json.dumps(meta,separators=(',',':')))
