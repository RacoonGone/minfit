# minfit

A tiny, dependency-free converter that turns `px` or `vw` values into aspect-aware CSS:

```css
min(17.7778vh, 10vw)
```

The result matches the original design size exactly at its design aspect ratio, then scales like a `contain`-fitted frame on screens with different shapes.

## Use it

Open `index.html` directly, or serve the folder locally:

```bash
python3 -m http.server 4173
```

Then visit <http://127.0.0.1:4173>. Everything (including fonts) is local and the app works offline.

### Converter

- Switch between `px` and `vw` input. The value is converted as you change units, so the generated size stays the same.
- Pick a design preset — 1280 × 720, 1920 × 1080, 2560 × 1440, or 3840 × 2160 — or enter any custom design size.
- Copy the generated expression with **Copy CSS**.
- Use the reference table to compare common vw values at the current design width.
- Use **Fit test** to load the generated expression in a virtual viewport. The iframe is set to the selected viewport's real CSS dimensions, scaled to fit the stage; the readouts show actual rendered pixels.

## How it works

Let `W × H` be the design size, `V` a vw value, and `P` a px value.

**From vw:**

```text
min((V × W/H)vh, Vvw)
```

At the design viewport, `Vvw` is `V% × W` pixels wide and `(V × W/H)vh` is the same number of pixels tall, so both sides of `min()` are equal. On other screens, the smaller axis wins and the result stays inside the frame.

**From px:**

```text
min((P / H × 100)vh, (P / W × 100)vw)
```

The output coefficients are rounded to four decimal places, with extra precision for very small values, which is more than enough for exact-looking CSS.

Designs with the same aspect ratio (for example 1280 × 720 and 1920 × 1080) share the same vw expressions. px expressions differ because they depend on the actual design width and height.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Semantic page markup |
| `styles.css` | Warm responsive UI, local font faces, reduced-motion support |
| `converter.js` | Pure conversion, formatting, and viewport-fit logic (UMD, also usable in Node) |
| `app.js` | UI wiring, dynamic table, clipboard, and scaled live preview |
| `assets/fonts/` | Locally hosted Space Grotesk and JetBrains Mono WOFF2 files plus OFL licenses |
| `tests/converter.test.js` | Node test suite for the conversion engine |

## Tests

No install step is required; the tests use Node's built-in test runner:

```bash
node --test tests/converter.test.js
```

The suite covers the supplied 16:9 reference rows, px conversion, aspect detection, viewport constraints and balancing, invalid input, and coefficient formatting.
