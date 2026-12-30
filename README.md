# Pinewood 3D · Night Shift

Seven seconds to sunset. Twenty lights switch on, four chargers switch off, and the readers stay alive. Find out why, then diagnose a lighting fault and find the one charger that fails to return at dawn.

[Play in your browser](https://pinewood-3d-night-shift.cocoa-elk-3694.chatgpt.site/) · [Watch the 82-second trailer](https://pinewood-3d-night-shift.cocoa-elk-3694.chatgpt.site/trailer.html) · [Astra Games entry](https://astra-games.ycombinator.com/g/pinewood-3d-night-shift-2iz) · [How I built it](PROMPTS.md)

[![Pinewood station after sunset, looking down the tracks](night.png)](https://pinewood-3d-night-shift.cocoa-elk-3694.chatgpt.site/)

## How I made it

As a power engineer, I’ve always wanted to build a simulator that lets you see what happens inside an electrical system. With GPT-6.3 Astra in ChatGPT, I finally could.

What amazed me was how little I had to explain. I described a problem with one button on the time switch. Astra understood what I meant, fixed the logic and ran the tests itself. It checked the switch in daylight and after dark, then tested all 730 sunrise and sunset transitions in a simulated year.

Now I’m using Astra to model an entire power system, from the substation to the end user. I’m already impressed by how well it models complex controllers and other electrical equipment. Astra has become indispensable to me. I couldn’t have built Pinewood without it.

## Play

Open **index.html** in a recent browser. No installation, build step, login or API key is needed for the downloaded file. The simulation runs locally. The initial scene is a fictional training exercise. Press **Run to sunset** to start. Drag the 3D view to orbit and use + or − to change the zoom. Three decisions are scored on the first attempt. You can retry after a hint. In the fault exercise, select **View platform** to compare the lighting with the board, then **View board** to inspect the trip indicator. Each switch between views preserves your score and the fault state.

Select **Free lab** for the full interactive model. Try Day and Night, compare the two contactors in Circuit, or open DB-1 and operate the simulated devices. Open TA80 timer to change the location and run a sunrise or sunset preview. The lab uses its own clock, battery settings and local browser storage. Night Shift always starts a fresh, repeatable exercise.

WebGL 2 enables the outdoor world. Without WebGL, the guided outdoor view uses day and night stills from the Pinewood simulation. A small CPU rasterizer renders the panels and reader from the 3D meshes. The lab opens on the live circuit in that mode. Rendering speed depends on the device.

## What makes the model interesting

One circuit state feeds the panel controls, diagram, meter and reader displays. The clock drives the astronomical switch. Coil commands, power contact states and branch power are separate. A lighting contactor can stay energized while the protected load goes dark. Each reader has its own charger, battery state and protection settings. The live diagram shows load currents and power paths.

In the guided scenario the battery banks start at 90%. The lab defaults to 72%. A nearly sixteen-hour winter night is long enough to make this difference visible. Try changing the lab charge or load and watch the simulated cutoff.

## Rebuild or test

From the repository root, run these commands with Python 3 and Node.js 18 or later. No package install is required.

```sh
python3 build.py
node test.cjs
node night-test.cjs
```

The Python script embeds the scripts, styles, Three.js notice and two fallback views into index.html. Publish that file at the root of a static host. The other files can stay in the repository when you distribute the offline build.

- **astro.js** computes local solar events and models the time switch.
- **model.js** integrates load, charge and energy and resolves protection states.
- **mission.js** and **shift.js** implement the guided fault exercise.
- **station.js**, **landscape.js**, **pavilion.js**, **panels.js** and **load.js** construct the scenes.
- **software.js** rasterizes the indoor meshes without WebGL.
- **flow.js**, **diagram.js** and **ui.js** power the live schematic and free lab.

See [PROMPTS.md](PROMPTS.md) for the development process and [TESTS.md](TESTS.md) for verification. The project was developed with GPT-6.3 Astra and ChatGPT. Three.js is bundled under the [MIT license](THREE-LICENSE.txt). Device names identify the equipment being simulated. No manufacturer endorsement is implied.

## Limits

Educational simulation only. The geometry and layout are illustrative. Battery chemistry, transients, fault currents, leakage thresholds and trip timing are simplified. Animated paths illustrate energy flow. The simulation does not establish protective selectivity or validate real wiring, switching procedures or installation safety.
