import bpy, bmesh, math, sys
from mathutils import Vector, Matrix
OUT=sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '/tmp/trike'
bpy.ops.wm.read_factory_settings(use_empty=True)
C=bpy.context
def link(o):C.scene.collection.objects.link(o);return o
# ---------- body loft (nodes: [z_fwd, height, rx, ru, rd]) ----------
N=[[4.38,.86,.03,.05,.08],[4.3,1.02,.11,.19,.28],[4.08,1.24,.21,.36,.44],[3.74,1.48,.32,.48,.56],[3.34,1.7,.45,.55,.64],[2.94,1.86,.56,.55,.64],[2.6,1.92,.5,.52,.62],[2.1,1.93,.62,.66,.8],[1.45,2.12,.97,.72,1.1],[.55,2.36,1.17,.8,1.22],[-.35,2.5,1.1,.8,1.05],[-1.15,2.38,.76,.66,.74],[-1.95,2.1,.48,.46,.48],[-2.75,1.82,.29,.29,.3],[-3.35,1.58,.15,.15,.16],[-3.8,1.42,.035,.035,.035]]
def cr(a,b,c,d,t):
    t2=t*t;t3=t2*t;return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3)
K=8;M=40
for i in range(7):
    N[i]=[N[i][0]+(.12 if i<4 else 0),N[i][1],N[i][2]*(1.05 if i>3 else .8),N[i][3]*1.15,N[i][4]*1.12]
samples=[]
for i in range(len(N)-1):
    for k in range(K):
        t=k/K;i0=max(i-1,0);i3=min(i+2,len(N)-1)
        samples.append([cr(N[i0][m],N[i][m],N[i+1][m],N[i3][m],t) for m in range(5)])
samples.append(N[-1])
bm=bmesh.new();rings=[]
LIFT=.12
for j,s in enumerate(samples):
    z,h,rx,ru,rd=s
    a=samples[max(j-1,0)];b=samples[min(j+1,len(samples)-1)]
    f=Vector((0,-(a[0]-b[0]),a[1]-b[1])).normalized()  # forward = -Y
    side=Vector((1,0,0));up=f.cross(side).normalized()
    if up.z<0:up=-up
    ring=[]
    for k in range(M):
        an=k/M*2*math.pi;sn=math.sin(an);cs=math.cos(an)
        ry=ru if sn>0 else rd
        # flatter belly / squarer flanks
        sq=1+.08*(abs(cs)**3)
        p=Vector((0,-z,h+LIFT))+side*cs*rx*sq+up*sn*ry
        ring.append(bm.verts.new(p))
    rings.append(ring)
for j in range(len(rings)-1):
    for k in range(M):
        bm.faces.new((rings[j][k],rings[j][(k+1)%M],rings[j+1][(k+1)%M],rings[j+1][k]))
bm.faces.new(rings[0][::-1]);bm.faces.new(rings[-1])
me=bpy.data.meshes.new('body');bm.to_mesh(me);body=link(bpy.data.objects.new('body',me))
parts=[body]
def sphere(name,loc,rad,rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,location=loc,rotation=rot)
    o=C.active_object;o.scale=rad;o.name=name;parts.append(o);return o
def tube(name,p0,p1,r0,r1):
    p0=Vector(p0);p1=Vector(p1);d=p1-p0;L=d.length
    bpy.ops.mesh.primitive_cone_add(vertices=32,radius1=r0,radius2=r1,depth=L,location=(p0+p1)/2)
    o=C.active_object;o.rotation_mode='QUATERNION';o.rotation_quaternion=Vector((0,0,1)).rotation_difference(d.normalized());o.name=name;parts.append(o)
    sphere(name+'_j0',p0,(r0,r0,r0));sphere(name+'_j1',p1,(r1,r1,r1));return o
# ---------- limbs ----------
for sx in (1,-1):
    # hind
    hip=(.62*sx,.35,2.3);knee=(.7*sx,.0,1.2);ank=(.68*sx,.34,.4);
    sphere('thigh%d'%sx,(.62*sx,.28,1.9),(.42,.72,.66),rot=(math.radians(-15),0,0))
    tube('femur%d'%sx,hip,knee,.38,.3)
    sphere('calf%d'%sx,(.69*sx,.3,.88),(.27,.33,.42),rot=(math.radians(25),0,0))
    tube('tibia%d'%sx,knee,ank,.3,.22)
    tube('meta%d'%sx,ank,(.68*sx,.15,.13),.22,.2)
    sphere('hfoot%d'%sx,(.68*sx,.02,.11),(.34,.4,.13))
    for t,ang in enumerate((-.45,-.15,.15,.45)):
        L=.32 if t<3 else .2
        tx=.68*sx+math.sin(ang*sx)*L;ty=.02-math.cos(ang)*L
        tube('htoe%d%d'%(sx,t),(.68*sx,.02,.1),(tx,ty,.08),.12,.09)
    # fore (elbows out)
    sh=(.72*sx,-1.45,1.9);el=(1.02*sx,-1.2,1.08);wr=(.9*sx,-1.5,.32)
    sphere('shoulder%d'%sx,(.8*sx,-1.4,1.7),(.36,.48,.5))
    tube('humerus%d'%sx,sh,el,.31,.26)
    sphere('forearmM%d'%sx,(.97*sx,-1.36,.78),(.22,.25,.36),rot=(math.radians(-20),0,0))
    tube('radius%d'%sx,el,wr,.25,.18)
    tube('metac%d'%sx,wr,(.9*sx,-1.6,.12),.18,.16)
    sphere('hand%d'%sx,(.9*sx,-1.66,.1),(.3,.27,.11))
    for t,ang in enumerate((-.7,-.35,0,.35,.6)):
        L=.22 if t<3 else .14
        tx=.9*sx+math.sin(ang*sx)*L*1.1;ty=-1.66-math.cos(ang)*L
        tube('ftoe%d%d'%(sx,t),(.9*sx,-1.66,.09),(tx,ty,.07),.085,.065)
# cheek / jaw mass, brow, nasal boss, jugal
sphere('jaw',(0,-2.95,1.62),(.44,.58,.38),rot=(math.radians(-25),0,0))
for sx in (1,-1):
    sphere('jugal%d'%sx,(.5*sx,-2.95,1.75),(.18,.28,.32))
    sphere('brow%d'%sx,(.3*sx,-3.3,2.32),(.17,.24,.14))
sphere('nasal',(0,-3.95,2.12),(.13,.25,.18))
# ---------- join + remesh + smooth ----------
bpy.ops.object.select_all(action='DESELECT')
for o in parts:o.select_set(True)
C.view_layer.objects.active=body
bpy.ops.object.transform_apply(location=False,rotation=True,scale=True)
bpy.ops.object.join()
rm=body.modifiers.new('rm','REMESH');rm.mode='VOXEL';rm.voxel_size=.028
bpy.ops.object.modifier_apply(modifier='rm')
sm=body.modifiers.new('sm','CORRECTIVE_SMOOTH');sm.iterations=12;sm.factor=.5;sm.use_only_smooth=True
bpy.ops.object.modifier_apply(modifier='sm')
ls=body.modifiers.new('ls','LAPLACIANSMOOTH');ls.iterations=3;ls.lambda_factor=.25
bpy.ops.object.modifier_apply(modifier='ls')
bpy.ops.object.shade_smooth()
print('verts',len(body.data.vertices))
dec=body.modifiers.new('dec','DECIMATE');dec.ratio=.22
bpy.ops.object.modifier_apply(modifier='dec')
bpy.ops.object.shade_smooth()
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
H.append(horn('nose',(0,-4.0,2.12+L),(0,-.35,1),.3,.11,-.1))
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
    if sp>.55 and n.z>-.2:c=[x*.8 for x in c]
    c=[x*(1+.12*nz.noise(p*9)) for x in c]
    band=math.sin(p.y*3.1+nz.noise(p*.7)*2)
    if p.y<-2.2 and n.z<.6 and p.z<2.2+L:c=[x*1.08 for x in c] # lighter face
    ca.data[v.index].color=(*[x**2.2 for x in c],1)
for poly in body.data.polygons:
    ctr=poly.center
    if ctr.y<-4.28 or (ctr.y<-3.95 and ctr.z<1.2+L):poly.material_index=1
for h in H:h.data.materials.append(hornm)
fr.data.materials.append(frm)
for e in EY:e.data.materials.append(eye)
# frill vertex color: rim dark, centre lighter, + via colour attr
fca=fr.data.color_attributes.new('Col','FLOAT_COLOR','POINT')
frm2=pmat('frill',(1,1,1,1),.65,True);fr.data.materials.clear();fr.data.materials.append(frm2)
for v in fr.data.vertices:
    x,y,z=v.co;r=math.hypot(x/1.1,(z-.2)/1.1)
    def lp(a,b,t):return tuple(a[i]+(b[i]-a[i])*max(0,min(1,t)) for i in range(3))
    c=lp((.34,.29,.23),(.4,.2,.13),(r-.45)/.3)
    c=lp(c,(.14,.1,.08),(r-.8)/.15)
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
bpy.ops.wm.save_as_mainfile(filepath=OUT+'_full.blend')
bpy.ops.export_scene.gltf(filepath=OUT+'.glb',export_format='GLB',export_vertex_color='ACTIVE',export_yup=True,export_animations=False)
print('exported')
