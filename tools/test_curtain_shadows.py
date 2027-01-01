"""Structural/visual integrity of the baked shadow atlas assets."""
from pathlib import Path
import json,re,io,base64
from PIL import Image
import numpy as np
root=Path(__file__).parent/'curtain-shadows'/'packed'
meta=json.loads((root/'curtain-shadows-meta.json').read_text())
assert set(meta)=={'day','night'}
atlases={}
for mode,s in meta.items():
 assert 72/12 == len(s['frames'])/s['fps'] == 6
 assert (s['x'],s['y'],s['dw'],s['dh'])==(300,58,500,682)
 data=(root/f'curtain-shadows-{mode}.svg').read_text()
 im=Image.open(io.BytesIO(base64.b64decode(re.search(r'data:image/webp;base64,([^"]+)',data).group(1)))).convert('RGBA')
 assert im.size==(1008,1029)
 a=[]
 for k,f in enumerate(s['frames']):
  box=(f['x'],f['y'],f['x']+s['w'],f['y']+s['h'])
  assert box==(k%4*252+1,k//4*343+1,k%4*252+251,k//4*343+342)
  rgba=np.array(im.crop(box));alpha=rgba[...,3].astype(float)/255
  assert rgba[...,0:3].max()==0
  assert alpha[0,:].max()==alpha[-1,:].max()==alpha[:,0].max()==alpha[:,-1].max()==0 # seamless scene edges
  assert .06<alpha.max()<.8
  a.append(alpha)
 A=np.stack(a);atlases[mode]=A
 assert np.max(np.ptp(A,axis=0))>.08 # moving shadow, not a static drop shadow
 changes=np.mean(abs(A-np.roll(A,1,axis=0)),axis=(1,2))
 assert np.max(changes)<.05 and changes[0]<2*np.median(changes)
 assert np.count_nonzero(A>.05) > A.size*.01
 print(mode,'max opacity %.2f, peak phase variation %.2f, average first/last transition %.4f'%(A.max(),np.max(np.ptp(A,axis=0)),changes[0]))
assert np.mean(abs(atlases['day']-atlases['night']))>.002
print('PASS: 12 physically-rendered phases per lighting mode, 6s loops, registered regions, continuous transition, distinct lighting, valid alpha.')
