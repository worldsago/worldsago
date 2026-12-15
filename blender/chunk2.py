import bpy, bmesh, math
from mathutils import Vector
C=bpy.context
col=bpy.data.collections['Triceratops']
def link(o):col.objects.link(o);return o
body=bpy.data.objects['body'];LIFT=.12
bpy.context.view_layer.active_layer_collection=bpy.context.view_layer.layer_collection.children['Triceratops']
L=LIFT
# ---------- frill ----------
def frill():
    bm=bmesh.new();R=14;A=48;grid=[]
    for i in range(R+1):
        r=i/R;row=[]
        for k in range(A+1):
            a=-1.72+3.44*k/A
            ex,ey=1.1*math.sin(a),.6+.95*math.cos(a)   # edge point
            bx,by=.42*math.sin(a)/1.0*(.9),.05          # base point
            x=bx+(ex-bx)*r;y=by+(ey-by)*r
            z=.13*x*x+.05*y      # dish curvature
            row.append(bm.verts.new((x,z,y)))
        grid.append(row)
    for i in range(R):
        for k in range(A):
            bm.faces.new((grid[i][k],grid[i][k+1],grid[i+1][k+1],grid[i+1][k]))
    me=bpy.data.meshes.new('frill');bm.to_mesh(me);o=link(bpy.data.objects.new('frill',me))
    so=o.modifiers.new('so','SOLIDIFY');so.thickness=.07;so.offset=0
    bpy.context.view_layer.objects.active=o;o.select_set(True)
    bpy.ops.object.modifier_apply(modifier='so')
    # epoccipitals
    ps=[]
    for k in range(17):
        a=-1.72+3.44*k/16;ex,ey=1.1*math.sin(a),.6+.95*math.cos(a)
        bpy.ops.mesh.primitive_cone_add(vertices=8,radius1=.085,radius2=.01,depth=.16,location=(ex*1.04,.13*ex*ex+.05*ey,ey+.04*math.cos(a)))
        c=C.active_object;c.rotation_euler=(0,a,0);c.scale=(1,.5,1);ps.append(c)
    bpy.ops.object.select_all(action='DESELECT')
    for c in ps:c.select_set(True)
    o.select_set(True);C.view_layer.objects.active=o
    bpy.ops.object.transform_apply(location=False,rotation=True,scale=True)
    bpy.ops.object.join()
    sub=o.modifiers.new('sub','SUBSURF');sub.levels=1
    bpy.ops.object.modifier_apply(modifier='sub')
    bpy.ops.object.shade_smooth()
    # place: base at back of skull, tilted back ~45deg
    o.rotation_euler=(math.radians(-30),0,0);o.location=(0,-2.6,2.1+L);o.scale=(1.12,1.12,1.12)
    return o
fr=frill()
# ---------- horns ----------
def horn(name,base,d,length,r0,bend,seg=24):
    base=Vector(base);d=Vector(d).normalized();side=d.cross(Vector((0,0,1)));
    if side.length<1e-3:side=Vector((1,0,0))
    side.normalize();up=side.cross(d).normalized()
    bm=bmesh.new();rings=[];T=16
    pts=[]
    for i in range(T+1):
        t=i/T;p=base+d*length*t+up*(bend*length*t*t)
        pts.append(p)
    for i,p in enumerate(pts):
        t=i/T;r=max(r0*(1-t)**.8,.006)
        tg=(pts[min(i+1,T)]-pts[max(i-1,0)]).normalized();s2=tg.cross(Vector((0,0,1)))
        if s2.length<1e-3:s2=Vector((1,0,0))
        s2.normalize();u2=s2.cross(tg)
        rings.append([bm.verts.new(p+(s2*math.cos(a)+u2*math.sin(a))*r) for a in [k/seg*2*math.pi for k in range(seg)]])
    for i in range(T):
        for k in range(seg):bm.faces.new((rings[i][k],rings[i][(k+1)%seg],rings[i+1][(k+1)%seg],rings[i+1][k]))
    bm.faces.new(rings[0][::-1])
    me=bpy.data.meshes.new(name);bm.to_mesh(me);o=link(bpy.data.objects.new(name,me))
    for p in me.polygons:p.use_smooth=True
    return o
H=[]
for sx in (1,-1):
    H.append(horn('brow%d'%sx,(.27*sx,-3.22,2.28+L),(.16*sx,-.82,.55),1.05,.14,-.14))
    H.append(horn('jug%d'%sx,(.56*sx,-2.98,1.62+L),(.7*sx,-.2,-.55),.16,.09,0))
H.append(horn('nose',(0,-3.92,2.05+L),(0,-.35,1),.3,.11,-.1))
# eyes
EY=[]
for sx in (1,-1):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,radius=.055,location=(.43*sx,-3.18,2.05+L));e=C.active_object;e.name='eye%d'%sx;bpy.ops.object.shade_smooth();EY.append(e)
# ---------- materials & vertex colors ----------
import random
random.seed(4)
def pmat(name,col,rough,attr=False):
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=col;b.inputs['Roughness'].default_value=rough
    if attr:
        a=nt.nodes.new('ShaderNodeVertexColor');a.layer_name='Col';nt.links.new(a.outputs['Color'],b.inputs['Base Color'])
    return m
skin=pmat('skin',(1,1,1,1),.78,True);beak=pmat('beak',(.035,.03,.028,1),.35)
hornm=pmat('horn',(.6,.52,.4,1),.45);frm=pmat('frill',(.3,.16,.1,1),.7);eye=pmat('eye',(.01,.008,.005,1),.1)
body.data.materials.append(skin);body.data.materials.append(beak)
ca=body.data.color_attributes.new('Col','FLOAT_COLOR','POINT')
import mathutils.noise as nz
for v in body.data.vertices:
    p=v.co;n=v.normal
    t=max(0,min(1,(n.z+.45)/.9))
    back=(.20,.17,.14);belly=(.55,.5,.42)
    c=[belly[i]+(back[i]-belly[i])*t for i in range(3)]
    sp=nz.noise(Vector((p.x*4.5,p.y*4.5,p.z*4.5)))+.5*nz.noise(p*1.2)
    if sp>.45 and n.z>-.2:c=[x*.7 for x in c]
    band=math.sin(p.y*3.1+nz.noise(p*.7)*2)
    if band>.7 and n.z>.1 and p.y>-2:c=[x*.8 for x in c]
    if p.y<-2.2 and n.z<.6 and p.z<2.2+L:c=[x*1.08 for x in c] # lighter face
    ca.data[v.index].color=(*[x**2.2 for x in c],1)
for poly in body.data.polygons:
    ctr=poly.center
    if ctr.y<-3.95 or (ctr.y<-3.55 and ctr.z<1.38+L):poly.material_index=1
for h in H:h.data.materials.append(hornm)
fr.data.materials.append(frm)
for e in EY:e.data.materials.append(eye)
# frill vertex color: rim dark, centre lighter, + via colour attr
fca=fr.data.color_attributes.new('Col','FLOAT_COLOR','POINT')
frm2=pmat('frill',(1,1,1,1),.65,True);fr.data.materials.clear();fr.data.materials.append(frm2)
for v in fr.data.vertices:
    x,y,z=v.co;r=math.hypot(x/1.1,(z-.2)/1.1)
    c=(.36,.3,.24)
    if r>.6:c=(.42,.2,.12)
    if r>.86:c=(.15,.1,.08)
    nn=nz.noise(Vector((x*5,z*5,0)))
    c=tuple(max(0,ch*(1+.25*nn)) for ch in c)
    fca.data[v.index].color=(*[x**2.2 for x in c],1)
# ---------- UVs ----------
for o in [body]:
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);C.view_layer.objects.active=o
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(60),island_margin=.004,scale_to_bounds=False)
    bpy.ops.object.mode_set(mode='OBJECT')
# ---------- armature ----------
arm=bpy.data.armatures.new('rig');rig=link(bpy.data.objects.new('rig',arm))
bpy.ops.object.select_all(action='DESELECT');rig.select_set(True);C.view_layer.objects.active=rig
bpy.ops.object.mode_set(mode='EDIT')
def bone(name,h,t,parent=None,conn=False):
    b=arm.edit_bones.new(name);b.head=Vector(h);b.tail=Vector(t)
    if parent:b.parent=arm.edit_bones[parent];b.use_connect=conn
    return b
Z=L
bone('root',(0,.35,1.6+Z),(0,.35,2.3+Z))
bone('pelvis',(0,.35,2.5+Z),(0,-.55,2.36+Z),'root')
bone('chest',(0,-.55,2.36+Z),(0,-1.45,2.12+Z),'pelvis',True)
bone('neck',(0,-1.45,2.12+Z),(0,-2.55,1.92+Z),'chest',True)
bone('head',(0,-2.55,1.92+Z),(0,-4.0,1.2+Z),'neck',True)
prev='pelvis';tp=[(0,.35,2.5),(0,1.15,2.38),(0,1.95,2.1),(0,2.75,1.82),(0,3.35,1.58),(0,3.8,1.42)]
for i in range(5):
    bone('tail%d'%i,(tp[i][0],tp[i][1],tp[i][2]+Z),(tp[i+1][0],tp[i+1][1],tp[i+1][2]+Z),'pelvis' if i==0 else 'tail%d'%(i-1),i>0)
for sx,sn in ((1,'L'),(-1,'R')):
    bone('thigh.'+sn,(.62*sx,.35,2.3),(.7*sx,0,1.2),'pelvis')
    bone('shin.'+sn,(.7*sx,0,1.2),(.68*sx,.34,.4),'thigh.'+sn,True)
    bone('foot.'+sn,(.68*sx,.34,.4),(.68*sx,-.25,.1),'shin.'+sn,True)
    bone('upperarm.'+sn,(.72*sx,-1.45,1.9),(1.02*sx,-1.2,1.08),'chest')
    bone('forearm.'+sn,(1.02*sx,-1.2,1.08),(.9*sx,-1.5,.32),'upperarm.'+sn,True)
    bone('hand.'+sn,(.9*sx,-1.5,.32),(.9*sx,-1.9,.08),'forearm.'+sn,True)
bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.object.select_all(action='DESELECT');body.select_set(True);rig.select_set(True);C.view_layer.objects.active=rig
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
for o in H+EY+[fr]:
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);rig.select_set(True);C.view_layer.objects.active=rig
    rig.data.bones.active=rig.data.bones['head']
    bpy.ops.object.mode_set(mode='POSE');bpy.ops.object.mode_set(mode='OBJECT')
    mw=o.matrix_world.copy();o.parent=rig;o.parent_type='BONE';o.parent_bone='head';o.matrix_world=mw
print('vg',len(body.vertex_groups),'faces',len(body.data.polygons))
result={'faces':len(body.data.polygons)}
