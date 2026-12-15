---
id: "ffa40154-f5fb-4a09-a60b-91bff75cf720"
type: "adr"
label: "No API concerns"
concern: "api-collections, api-errors, api-idempotency, api-resource-design, api-style-guide, communication-style"
concern_outcome: "not-needed"
consequences: "The check stops asking about them. Decide them again if the simulator ever offers an API or gets a server."
context: "Radical Check asks how the APIs of the system look and how its parts talk to each other. The simulator is a static site: its components are modules of one page that call each other as functions, and nothing outside calls them."
date: "2026-12-14"
decision: "Leave out API design, API errors, idempotency, the API style guide and the communication style between services. The system offers no API."
status: "accepted"
---
