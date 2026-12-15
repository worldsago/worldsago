---
id: "5f875787-a937-448c-83da-6f8e4e98ef08"
type: "fitness-fn"
label: "Picture within its budget"
cadence: "triggered"
characteristic: "performance-efficiency"
invocation: "automated"
metrics: |
  picture.time{device=computer} <= 16.7 ms
  picture.triangles{device=computer} <= 2000000
  picture.calls{device=computer} <= 2500
  picture.time{device=phone} <= 8 ms
  picture.triangles{device=phone} <= 600000
  picture.calls{device=phone} <= 1000
scope: "holistic"
trigger: "pull-request"
---

The dearest of six views of the scene, one of them in a storm, stays within the limits of the decision: time, triangles and draw calls, with the detail of a computer and with that of a phone.
