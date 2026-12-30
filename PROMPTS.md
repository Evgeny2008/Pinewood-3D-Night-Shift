# How I built Pinewood 3D

I started from a question about a railway platform. If the lights come on just as the chargers switch off, how can the ticket readers still accept a card? I used GPT-6.3 Astra in ChatGPT to turn that question into a simulation you can explore from either end of the circuit.

## Start with the timer

I wanted the time switch to behave consistently whether I used its front panel or watched its output on the circuit. Testing the C1 button exposed a problem. The first press could put the timer into manual mode, but a second press did not reliably restore automatic control. This is the prompt I used during that work, translated into English.

> When I press C1 to switch to manual mode and then press it again, the astronomical time switch doesn’t return to Auto. The Manual ON, Manual OFF and Auto controls on the right don’t respond when I press C1. I’m wondering whether it would be better to remove those controls altogether. Once you’re done, please test and check the whole project very carefully.

A visible change on the timer alone would have been a weak test. The regression in [test.cjs](test.cjs) presses C1 twice during daylight and again at night. It checks which contactor is energized, whether the lights draw power and whether the chargers have a supply.

## Give the player two ways to investigate

The [circuit model](model.js) separates the control signal from power delivery. At dusk, KM1 closes and the twenty simulated lamps draw 400 W. KM2 opens, disconnecting the chargers. Each reader has a battery bank, so the player can still scan a test card.

A simulated leakage fault then trips QD1. KM1 stays energized, yet the load falls to 0 W. I added a way to switch between the board and the platform without advancing time. This lets a player check the effect of a trip, return to the panel and look for the cause. The same model feeds both views.

## Make the last answer measurable

The [guided shift](mission.js) starts each battery near 90% and advances the same circuit through the night. One charger fails to restart at sunrise. At 09:00 the four readers still work, so a green status light cannot tell you which one needs attention. Three battery currents are positive. One is negative. The player has to interpret that sign.

## Keep the experiment reproducible

Three.js draws the station, boards and reader. The standalone build embeds its scripts and assets so the simulation runs offline. On browsers without WebGL 2, the outdoor view switches between stills, with a dimmed view for an outage. A software renderer draws the interactive equipment. The [verification notes](TESTS.md) describe what the tests actually measure.

## An experiment to try

After the guided shift, open **Free lab** and change the battery charge. Keep the load fixed and compare two runs over the same winter night. Record the charge before sunset and at dawn, and check whether each reader is still available. Then change just the load. Which change had the larger effect on the time before cutoff?

The entire exercise is a fictional simulation. It is not a field switching procedure.
