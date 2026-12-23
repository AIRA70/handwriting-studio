# Plotter setup

The printer settings are in the `A1` block at the top of [`src/gcode.js`](../src/gcode.js). The defaults were set for one pen holder on one A1, so check them before you use yours. Run `npm run build` after any change.

| Setting | Default | Meaning |
| --- | --- | --- |
| `start.x`, `start.y` | 34, 245 | Nozzle position while the pen tip is on the start of the first line |
| `start.z` | 30 | Nozzle height while the pen tip touches the paper |
| `wait` | 90 s | Time to clip the pen in and line up the page |
| `lift` | 8 mm | How far the pen lifts between strokes |
| `travel` | 7000 mm/min | Speed with the pen up |
| `minFeed`, `maxFeed` | 400, 3000 mm/min | Speed limits while writing |
| `accel` | 1200 mm/s² | Kept low, because a clipped-on pen shakes |

## Checking the start position

- **Height:** with the nozzle at `start.z`, the pen must be able to reach the paper while the nozzle and holder stay clear of the page and magnets. If it can't, change `start.z`.
- **Position:** the page slides under the pen while the head waits, so `start.x` and `start.y` don't need to be exact. They do need to leave room for the whole page. The app won't save a file that would leave the 256 mm bed.

## Pen press

The Plotter tab has a **Press the pen down** setting. It is how far below touch height the pen writes, from 0 to 3 mm, and it starts at 2 mm.

A rigid holder can't absorb that, and liquid ink pens need very little pressure. If the tip bends or the lines shake, use 0.5 mm.

## Dry run

For the first run, clip the pen in about 5 mm above the paper. Watch the whole path before you let it touch.

## What the file does and doesn't do

- It switches the nozzle and bed heaters off and never homes.
- It waits over the page with `M400 S90`. The A1's own pause command (`M400 U1`) parks the head at the far left, away from the page.
- It doesn't know where your magnets are. Keep them out of the writing area.
