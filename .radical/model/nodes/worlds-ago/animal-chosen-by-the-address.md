---
id: "9a6e6064-2928-41f4-93b5-465434fdc756"
type: "requirement"
label: "Animal chosen by the address"
action: "the system shall select that animal and bring the camera to it"
ears_type: "event-driven"
rationale: "The owner wants links that open the application on an animal. Model's decisions: the animal is named by its key after the time, with or without a language (#152,stego or #152,es,stego); one that did not live at that time is left out; its details stay closed until asked for; another animal in the address of the same time does not load the scene again; a change of the language keeps the animal and a change of the time drops it."
trigger: "the address of the application names an animal that lived at its time"
---
