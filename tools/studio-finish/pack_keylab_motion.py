from PIL import Image, ImageFilter
from pathlib import Path
import base64,io,json,sys,re,numpy as np
from improved_matte import combined_matte
src=Path(sys.argv[1]);out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
# crop matches the renderer's half-resolution camera border. Alpha masks isolate real scene changes
# (chair location, occlusion, fingers, shadows); no flat opaque rectangular overlay on the room.
x,y=568,500

def smooth(im):
 from scipy.ndimage import gaussian_filter
 a=np.asarray(im,dtype=np.float32);guide=gaussian_filter(a,sigma=(.85,.85,0));out=np.zeros_like(a);total=np.zeros(a.shape[:2]);pad=np.pad(a,((3,3),(3,3),(0,0)),mode='edge');gpad=np.pad(guide,((3,3),(3,3),(0,0)),mode='edge');h,w=a.shape[:2]
 for yy in range(-3,4):
  for xx in range(-3,4):
   p=pad[3+yy:3+yy+h,3+xx:3+xx+w];g=gpad[3+yy:3+yy+h,3+xx:3+xx+w];weight=np.exp(-(xx*xx+yy*yy)/5.5 - np.mean((g-guide)**2,axis=2)/(2*23**2));out+=p*weight[:,:,None];total+=weight
 return Image.fromarray(np.clip(out/total[:,:,None],0,255).astype('uint8'))

def matte(base,im):
 new=smooth(im);aa=np.asarray(base,dtype=np.float32);bb=np.asarray(new,dtype=np.float32)
 d=np.max(abs(aa-bb),axis=2);m=np.clip((d-10.0)/15.0,0,1)*255
 mask=Image.fromarray(m.astype('uint8')).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1.1));a=np.array(mask,dtype=np.float32)
 h,w=a.shape; xx=np.minimum(np.arange(w),np.arange(w)[::-1]); yy=np.minimum(np.arange(h),np.arange(h)[::-1]);a*=np.minimum(1,xx[None,:]/5)*np.minimum(1,yy[:,None]/5)
 rgba=new.filter(ImageFilter.UnsharpMask(radius=.8,percent=45,threshold=3)).convert('RGBA');a=np.where(a<14,0,np.minimum(255,np.round(a/17)*17));rgba.putalpha(Image.fromarray(a.astype('uint8')));return rgba

def make(mode):
 base=smooth(Image.open(src/f'{mode}-baseline.png').convert('RGB'));w,h=base.size;print('patch',mode,w,h,flush=True)
 svg=(out/f'living-backdrop-{mode}.svg').read_text();data=re.search(r'data:image/webp;base64,([^"]+)',svg).group(1)
 bg=Image.open(io.BytesIO(base64.b64decode(data))).convert('RGB').resize((1600,1480),Image.Resampling.BICUBIC).crop((x,y,x+w*2,y+h*2)).resize((w,h),Image.Resampling.LANCZOS)
 n=70;per=10;cols=5;rows=2;frames=[];sheets=[]
 for group in range((n+per-1)//per):
  atlas=Image.new('RGBA',(cols*(w+2),rows*(h+2)));count=min(per,n-group*per)
  for i in range(count):
   f=group*per+i;im=Image.open(src/f'{mode}-{f:03}.png').convert('RGB');patch=combined_matte(base,smooth(im),bg);px=(i%cols)*(w+2);py=(i//cols)*(h+2);atlas.paste(patch,(px,py));frames.append({'atlas':group,'x':px,'y':py})
  buf=io.BytesIO();atlas.save(buf,format='WEBP',quality=68,method=4,exact=False);b64=base64.b64encode(buf.getvalue()).decode();aw,ah=atlas.size;name=f'keylab-vignette-{mode}-{group}.svg';(out/name).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{aw}" height="{ah}" viewBox="0 0 {aw} {ah}"><image width="{aw}" height="{ah}" xlink:href="data:image/webp;base64,{b64}"/></svg>');sheets.append('/assets/studio/'+name);print(name,len(b64),flush=True)
 return {'fps':12,'sheets':sheets,'frames':frames,'w':w,'h':h,'x':x,'y':y,'dw':w*2,'dh':h*2,'entry':list(range(36)),'play':list(range(36,56)),'exit':list(range(35,13,-1))+list(range(56,70))}
if __name__=='__main__':
 m={mode:make(mode) for mode in ('day','night')};(out/'keylab-motion-meta.json').write_text(json.dumps(m,separators=(',',':')))
