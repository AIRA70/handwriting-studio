# ✍️ Handwriting Studio

Realistic handwriting G-code generator for the **Bambu Lab A1**. Type text, get real-looking cursive, plot it with a pen.

![Typing text and watching it turn into handwriting](docs/media/demo.gif)

## 📥 Get it

Download `handwriting-studio.html` from the [latest release](../../releases/latest) and open it in Chrome or Edge. No install, works offline.

## ✨ What it does

- 🖊️ Real pen strokes, not a font, so it never writes the same page twice
- 🔗 Letters that properly join up
- 😅 Human wobble and the odd crossed-out mistake (you can turn it off)
- 🎭 Neat, Normal and Rushed moods
- 📤 Exports A1 G-code, SVG and PNG

## 🖨️ Plot it on an A1

<img src="docs/media/a1-setup.jpg" width="480" alt="A pen clipped to the toolhead of a Bambu Lab A1, next to a sheet of paper held by magnets with early test lines on it">

*The setup: a pen clipped to the toolhead and paper held with magnets. The lines are early test strokes.*

> [!WARNING]
> Home the printer **before** the pen goes in, and stay next to it. The current G-code passes its checks but hasn't been plotted on a real A1 yet, so do a dry run with the pen about 5 mm above the paper first.

1. Pen out, home the printer, lay the page down.
2. **Plotter** tab → **Save G-code for this page** → start the file.
3. It waits 90 seconds over the page. Clip the pen in, tip touching the start of the first line.
4. Hands off, and it writes. 🎉

Different pen holder? The start position is set for mine, so read the [plotter setup](docs/plotter-setup.md) first.

## 📝 Good to know

- It writes in my handwriting. You can't add your own yet.
- English letters, numbers and common punctuation only.
- The page is set up as a ruled 18.2 × 25.35 cm notebook sheet.

## 🛠️ Build it

`npm test` and `npm run build` (Node 20+, no dependencies). Curious? See [how it works](docs/how-it-works.md).
