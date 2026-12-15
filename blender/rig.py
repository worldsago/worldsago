import bpy,math
from mathutils import Vector
from mathutils.geometry import intersect_point_line
bpy.ops.wm.open_mainfile(filepath='/tmp/sk_scaled.blend')
o=bpy.data.objects['trike']
# downscale textures
for img in bpy.data.images:
    if img.size[0]>2048:img.scale(2048,2048)
arm=bpy.data.armatures.new('rig');rig=bpy.data.objects.new('rig',arm);bpy.context.scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active=rig;bpy.ops.object.mode_set(mode='EDIT')
B={}
def bone(n,h,t,p=None,c=False):
    b=arm.edit_bones.new(n);b.head=Vector(h);b.tail=Vector(t);b.roll=0
    if p:b.parent=arm.edit_bones[p];b.use_connect=c
    B[n]=(Vector(h),Vector(t))
bone('root',(0,.3,1.4),(0,.3,2.0))
bone('pelvis',(0,.6,2.55),(0,-.5,2.55),'root')
bone('chest',(0,-.5,2.55),(0,-1.5,2.35),'pelvis',True)
bone('neck',(0,-1.5,2.35),(0,-2.35,2.05),'chest',True)
bone('head',(0,-2.35,2.05),(0,-3.7,1.5),'neck',True)
tp=[(0,.6,2.55),(0,1.4,2.35),(0,2.15,2.1),(0,2.85,1.9),(0,3.45,1.82),(0,4.05,1.9)]
for i in range(5):bone('tail%d'%i,tp[i],tp[i+1],'pelvis' if i==0 else 'tail%d'%(i-1),i>0)
for sx,sn in ((1,'L'),(-1,'R')):
    bone('thigh'+sn,(.72*sx,.35,2.2),(.86*sx,.02,1.25),'pelvis')
    bone('shin'+sn,(.86*sx,.02,1.25),(.92*sx,.38,.42),'thigh'+sn,True)
    bone('foot'+sn,(.92*sx,.38,.42),(.93*sx,-.05,.05),'shin'+sn,True)
    bone('upperarm'+sn,(.72*sx,-1.25,2.05),(1.0*sx,-1.08,1.15),'chest')
    bone('forearm'+sn,(1.0*sx,-1.08,1.15),(.92*sx,-1.42,.4),'upperarm'+sn,True)
    bone('hand'+sn,(.92*sx,-1.42,.4),(.91*sx,-1.7,.05),'forearm'+sn,True)
bpy.ops.object.mode_set(mode='OBJECT')
# custom distance weights
names=list(B.keys())
spine=['pelvis','chest','neck','head']+['tail%d'%i for i in range(5)]
vg={n:o.vertex_groups.new(name=n) for n in names if n!='root'}
def segd(p,n):
    a,b=B[n];t=intersect_point_line(p,a,b)[1];t=max(0,min(1,t));return (p-(a+(b-a)*t)).length
for v in o.data.vertices:
    p=v.co;cand=list(spine)
    sx='L' if p.x>0 else 'R'
    if abs(p.x)>.35:
        if p.z<1.75 and -1.9<p.y<-.7:cand=['upperarm'+sx,'forearm'+sx,'hand'+sx]+(['chest'] if p.z>1.3 else [])
        elif p.z<1.85 and -.4<p.y<.9:cand=['thigh'+sx,'shin'+sx,'foot'+sx]+(['pelvis'] if p.z>1.4 else [])
        elif p.z<2.2 and -1.9<p.y<-.7:cand+= ['upperarm'+sx]
        elif p.z<2.3 and -.4<p.y<.9:cand+= ['thigh'+sx]
    if p.y<-2.45:cand=['head']
    ds=sorted((segd(p,n),n) for n in cand)[:2]
    w=[1/(d+.05)**4 for d,_ in ds];s=sum(w)
    for (d,n),wi in zip(ds,w):vg[n].add([v.index],wi/s,'REPLACE')
mod=o.modifiers.new('arm','ARMATURE');mod.object=rig;o.parent=rig
bpy.ops.wm.save_as_mainfile(filepath='/tmp/sk_rigged.blend')
bpy.ops.export_scene.gltf(filepath='/tmp/triceratops.glb',export_format='GLB',export_image_format='JPEG',export_jpeg_quality=85,export_yup=True,export_animations=False)
print('done')
