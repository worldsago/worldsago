---
id: "dd202cce-2f11-4c63-8131-b47b231f5a47"
type: "adr"
label: "Failures told to the learner"
concern: "error-handling-logging"
concern_outcome: "settled"
consequences: "The learner always knows what is missing. The author learns of a failure only when someone reports it."
context: "The page runs in the visitor's browser, where nobody else sees it fail, and no server collects logs."
date: "2026-12-14"
decision: "Let errors rise to the page, which handles them in one place: without the scene it offers to try again, without the Triceratops model it says that a simpler body stands in, without the fonts it uses those of the system. The cause goes to the browser console, and nowhere else."
status: "accepted"
---
