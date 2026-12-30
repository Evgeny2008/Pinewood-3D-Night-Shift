# Pinewood 3D · Night Shift
## English competition cut · 30 December 2026

Open index.html to play. Select **Open free 3D lab** to experiment with the equipment. In a short landscape window, use **Free 3D lab** in the top bar. During the shift, select **3D lab**. The standalone game includes the simulation, Three.js and the fixed outdoor views. Its trailer button opens the public English trailer. In this archive, trailer.html and trailer.mp4 can also be opened directly.

## Competition update

The opening screen now puts the lab next to the guided shift. At 390 × 844 and 320 × 568 both choices fit without scrolling. The browser check also covered entering the lab, returning to Night Shift, starting the mission and restarting it.

The English trailer shows the open board at 5.5 seconds. At 12.875 seconds QD1 trips. The two platforms go dark, the lighting branch falls from 1.92 A to 0.00 A and the board input drops from 1.94 A to 0.02 A. The simplified diagram uses readings from the guided mission. The film shows the fault and recovery before the card test. The playable mission keeps its original order.

The circuit, solar control, equipment and guided mission tests were repeated for this release. The other results below refer to the underlying visual edition.

## Visual edition verification

| Test | Result |
| --- | --- |
| Guided shift | All ten steps passed. The browser run scored 3/3. Automated runs also tried the wrong answers. |
| Solar control | 365 sunrise and 365 sunset transitions in 2026 passed. The schedule provides the reference times for the switching test. |
| Clock | All 105 quarter-hour offsets passed, including separate checks for skipped and repeated local times. |
| Equipment | 482 automated cases passed. These include switches, trips, leakage, retries, load limits, charging, battery cutoffs, card scans, timer menus, power balance and playback speed. |
| Settings | Model forms, AZM A01–A12, C1 and C2, weekly and dated commands, 1–12 readers, all 19 fault switches, restoration, reload and reset passed in the DOM test. |
| Graphics | Rendered 14 station camera positions in two lighting conditions with Three.js on Mesa GLES. Checked all ten stage transforms and lamp states. |
| Browser | Checked the guided shift, platform comparison, timer buttons, lab and battery capacity preview. Checked the opening page and lab at a 390 px viewport width. |
| Film | Both masters and the English web copy decoded successfully. Each has 1,968 frames at 24 fps and 82 seconds of audio. The end card matched every module in the original QR matrix. |

## Fixes covered by retests

- The AZM retry timer now stops the accelerated clock at the reconnection boundary. A ten-second step agrees with one hundred 0.1-second steps in the repeated overload test.
- The settings dialog calculates installed and connected capacity from block size and live connections. Four 36 Ah blocks show 144 Ah.
- The fixed camera uses separate sunset, night and outage renders. The power display stays linked to the circuit. WebGL 2 enables free camera movement and custom outdoor geometry.
- Changing either field in an invalid AZM threshold pair clears the old validation message so the corrected pair can be applied.

## Reproduce

From the extracted folder, use Python 3 to run the build and Node.js to run the checks.

```sh
python3 build.py
node test.cjs
node night-test.cjs
node equipment-test.cjs
```

The optional DOM test uses Node.js 24 and two test dependencies. It simulates a browser without WebGL and checks UI actions and state. Canvas drawing and visual layout are checked separately.

```sh
npm install --no-save jsdom@31.3.0 @napi-rs/canvas@0.1.100
node interface-test.cjs
```

## Scope

This is a fictional educational simulation. Tests check the implementation against the model and its UI. They do not certify physical equipment, protection curves, wiring or photovoltaic output. The site uses the standard fixed layout on devices without WebGL 2. Browser checks used a desktop browser and simulated phone dimensions. Physical iOS and Android devices were not used.
