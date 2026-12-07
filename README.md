# minfit

A tiny, dependency-free converter that turns `px`, `vw`, `vh`, or `rem` values into aspect-aware CSS:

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

- Switch between `px`, `vw`, `vh`, and `rem` input. The value is converted as you change units, so the generated design size stays the same.
- Pick a design preset — 1280 × 720, 1920 × 1080, 2560 × 1440, or 3840 × 2160 — or enter any custom design size. The current size is saved in local storage and restored on the next visit.
- Use **Save current size** to keep your own design presets. Up to eight are stored locally, can be selected any time, and can be removed individually.
- Copy the generated expression with **Copy CSS**.
- Use the reference table to compare common values for the selected input unit at the current design canvas.
- Use **Fit test** to load the generated expression in a virtual viewport. The iframe is set to the selected viewport's real CSS dimensions, scaled to fit the stage; the readouts show actual rendered pixels.

`rem` uses a fixed 16px root size. The generated `min(vh, vw)` value is still anchored to the design canvas, so it scales with the frame on other screens instead of staying at a fixed pixel size.

## How it works

Let `W × H` be the design size, `V` a viewport-relative value, `P` a pixel value, and `R` a rem value. A rem is treated as 16px, so `P = R × 16`.

**From vw:**

```text
min((V × W/H)vh, Vvw)
```

**From vh:**

```text
min(Vvh, (V × H/W)vw)
```

**From px:**

```text
min((P / H × 100)vh, (P / W × 100)vw)
```

**From rem:**

```text
min(((R × 16) / H × 100)vh, ((R × 16) / W × 100)vw)
```

At the design viewport, both sides of `min()` resolve to the same pixel measurement: the value expressed in vw across the design width, or in vh across the design height. On other screens, the smaller axis wins and the result stays inside the frame.

The output coefficients are rounded to four decimal places, with extra precision for very small values, which is more than enough for exact-looking CSS.

Designs with the same aspect ratio (for example 1280 × 720 and 1920 × 1080) share the same vw and vh expressions. px and rem expressions differ because they depend on the actual design width and height.

## Saved design data

The current design width and height are stored as JSON under the `minfit.design` key in `localStorage`. Custom presets are stored under `minfit.designPresets`. Both are validated against the input ranges before they are restored, and duplicate or malformed preset entries are ignored. If storage is unavailable or the saved data is invalid, the converter falls back to the 1920 × 1080 default and keeps working for the current session.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Semantic page markup |
| `styles.css` | Warm responsive UI, local font faces, reduced-motion support |
| `converter.js` | Pure conversion, formatting, and viewport-fit logic (UMD, also usable in Node) |
| `app.js` | UI wiring, dynamic table, saved design size and presets, clipboard, and scaled live preview |
| `assets/fonts/` | Locally hosted Space Grotesk and JetBrains Mono WOFF2 files plus OFL licenses |
| `tests/converter.test.js` | Node test suite for the conversion engine |

## Tests

No install step is required; the tests use Node's built-in test runner:

```bash
node --test tests/converter.test.js
```

The suite covers the supplied 16:9 reference rows, px/vh/rem conversion, aspect detection, viewport constraints and balancing, invalid input, and coefficient formatting.
