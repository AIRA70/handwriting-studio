# Handwriting Studio

Realistic handwriting G-code generator for the Bambu Lab A1.

Type some text, and it writes a page in joined-up cursive that looks like a person wrote it. Then it saves G-code, so an A1 with a pen clipped to its toolhead can write that page on real paper.

It is one HTML file. There is nothing to install, it works offline, and your text never leaves your computer.

<!-- media: demo GIF goes here -->

## Download

Get `handwriting-studio.html` from the [latest release](../../releases/latest) and open it in Chrome or Edge.

## Why it doesn't look like a font

A font repeats the same letter every time. This doesn't use one.

- **Real pen paths.** Letters are strokes traced from real handwriting, with many versions of the common ones. The software picks versions that join well and avoids repeating itself.
- **Real joins.** Letters in a word flow into each other as one pen movement.
- **Human variation.** Slant, size, spacing and baseline drift a little, and the writing gets looser down the page.
- **Human mistakes.** Now and then a word is misspelled, struck out and written again. You can turn this off.
- **Gel pen ink on screen.** Strokes are darker where the pen lands, slows down or crosses itself.

Click **Write it again** and the same text comes out different.

## Features

- Neat, Normal and Rushed moods, plus sliders for each kind of variation
- Page setup: line spacing, margins, letter size and word gap
- G-code for the A1, plus SVG and PNG export
- "Watch it write" animation
- A Letters tab where you can switch off any letter sample you don't like

## Writing on paper with an A1

You need a pen holder that clips to the A1 toolhead, a pen, ruled paper and a few magnets.

> [!WARNING]
> This moves your printer with a pen fitted. Home the printer **before** the pen goes in, stay next to it, and be ready to stop it. Use it at your own risk.

1. Take the pen out and home the printer from its screen. The file never homes by itself.
2. Lay the page on the bed with its top edge toward the back.
3. In the **Plotter** tab, click **Save G-code for this page**, then start that file on the printer.
4. The head moves over the page and waits 90 seconds. Clip the pen in so the tip just touches the paper.
5. Slide the page until the tip is on the first ruled line, just right of the margin. Add the magnets, away from the writing.
6. Move your hands away. It lifts the pen and starts writing.

**Using a different pen holder?** Check the start position first. See [docs/plotter-setup.md](docs/plotter-setup.md).

## Good to know

- It writes in one person's handwriting. There is no tool yet for adding your own.
- It covers English letters, numbers and common punctuation. Rare capitals have only one version, so they look the same each time.
- The default page is an 18.2 × 25.35 cm school notebook page with 8.15 mm lines.
- The A1 is the only printer it is set up for.

## Build it yourself

You need Node 20 or newer. There are no dependencies.

```sh
npm test        # checks the writing and the G-code
npm run build   # makes dist/handwriting-studio.html
```

| File | What it does |
| --- | --- |
| `src/engine.js` | Picks letters, joins them and adds human variation |
| `src/gcode.js` | Turns pen strokes into A1 G-code. Printer settings are at the top |
| `src/letters.json` | The traced letter strokes |
| `src/app.js`, `src/index.html`, `src/style.css` | The page you see |

[docs/how-it-works.md](docs/how-it-works.md) explains the method.
