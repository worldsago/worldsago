---
id: "353de0ed-79ef-45f2-bd2b-cac4140f724f"
type: "adr"
label: "Site built from the application's facts"
alternatives: "The pages inside the application: every reader would be at the address of the simulator, and its rule that all assets are JSON would hold for the pictures of the site too. A separate repository: the facts would have to be copied."
consequences: "A new species or a corrected fact is on both. One tree is checked and deployed as a whole, so a change of the site deploys the application too. A new species needs the part its card tells of."
context: "The owner wants an educational site beside the application, in the same three languages, about the same animals. Facts written twice would drift apart."
date: "2026-12-15"
decision: "Keep the site in the same repository as a second Next.js application (site/), exported to static files. It takes the facts, the species, the outlines, the texts about the worlds and the logo from src/ when it is built, and nothing of the 3D scene; only the words around them are its own. The application knows nothing of the site."
status: "accepted"
---
