---
id: "e5753c28-6109-48ce-812c-0447ff628001"
type: "component"
label: "Animal Bodies"
technology: "Three.js, SkeletonUtils"
---

Builds each animal's body from the design in its species' folder: a rigged GLB model (of every species; the brow horns of Triceratops are shortened and bent backwards for the young one), or, for a model that failed to load, a stand-in body lofted in code around a spine, with ridges such as a crest or a row of spikes that bend with it. No species is shown as such a body alone. Parts that do not move on their own are joined, so that a body takes few draw calls. Says which body part a point of the body belongs to.
