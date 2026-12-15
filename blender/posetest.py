import bpy,math,sys
from mathutils import Vector
bpy.ops.wm.open_mainfile(filepath='/tmp/sk_rigged.blend')
sc=bpy.context.scene;rig=bpy.data.objects['rig']
sc.render.engine='CYCLES';sc.cycles.samples=10;sc.cycles.device='CPU';sc.cycles.use_denoising=True
sc.render.resolution_x=640;sc.render.resolution_y=400
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.62,.7,1)
sun=bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN'));sun.data.energy=4;sun.rotation_euler=(math.radians(50),0,math.radians(35));sc.collection.objects.link(sun)
bpy.ops.mesh.primitive_plane_add(size=40)
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));sc.collection.objects.link(cam);sc.camera=cam;cam.data.lens=40
def shot(p,name):
    tgt=Vector((0,-.3,1.5));cam.location=p;cam.rotation_euler=(tgt-Vector(p)).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=name;bpy.ops.render.render(write_still=True)
shot((14,-1,2),'/tmp/p_rest.png');shot((8,-10,4),'/tmp/p_q34.png')
pb=rig.pose.bones
for b in pb:b.rotation_mode='XYZ'
pb['thighL'].rotation_euler.x=.45;pb['shinL'].rotation_euler.x=-.5
pb['upperarmR'].rotation_euler.x=-.4;pb['forearmR'].rotation_euler.x=.4
pb['neck'].rotation_euler.x=.25;pb['head'].rotation_euler.x=.25
for i in range(5):pb['tail%d'%i].rotation_euler.z=.12
bpy.context.view_layer.update()
shot((14,-1,2),'/tmp/p_pose.png');shot((8,-10,4),'/tmp/p_pose34.png')
