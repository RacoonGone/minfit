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
- Double-click or double-tap anywhere in the value bar — including the empty space and unit badge — to select the whole value.
- Negative values are supported. The coefficients stay negative inside `min()`, for example `min(-17.7778vh, -10vw)`; the fit test visualizes the magnitude.
- Pick a design preset — 1280 × 720, 1920 × 1080, 2560 × 1440, or 3840 × 2160 — or enter any custom design size. The current size is saved in local storage and restored on the next visit.
- Use **Save current size** to keep your own design presets. Up to eight are stored locally, can be selected any time, and can be removed individually.
- Copy the generated expression with **Copy CSS**.
- Use the reference table to compare common values for the selected input unit at the current design canvas.
- Use **Fit test** to load the generated expression in a virtual viewport. The iframe is set to the selected viewport's real CSS dimensions, scaled to fit the stage; the readouts show actual rendered pixels.
- Open **Settings** to choose the appearance, the unit used when the page opens, whether to show calculation steps, and which page sections to keep visible.
- In a narrow or short window, the page switches to a dense layout that keeps the input value, design size, and CSS output together. The optional sections stay available below, and the compact layout returns to the full presentation when there is enough room.

`rem` uses a fixed 16px root size. The generated `min(vh, vw)` value is still anchored to the design canvas, so it scales with the frame on other screens instead of staying at a fixed pixel size.

## Settings

The header settings button opens a small preferences dialog:

- **Appearance** — light, dark, or system. The dark theme keeps the same warm editorial palette instead of switching to a cold neon look.
- **Default input unit** — `px`, `vw`, `vh`, or `rem`. The saved unit is used the next time the page opens, and choosing it in settings also switches the current converter.
- **Calculation steps** — show or hide the working under the CSS output.
- **Page sections** — independently show or hide the fit test, the common-values reference table, and the how-the-math-works section. Hiding sections also removes their header links. The converter itself always stays available.

Settings save automatically and are applied in the document head before styles paint, so a saved dark theme does not flash the light theme on load. If storage is unavailable, settings still work for the current session.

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

Negative values keep their minus signs inside `min()`, so the CSS stays in the same form as positive output. For example, `-10vw` becomes `min(-17.7778vh, -10vw)`; at other viewports the more negative term wins. The fit test shows the absolute size because CSS width and height cannot be negative.

The output coefficients are rounded to four decimal places, with extra precision for very small values, which is more than enough for exact-looking CSS.

Designs with the same aspect ratio (for example 1280 × 720 and 1920 × 1080) share the same vw and vh expressions. px and rem expressions differ because they depend on the actual design width and height.

## Saved local data

All preferences stay in this browser:

| Key | Contents |
| --- | --- |
| `minfit.settings` | `{ theme, defaultUnit, showCalculation, showFitTest, showReference, showMethod }` |
| `minfit.design` | Current design `{ width, height }` |
| `minfit.designPresets` | Up to eight custom `{ width, height }` presets |

Saved values are validated before they are restored. Invalid settings fall back to light appearance, `vw`, and visible calculation steps; invalid design data falls back to 1920 × 1080. Duplicate or malformed preset entries are ignored. If storage is unavailable, the converter keeps working for the current session with its defaults.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Semantic page markup and the settings dialog |
| `styles.css` | Warm responsive UI, light/dark tokens, local font faces, reduced-motion support |
| `converter.js` | Pure conversion, formatting, and viewport-fit logic (UMD, also usable in Node) |
| `app.js` | UI wiring, persisted settings and theme, dynamic table, saved design size and presets, clipboard, and scaled live preview |
| `assets/fonts/` | Locally hosted Space Grotesk and JetBrains Mono WOFF2 files plus OFL licenses |
| `tests/converter.test.js` | Node test suite for the conversion engine |

## Tests

No install step is required; the tests use Node's built-in test runner:

```bash
node --test tests/converter.test.js
```

The suite covers the supplied 16:9 reference rows, px/vh/rem conversion, negative conversion, aspect detection, viewport constraints and balancing, invalid input, and coefficient formatting.
