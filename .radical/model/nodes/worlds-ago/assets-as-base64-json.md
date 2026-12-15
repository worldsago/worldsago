---
id: "1789db9e-3166-4014-876e-d27f2a20dc7e"
type: "adr"
label: "Assets as base64 JSON"
alternatives: "Serving .glb files directly, which works locally."
consequences: "Works on hosting that serves no .glb files. Downloads are about a third larger than the binary files before compression. The application must be served over HTTP, not opened from disk."
context: "The hosting of the prototype did not serve .glb files, so its Triceratops model is a GLB in base64 inside a JSON file, now public/models/triceratops.json."
date: "2026-12-14"
decision: "Keep every binary asset the application loads as base64 inside JSON files: the Triceratops model and the fonts."
status: "accepted"
---
