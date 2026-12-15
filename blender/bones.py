"""Gives a still model a skeleton: bones from a list, the skin bound to the nearest of them.

  Blender -b --factory-startup -P blender/bones.py -- <folder with scene.gltf> <new folder> <spec.json>

The specs of the models made this way are in blender/bones/. Pack the new folder with pack.py.

The spec, in the axes of glTF (x to the left of the animal, y up, z forward):
  bones: [[name, parent or null, [x, y, z] of its start, [x, y, z] of its end], ...]  (names ending _L are mirrored to _R)
  pose:  [[name, axis, degrees], ...]  turned in the world about the start of the bone, then made the rest pose
"""
import json, sys, math
from pathlib import Path
import bpy
from mathutils import Vector, Matrix
SRC, OUT, SPEC = sys.argv[sys.argv.index("--") + 1:]
spec = json.loads(Path(SPEC).read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(Path(SRC) / "scene.gltf"))
meshes = [o for o in bpy.data.objects if o.type == "MESH"]
for o in meshes:
    world = o.matrix_world.copy(); o.parent = None; o.matrix_world = world
bpy.ops.object.select_all(action="DESELECT")
for o in meshes: o.select_set(True)
bpy.context.view_layer.objects.active = meshes[0]
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for o in list(bpy.data.objects):
    if o.type != "MESH": bpy.data.objects.remove(o)
body = max(meshes, key=lambda o: len(o.data.vertices))
bpy.context.view_layer.objects.active = body; bpy.ops.object.select_all(action="DESELECT"); body.select_set(True)
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.remove_doubles(threshold=1e-5, use_sharp_edge_from_normals=True); bpy.ops.object.mode_set(mode="OBJECT")
B = lambda p: Vector((p[0], -p[2], p[1]))
arm = bpy.data.armatures.new("rig"); rig = bpy.data.objects.new("rig", arm); bpy.context.scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode="EDIT")
bones = []
for name, parent, head, tail in spec["bones"]:
    if name.endswith("_L"):
        flip = lambda p: [-p[0], p[1], p[2]]; other = lambda n: n[:-2] + "_R" if n and n.endswith("_L") else n
        bones += [(name, parent, head, tail), (other(name), other(parent), flip(head), flip(tail))]
    else: bones.append((name, parent, head, tail))
for name, parent, head, tail in bones:
    b = arm.edit_bones.new(name); b.head = B(head); b.tail = B(tail); b.roll = 0
    if parent: b.parent = arm.edit_bones[parent]
bpy.ops.object.mode_set(mode="OBJECT")
import numpy as np
names = [n for n, *_ in bones]
V = np.array([v.co[:] for v in body.data.vertices])
heads = np.array([B(h)[:] for _, _, h, _ in bones]); tails = np.array([B(t)[:] for _, _, _, t in bones])
way = tails - heads; t = np.clip(((V[:, None] - heads) * way).sum(2) / (way * way).sum(1), 0, 1)
D = np.linalg.norm(V[:, None] - (heads + t[..., None] * way), axis=2)
# A limb takes only the skin of its own side, away from the middle.
LIMB = spec.get("limb", 0.15)
for i, n in enumerate(names):
    if n.endswith("_L"): D[V[:, 0] < LIMB, i] = 1e9
    if n.endswith("_R"): D[V[:, 0] > -LIMB, i] = 1e9
    for part, (axis, lo, hi) in spec.get("only", {}).items():
        if n.startswith(part):
            g = [V[:, 0], V[:, 2], -V[:, 1]]["xyz".index(axis)]; D[(g < lo) | (g > hi), i] = 1e9
W = 1 / (D + spec.get("soft", 0.04)) ** 4
order = np.argsort(-W, 1); W[np.arange(len(V))[:, None], order[:, 2:]] = 0
W /= W.sum(1, keepdims=True)
E = np.array([e.vertices[:] for e in body.data.edges])
for _ in range(spec.get("smooth", 6)):
    S = np.zeros_like(W); N = np.zeros(len(V))
    np.add.at(S, E[:, 0], W[E[:, 1]]); np.add.at(S, E[:, 1], W[E[:, 0]]); np.add.at(N, E[:, 0], 1); np.add.at(N, E[:, 1], 1)
    W = np.where(N[:, None] > 0, 0.5 * W + 0.5 * S / np.maximum(N, 1)[:, None], W)
order = np.argsort(-W, 1); W[np.arange(len(V))[:, None], order[:, 4:]] = 0; W /= W.sum(1, keepdims=True)
for i, n in enumerate(names):
    g = body.vertex_groups.new(name=n)
    for v in np.nonzero(W[:, i] > 0.004)[0]: g.add([int(v)], float(W[v, i]), "REPLACE")
m = body.modifiers.new("rig", "ARMATURE"); m.object = rig; body.parent = rig
print("bound", len(V), "places to", len(names), "bones")
for o in meshes:
    if o is body: continue
    g = o.vertex_groups.new(name=spec.get("rest", "head")); g.add(range(len(o.data.vertices)), 1, "REPLACE")
    m = o.modifiers.new("rig", "ARMATURE"); m.object = rig; o.parent = rig
if spec.get("pose"):
    bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode="POSE")
    for name, axis, deg in spec["pose"]:
        names = [name, name[:-2] + "_R"] if name.endswith("_L") else [name]
        for n in names:
            pb = rig.pose.bones[n]; sign = 1
            # Mirrored: turns about y and z change their sign.
            if n.endswith("_R") and axis in "yz": sign = -1
            ax = {"x": Vector((1, 0, 0)), "y": Vector((0, 0, 1)), "z": Vector((0, -1, 0))}[axis]
            p = pb.matrix.translation.copy()
            pb.matrix = Matrix.Translation(p) @ Matrix.Rotation(math.radians(deg * sign), 4, ax) @ Matrix.Translation(-p) @ pb.matrix
            bpy.context.view_layer.update()
    bpy.ops.object.mode_set(mode="OBJECT")
    for o in meshes:
        bpy.context.view_layer.objects.active = o
        for m in [m for m in o.modifiers if m.type == "ARMATURE"]:
            bpy.ops.object.modifier_apply(modifier=m.name)
    bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode="POSE"); bpy.ops.pose.armature_apply(); bpy.ops.object.mode_set(mode="OBJECT")
    for o in meshes:
        m = o.modifiers.new("rig", "ARMATURE"); m.object = rig
# Feet on the ground.
low = min((o.matrix_world @ v.co).z for o in meshes for v in o.data.vertices)
rig.location.z -= low; bpy.context.view_layer.update()
bpy.ops.object.select_all(action="SELECT"); bpy.context.view_layer.objects.active = rig
Path(OUT).mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(Path(OUT) / "scene.gltf"), export_format="GLTF_SEPARATE", export_yup=True, export_animations=False, export_apply=False)
print("low", round(low, 3), "written", OUT)
