---
id: "9878459c-f666-4162-a462-6fa68b7498fe"
type: "scenario"
label: "Model from JSON"
given: "triceratops.json holds a GLB in base64"
then: "the model is decoded from that file and no .glb file is requested"
when: "the simulator loads"
---
