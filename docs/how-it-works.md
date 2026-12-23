# How it works

## The letters

The strokes in `src/letters.json` were traced once from scans of real cursive pages, plus a video of the pen moving.

Tracing the middle of an ink line goes wrong where the pen goes back over itself: it leaves kinks and stiff, straight stems. So each path was replaced by the smoothest hand movement that still stays inside the original ink. That is what makes loops and turns look written, not drawn.

A few letters never appeared in the source pages. Those are hand-drawn, or built from parts of other letters.

## Writing a word

1. **Pick samples.** The engine looks at the whole word and picks the set of samples whose ends line up best. It prefers runs of letters that were really written together, and avoids samples it has just used.
2. **Join them.** Each seam is smoothed so it reads as one stroke. A capital joins the small letter after it, and two capitals next to each other stay separate.
3. **Vary them.** Slow, smooth noise changes slant, size and position. It comes and goes along the line, so some words are neater than others.
4. **Add dots and bars last**, the way people do.
5. **Work out pen speed.** The pen slows down in tight curves and speeds up on long strokes. The same speeds go into the G-code.

Everything comes from one seed number, so the same text and seed always give the same page.

## G-code

Each stroke becomes: travel with the pen up, lower, draw, lift. Points that lie on a straight line to within 0.01 mm are dropped to keep files small.

The tests check that files never home, never heat, never travel with the pen down and never leave the bed.
