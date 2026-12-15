---
id: "6c719d1d-bf16-41bc-8a6b-e1c45c15c252"
type: "adr"
label: "One folder per species"
alternatives: "Finding the folders automatically: saves one line, but ties the code to one bundler and the tests could not read the species on their own. Data files in JSON: a body and its young are partly code."
consequences: "A new animal is a folder and an entry in the list; the compiler says what is missing in it. Its facts, its outline and the map of its bones still have to be made by hand. An animal that flies, or that has no legs, needs new code for its movement. The logo keeps its Triceratops and takes the outline from that folder."
context: "What the application knows of a species was spread over about fifteen files: facts, quiz, outline, abilities, actions, reactions, herds, body, skeleton, credit, and conditions on its name. A new animal meant a change in each of them."
date: "2026-12-14"
decision: "Keep everything about a species in its own folder under src/species, which fulfils one contract, and list the folders in src/species/index.ts. No other code names a species; it reads the list. The body, which needs the drawing library, is loaded only with the scene. A species drawn from a model describes its skeleton, on two or four legs, and keeps a body built in code for when the model does not load."
status: "accepted"
---
