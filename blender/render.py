import bpy, sys, math
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:]
src,out=args[0],args[1]
bpy.ops.wm.open_mainfile(filepath=src)
sc=bpy.context.scene
sc.render.engine='CYCLES';sc.cycles.samples=12;sc.cycles.device='CPU';sc.cycles.use_denoising=True
sc.render.resolution_x=640;sc.render.resolution_y=400
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.62,.7,1);w.node_tree.nodes['Background'].inputs[1].default_value=.6
sun=bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN'));sun.data.energy=3.5;sun.rotation_euler=(math.radians(50),0,math.radians(35));sc.collection.objects.link(sun)
for o in sc.objects:
    if o.type=='MESH' and not o.data.materials:
        m=bpy.data.materials.new('clay');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.45,.4,.34,1);b.inputs['Roughness'].default_value=.8;o.data.materials.append(m)
bpy.ops.mesh.primitive_plane_add(size=40);
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));sc.collection.objects.link(cam);sc.camera=cam;cam.data.lens=40
views={'side':(14,-.3,1.6),'q34':(8,-9,3.2),'front':(1.5,-12,2.2),'top':(9,4,7)}
tgt=Vector((0,-.2,1.4))
for n,p in views.items():
    cam.location=p;d=tgt-Vector(p);cam.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=f'{out}_{n}.png';bpy.ops.render.render(write_still=True)
