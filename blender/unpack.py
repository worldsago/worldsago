"""Unpacks a model of the application into a folder with scene.gltf, as `pack.py` reads one.

  python3 blender/unpack.py <model.json> <folder>
"""

import base64
import json
import struct
import sys
from pathlib import Path

model, folder = Path(sys.argv[1]), Path(sys.argv[2])
folder.mkdir(parents=True, exist_ok=True)
glb = base64.b64decode(json.loads(model.read_text())["glb"])
length = struct.unpack("<I", glb[12:16])[0]
gltf = json.loads(glb[20 : 20 + length])
blob = glb[28 + length :]
for i, image in enumerate(gltf["images"]):
    view = gltf["bufferViews"][image.pop("bufferView")]
    start = view.get("byteOffset", 0)
    image["uri"] = f"{i}.jpg"
    del image["mimeType"]
    (folder / image["uri"]).write_bytes(blob[start : start + view["byteLength"]])
gltf["buffers"][0]["uri"] = "scene.bin"
(folder / "scene.bin").write_bytes(blob)
(folder / "scene.gltf").write_text(json.dumps(gltf))
