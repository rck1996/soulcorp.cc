"""Pillow: python tools/pack-soul-profiles.py /tmp/soul-profiles soul"""
from pathlib import Path
from PIL import Image
import sys
root,out=map(Path,sys.argv[1:])
def frames(name):
    return [Image.open(p).convert('RGBA').crop((26,10,297,281)) for p in sorted(root.glob(name+'-*.png'))]
def pack(name,fs,duration,loop=1):
    fs[0].save(out/(name+'.webp'),format='WEBP',save_all=len(fs)>1,
               append_images=fs[1:],duration=duration,loop=loop,quality=88,method=6)
for side in ['left','right']:
    for name in ('idle-side','sitting'):
        pack(name+'-'+side,frames(name+'-'+side),0)
    pack('walk-'+side,frames('walk-'+side),[42]*23+[34],0)
    turn=frames('turn-'+side)
    pack('turn-'+side,turn,45)
    pack('face-'+side,turn[::-1],45)
    pack('sitdown-'+side,frames('sitdown-'+side),100)
    pack('stand-'+side,frames('stand-'+side),125)
