---
id: "675da266-6b46-437f-b030-c28a76c2810e"
type: "adr"
label: "Few dependencies, nothing from outside"
alternatives: "Fonts from Google, or a robot that updates the packages, which needs a hosted repository."
concern: "dependency-hygiene, supply-chain, secure-coding, integration-resilience"
concern_outcome: "settled"
consequences: "The page works without any other server. The fonts add about 280 kB. Updates come only when someone makes them."
context: "The page loaded its fonts from Google, which slowed the start when that server was slow and told it who visits. The code rests on packages others wrote."
date: "2026-12-14"
decision: "Serve everything the page needs from its own server, the fonts too. Ship only Next.js, React and Three.js, at exact versions, with every package locked by its checksum and under an open licence. Run npm audit whenever a dependency changes. Build no HTML from text."
status: "accepted"
---
