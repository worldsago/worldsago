---
id: "26cef1b0-4d73-43fd-8f8a-3fed200d01a7"
type: "container"
label: "3D Model Workshop"
technology: "Blender 5.2 (bpy), Python, Pillow"
---

Scripts run by hand to prepare animal models: scaling, rigging and test renders in Blender (Miedziocha model); adding a skeleton with its weights to the T. rex of Marcel Schanz and closing its mouth (tyrannosaurus.py); packing a model that has its own skeleton into the JSON the application loads, leaving out the materials named (pack.py, most models); putting a model into a new rest pose (pose.py: the Ceratosaurus back from its posed stance, the pterosaur from flight onto its legs and folded wings); giving a still model bones, with the skin bound to the nearest of them (bones.py: used for the two models since taken out of the application); and packing a Sketchfab scene into one GLB without Blender (Prorsus model). The older scripts have fixed paths in /tmp. No script here makes public/models/triceratops.json from the GLB.
