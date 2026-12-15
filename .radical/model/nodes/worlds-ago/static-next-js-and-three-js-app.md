---
id: "36a17303-7441-4637-8d8d-d33359842782"
type: "adr"
label: "Static Next.js and Three.js app"
alternatives: "The prototype's single HTML file. A full game engine (Unity, Unreal), ruled out because the simulator must open from a link in a browser."
consequences: "Opens from a link and needs no server of its own, only a host for static files. Three.js is part of the build, so jsDelivr is no longer needed. The prototype stays in web/ as a reference; on 2026-12-14 both drew the same scene pixel for pixel."
context: "The simulator must open from a link in a browser, with nothing to install. The prototype is one HTML file that loads Three.js r170 from jsDelivr."
date: "2026-12-14"
decision: "Build the simulator as a static Next.js and React application that renders with Three.js."
status: "accepted"
---
