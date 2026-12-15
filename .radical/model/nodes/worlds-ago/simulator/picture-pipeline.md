---
id: "bc868ad9-746f-4fe3-9278-606eefa39382"
type: "component"
label: "Picture Pipeline"
technology: "Three.js, WebGL 2, GLSL"
---

How the scene becomes a picture. Each frame draws only some of the points of the window and gathers them with those of the frames before: what stands still by its place, animals by the motion of their bodies, leaves by the sway of the wind, so that the picture gets sharper than what is drawn. The shadows of the sun or moon come in three maps: sharp near the learner, coarser at middle distance, and one for all land. The shadows of what stands still are kept from frame to frame, and drawn anew, in one map a frame at most, when the map has to move, the sun has moved or the plants have swayed for a while; those of the animals are drawn over them, only where an animal was or is. Soft edges near the learner come from a few places of the map that change with every frame. The river mirrors its banks. Every surface gets the same sunlight, cloud shadows and haze; rock has relief without more triangles, and leaves let light through. The finished picture gets shade in corners, glow, beams of the sun and its colours. There are eight levels of detail in four qualities. By itself it goes to the best level at which the device is smooth, leaving out the very best, and to no better one while frames come late; a quality chosen by the learner it keeps.
