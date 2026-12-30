# Verification notes · 30 December 2026

## Repeatable checks

- The circuit suite exercised sunrise and sunset for all 365 days of 2026. All 730 transitions passed, including the contactor states, lighting, charger delay and four readers. The timer supplies the expected event times. This checks switching against its schedule, without independently validating astronomical accuracy.
- The same suite covered 105 UTC offsets, daylight saving edge cases, the C1 manual/automatic cycle, a local charger failure, the common feeder, both simulated RCBO test buttons and a 24-hour meter run.
- The mission suite checked card acceptance on batteries, the lighting trip, the latched state after clearing leakage, reset, closing, dawn diagnostics, charger recovery and three wrong answers. A clean run checks lamp wattage, daylight, reader availability at every step and the sign of all four battery currents at dawn.

## Browser and scene checks

The original desktop Chromium preview completed the ten stages, scored both 2/3 and 3/3, and switched between the guided mode and the lab. The live circuit, layout, two cabinets, reader and timer were opened. Narrow previews used widths of 393 and 430 CSS pixels.

The preview browser had WebGL disabled. The software renderer and outdoor fallback were exercised there. A separate scene construction test checked finite transforms and the outdoor lamp state at each mission stage. The WebGL output of this edition was not verified on a physical GPU. No physical phone, live electrical equipment or field measurements were used for this verification.
