---
id: "3ba5eccc-065d-4e08-bf70-c4659451f8c5"
type: "adr"
label: "Usage counted from own logs"
alternatives: "An analytics service without cookies (Plausible, Umami, GoatCounter): a request to another company or a server to keep, and a cost. Google Analytics: cookies and a question. An endpoint that takes events: a backend, where now there are only files."
consequences: "No new server and no change in AWS. Only what has a file can be counted. The number of different readers and whether one came back are not known. The logs come with a delay and are deleted after 400 days, and the report is only on the owner's computer."
context: "The owner wants to know how the site is read, with no question about cookies. The access logs of CloudFront already hold each loaded page, without the reader's IP address, cookies or query strings, but the site changes its pages without loading them, and a myth read or a quiz finished loads nothing."
date: "2026-12-15"
decision: "For all that may be counted the site is exported with a small file of its own, /seen/<what>/<language>/<which>.txt, and asks for it when it happens. The request is a line in the same logs, which a script on the owner's computer sums up into a page with charts. What is counted is in the path, as the logs leave out the query."
status: "accepted"
---
