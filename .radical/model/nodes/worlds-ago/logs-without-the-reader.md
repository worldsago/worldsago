---
id: "75a5a655-e147-49e4-9d09-cf55221e381f"
type: "fitness-fn"
label: "Logs without the reader"
cadence: "triggered"
characteristic: "security"
invocation: "automated"
scope: "atomic"
trigger: "pull-request"
---

The access logs are set up to hold only known fields of a request: no IP address, cookie or query string.
