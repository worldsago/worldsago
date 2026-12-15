"""Packs a model that has its own skeleton the way the application loads it.

  Blender -b --factory-startup -P blender/pack.py -- <folder with scene.gltf> <out.json> "<licence>" "<tint>" [out.glb] [drop=<material>,...] [thin=<triangles>] [picture=<pixels>] [moves]

A model packed before is unpacked into such a folder by `blender/unpack.py`, to be made coarser.

`drop` leaves out what is drawn with the materials named. `thin` makes the skin coarser, down to about
that many triangles, and leaves the bones as they are. `picture` is how wide the pictures are at the most,
2048 unless told. `moves` keeps the animations of the model, which are left out otherwise: the animals
are moved by the application, the human by its own walk.

It keeps the shape, the bones and the weights; only how they are written gets smaller: the pictures
become JPEG, and normals, joints and weights take a byte each. The tint, such as "0.7 0.8 0.9", is
what red, green and blue are multiplied by: the light of the scene is warm. Blender only lends its Python with
numpy, and reads and writes the pictures.
"""

import base64
import json
import struct
import sys
import tempfile
from pathlib import Path

import bpy
import numpy as np

SOURCE, OUT, LICENCE, TINT, *REST = sys.argv[sys.argv.index("--") + 1 :]
MOVES = "moves" in REST
GLB = [arg for arg in REST if "=" not in arg and arg != "moves"]
DROP = [name for arg in REST if arg.startswith("drop=") for name in arg[5:].split(",")]
THIN = next((int(arg[5:]) for arg in REST if arg.startswith("thin=")), None)
SOURCE = Path(SOURCE)
PICTURE = next((int(arg[8:]) for arg in REST if arg.startswith("picture=")), 2048)
FLOAT, UINT, USHORT, UBYTE, BYTE = 5126, 5125, 5123, 5121, 5120
TYPES = {FLOAT: np.float32, UINT: np.uint32, USHORT: np.uint16, UBYTE: np.uint8, BYTE: np.int8}
SIZES = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}

gltf = json.loads((SOURCE / "scene.gltf").read_text())
blob = (SOURCE / gltf["buffers"][0]["uri"]).read_bytes()
assert len(gltf["buffers"]) == 1


def read(i):
    a = gltf["accessors"][i]
    view = gltf["bufferViews"][a["bufferView"]]
    kind, size = np.dtype(TYPES[a["componentType"]]), SIZES[a["type"]]
    start = view.get("byteOffset", 0) + a.get("byteOffset", 0)
    row = size * kind.itemsize
    stride = view.get("byteStride") or row
    raw = np.frombuffer(blob, np.uint8, (a["count"] - 1) * stride + row, start)
    rows = np.lib.stride_tricks.as_strided(raw, (a["count"], row), (stride, 1))
    table = np.frombuffer(rows.tobytes(), kind).reshape(a["count"], size)
    # Shares written as whole numbers, as this script leaves them.
    return table / np.iinfo(kind).max if a.get("normalized") else table


def thinned(primitive, ratio):
    """The skin of a primitive with fewer triangles: places, normals, picture places, joints, weights, corners."""
    names = ("POSITION", "TEXCOORD_0", "JOINTS_0", "WEIGHTS_0")
    place, uv, joints, weights = (read(primitive["attributes"][name]).astype(np.float64) for name in names)
    corners = read(primitive["indices"]).reshape(-1, 3).astype(np.int64)
    # Along the seams of the picture the places are doubled: as one skin they do not tear apart.
    _, first, one = np.unique(np.round(place, 6), axis=0, return_index=True, return_inverse=True)
    one = one.ravel()
    faces = one[corners]
    whole = (faces[:, 0] != faces[:, 1]) & (faces[:, 1] != faces[:, 2]) & (faces[:, 0] != faces[:, 2])
    _, once = np.unique(np.sort(faces, 1), axis=0, return_index=True)
    keep = np.zeros(len(faces), bool)
    keep[once] = True
    faces, corners = faces[whole & keep], corners[whole & keep]

    mesh = bpy.data.meshes.new("skin")
    mesh.from_pydata(place[first].tolist(), [], faces.tolist())
    mesh.uv_layers.new().data.foreach_set("uv", uv[corners.ravel()].ravel())
    body = bpy.data.objects.new("skin", mesh)
    bpy.context.scene.collection.objects.link(body)
    groups = {}
    for vertex, source in enumerate(first):
        for joint, weight in zip(joints[source].astype(int), weights[source]):
            if weight <= 0:
                continue
            if joint not in groups:
                groups[joint] = body.vertex_groups.new(name=str(joint))
            groups[joint].add([vertex], weight, "ADD")
    bpy.context.view_layer.objects.active = body
    body.modifiers.new("thin", "DECIMATE").ratio = ratio
    bpy.ops.object.modifier_apply(modifier="thin")

    mesh = body.data
    count = len(mesh.vertices)
    at, normal = np.zeros(count * 3), np.zeros(count * 3)
    mesh.vertices.foreach_get("co", at)
    mesh.vertices.foreach_get("normal", normal)
    assert all(len(polygon.vertices) == 3 for polygon in mesh.polygons)
    vertex, picture = np.zeros(len(mesh.loops), np.int64), np.zeros(len(mesh.loops) * 2)
    mesh.loops.foreach_get("vertex_index", vertex)
    mesh.uv_layers[0].data.foreach_get("uv", picture)
    picture = picture.reshape(-1, 2)
    # A place is doubled again where the picture has a seam.
    _, first, corners = np.unique(
        np.c_[vertex, np.round(picture, 5)], axis=0, return_index=True, return_inverse=True
    )
    name = [int(group.name) for group in body.vertex_groups]
    joints, weights = np.zeros((count, 4), np.uint16), np.zeros((count, 4))
    for v in mesh.vertices:
        most = sorted(v.groups, key=lambda g: -g.weight)[:4]
        for k, g in enumerate(most):
            joints[v.index, k], weights[v.index, k] = name[g.group], g.weight
    weights[weights.sum(1) == 0, 0] = 1
    weights /= weights.sum(1, keepdims=True)
    of = vertex[first]
    bpy.data.objects.remove(body)
    return {
        "POSITION": at.reshape(-1, 3)[of].astype(np.float32),
        "NORMAL": normal.reshape(-1, 3)[of].astype(np.float32),
        "TEXCOORD_0": picture[first].astype(np.float32),
        "JOINTS_0": joints[of],
        "WEIGHTS_0": weights[of].astype(np.float32),
        "indices": corners.ravel().astype(np.uint32).reshape(-1, 1),
    }


for mesh in gltf["meshes"]:
    mesh["primitives"] = [
        primitive
        for primitive in mesh["primitives"]
        if gltf["materials"][primitive["material"]].get("name") not in DROP
    ]
empty = {i for i, mesh in enumerate(gltf["meshes"]) if not mesh["primitives"]}
for node in gltf["nodes"]:
    if node.get("mesh") in empty:
        del node["mesh"]
        node.pop("skin", None)
fresh = {}
if THIN:
    drawn = [primitive for mesh in gltf["meshes"] for primitive in mesh["primitives"]]
    ratio = min(1, THIN / sum(gltf["accessors"][p["indices"]]["count"] / 3 for p in drawn))
    for primitive in drawn:
        if "JOINTS_0" not in primitive["attributes"] or ratio == 1:
            continue
        rows = thinned(primitive, ratio)
        primitive["attributes"] = {}
        for name, array in rows.items():
            kind = next(code for code, type_ in TYPES.items() if type_ == array.dtype.type)
            size = next(name_ for name_, width in SIZES.items() if width == array.shape[1])
            accessor = {"componentType": kind, "count": len(array), "type": size}
            if name == "POSITION":
                accessor |= {"min": array.min(0).tolist(), "max": array.max(0).tolist()}
            gltf["accessors"].append(accessor)
            fresh[len(gltf["accessors"]) - 1] = array
            if name == "indices":
                primitive["indices"] = len(gltf["accessors"]) - 1
            else:
                primitive["attributes"][name] = len(gltf["accessors"]) - 1
used = set()
for i, mesh in enumerate(gltf["meshes"]):
    for primitive in mesh["primitives"]:
        used |= {*primitive["attributes"].values(), primitive["indices"]}
used |= {skin["inverseBindMatrices"] for skin in gltf.get("skins", [])}

packed = bytearray()
views = []


def add(data, **view):
    while len(packed) % 4:
        packed.append(0)
    views.append({"buffer": 0, "byteOffset": len(packed), "byteLength": len(data), **view})
    packed.extend(data)
    return len(views) - 1


def write(i, rows, component, normalized=False, target=None):
    rows = np.ascontiguousarray(rows, TYPES[component])
    stride = rows.shape[1] * rows.dtype.itemsize
    view = {"target": target} if target else {}
    # The data of a vertex begins at whole words.
    if target == 34962 and stride % 4:
        rows = np.pad(rows, ((0, 0), (0, (4 - stride % 4) // rows.dtype.itemsize)))
        view["byteStride"] = rows.shape[1] * rows.dtype.itemsize
    a = gltf["accessors"][i]
    a.pop("byteOffset", None)
    a.update(bufferView=add(rows.tobytes(), **view), componentType=component)
    if normalized:
        a["normalized"] = True
        for limit in ("min", "max"):
            a.pop(limit, None)


done = set()
for mesh in gltf["meshes"]:
    for primitive in mesh["primitives"]:
        for name, i in [*primitive["attributes"].items(), ("indices", primitive["indices"])]:
            if i in done:
                continue
            done.add(i)
            rows = fresh[i] if i in fresh else read(i)
            if name == "indices":
                most = rows.max()
                print(len(rows) // 3, "triangles,", most + 1, "vertices")
                write(i, rows, USHORT if most < 65535 else UINT, target=34963)
            elif name == "NORMAL":
                write(i, np.round(rows * 127), BYTE, True, 34962)
            elif name.startswith("JOINTS") and rows.max() < 256:
                write(i, rows, UBYTE, target=34962)
            elif name.startswith("WEIGHTS"):
                bytes_ = np.round(rows / rows.sum(1, keepdims=True) * 255)
                # They still make up a whole.
                bytes_[np.arange(len(rows)), rows.argmax(1)] += 255 - bytes_.sum(1)
                write(i, bytes_, UBYTE, True, 34962)
            else:
                write(i, rows, FLOAT, target=34962)
for skin in gltf.get("skins", []):
    i = skin["inverseBindMatrices"]
    if i not in done:
        done.add(i)
        write(i, read(i), FLOAT)
assert done == used
if MOVES:
    for animation in gltf.get("animations", []):
        for sampler in animation["samplers"]:
            for i in (sampler["input"], sampler["output"]):
                if i not in done:
                    done.add(i)
                    write(i, read(i), FLOAT)
    used = done
for i, accessor in enumerate(gltf["accessors"]):
    if i not in used:
        # What was dropped keeps its number, and nothing else.
        gltf["accessors"][i] = {"bufferView": 0, "componentType": UBYTE, "count": 1, "type": "SCALAR"}

settings = bpy.context.scene.render.image_settings
settings.file_format, settings.quality = "JPEG", 85
bpy.context.scene.view_settings.view_transform = "Standard"
for image in gltf["images"]:
    picture = bpy.data.images.load(str(SOURCE / image.pop("uri")))
    if max(picture.size) > PICTURE:
        picture.scale(PICTURE, PICTURE)
    with tempfile.TemporaryDirectory() as folder:
        file = Path(folder) / "picture.jpg"
        picture.save_render(str(file))
        image.update(bufferView=add(file.read_bytes()), mimeType="image/jpeg")

for material in gltf["materials"]:
    look = material["pbrMetallicRoughness"]
    was = look.get("baseColorFactor", [1, 1, 1, 1])
    look["baseColorFactor"] = [tint * value for tint, value in zip(map(float, TINT.split()), was)] + [1]
    look["roughnessFactor"] = 0.85

while len(packed) % 4:
    packed.append(0)
gltf["bufferViews"] = views
gltf["buffers"] = [{"byteLength": len(packed)}]
text = json.dumps(gltf, separators=(",", ":")).encode()
text += b" " * (-len(text) % 4)
glb = (
    struct.pack("<III", 0x46546C67, 2, 28 + len(text) + len(packed))
    + struct.pack("<II", len(text), 0x4E4F534A) + text
    + struct.pack("<II", len(packed), 0x004E4942) + bytes(packed)
)
Path(OUT).write_text(
    json.dumps({"format": "glb-base64", "license": LICENCE, "glb": base64.b64encode(glb).decode()})
)
for file in GLB:
    Path(file).write_bytes(glb)
print(f"{len(glb) / 1e6:.1f} MB of GLB")
