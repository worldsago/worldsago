import bpy
from mathutils import Vector
[bpy.data.objects.remove(o) for o in list(bpy.data.objects)]
bpy.ops.import_scene.gltf(filepath='/tmp/sk/scene.gltf')
for o in bpy.data.objects:
    print(o.name,o.type,o.parent.name if o.parent else None,tuple(round(x,3) for x in o.matrix_world.to_euler()),tuple(round(x,3) for x in o.matrix_world.to_scale()))
    if o.type=='MESH':
        ws=[o.matrix_world@Vector(c) for c in o.bound_box]
        mn=[min(v[i] for v in ws) for i in range(3)];mx=[max(v[i] for v in ws) for i in range(3)]
        print(' bbox',[round(x,3) for x in mn],[round(x,3) for x in mx],'verts',len(o.data.vertices),'faces',len(o.data.polygons))
        # find head direction: centroid of vertices with highest z? print extreme points along y
        vs=[o.matrix_world@v.co for v in o.data.vertices]
        ymin=min(vs,key=lambda v:v.y);ymax=max(vs,key=lambda v:v.y);zmax=max(vs,key=lambda v:v.z)
        print(' ymin pt',[round(x,2) for x in ymin],'ymax pt',[round(x,2) for x in ymax],'zmax pt',[round(x,2) for x in zmax])
