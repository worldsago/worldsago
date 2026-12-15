---
id: "e7ec777e-7956-4f7a-b7aa-1d81824f161c"
type: "need"
label: "Analytics without cookie questions"
kind: "stakeholder-note"
source: "Project owner, conversation of 15 December 2026, translated from Polish"
---

on this site, unlike the others, I would like to have analytics .... but such that does not need a question about cookies... what do you suggest

(Proposed to the owner: keep the analytics from the logs of CloudFront, which know no reader, and add three things. 1. On each change of a subpage the site sends a short anonymous request to its own server, recorded in the same logs. 2. Count likewise the quiz finished, the myths read and which animal is opened in 3D. 3. The report as a readable page with charts, opened on the owner's computer with one command.)

ok do it ... to our own server, so it will go through cloudfront?

(Answered: yes, through CloudFront, with no new server and no change in AWS.)

(Asked: Add such a note [a short note on privacy] in the footer of the site, in three languages?)

yes
