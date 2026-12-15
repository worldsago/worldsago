---
id: "5abab2ab-6062-41b2-b273-9958691a7a57"
type: "adr"
label: "Scene apart from the page"
alternatives: "A React wrapper around Three.js, which would redraw the scene through the page."
concern: "architecture-style, module-boundaries"
concern_outcome: "settled"
consequences: "The rules run without drawing, so tests live through an hour in seconds. A breach fails the check. The scripts of the 3D Model Workshop stand alone and share no code with the application."
context: "The application mixes three kinds of code that change for different reasons: what is known about the animals, how they live and are drawn, and the page around them."
date: "2026-12-14"
decision: "Keep four layers, each of which may use only those before it: knowledge, the rules of life, the drawn scene, the page. The rules of life use no drawing code, and the scene no React. The page knows the scene only by the functions and events it offers."
status: "accepted"
---
