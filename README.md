# minfit

A tiny, dependency-free converter that turns `px`, `%`, `vw`, `vh`, or `rem` values into aspect-aware CSS:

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

- Switch between `px`, `%`, `vw`, `vh`, and `rem` input. The value is converted as you change units, so the generated design size stays the same. Percentages are measured against the design width.
- Double-click or double-tap anywhere in the value bar — including the empty space and unit badge — to select the whole value.
- Negative values are supported. The coefficients stay negative inside `min()`, for example `min(-17.7778vh, -10vw)`; the fit test visualizes the magnitude.
- Pick a design preset — 1280 × 720, 1920 × 1080, 2560 × 1440, or 3840 × 2160 — or enter any custom design size. The current size is saved in local storage and restored on the next visit.
- Use **Save current size** to keep your own design presets. Up to eight are stored locally, can be selected any time, and can be removed individually.
- Copy the generated expression with **Copy CSS**.
- Use the reference table to compare common values for the selected input unit at the current design canvas.
- Use **Fit test** to load the generated expression in a virtual viewport. The iframe is set to the selected viewport's real CSS dimensions, scaled to fit the stage; the readouts show actual rendered pixels.
- Use **Pin on top** to keep the converter in a floating window above other apps while you work elsewhere.
- Open **Settings** to choose a theme, build a custom palette, adjust the text size, pick the unit used when the page opens, and decide which page sections to keep visible.
- In a narrow or short window, the page switches to a dense layout that keeps the input value, design size, and CSS output together. The optional sections stay available below, and the compact layout returns to the full presentation when there is enough room.

`rem` uses a fixed 16px root size. The generated `min(vh, vw)` value is still anchored to the design canvas, so it scales with the frame on other screens instead of staying at a fixed pixel size.

## Settings

The header settings button opens a small preferences dialog:

- **Appearance** — keep the original warm light or dark palette, follow the system setting, pick a VS Code-inspired theme (VS Code Light, VS Code Dark, Monokai, Solarized Light, Solarized Dark, Dracula, Nord, One Dark, GitHub Light, or GitHub Dark), or use your own custom theme.
- **Custom theme** — choose a background, surface, text, accent, and contrast color plus a light or dark base scheme. Any edit switches minfit to the Custom theme, and the palette is saved locally. **Reset colors** restores the warm built-in palette.
- **Text size** — scale the interface text from 85% to 125%. The converter's rem math still uses a fixed 16px root, so generated expressions do not change with the slider.
- **Default input unit** — `px`, `%`, `vw`, `vh`, or `rem`. The saved unit is used the next time the page opens, and choosing it in settings also switches the current converter.
- **Calculation steps** — show or hide the working under the CSS output.
- **Page sections** — independently show or hide the home/title section, the fit test, the common-values reference table, and the how-the-math-works section. Hiding sections also removes their header links. The converter itself always stays available.

Settings save automatically and are applied in the document head before styles paint, so a saved theme, custom palette, and text size do not flash the defaults on load. If storage is unavailable, settings still work for the current session.

## Pinned window

The **Pin on top** button moves the converter into a floating window that stays above other applications. The page keeps a small placeholder in its place; use **Bring back** there, the button in the floating window, or the header pin button to return the converter.

Pinning uses the Document Picture-in-Picture API and is available in Chromium-based browsers such as Chrome and Edge. The button stays hidden where the API is unavailable. The floating window keeps the live converter, saved presets, copy action, and theme and text-size settings in sync with the page.

## How it works

Let `W × H` be the design size, `V` a viewport-relative value or a percentage of the design width, `P` a pixel value, and `R` a rem value. A rem is treated as 16px, so `P = R × 16`.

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

**From percent:**

```text
min((V × W/H)vh, Vvw)
```

Percentages use the design width as their basis, so `10%` of a 1920px canvas is 192px and produces the same expression as `10vw`. At the design viewport, both sides of `min()` resolve to the same pixel measurement: the value expressed in vw across the design width, or in vh across the design height. On other screens, the smaller axis wins and the result stays inside the frame.

Negative values keep their minus signs inside `min()`, so the CSS stays in the same form as positive output. For example, `-10vw` becomes `min(-17.7778vh, -10vw)`; at other viewports the more negative term wins. The fit test shows the absolute size because CSS width and height cannot be negative.

The output coefficients are rounded to four decimal places, with extra precision for very small values, which is more than enough for exact-looking CSS.

Designs with the same aspect ratio (for example 1280 × 720 and 1920 × 1080) share the same vw, vh, and % expressions. px and rem expressions differ because they depend on the actual design width and height.

## Saved local data

All preferences stay in this browser:

| Key | Contents |
| --- | --- |
| `minfit.settings` | `{ theme, defaultUnit, showCalculation, showHome, showFitTest, showReference, showMethod, fontScale, customTheme }`; `customTheme` stores `{ scheme, bg, surface, ink, accent, navy }` |
| `minfit.design` | Current design `{ width, height }` |
| `minfit.designPresets` | Up to eight custom `{ width, height }` presets |

Saved values are validated before they are restored. Invalid settings fall back to the warm light theme, `vw`, visible sections, and 100% text; invalid custom colors fall back to the warm palette. Invalid design data falls back to 1920 × 1080. Duplicate or malformed preset entries are ignored. If storage is unavailable, the converter keeps working for the current session with its defaults.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Semantic page markup and the settings dialog |
| `styles.css` | Responsive UI, warm, VS Code-inspired, and derived custom theme tokens, pinned-window layout, local font faces, reduced-motion support |
| `converter.js` | Pure conversion, formatting, and viewport-fit logic (UMD, also usable in Node) |
| `app.js` | UI wiring, persisted settings, custom theme colors, themes and text size, pinned window, dynamic table, saved design size and presets, clipboard, and scaled live preview |
| `assets/fonts/` | Locally hosted Space Grotesk and JetBrains Mono WOFF2 files plus OFL licenses |
| `tests/converter.test.js` | Node test suite for the conversion engine |

## Tests

No install step is required; the tests use Node's built-in test runner:

```bash
node --test tests/converter.test.js
```

The suite covers the supplied 16:9 reference rows, px/percent/vh/rem conversion, negative conversion, aspect detection, viewport constraints and balancing, invalid input, and coefficient formatting.
