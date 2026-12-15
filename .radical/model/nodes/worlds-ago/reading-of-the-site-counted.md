---
id: "fb0ccc1b-f7e4-49cf-a86e-524bc1bd4148"
type: "requirement"
label: "Reading of the site counted"
action: "the site shall send a short anonymous request to its own server that names only what was seen and in which language"
ears_type: "event-driven"
rationale: "Model's decisions: a page that is loaded is in the logs by itself and sends nothing. The quiz is finished when its last question is answered. A request that fails disturbs nothing."
trigger: "a reader goes to another subpage, reads what science says of a myth, finishes the quiz or opens an animal in the application"
---
