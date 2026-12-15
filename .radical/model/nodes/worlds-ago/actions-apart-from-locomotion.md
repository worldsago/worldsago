---
id: "428eacf9-8de2-4645-8782-e83c433b888f"
type: "adr"
label: "Actions apart from locomotion"
alternatives: "A physics engine: pushes bodies apart after they meet, which makes the feet slide, and adds a large dependency."
consequences: "A new action or species is an entry in a table. A refused step means an animal may have to wait, step back or go around. The rules run without the renderer, so tests can simulate many minutes in seconds."
context: "What an animal does, how fast it goes and where it stands were one function with a branch per species, so animals passed through one another and walked on the river bed."
date: "2026-12-14"
decision: "Define each action once, with where it leads and how fast, and give every species its own list of them. Keep how the animal moves (stand, walk, run, wade, swim) apart: it follows from the depth of the water and the abilities of the species. Plan routes on a grid of the ground, and refuse any step that would enter another animal, a trunk or water the animal cannot cross."
status: "accepted"
---
