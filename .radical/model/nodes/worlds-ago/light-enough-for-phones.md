---
id: "2c57bc52-dca2-41b8-9b7f-ceab47ff48d6"
type: "adr"
label: "Light enough for phones"
concern: "frontend-stack, mobile-performance"
concern_outcome: "settled"
consequences: "The models, up to 6 MB each, are the largest downloads and are outside the limit; their progress is shown. The limit was 400 kB while there were five species; with seventeen their knowledge and outlines bring the scripts to about 420 kB, so it was raised, and loading the knowledge of the other scene only when the learner goes there would bring it down again. What a picture may cost is a decision of its own, Realism within a picture budget. How smooth the scene is has not been measured on a real phone."
context: "The project owner wants the simulator to work well on computers and on phones, which have small screens and weaker graphics."
date: "2026-12-14"
decision: "Build the page with React, rendered when the site is built. Support current browsers with WebGL 2. Load at most 450 kB of compressed scripts before the scene starts, and let the layout shift by at most 0.1. On touch screens draw fewer plants, coarser shadows and fewer pixels, and keep the selected animal in the part of the screen the interface leaves free."
status: "accepted"
---
