---
id: "d6f210bf-3206-42aa-a3f6-e09762f36a1a"
type: "adr"
label: "No accounts or user data"
concern: "authentication, authorization, audit-trail, encryption, rate-limiting, secrets, security-detection, threat-modelling"
concern_outcome: "not-needed"
consequences: "The check stops asking about them. Serving the site over HTTPS is up to the host. Decide them again before adding accounts, saved quiz results, forms or any key."
context: "Radical Check asks who is calling, what they may do, and how data, credentials and requests are protected. The site has no login, form or cookie, sends nothing the user enters, and uses no credentials. It only serves public files. Since 2026-12-15 it keeps the learner's own settings (language, picture quality, names of the animals) in the local storage of the browser: they say nothing of who the learner is and never leave the browser."
date: "2026-12-14"
decision: "Leave out authentication, authorization, the audit trail, encryption of stored data, rate limiting, secrets, security event detection and threat modelling. There is no account, user data or secret to protect."
status: "accepted"
---
