---
company: MIDI Mapper
kind: project
role: Designer & Developer
period: "Sep 2026"
summary: "A native Mac prototype that turns a MIDI keyboard into a control surface for everyday workflows."
website: https://github.com/designedbyalok/midi-mapper
order: 8
hero: /images/case-studies/midi-mapper-annotated.svg
---

## Turn a knob, then see what it controls

A MIDI keyboard has keys, pads, and knobs within reach. Setting it up as a shortcut surface is harder: the computer receives MIDI messages, while the person sees a row of nearly identical controls. I built a native Mac app around the object already on the desk, starting with the Samson Graphite M25.

**My role:** I designed the setup experience and built the SwiftUI app. **Status:** Open-source prototype. The public repository documents an Xcode build; this case does not promise a downloadable release or broad controller support.

## Decision 1: Let the device introduce itself

A list of channel and controller numbers would be flexible, but it would make people translate a physical gesture into a technical identifier. With MIDI Learn, they press or turn the real control instead. The built-in device view lights up or moves in response, and they can assign the action from that same control.

The picture alone is not the interaction. Every on-screen control needs a stable identity, so physically similar controls still bind to the right action. I used a coded SwiftUI surface rather than a flat background image: the layout can scale, encoders can move, and clicking a control opens its assignment. The [device contribution checklist](https://github.com/designedbyalok/midi-mapper/blob/main/CONTRIBUTING.md) makes that distinction explicit.

## Decision 2: Separate a control from what it means right now

The controller is the same object whether I’m using the system or working in one app. Its meaning doesn’t have to be. I separated global mappings from foreground-app profiles, so the setup can express an everyday action and an app-specific one without making the user remap the hardware each time. Direction matters too: turning a knob clockwise and counterclockwise should not trigger the same volume adjustment.

## What exists, and what I’d test next

The [source](https://github.com/designedbyalok/midi-mapper) includes MIDI Learn, global and app-specific profiles, live feedback for the Graphite M25, and a menu bar companion. The repo includes tests for parsing and mapping. Other MIDI 1.0 devices can send input, but a faithful visual preview is model-specific. Some actions require macOS Accessibility permission.

The next test is deliberately small: can someone connect an unfamiliar controller, bind one knob, and verify which app gets the action without reading a MIDI chart? I’d record time to first successful mapping and where setup breaks, especially permissions, device selection, and knowing which profile is active. Those are proposed checks, not measured results.
