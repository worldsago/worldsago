---
id: "f6d47ead-3969-42eb-8283-b1a066bfed9b"
type: "scenario"
label: "Slow device"
given: "a device a little too slow for the two most detailed levels the simulator goes to by itself, then one that is much too slow, and one where one frame in six misses its turn on the screen"
then: "the first is drawn at the next level and stays there, the second gets as simple as it has to be within three seconds, the third gets no more detail, and a fast device keeps all the detail"
when: "the scene runs for a few seconds"
---
