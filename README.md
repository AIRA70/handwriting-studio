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

> [!WARNING]
> Home the printer **before** the pen goes in, and stay next to it.

1. Pen out, home the printer, lay the page down.
2. **Plotter** tab → **Save G-code** → start the file.
3. It waits 90 seconds over the page. Clip the pen in, tip touching the start of the first line.
4. Hands off, and it writes. 🎉

Different pen holder? Read the [plotter setup](docs/plotter-setup.md) first.

## 🛠️ Build it

`npm test` and `npm run build` (Node 20+, no dependencies). Curious? See [how it works](docs/how-it-works.md).
