import bpy,math
from mathutils import Vector
[bpy.data.objects.remove(o) for o in list(bpy.data.objects)]
bpy.ops.import_scene.gltf(filepath='/tmp/sk/scene.gltf')
o=[x for x in bpy.data.objects if x.type=='MESH'][0]
mw=o.matrix_world.copy();o.parent=None;o.matrix_world=mw
for e in [x for x in bpy.data.objects if x.type=='EMPTY']:bpy.data.objects.remove(e)
bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
S=8.0/4.585
o.scale=(S,S,S);bpy.ops.object.transform_apply(scale=True)
vs=[v.co for v in o.data.vertices];cy=(min(v.y for v in vs)+max(v.y for v in vs))/2
zmin=min(v.z for v in vs)
for v in o.data.vertices:v.co.y-=cy;v.co.z-=zmin
o.name='trike'
# feet clusters
import collections
low=[v.co for v in o.data.vertices if v.co.z<.12]
cl=collections.defaultdict(list)
for p in low:cl[(p.x>0,p.y>0)].append(p)
for k,ps in cl.items():
    c=sum(ps,Vector())/len(ps);print('foot',k,[round(x,2) for x in c],len(ps))
# profile slices
for y in [i*.5 for i in range(-9,9)]:
    sl=[v.co for v in o.data.vertices if abs(v.co.y-y)<.12]
    if sl:print('y',y,'z',round(min(p.z for p in sl),2),round(max(p.z for p in sl),2),'x',round(max(p.x for p in sl),2))
bpy.ops.wm.save_as_mainfile(filepath='/tmp/sk_scaled.blend')
