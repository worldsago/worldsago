"""Puts every bone of a model back where its skin was bound to it, then turns bones into a new rest pose.

  BIND="x y z [scale]" POSE='[[bone, axis, degrees] | [bone, "aim", [x, y, z], child], ...]' \\
    Blender -b --factory-startup -P blender/pose.py -- <folder with scene.gltf> <new folder>

BIND and POSE of the models made this way are in blender/poses/. Pack the new folder with pack.py.
"""
import json, sys, shutil
from pathlib import Path
import numpy as np
SRC, OUT = map(Path, sys.argv[sys.argv.index("--") + 1:])
shutil.copytree(SRC, OUT, dirs_exist_ok=True)
g = json.loads((SRC / "scene.gltf").read_text()); blob = (SRC / g["buffers"][0]["uri"]).read_bytes()
nodes = g["nodes"]
def local(n):
    if "matrix" in n: return np.array(n["matrix"], float).reshape(4, 4).T
    t = np.eye(4); t[:3, 3] = n.get("translation", [0, 0, 0])
    x, y, z, w = n.get("rotation", [0, 0, 0, 1])
    r = np.eye(4); r[:3, :3] = [[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]]
    return t @ r @ np.diag([*n.get("scale", [1, 1, 1]), 1])
parent = {c: i for i, n in enumerate(nodes) for c in n.get("children", [])}
def W(i): return (W(parent[i]) if i in parent else np.eye(4)) @ local(nodes[i])
skin = g["skins"][0]; a = g["accessors"][skin["inverseBindMatrices"]]; v = g["bufferViews"][a["bufferView"]]
ib = np.frombuffer(blob, np.float32, a["count"] * 16, v.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(-1, 4, 4).transpose(0, 2, 1).astype(float)
joints = skin["joints"]; root = joints[0]
cands = [W(j) @ ib[k] for k, j in enumerate(joints)]
# The transform most bones agree on is that of the bones nobody posed.
votes = [sum(np.allclose(c, o, atol=1e-3) for o in cands) for c in cands]
S = cands[int(np.argmax(votes))]
import os
if os.environ.get("BIND"):
    S = np.eye(4)
    S[:3, 3] = [float(x) for x in os.environ["BIND"].split()][:3]
    if len(os.environ["BIND"].split()) > 3: S[:3, :3] *= float(os.environ["BIND"].split()[3])
print("agree", max(votes), "of", len(cands))
new = {j: S @ np.linalg.inv(ib[k]) for k, j in enumerate(joints)}
world_before = {i: W(i) for i in range(len(nodes))}
# POSE: [[start of a bone's name, axis, degrees], ...]: turned in the world about the bone's joint, with all below it.
def below(j):
    out = [j]
    for c in nodes[j].get("children", []): out += below(c)
    return out
def find(start): return [j for j in joints if nodes[j].get("name", "").startswith(start)][0]
def turn(j, R3):
    R = np.eye(4); R[:3, :3] = R3
    p = new[j][:3, 3].copy(); T = np.eye(4); T[:3, 3] = p; Ti = np.eye(4); Ti[:3, 3] = -p
    for d in below(j):
        if d in new: new[d] = T @ R @ Ti @ new[d]
for start, axis, deg, *more in json.loads(os.environ.get("POSE", "[]")):
    j = find(start)
    if axis == "aim":
        # The least turn that points the bone, from its joint to that of `more`, the way given.
        a = new[find(more[0])][:3, 3] - new[j][:3, 3]; a /= np.linalg.norm(a); b = np.array(deg, float); b /= np.linalg.norm(b)
        v = np.cross(a, b); c = a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])
        turn(j, np.eye(3) + K + K @ K / (1 + c))
    else:
        a = np.radians(deg); c, s_ = np.cos(a), np.sin(a); i = "xyz".index(axis); u, w = (i + 1) % 3, (i + 2) % 3
        R = np.eye(3); R[u, u] = c; R[u, w] = -s_; R[w, u] = s_; R[w, w] = c
        turn(j, R)
for start in os.environ.get("SHOW", "").split():
    print(start, new[find(start)][:3, 3].round(2).tolist())
def quat(m):
    t = np.trace(m)
    if t > 0: s = np.sqrt(t + 1) * 2; return [(m[2,1]-m[1,2])/s, (m[0,2]-m[2,0])/s, (m[1,0]-m[0,1])/s, s/4]
    i = int(np.argmax(np.diag(m))); j, k = (i+1) % 3, (i+2) % 3
    s = np.sqrt(1 + m[i,i] - m[j,j] - m[k,k]) * 2; q = [0, 0, 0, 0]
    q[i] = s/4; q[j] = (m[j,i]+m[i,j])/s; q[k] = (m[k,i]+m[i,k])/s; q[3] = (m[k,j]-m[j,k])/s
    return q
moved = 0
for j in joints:
    up = new[parent[j]] if parent.get(j) in new else world_before[parent[j]] if j in parent else np.eye(4)
    m = np.linalg.inv(up) @ new[j]
    sc = np.linalg.norm(m[:3, :3], axis=0); n = nodes[j]
    was = local(n); moved += not np.allclose(was, m, atol=1e-4)
    n.pop("matrix", None)
    n["translation"] = m[:3, 3].tolist(); n["scale"] = sc.tolist(); n["rotation"] = [float(x) for x in quat(m[:3, :3] / sc)]
(OUT / "scene.gltf").write_text(json.dumps(g))
print("unposed", SRC.name, moved, "of", len(joints), "bones moved")
