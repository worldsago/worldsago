---
id: "a46a6108-34b4-4a05-97aa-746e0380d58a"
type: "adr"
label: "Published from master to CloudFront"
alternatives: "All the tests on GitHub: its Linux runners draw the scene too slowly, and its macOS runners drew it differently."
concern: "infrastructure, deployment, ci-cd-pipeline, definition-of-done"
concern_outcome: "settled"
consequences: "No keys of AWS are kept in GitHub, and the number of the account stays out of the public logs. A change that breaks the 3D scene is caught only where npm run check is run. A change is taken back with a pull request that reverts it."
context: "The application is published, and the site goes beside it. Both are plain files. GitHub's runners have no graphics processor for the tests of the 3D scene."
date: "2026-12-15"
decision: "Serve each from a private S3 bucket through CloudFront: the application at app.worlds-ago.com, the site at worlds-ago.com (Terraform in infra/). Changes reach master only through pull requests with a green check. GitHub builds both, checks the rules of the code and opens the pages of the site; a push to master that passes deploys those builds. The tests of the 3D scene, the cost of a picture and radical check are run on the owner's computer with npm run check."
status: "accepted"
---
