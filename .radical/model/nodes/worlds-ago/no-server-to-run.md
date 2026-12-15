---
id: "57f1820e-3e25-4349-84ad-41915f6b66f4"
type: "adr"
label: "No server to run"
concern: "backend-stack, capacity, availability, observability, operational-readiness, incident-management, decomposition"
concern_outcome: "not-needed"
consequences: "The check stops asking about them. Uptime is whatever the static host gives, and nobody is told when a visitor's page fails. Decide them again if the simulator gets a server."
context: "Radical Check asks how the services of the system are built, scaled, watched and recovered. The build writes plain files, a static host serves them, and the simulation runs in the visitor's browser. The 3D Model Workshop is a set of scripts run by hand."
date: "2026-12-14"
decision: "Leave out the backend stack, capacity, availability targets, observability, operational readiness, incident management and the split into deployables. There is one deployable and no server of our own."
status: "accepted"
---
