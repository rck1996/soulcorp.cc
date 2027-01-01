"""Reconstruct the actual render delta on the exact versioned backdrop.
Separate big geometry changes from soft receiver-shadow change, and use
a smooth signed radiance difference to avoid Monte Carlo patch flicker.
"""
from PIL import Image,ImageFilter
from scipy.ndimage import gaussian_filter,maximum_filter
import numpy as np

def coherent_matte(base,frame,bg):
 a=np.asarray(base,dtype=np.float32);b=np.asarray(frame,dtype=np.float32)
 B=np.asarray(bg.convert('RGB'),dtype=np.float32)
 delta=b-a
 # Low-pass diffuse receiver component. Preserve high-frequency geometry where
 # changes are strong; stochastic changes on quiet floors/walls stay soft.
 low=gaussian_filter(delta,sigma=(2.2,2.2,0))
 strong=np.clip((np.max(np.abs(delta),axis=2)-29)/25,0,1)
 strength=gaussian_filter(maximum_filter(strong,size=3),sigma=.8)
 delta=low+(delta-low)*strength[...,None]
 # Remove tiny unstable changes only. Keep actual soft cast shadows signed.
 mag=np.max(np.abs(delta),axis=2)
 confidence=np.clip((mag-3.0)/8.0,0,1)
 delta*=confidence[...,None]
 mag=np.max(np.abs(delta),axis=2)
 # Choose alpha high enough to express both lightening (chair leaves) and
 # darkening (new chair/actor/contact). Corrected RGB + alpha reproduces
 # physical differential over the original, newer background texture.
 dark=np.max(np.maximum(-delta,0)/np.maximum(B,1),axis=2)
 light=np.max(np.maximum(delta,0)/np.maximum(255-B,1),axis=2)
 req=np.clip(np.maximum(dark,light),0,1)
 a=np.clip((mag-4)/23,0,1)
 a=np.maximum(a,req*1.03)
 a=np.maximum(a,gaussian_filter(a,sigma=.75))
 h,w=a.shape;xx=np.minimum(np.arange(w),np.arange(w)[::-1]);yy=np.minimum(np.arange(h),np.arange(h)[::-1])
 feather=np.minimum(1,xx[None,:]/5)*np.minimum(1,yy[:,None]/5)
 # Feather the *correction* too so atlas edges cannot create a visible seam.
 delta*=feather[...,None];a*=feather
 a=np.where(a<.035,0,np.minimum(1,np.ceil(a*16)/16))
 rgb=np.clip(B+delta/np.maximum(a[...,None],.001),0,255).astype('uint8')
 rgba=np.concatenate([rgb,np.round(a[...,None]*255).astype('uint8')],axis=2)
 return Image.fromarray(rgba)

def combined_matte(base,frame,bg):
 from scipy.ndimage import label, binary_dilation
 soft=coherent_matte(base,frame,bg)
 a=np.asarray(base,dtype=np.float32);b=np.asarray(frame,dtype=np.float32)
 mag=np.max(abs(a-b),axis=2)
 # Strong, connected changes are actual new/removed geometry; render true RGB
 # there to avoid showing underlying keybed/chair texture through the actor.
 cc,n=label(mag>27)
 counts=np.bincount(cc.ravel(),minlength=n+1);keep=counts>=9;keep[0]=False
 strong=keep[cc]
 solid=binary_dilation(strong,iterations=4)
 alpha=gaussian_filter(solid.astype('float32'),sigma=.7)
 h,w=alpha.shape;xx=np.minimum(np.arange(w),np.arange(w)[::-1]);yy=np.minimum(np.arange(h),np.arange(h)[::-1]);alpha*=np.minimum(1,xx[None,:]/5)*np.minimum(1,yy[:,None]/5)
 rgb=np.asarray(frame.filter(ImageFilter.UnsharpMask(radius=.7,percent=38,threshold=3)))
 F=Image.fromarray(np.concatenate([rgb,np.round(alpha[...,None]*255).astype('uint8')],axis=2))
 return Image.alpha_composite(soft,F)
