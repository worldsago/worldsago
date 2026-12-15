---
id: "a40f64ac-87f7-4a35-95f6-9a8390624331"
type: "adr"
label: "Sound made in code"
alternatives: "Recordings of nature under CC0 or CC BY, as base64 in JSON."
consequences: "No files, no licences, nothing more to download before the scene starts. A sound made in code is simpler than a recorded one; one that does not convince can be replaced by a recording in base64 JSON without touching the others."
context: "The scene was silent. Recordings would add downloads, licences to credit and binary files, which the application keeps only as base64 in JSON. No recording of the Cretaceous exists either."
date: "2026-12-15"
decision: "Make every sound in the browser with the Web Audio API, from noise and tones, in a module of its own (src/sim/sound) that is loaded only once the sound is switched on. One output carries the one volume of all sounds."
status: "accepted"
---
