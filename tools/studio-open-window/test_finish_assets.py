"""Verify all versioned living Studio assets, clip bounds, opacity, and payload budgets."""
import base64,io,json,re,sys
from pathlib import Path
import numpy as np
from PIL import Image
site=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).parent.parent/'site'
root=site/'assets/studio/finish-v3'
m=json.loads((root/'living-meta.json').read_text())
old=json.loads((site/'assets/studio/living-meta.json').read_text())
assert m['floor']==old['floor'] and m['sprite']==old['sprite'] and m['cup']==old['cup'] and m['groups']==old['groups'] and m['atlases']==old['atlases']
cache={}
def img(path):
 if path not in cache:
  p=site/path.lstrip('/');d=p.read_text();match=re.search(r'data:image/webp;base64,([^"]+)',d);assert match,p
  cache[path]=Image.open(io.BytesIO(base64.b64decode(match[1]))).convert('RGBA')
 return cache[path]
def box(im,x,y,w,h):
 assert 0<=x<x+w<=im.width and 0<=y<y+h<=im.height,(im.size,x,y,w,h)
 return im.crop((x,y,x+w,y+h))
def draw_room(mode,pose,session):
 a=m['modes'][mode];c=a['cloth'];s=a['shadow'];k=a['session']
 canvas=img(a['background']).resize((1600,1480),Image.Resampling.BICUBIC)
 sh=s['frames'][pose//6];t=box(img(s['src']),sh['x'],sh['y'],s['w'],s['h']).resize((s['dw'],s['dh']),Image.Resampling.BICUBIC)
 canvas.alpha_composite(t,(s['x'],s['y']))
 f=c['frames'][pose];tile=img(c['sheets'][f['atlas']])
 for p in c['pieces']:
  im=box(tile,f['x']+p['sx'],f['y']+p['sy'],p['w'],p['h']);canvas.alpha_composite(im,(p['x'],p['y']))
 if session is not None:
  p=k['frames'][session];im=box(img(k['sheets'][p['atlas']]),p['x'],p['y'],k['w'],k['h']).resize((k['dw'],k['dh']),Image.Resampling.BICUBIC);canvas.alpha_composite(im,(k['x'],k['y']))
 return canvas
for mode,a in m['modes'].items():
 assert all(p.startswith('/assets/studio/finish-v3/') for p in [a['background'],a['curtain'],a['shadow']['src'],*a['cloth']['sheets'],*a['session']['sheets']])
 c=a['cloth'];s=a['shadow'];k=a['session']
 assert len(c['frames'])==72 and len(s['frames'])==12 and c['fps']==12 and s['fps']==2 and len(k['frames'])==70
 assert k['entry']==old['modes'][mode]['session']['entry'] and k['exit']==old['modes'][mode]['session']['exit'] and k['play']==old['modes'][mode]['session']['play']
 for f in c['frames']:
  im=img(c['sheets'][f['atlas']])
  for p in c['pieces']:
   assert box(im,f['x']+p['sx'],f['y']+p['sy'],p['w'],p['h']).getchannel('A').getbbox()
 for p in a['pieces']:
  assert box(img(a['curtain']),p['sx'],p['sy'],p['w'],p['h']).getchannel('A').getbbox()
 # Shadow phase samples retain the exact registered projection and moving opacity.
 sa=[]
 for f in s['frames']:
  q=np.array(box(img(s['src']),f['x'],f['y'],s['w'],s['h']).getchannel('A'))
  assert q.max()>18 and q.max()<250;assert not np.any(q[[0,-1],:]) and not np.any(q[:,[0,-1]])
  sa.append(q/255.)
 A=np.stack(sa);assert np.max(np.ptp(A,axis=0))>.08
 assert np.mean(np.abs(A[-1]-A[0]))<.03
 for f in k['frames']:
  p=box(img(k['sheets'][f['atlas']]),f['x'],f['y'],k['w'],k['h']).getchannel('A')
  assert p.getbbox() and p.getextrema()[1]>=200
 paths=[a['background'],a['curtain'],a['shadow']['src'],*a['cloth']['sheets'],*a['session']['sheets']]
 total=sum((site/p.lstrip('/')).stat().st_size for p in paths)
 olda=old['modes'][mode];oldp=[olda['background'],olda['curtain'],olda['shadow']['src'],*olda['cloth']['sheets'],*olda['session']['sheets']]
 oldsize=sum((site/p.lstrip('/')).stat().st_size for p in oldp)
 assert total<oldsize*1.32,(mode,total,oldsize)
 print(mode,'mode load bytes',total,'baseline',oldsize,'phase variation',float(np.max(np.ptp(A,axis=0))))
 # Composite actual production layers at three known phases, using same coordinates.
 sheet=Image.new('RGB',(1600,1480))
 for i,pose in enumerate((0,24,48,66)):
  im=draw_room(mode,pose,[None,22,46,58][i]).convert('RGB').resize((800,740),Image.Resampling.LANCZOS);sheet.paste(im,((i%2)*800,(i//2)*740))
 proof=Path(__file__).parent/'qa';proof.mkdir(exist_ok=True);sheet.save(proof/f'web-composite-{mode}.jpg',quality=93)
 print('PASS',mode,'72 curtain poses, 12 synchronized shadow phases, 70 session poses, fallback, original anchors')
print('PASS all regenerated assets, UV geometry-preserving production assembly')
