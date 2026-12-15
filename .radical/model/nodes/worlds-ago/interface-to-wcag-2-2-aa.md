---
id: "3bcba9e2-474b-4dc7-834f-2e1e16fe4507"
type: "adr"
label: "Interface to WCAG 2.2 AA"
concern: "accessibility, usability"
concern_outcome: "settled"
consequences: "Programs find only some of the barriers: nobody has tested the page with a screen reader, so it claims no conformance. With a pointer the camera still turns only by dragging. The scene itself cannot be perceived without sight, only the texts about it."
context: "An educational page is used by people who see, hear and move differently, some of them without a mouse."
date: "2026-12-14"
decision: "Build the interface to WCAG 2.2, level AA. Every animal and body part has a button beside the one in the scene, the arrows turn the camera, dialogs keep the focus and close with Escape, and notices are announced. A violation the automated check finds stops a change."
status: "accepted"
---
