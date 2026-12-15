---
id: "b15576c3-21a2-4470-93ce-60621ae0af2c"
type: "adr"
label: "One local check"
alternatives: "Unit tests with a separate runner: most of the behaviour is only visible in the drawn page."
concern: "test-strategy, code-quality-gate, code-style, code-documentation, technical-debt"
concern_outcome: "settled"
consequences: "A change that fails the check is not committed. The older drawing code is plain JavaScript, whose types are not checked. There is no linter and no limit on complexity."
context: "There is one author and no server that checks changes yet, so what a change must pass has to run on one computer with one command."
date: "2026-12-14"
decision: "npm run check builds the application and the site, tests the built pages in a real browser and runs Radical Check on the results. Prettier sets the style, TypeScript in strict mode checks the types. The README says how to run and test, and the model holds the decisions and what is still to do, instead of comments."
status: "accepted"
---
