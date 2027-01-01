import bpy,hashlib,struct
s=bpy.context.scene
h=hashlib.sha256()
for o in sorted(s.objects,key=lambda x:x.name):
 if o.type in ('MESH','CURVE','ARMATURE','EMPTY','FONT','CAMERA'):
  h.update(o.name.encode());h.update(o.type.encode())
  for row in o.matrix_world:
   for v in row:h.update(struct.pack('<f',v))
  if o.type=='MESH':
   for v in o.data.vertices:
    for p in v.co:h.update(struct.pack('<f',p))
cam=s.camera
print('GEOMETRY_SHA256',h.hexdigest(),'CAMERA',cam.name,cam.data.ortho_scale,'objects',len(s.objects))
