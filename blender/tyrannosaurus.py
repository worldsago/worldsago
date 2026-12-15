"""Gives the model "Tyrant King - Tyrannosaurus" (Marcel Schanz, CC BY 4.0) a skeleton.

The model comes as one still body with its mouth wide open. This closes the mouth behind the lips,
binds the skin to bones, makes the animal 12 m long and packs it as the application loads it:

  Blender -b --factory-startup -P blender/tyrannosaurus.py -- <folder with scene.gltf> <out.json> [out.glb]

Blender only lends its Python with numpy, and reads and writes the pictures.
"""

import base64
import json
import struct
import sys
import tempfile
from pathlib import Path

import bpy
import numpy as np

SOURCE, OUT, *GLB = [Path(a) for a in sys.argv[sys.argv.index("--") + 1 :]]
LENGTH = 12
# The light of the scene is warm: without this the brown of the skin turns to orange.
TINT = [0.72, 0.85, 0.96, 1]
JAW_CLOSES = np.radians(26.2)
LICENCE = "CC BY 4.0, Tyrant King - Tyrannosaurus by Marcel Schanz (Sketchfab)"

# ---- The model as its author made it: x to its left, y backwards, z up, 3.31 long.

gltf = json.loads((SOURCE / "scene.gltf").read_text())
blob = (SOURCE / "scene.bin").read_bytes()


def accessor(i):
    a = gltf["accessors"][i]
    view = gltf["bufferViews"][a["bufferView"]]
    kind = {5126: np.float32, 5125: np.uint32, 5123: np.uint16}[a["componentType"]]
    size = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
    start = view.get("byteOffset", 0) + a.get("byteOffset", 0)
    stride = view.get("byteStride") or size * np.dtype(kind).itemsize
    raw = np.frombuffer(blob, np.uint8, (a["count"] - 1) * stride + size * np.dtype(kind).itemsize, start)
    rows = np.lib.stride_tricks.as_strided(
        raw, (a["count"], size * np.dtype(kind).itemsize), (stride, 1)
    )
    return np.frombuffer(rows.tobytes(), kind).reshape(a["count"], size)


def read(mesh):
    primitive = gltf["meshes"][mesh]["primitives"][0]
    attributes = primitive["attributes"]
    turn = np.eye(3)
    move = np.zeros(3)
    # The matrices from the mesh up to the root.
    node = next(i for i, n in enumerate(gltf["nodes"]) if n.get("mesh") == mesh)
    while node is not None:
        if matrix := gltf["nodes"][node].get("matrix"):
            m = np.array(matrix).reshape(4, 4).T
            turn, move = m[:3, :3] @ turn, m[:3, :3] @ move + m[:3, 3]
        node = next((i for i, n in enumerate(gltf["nodes"]) if node in n.get("children", [])), None)
    place = accessor(attributes["POSITION"]) @ turn.T + move
    normal = accessor(attributes["NORMAL"]) @ turn.T
    normal /= np.linalg.norm(normal, axis=1, keepdims=True)
    # From the axes of glTF, with y up and the animal looking along z, to those above.
    swap = lambda v: np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1)
    uv = accessor(attributes["TEXCOORD_0"])
    return swap(place), swap(normal), uv, accessor(primitive["indices"]).ravel().reshape(-1, 3)


P, N, UV, FACES = read(0)
EYES = read(1)
x, y, z = P.T

# ---- The skin as one surface: places at the seams of the texture are one point.

_, first, point = np.unique(np.round(P, 5), axis=0, return_index=True, return_inverse=True)
point = point.ravel()
edges = np.unique(np.sort(point[np.concatenate([FACES[:, [0, 1]], FACES[:, [1, 2]], FACES[:, [2, 0]]])], 1), axis=0)
edges = edges[edges[:, 0] != edges[:, 1]]
points = P[first]
piece = np.arange(len(points))
while True:
    least = np.minimum(piece[edges[:, 0]], piece[edges[:, 1]])
    new = piece.copy()
    np.minimum.at(new, edges[:, 0], least)
    np.minimum.at(new, edges[:, 1], least)
    if (new == piece).all():
        break
    piece = new[new]
BODY = np.bincount(piece).argmax()
near = 1 / np.maximum(np.linalg.norm(points[edges[:, 0]] - points[edges[:, 1]], axis=1), 1e-4)


def spread(ones, zeros):
    """A share from 1 to 0 that changes evenly over the skin between the points that are given."""
    share = np.where(ones, 1.0, 0.0)
    free = ~(ones | zeros) & (piece == BODY)
    a, b = edges.T

    def flow(v):
        out = np.zeros(len(v))
        d = near * (v[a] - v[b])
        np.add.at(out, a, d)
        np.add.at(out, b, -d)
        return np.where(free, out, 0)

    weight = np.zeros(len(points))
    np.add.at(weight, a, near)
    np.add.at(weight, b, near)
    weight = np.maximum(weight, 1e-9)
    r = -flow(share)
    s = r / weight
    p, rs = s, r @ s
    for _ in range(4000):
        if rs < 1e-12:
            break
        q = flow(p)
        step = rs / (p @ q)
        share = share + step * p
        r = r - step * q
        s = r / weight
        rs, old = r @ s, rs
        p = s + rs / old * p
    return np.clip(share, 0, 1)


# ---- The bones: where each begins, seen from the side, and how far aside.

AXIS_FRONT = {
    "spine_0": (-0.30, 0.909),
    "spine_1": (-0.474, 0.909),
    "spine_2": (-0.648, 0.909),
    "neck_0": (-0.811, 0.920),
    "neck_1": (-0.898, 0.950),
    "neck_2": (-0.990, 0.980),
    "neck_3": (-1.080, 0.995),
    "head": (-1.155, 0.990),
}
TAILS = 10
AXIS_BACK = {
    f"tail_{i}": (0.113 + (1.79 - 0.113) * i / TAILS, 0.909 - 0.065 * i / TAILS) for i in range(TAILS)
}
PELVIS = (-0.09, 0.909)
SNOUT, TAIL_TIP = (-1.52, 0.90), (1.79, 0.845)
JAW = (-1.154, 0.929)
LEG = {
    "thigh": (0.150, -0.126, 0.865),
    "shin": (0.210, -0.180, 0.466),
    "ankle": (0.212, 0.085, 0.250),
    "toes": (0.232, 0.025, 0.066),
}
TOE_TIP = (0.240, -0.170, 0.030)
ARM = {"arm": (0.130, -0.768, 0.675), "forearm": (0.150, -0.786, 0.593)}
HAND = (0.150, -0.860, 0.560)

smooth = lambda t: (lambda s: s * s * (3 - 2 * s))(np.clip(t, 0, 1))


def along(places, names, starts, end, widths):
    """Shares of the bones of a chain: each joint bends the skin on both sides of it."""
    joints = np.array([*starts, end], float)
    ways = np.diff(joints, axis=0)
    lengths = np.linalg.norm(ways, axis=1)
    ways /= lengths[:, None]
    rest = np.ones(len(places))
    shares = {}
    for i in range(1, len(names)):
        across = ways[i - 1] + ways[i]
        across /= np.linalg.norm(across)
        width = widths[i - 1] if widths else 0.5 * min(lengths[i - 1], lengths[i])
        past = smooth((places - joints[i]) @ across / (2 * width) + 0.5)
        shares[names[i - 1]] = rest * (1 - past)
        rest = rest * past
    shares[names[-1]] = rest
    return shares


px, py, pz = points.T
side_view = points[:, 1:]
weights = {}

front = along(side_view, ["pelvis", *AXIS_FRONT], [PELVIS, *AXIS_FRONT.values()], SNOUT, None)
back = along(side_view, ["pelvis", *AXIS_BACK], [PELVIS, *AXIS_BACK.values()], TAIL_TIP, None)
axis = {**front, **back, "pelvis": front["pelvis"] * back["pelvis"]}
axis = {name: share * np.where((py < PELVIS[0]) == (name in front), 1, name == "pelvis") for name, share in axis.items()}

# The jaw turns about its joint: the angle below a line forward tells it from the skull.
ahead, below = JAW[0] - py, JAW[1] - pz
angle = np.degrees(np.arctan2(below, ahead))
distance = np.hypot(ahead, below)
jaw = spread(
    (angle > 33) & (angle < 72) & (distance > 0.07) & (py < -1.14),
    (angle < 17.5) & (py < -1.1) & (distance > 0.03) | (py > -1.09) | (angle < -20),
)
mouth = (piece != BODY) & (py < -1.2)
jaw[mouth] = (np.bincount(piece, angle, len(points)) / np.maximum(np.bincount(piece, minlength=len(points)), 1))[
    piece[mouth]
] > 25
axis["head"][mouth] = 1
for name in axis:
    if name != "head":
        axis[name] = np.where(mouth, 0, axis[name])

legs, arms = {}, {}
for side, sign in (("L", 1), ("R", -1)):
    aside = px * sign
    at = lambda bone: np.array(bone) * (sign, 1, 1)
    leg = spread(
        (aside > 0.11) & (pz < 0.60) & (py > -0.28) & (py < 0.2),
        (aside < 0.07) | (py < -0.36) | ((py > 0.13) & (pz > 0.42)) | (pz > 1.0),
    )
    loose = (piece != BODY) & (aside > 0.05) & (pz < 0.1)
    leg[loose] = 1
    chain = along(
        points, [f"{b}_{side}" for b in LEG], [at(b) for b in LEG.values()], at(TOE_TIP), [0.075, 0.045, 0.035]
    )
    legs |= {name: leg * share for name, share in chain.items()}
    arm = spread(
        (aside > 0.1) & (pz < 0.60) & (py > -0.97) & (py < -0.745),
        (aside < 0.085) | (pz > 0.71) | (py > -0.69) | (py < -1.0),
    )
    # The claws are pieces of their own.
    arm[(piece != BODY) & (aside > 0.05) & (pz > 0.4) & (pz < 0.62) & (py > -1.0)] = 1
    chain = along(points, [f"{b}_{side}" for b in ARM], [at(b) for b in ARM.values()], at(HAND), [0.025])
    arms |= {name: arm * share for name, share in chain.items()}
limbs = sum(legs.values()) + sum(arms.values())
weights = {name: share * (1 - limbs) for name, share in axis.items()} | legs | arms
weights["jaw"] = weights["head"] * jaw
weights["head"] = weights["head"] * (1 - jaw)

# ---- Closes the mouth, in which the teeth stand behind the lips.

closing = (weights["jaw"])[point][:, None]
c, s = np.cos(JAW_CLOSES), np.sin(JAW_CLOSES)
# About x: forward and down goes forward and up.
TURN = np.array([[1, 0, 0], [0, c, s], [0, -s, c]])
pivot = np.array([0, *JAW])
teeth = mouth & (np.bincount(piece, minlength=len(points))[piece] < 400)
upper = (teeth & (jaw < 0.5))[point]
lower = (teeth & (jaw > 0.5))[point]
Q = P + closing * ((P - pivot) @ TURN.T + pivot - P)
M = N + closing * (N @ TURN.T - N)
M /= np.linalg.norm(M, axis=1, keepdims=True)
Q[upper] += [0, 0, 0.032]
Q[upper, 0] *= 0.86
Q[lower] += [0, 0, -0.012]
Q[lower, 0] *= 0.9

# ---- Bones and skin, in metres and the axes of glTF.

SCALE = LENGTH / (P[:, 1].max() - P[:, 1].min())
GROUND = P[:, 2].min()
out = lambda v: np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1)
metres = lambda v: out(np.atleast_2d(np.asarray(v, float)) - [0, 0, GROUND]) * SCALE

bones = [("pelvis", None, (0, *PELVIS))]
for chain, parent in ((AXIS_FRONT, "pelvis"), (AXIS_BACK, "pelvis")):
    for name, (by, bz) in chain.items():
        bones.append((name, parent, (0, by, bz)))
        parent = name
bones.append(("jaw", "head", (0, *JAW)))
for side, sign in (("L", 1), ("R", -1)):
    for limb, parent in ((LEG, "pelvis"), (ARM, "spine_2")):
        for name, (bx, by, bz) in limb.items():
            bones.append((f"{name}_{side}", parent, (bx * sign, by, bz)))
            parent = f"{name}_{side}"
names = [name for name, _, _ in bones]
where = {name: metres(at)[0] for name, _, at in bones}

W = np.stack([weights[name] for name in names], 1)[point]
JOINTS = np.argsort(-W, 1)[:, :4]
SHARES = np.take_along_axis(W, JOINTS, 1)
SHARES /= SHARES.sum(1, keepdims=True)
whole = np.round(SHARES * 255).astype(int)
whole[:, 0] += 255 - whole.sum(1)

# ---- Pictures: from gloss to roughness, which is what three.js draws.


def picture(name, size):
    image = bpy.data.images.load(str(SOURCE / "textures" / name))
    image.colorspace_settings.name = "Non-Color"
    if image.size[0] != size:
        image.scale(size, size)
    return np.array(image.pixels[:], np.float32).reshape(size, size, 4)


def jpeg(pixels, quality):
    size = len(pixels)
    image = bpy.data.images.new("out", size, size)
    image.colorspace_settings.name = "Non-Color"
    pixels = np.clip(pixels, 0, 1)
    pixels[..., 3] = 1
    image.pixels.foreach_set(pixels.ravel())
    path = Path(tempfile.mkdtemp()) / "out.jpg"
    image.filepath_raw, image.file_format = str(path), "JPEG"
    image.save(quality=quality)
    return path.read_bytes()


gloss = gltf["materials"][0]["extensions"]["KHR_materials_pbrSpecularGlossiness"]["glossinessFactor"]
shine = picture("Body_specularGlossiness.png", 1024)
surface = np.ones((1024, 1024, 4), np.float32)
surface[..., 0] = picture("Body_occlusion.png", 1024)[..., 0]
surface[..., 1] = 1 - shine[..., 3] * gloss
surface[..., 2] = 0
images = [
    jpeg(picture("Body_diffuse.jpeg", 2048), 86),
    jpeg(picture("Body_normal.png", 2048), 86),
    jpeg(surface, 85),
    jpeg(picture("material_diffuse.jpeg", 512), 85),
]

# ---- The file.

data, views, accessors = bytearray(), [], []


def view(raw, **more):
    while len(data) % 4:
        data.append(0)
    views.append({"buffer": 0, "byteOffset": len(data), "byteLength": len(raw), **more})
    data.extend(raw)
    return len(views) - 1


def store(array, kind, size, target=None, **more):
    array = np.ascontiguousarray(array, kind)
    code = {np.float32: 5126, np.uint8: 5121, np.uint16: 5123}[kind]
    if size == "VEC3":
        more |= {"min": array.min(0).tolist(), "max": array.max(0).tolist()}
    count = array.size if size == "SCALAR" else len(array)
    extra = {"target": target} if target else {}
    accessors.append({"bufferView": view(array.tobytes(), **extra), "componentType": code, "count": count, "type": size, **more})
    return len(accessors) - 1


def primitive(place, normal, uv, joints, shares, faces, material):
    assert len(place) < 65536
    return {
        "attributes": {
            "POSITION": store(metres(place), np.float32, "VEC3", 34962),
            "NORMAL": store(out(normal), np.float32, "VEC3", 34962),
            "TEXCOORD_0": store(uv, np.float32, "VEC2", 34962),
            "JOINTS_0": store(joints, np.uint8, "VEC4", 34962),
            "WEIGHTS_0": store(shares, np.uint8, "VEC4", 34962, normalized=True),
        },
        "indices": store(faces, np.uint16, "SCALAR", 34963),
        "material": material,
    }


eye, eye_normal, eye_uv, eye_faces = EYES
on_head = np.tile([names.index("head"), 0, 0, 0], (len(eye), 1))
primitives = [
    primitive(Q, M, UV, JOINTS, whole, FACES, 0),
    primitive(eye, eye_normal, eye_uv, on_head, np.tile([255, 0, 0, 0], (len(eye), 1)), eye_faces, 1),
]
nodes = []
for name, parent, _ in bones:
    start = where[name] - (where[parent] if parent else 0)
    children = [i for i, (_, above, _) in enumerate(bones) if above == name]
    nodes.append({"name": name, "translation": start.tolist(), **({"children": children} if children else {})})
inverse = np.tile(np.eye(4, dtype=np.float32), (len(bones), 1, 1))
for i, name in enumerate(names):
    inverse[i, 3, :3] = -where[name]
nodes.append({"name": "skin", "mesh": 0, "skin": 0})
nodes.append({"name": "tyrannosaurus", "children": [0, len(bones)]})
textures = [{"source": i, "sampler": 0} for i in range(len(images))]
model = {
    "asset": {"version": "2.0", "copyright": LICENCE},
    "scene": 0,
    "scenes": [{"nodes": [len(nodes) - 1]}],
    "nodes": nodes,
    "skins": [{"joints": list(range(len(bones))), "skeleton": 0, "inverseBindMatrices": store(inverse.reshape(-1, 16), np.float32, "MAT4")}],
    "meshes": [{"primitives": primitives}],
    "materials": [
        {
            "name": "skin",
            "pbrMetallicRoughness": {"baseColorTexture": {"index": 0}, "baseColorFactor": TINT, "metallicRoughnessTexture": {"index": 2}, "metallicFactor": 0},
            "normalTexture": {"index": 1},
            "occlusionTexture": {"index": 2},
        },
        {"name": "eyes", "pbrMetallicRoughness": {"baseColorTexture": {"index": 3}, "metallicFactor": 0, "roughnessFactor": 0.2}},
    ],
    "textures": textures,
    "samplers": [{"magFilter": 9729, "minFilter": 9987, "wrapS": 10497, "wrapT": 10497}],
    "images": [{"bufferView": view(image), "mimeType": "image/jpeg"} for image in images],
}
while len(data) % 4:
    data.append(0)
model |= {"accessors": accessors, "bufferViews": views, "buffers": [{"byteLength": len(data)}]}
head = json.dumps(model, separators=(",", ":")).encode()
head += b" " * (-len(head) % 4)
glb = struct.pack("<III", 0x46546C67, 2, 28 + len(head) + len(data))
glb += struct.pack("<II", len(head), 0x4E4F534A) + head + struct.pack("<II", len(data), 0x004E4942) + bytes(data)
OUT.write_text(json.dumps({"format": "glb-base64", "license": LICENCE, "glb": base64.b64encode(glb).decode()}))
for path in GLB:
    path.write_bytes(glb)
print(f"{len(P)} places, {len(FACES)} triangles, {len(bones)} bones, {len(glb) / 1e6:.1f} MB", [len(i) // 1000 for i in images])
for name, at in where.items():
    print(f"{name:12} {at.round(2).tolist()}")
