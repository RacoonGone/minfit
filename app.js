(function () {
  "use strict";

  var converter = window.MinFitConverter;

  if (!converter) {
    return;
  }

  var $ = function (selector, root) {
    return (root || document).querySelector(selector);
  };

  var $$ = function (selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  };

  var elements = {
    workspace: $("#converter"),
    heroSection: $(".hero"),
    converterPanel: $(".converter-panel"),
    unitToggle: $("#unitToggle"),
    modeButtons: $$("[data-unit-mode]"),
    valueInput: $("#valueInput"),
    valueUnit: $("#valueUnit"),
    valueShell: $("#valueShell"),
    valueHelp: $("#valueHelp"),
    scaleHint: $("#scaleHint"),
    designWidth: $("#designWidth"),
    designHeight: $("#designHeight"),
    dimensionRow: $(".dimension-row"),
    ratioLabel: $("#ratioLabel"),
    ratioDecimal: $("#ratioDecimal"),
    designPresetButtons: $$("[data-design-w]"),
    savePresetButton: $("#savePresetButton"),
    customPresetSection: $("#customPresetSection"),
    customPresetList: $("#customPresetList"),
    customPresetCount: $("#customPresetCount"),
    outputCard: $("#outputCard"),
    cssOutput: $("#cssOutput"),
    outputDesignLabel: $("#outputDesignLabel"),
    outputPixelSize: $("#outputPixelSize"),
    copyButton: $("#copyButton"),
    copyButtonText: $("#copyButtonText"),
    calcNote: $("#calcNote"),
    calcText: $("#calcText"),
    screenWidth: $("#screenWidth"),
    screenHeight: $("#screenHeight"),
    screenPresetButtons: $$("[data-screen-preset]"),
    testerStage: $("#testerStage"),
    stageMessage: $("#stageMessage"),
    previewFrameWrap: $("#previewFrameWrap"),
    previewFrame: $("#previewFrame"),
    previewScale: $("#previewScale"),
    previewRendered: $("#previewRendered"),
    previewRenderedDetail: $("#previewRenderedDetail"),
    previewControl: $("#previewControl"),
    previewControlDetail: $("#previewControlDetail"),
    previewAspect: $("#previewAspect"),
    previewDimensions: $("#previewDimensions"),
    referenceAspect: $("#referenceAspect"),
    referenceIntro: $("#referenceIntro"),
    referenceRatio: $("#referenceRatio"),
    referenceFormula: $("#referenceFormula"),
    referenceUnitHead: $("#referenceUnitHead"),
    referencePixelHead: $("#referencePixelHead"),
    referenceCaption: $("#referenceCaption"),
    referenceNote: $("#referenceNote"),
    referenceRows: $("#referenceRows"),
    previewPanel: $(".preview-panel"),
    referenceSection: $("#reference"),
    methodSection: $("#formula"),
    navReference: $("#navReference"),
    navFormula: $("#navFormula"),
    settingsButton: $("#settingsButton"),
    settingsDialog: $("#settingsDialog"),
    themeChoiceButtons: $$("button[data-theme-choice]"),
    customThemeEditor: $("#customThemeEditor"),
    customThemeSwatch: $("#customThemeSwatch"),
    customColorInputs: $$("[data-custom-color]"),
    customSchemeButtons: $$("[data-custom-scheme]"),
    resetCustomThemeButton: $("#resetCustomThemeButton"),
    defaultUnitButtons: $$("[data-default-unit]"),
    showCalculationToggle: $("#showCalculationToggle"),
    showHomeToggle: $("#showHomeToggle"),
    showFitTestToggle: $("#showFitTestToggle"),
    showReferenceToggle: $("#showReferenceToggle"),
    showMethodToggle: $("#showMethodToggle"),
    fontScaleInput: $("#fontScaleInput"),
    fontScaleOutput: $("#fontScaleOutput"),
    pinButton: $("#pinButton"),
    pinButtonLabel: $("#pinButtonLabel"),
    resetSettingsButton: $("#resetSettingsButton"),
    toast: $("#toast"),
    toastText: $("#toastText")
  };

  var SCREEN_PRESETS = {
    short: { width: 1920, height: 800 },
    ultrawide: { width: 2560, height: 1080 },
    portrait: { width: 1080, height: 1920 },
    square: { width: 1080, height: 1080 }
  };

  var TABLE_SAMPLES = {
    px: [16, 24, 32, 48, 64, 100],
    vw: [1, 2, 5, 10, 25, 50],
    vh: [1, 2, 5, 10, 25, 50],
    rem: [0.5, 1, 1.5, 2, 3, 4],
    percent: [1, 2, 5, 10, 25, 50]
  };

  var MODE_LABELS = {
    px: "Input value in design pixels",
    vw: "Input value in viewport width units",
    vh: "Input value in viewport height units",
    rem: "Input value in root em units",
    percent: "Input value as a percentage of the design width"
  };

  var MODE_UNITS = {
    px: "px",
    vw: "vw",
    vh: "vh",
    rem: "rem",
    percent: "%"
  };

  var REFERENCE_NOTES = {
    vw:
      "<strong>1280 × 720 and 1920 × 1080 share the same expressions</strong> because both are 16:9. The pixel values differ because vw follows each design width.",
    vh:
      "<strong>vh keeps the height term exact.</strong> The width cap is the height term scaled by the design ratio, so 16:9 canvases share expressions while pixel values follow each design height.",
    px:
      "<strong>Pixel inputs are anchored to the design canvas.</strong> Changing the width or height redistributes the same pixel size between the vh and vw terms.",
    rem:
      "<strong>1rem is treated as 16px.</strong> The pixel result is then mapped onto the design canvas, so changing the design size changes the coefficients, not the rem basis.",
    percent:
      "<strong>Percentages are measured against the design width.</strong> At 1920px, 10% is 192px and produces the same min(vh, vw) expression as 10vw."
  };

  var DESIGN_STORAGE_KEY = "minfit.design";
  var CUSTOM_PRESETS_STORAGE_KEY = "minfit.designPresets";
  var SETTINGS_STORAGE_KEY = "minfit.settings";
  var MAX_CUSTOM_PRESETS = 8;
  var THEMES = {
    light: { scheme: "light", color: "#f4efe6" },
    dark: { scheme: "dark", color: "#18130e" },
    "vscode-light": { scheme: "light", color: "#ffffff" },
    "vscode-dark": { scheme: "dark", color: "#1e1e1e" },
    monokai: { scheme: "dark", color: "#272822" },
    "solarized-light": { scheme: "light", color: "#fdf6e3" },
    "solarized-dark": { scheme: "dark", color: "#002b36" },
    dracula: { scheme: "dark", color: "#282a36" },
    nord: { scheme: "dark", color: "#2e3440" },
    "one-dark": { scheme: "dark", color: "#282c34" },
    "github-light": { scheme: "light", color: "#ffffff" },
    "github-dark": { scheme: "dark", color: "#0d1117" }
  };
  var MIN_FONT_SCALE = 0.85;
  var MAX_FONT_SCALE = 1.25;
  var CUSTOM_COLOR_KEYS = ["bg", "surface", "ink", "accent", "navy"];
  var DEFAULT_CUSTOM_THEME = {
    scheme: "light",
    bg: "#f4efe6",
    surface: "#fffcf6",
    ink: "#15120d",
    accent: "#f45300",
    navy: "#171e38"
  };

  function cloneCustomTheme(theme) {
    return {
      scheme: theme.scheme,
      bg: theme.bg,
      surface: theme.surface,
      ink: theme.ink,
      accent: theme.accent,
      navy: theme.navy
    };
  }

  function isHexColor(value) {
    return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
  }

  function normalizeCustomTheme(theme) {
    var custom = cloneCustomTheme(DEFAULT_CUSTOM_THEME);

    if (!theme || typeof theme !== "object") {
      return custom;
    }

    if (theme.scheme === "light" || theme.scheme === "dark") {
      custom.scheme = theme.scheme;
    }

    CUSTOM_COLOR_KEYS.forEach(function (key) {
      if (isHexColor(theme[key])) {
        custom[key] = theme[key].toLowerCase();
      }
    });

    return custom;
  }

  function relativeLuminance(hex) {
    var channels = [1, 3, 5].map(function (start) {
      var value = parseInt(hex.slice(start, start + 2), 16) / 255;
      return value <= 0.03928
        ? value / 12.92
        : Math.pow((value + 0.055) / 1.055, 2.4);
    });

    return (
      0.2126 * channels[0] +
      0.7152 * channels[1] +
      0.0722 * channels[2]
    );
  }

  function contrastInk(hex) {
    var luminance = relativeLuminance(hex);
    var againstDark = (luminance + 0.05) / 0.05;
    var againstLight = 1.05 / (luminance + 0.05);

    return againstDark >= againstLight ? "#1a140d" : "#ffffff";
  }

  function applyCustomThemeVars(root, theme) {
    if (!root || !root.style) {
      return;
    }

    CUSTOM_COLOR_KEYS.forEach(function (key) {
      root.style.setProperty("--custom-" + key, theme[key]);
    });

    root.style.setProperty("--custom-on-accent", contrastInk(theme.accent));
    root.style.setProperty("--custom-on-navy", contrastInk(theme.navy));
  }

  var DEFAULT_SETTINGS = {
    theme: "light",
    defaultUnit: "vw",
    showCalculation: true,
    showHome: true,
    showFitTest: true,
    showReference: true,
    showMethod: true,
    fontScale: 1,
    customTheme: cloneCustomTheme(DEFAULT_CUSTOM_THEME)
  };
  var systemThemeQuery =
    typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-color-scheme: dark)")
      : null;

  var PREVIEW_DOCUMENT = [
    "<!doctype html>",
    '<html lang="en">',
    "<head>",
    '<meta charset="utf-8">',
    "<style>",
    ":root {",
    "  color-scheme: light;",
    "  --test-size: 0px;",
    "  --accent-rgb: 244, 83, 0;",
    "  --accent: #f45300;",
    "  --preview-bg: #fbf7f0;",
    "  --preview-grid: rgba(21, 18, 13, 0.055);",
    "  --preview-guide: rgba(21, 18, 13, 0.1);",
    "}",
    ':root[data-theme="dark"] {',
    "  color-scheme: dark;",
    "  --preview-bg: #1b1611;",
    "  --preview-grid: rgba(243, 234, 220, 0.06);",
    "  --preview-guide: rgba(243, 234, 220, 0.13);",
    "}",
    ':root[data-control="vh"] { --accent-rgb: 98, 69, 199; --accent: #6245c7; }',
    ':root[data-control="vw"] { --accent-rgb: 8, 107, 74; --accent: #086b4a; }',
    "* { box-sizing: border-box; }",
    "html, body { width: 100%; height: 100%; margin: 0; overflow: hidden; }",
    "body {",
    "  position: relative;",
    "  display: grid;",
    "  place-items: center;",
    "  background: var(--preview-bg);",
    "}",
    "body::before {",
    "  position: absolute;",
    "  inset: 0;",
    "  background-image:",
    "    linear-gradient(var(--preview-grid) 1px, transparent 1px),",
    "    linear-gradient(90deg, var(--preview-grid) 1px, transparent 1px);",
    "  background-size: 5% 5%;",
    "  content: \"\";",
    "  pointer-events: none;",
    "}",
    ".guide {",
    "  position: absolute;",
    "  z-index: 1;",
    "  background: var(--preview-guide);",
    "  pointer-events: none;",
    "}",
    ".guide-x { top: 50%; right: 0; left: 0; height: 1px; }",
    ".guide-y { top: 0; bottom: 0; left: 50%; width: 1px; }",
    ".target {",
    "  position: relative;",
    "  z-index: 2;",
    "  width: var(--test-size);",
    "  height: var(--test-size);",
    "  border: max(2px, calc(var(--test-size) * 0.008)) solid var(--accent);",
    "  border-radius: max(4px, calc(var(--test-size) * 0.035));",
    "  background: var(--accent);",
    "  transition: width 220ms ease, height 220ms ease, border-color 220ms ease, background 220ms ease;",
    "}",
    "@media (prefers-reduced-motion: reduce) {",
    "  .target { transition: none; }",
    "}",
    "</style>",
    "</head>",
    "<body>",
    '<div class="guide guide-x"></div>',
    '<div class="guide guide-y"></div>',
    '<div class="target" id="target"></div>',
    "</body>",
    "</html>"
  ].join("");

  var state = {
    mode: "vw",
    conversion: null,
    preview: null,
    previewReady: false,
    expression: "",
    savedDesign: null,
    customPresets: [],
    settings: {
      theme: DEFAULT_SETTINGS.theme,
      defaultUnit: DEFAULT_SETTINGS.defaultUnit,
      showCalculation: DEFAULT_SETTINGS.showCalculation,
      showHome: DEFAULT_SETTINGS.showHome,
      showFitTest: DEFAULT_SETTINGS.showFitTest,
      showReference: DEFAULT_SETTINGS.showReference,
      showMethod: DEFAULT_SETTINGS.showMethod,
      fontScale: DEFAULT_SETTINGS.fontScale,
      customTheme: cloneCustomTheme(DEFAULT_CUSTOM_THEME)
    },
    resolvedTheme: DEFAULT_SETTINGS.theme,
    resolvedScheme: "light",
    pipWindow: null,
    pipPlaceholder: null,
    pipReturn: null,
    copyTimer: null,
    toastTimer: null
  };

  function readInputNumber(input) {
    var raw = input.value.trim();

    if (raw === "") {
      return null;
    }

    var value = Number(raw);

    if (!Number.isFinite(value) || value === 0) {
      return null;
    }

    var min = input.min === "" ? -Infinity : Number(input.min);
    var max = input.max === "" ? Infinity : Number(input.max);

    if (value < min || value > max) {
      return null;
    }

    return value;
  }

  function readDesign() {
    var width = readInputNumber(elements.designWidth);
    var height = readInputNumber(elements.designHeight);

    if (width === null || height === null) {
      return null;
    }

    return {
      width: width,
      height: height,
      aspect: converter.getAspect(width, height)
    };
  }

  function readScreen() {
    var width = readInputNumber(elements.screenWidth);
    var height = readInputNumber(elements.screenHeight);

    if (width === null || height === null) {
      return null;
    }

    return {
      width: width,
      height: height,
      aspect: converter.getAspect(width, height)
    };
  }

  function isInputRangeValue(input, value) {
    var min = input.min === "" ? -Infinity : Number(input.min);
    var max = input.max === "" ? Infinity : Number(input.max);
    return Number.isFinite(value) && value >= min && value <= max;
  }

  function designPixels(value, mode, design) {
    if (mode === "vw" || mode === "percent") {
      return (value / 100) * design.width;
    }
    if (mode === "vh") {
      return (value / 100) * design.height;
    }
    if (mode === "rem") {
      return value * converter.REM_BASE;
    }
    return value;
  }

  function designValue(pixels, mode, design) {
    if (mode === "vw" || mode === "percent") {
      return (pixels / design.width) * 100;
    }
    if (mode === "vh") {
      return (pixels / design.height) * 100;
    }
    if (mode === "rem") {
      return pixels / converter.REM_BASE;
    }
    return pixels;
  }

  function loadSavedDesign() {
    try {
      var raw = window.localStorage.getItem(DESIGN_STORAGE_KEY);

      if (!raw) {
        return null;
      }

      var saved = JSON.parse(raw);
      var width = Number(saved.width);
      var height = Number(saved.height);

      if (
        !isInputRangeValue(elements.designWidth, width) ||
        !isInputRangeValue(elements.designHeight, height)
      ) {
        return null;
      }

      return { width: width, height: height };
    } catch (error) {
      return null;
    }
  }

  function persistDesign(design) {
    if (!design) {
      return;
    }

    var serialized = JSON.stringify({
      width: design.width,
      height: design.height
    });

    if (serialized === state.savedDesign) {
      return;
    }

    try {
      window.localStorage.setItem(DESIGN_STORAGE_KEY, serialized);
      state.savedDesign = serialized;
    } catch (error) {
      // Storage can be unavailable; the converter still works for this session.
    }
  }

  function presetKey(width, height) {
    return width + "x" + height;
  }

  function loadSavedPresets() {
    try {
      var raw = window.localStorage.getItem(CUSTOM_PRESETS_STORAGE_KEY);

      if (!raw) {
        return [];
      }

      var saved = JSON.parse(raw);

      if (!Array.isArray(saved)) {
        return [];
      }

      var seen = {};
      var presets = [];

      saved.some(function (item) {
        if (!item || typeof item !== "object") {
          return false;
        }

        var width = Number(item.width);
        var height = Number(item.height);

        if (
          !isInputRangeValue(elements.designWidth, width) ||
          !isInputRangeValue(elements.designHeight, height)
        ) {
          return false;
        }

        var key = presetKey(width, height);

        if (seen[key]) {
          return false;
        }

        seen[key] = true;
        presets.push({ width: width, height: height });

        return presets.length >= MAX_CUSTOM_PRESETS;
      });

      return presets;
    } catch (error) {
      return [];
    }
  }

  function persistCustomPresets() {
    try {
      window.localStorage.setItem(
        CUSTOM_PRESETS_STORAGE_KEY,
        JSON.stringify(state.customPresets)
      );
      return true;
    } catch (error) {
      return false;
    }
  }

  function loadSettings() {
    var settings = {
      theme: DEFAULT_SETTINGS.theme,
      defaultUnit: DEFAULT_SETTINGS.defaultUnit,
      showCalculation: DEFAULT_SETTINGS.showCalculation,
      showHome: DEFAULT_SETTINGS.showHome,
      showFitTest: DEFAULT_SETTINGS.showFitTest,
      showReference: DEFAULT_SETTINGS.showReference,
      showMethod: DEFAULT_SETTINGS.showMethod,
      fontScale: DEFAULT_SETTINGS.fontScale,
      customTheme: cloneCustomTheme(DEFAULT_SETTINGS.customTheme)
    };

    try {
      var raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);

      if (!raw) {
        return settings;
      }

      var saved = JSON.parse(raw);

      if (!saved || typeof saved !== "object") {
        return settings;
      }

      if (
        saved.theme === "system" ||
        saved.theme === "custom" ||
        THEMES[saved.theme]
      ) {
        settings.theme = saved.theme;
      }

      if (
        saved.defaultUnit === "px" ||
        saved.defaultUnit === "vw" ||
        saved.defaultUnit === "vh" ||
        saved.defaultUnit === "rem" ||
        saved.defaultUnit === "percent"
      ) {
        settings.defaultUnit = saved.defaultUnit;
      }

      settings.customTheme = normalizeCustomTheme(saved.customTheme);

      if (typeof saved.showCalculation === "boolean") {
        settings.showCalculation = saved.showCalculation;
      }

      if (typeof saved.showHome === "boolean") {
        settings.showHome = saved.showHome;
      }

      if (
        typeof saved.fontScale === "number" &&
        Number.isFinite(saved.fontScale)
      ) {
        settings.fontScale = Math.min(
          MAX_FONT_SCALE,
          Math.max(MIN_FONT_SCALE, saved.fontScale)
        );
      }

      if (typeof saved.showFitTest === "boolean") {
        settings.showFitTest = saved.showFitTest;
      }

      if (typeof saved.showReference === "boolean") {
        settings.showReference = saved.showReference;
      }

      if (typeof saved.showMethod === "boolean") {
        settings.showMethod = saved.showMethod;
      }

      return settings;
    } catch (error) {
      return settings;
    }
  }

  function persistSettings() {
    try {
      window.localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify({
          theme: state.settings.theme,
          defaultUnit: state.settings.defaultUnit,
          showCalculation: state.settings.showCalculation,
          showHome: state.settings.showHome,
          showFitTest: state.settings.showFitTest,
          showReference: state.settings.showReference,
          showMethod: state.settings.showMethod,
          fontScale: state.settings.fontScale,
          customTheme: cloneCustomTheme(state.settings.customTheme)
        })
      );
      return true;
    } catch (error) {
      return false;
    }
  }

  function resolveTheme(choice) {
    if (choice === "custom") {
      return "custom";
    }

    if (choice === "system") {
      return systemThemeQuery && systemThemeQuery.matches ? "dark" : "light";
    }

    return THEMES[choice] ? choice : "light";
  }

  function themeMeta(theme) {
    if (theme === "custom") {
      return {
        scheme: state.settings.customTheme.scheme,
        color: state.settings.customTheme.bg
      };
    }

    return THEMES[theme] || THEMES.light;
  }

  function themeScheme(theme) {
    return themeMeta(theme).scheme;
  }

  function handleSystemThemeChange() {
    if (state.settings.theme === "system") {
      applyTheme();
    }
  }

  function bindSystemThemeListener() {
    if (!systemThemeQuery) {
      return;
    }

    if (typeof systemThemeQuery.addEventListener === "function") {
      systemThemeQuery.addEventListener("change", handleSystemThemeChange);
    } else if (typeof systemThemeQuery.addListener === "function") {
      systemThemeQuery.addListener(handleSystemThemeChange);
    }
  }

  function applyTheme() {
    var resolved = resolveTheme(state.settings.theme);
    var theme = themeMeta(resolved);
    var scheme = theme.scheme;
    state.resolvedTheme = resolved;
    state.resolvedScheme = scheme;

    applyCustomThemeVars(document.documentElement, state.settings.customTheme);
    document.documentElement.setAttribute("data-theme", resolved);
    document.documentElement.setAttribute("data-theme-choice", state.settings.theme);
    document.documentElement.setAttribute("data-theme-scheme", scheme);
    document.documentElement.style.colorScheme = scheme;

    var themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) {
      themeColor.setAttribute("content", theme.color);
    }

    updatePreviewTheme();
    syncPipTheme();
  }

  function applyFontScale() {
    var scale = state.settings.fontScale;
    document.documentElement.style.fontSize = scale * 16 + "px";
    document.documentElement.setAttribute("data-font-scale", String(scale));
    syncPipFontScale();
  }

  function formatInputValue(value) {
    var absolute = Math.abs(value);
    var decimals = absolute >= 1000 ? 2 : absolute >= 1 ? 4 : 6;
    return converter.formatNumber(value, decimals);
  }

  function formatMeasurement(value) {
    return converter.formatNumber(value, Number.isInteger(value) ? 0 : 2);
  }

  function markInvalid(input, invalid) {
    input.classList.toggle("is-invalid", invalid);
    input.setAttribute("aria-invalid", invalid ? "true" : "false");
  }

  function updateModeUI() {
    elements.modeButtons.forEach(function (button) {
      var active = button.getAttribute("data-unit-mode") === state.mode;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });

    elements.valueUnit.textContent = MODE_UNITS[state.mode] || state.mode;
    elements.valueInput.setAttribute(
      "aria-label",
      MODE_LABELS[state.mode] || MODE_LABELS.px
    );
  }

  function updateSettingsUI() {
    elements.themeChoiceButtons.forEach(function (button) {
      var active = button.getAttribute("data-theme-choice") === state.settings.theme;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });

    var customTheme = state.settings.customTheme;

    elements.customColorInputs.forEach(function (input) {
      var key = input.getAttribute("data-custom-color");

      if (isHexColor(customTheme[key])) {
        input.value = customTheme[key];
      }
    });

    elements.customSchemeButtons.forEach(function (button) {
      var active =
        button.getAttribute("data-custom-scheme") === customTheme.scheme;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });

    elements.customThemeEditor.classList.toggle(
      "is-active",
      state.settings.theme === "custom"
    );

    elements.customThemeSwatch.style.setProperty("--sw-bg", customTheme.bg);
    elements.customThemeSwatch.style.setProperty(
      "--sw-surface",
      customTheme.surface
    );
    elements.customThemeSwatch.style.setProperty(
      "--sw-accent",
      customTheme.accent
    );

    elements.defaultUnitButtons.forEach(function (button) {
      var active = button.getAttribute("data-default-unit") === state.settings.defaultUnit;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });

    var scalePercent = Math.round(state.settings.fontScale * 100);

    elements.showCalculationToggle.checked = state.settings.showCalculation;
    elements.showHomeToggle.checked = state.settings.showHome;
    elements.showFitTestToggle.checked = state.settings.showFitTest;
    elements.showReferenceToggle.checked = state.settings.showReference;
    elements.showMethodToggle.checked = state.settings.showMethod;
    elements.fontScaleInput.value = String(scalePercent);
    elements.fontScaleInput.setAttribute("aria-valuetext", scalePercent + "%");
    elements.fontScaleOutput.textContent = scalePercent + "%";
    elements.calcNote.hidden = !state.settings.showCalculation;
    applySectionVisibility();
  }

  function applySectionVisibility() {
    elements.heroSection.hidden = !state.settings.showHome;
    elements.previewPanel.hidden = !state.settings.showFitTest;
    elements.referenceSection.hidden = !state.settings.showReference;
    elements.methodSection.hidden = !state.settings.showMethod;
    elements.navReference.hidden = !state.settings.showReference;
    elements.navFormula.hidden = !state.settings.showMethod;
    elements.workspace.classList.toggle(
      "is-preview-hidden",
      !state.settings.showFitTest
    );

    if (state.settings.showFitTest && state.preview) {
      window.requestAnimationFrame(layoutPreview);
    }
  }

  function updateDesignUI(design) {
    var activePreset = null;

    elements.designPresetButtons.forEach(function (button) {
      var width = Number(button.getAttribute("data-design-w"));
      var height = Number(button.getAttribute("data-design-h"));
      var active = Boolean(design) && design.width === width && design.height === height;

      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");

      if (active) {
        activePreset = button;
      }
    });

    elements.savePresetButton.disabled = !design;

    if (design) {
      elements.ratioLabel.textContent = design.aspect.label;
      elements.ratioDecimal.textContent = converter.formatNumber(design.aspect.ratio, 4);

      if (state.mode === "vw") {
        elements.scaleHint.textContent =
          "1vw = " + converter.formatNumber(design.width / 100, 4) + "px";
      } else if (state.mode === "vh") {
        elements.scaleHint.textContent =
          "1vh = " + converter.formatNumber(design.height / 100, 4) + "px";
      } else if (state.mode === "rem") {
        elements.scaleHint.textContent = "1rem = " + converter.REM_BASE + "px";
      } else if (state.mode === "percent") {
        elements.scaleHint.textContent =
          "1% = " + converter.formatNumber(design.width / 100, 4) + "px";
      } else {
        elements.scaleHint.textContent =
          "@ " +
          formatMeasurement(design.width) +
          " × " +
          formatMeasurement(design.height) +
          "px";
      }
    } else {
      elements.ratioLabel.textContent = "—";
      elements.ratioDecimal.textContent = "Check size";

      if (state.mode === "rem") {
        elements.scaleHint.textContent = "1rem = " + converter.REM_BASE + "px";
      } else if (state.mode === "percent") {
        elements.scaleHint.textContent = "1% = —";
      } else {
        elements.scaleHint.textContent = "1" + state.mode + " = —";
      }
    }

    return activePreset;
  }

  function formatPresetLabel(preset) {
    return formatMeasurement(preset.width) + " × " + formatMeasurement(preset.height);
  }

  function designMatchesPreset(design, preset) {
    return (
      Boolean(design) &&
      design.width === preset.width &&
      design.height === preset.height
    );
  }

  function isBuiltInPreset(design) {
    return elements.designPresetButtons.some(function (button) {
      return (
        design.width === Number(button.getAttribute("data-design-w")) &&
        design.height === Number(button.getAttribute("data-design-h"))
      );
    });
  }

  function renderCustomPresets(design) {
    elements.customPresetList.textContent = "";
    elements.customPresetSection.hidden = state.customPresets.length === 0;
    elements.customPresetCount.textContent =
      state.customPresets.length + " / " + MAX_CUSTOM_PRESETS;

    if (state.customPresets.length === 0) {
      return;
    }

    var fragment = document.createDocumentFragment();

    state.customPresets.forEach(function (preset, index) {
      var label = formatPresetLabel(preset);
      var active = designMatchesPreset(design, preset);
      var item = document.createElement("div");
      item.className = "custom-preset" + (active ? " is-active" : "");

      var selectButton = document.createElement("button");
      selectButton.type = "button";
      selectButton.className = "custom-preset-select";
      selectButton.setAttribute("data-custom-preset-index", String(index));
      selectButton.setAttribute("aria-pressed", active ? "true" : "false");
      selectButton.setAttribute("aria-label", "Use design size " + label);
      selectButton.title = "Use " + label;

      var labelText = document.createElement("span");
      labelText.textContent = label;

      var ratioText = document.createElement("small");
      var aspect = converter.getAspect(preset.width, preset.height);
      ratioText.textContent = aspect ? aspect.label : "";

      selectButton.appendChild(labelText);
      selectButton.appendChild(ratioText);

      var removeButton = document.createElement("button");
      removeButton.type = "button";
      removeButton.className = "custom-preset-remove";
      removeButton.setAttribute("data-custom-preset-remove", String(index));
      removeButton.setAttribute("aria-label", "Remove " + label + " preset");
      removeButton.title = "Remove preset";
      removeButton.textContent = "×";

      item.appendChild(selectButton);
      item.appendChild(removeButton);
      fragment.appendChild(item);
    });

    elements.customPresetList.appendChild(fragment);
  }

  function outputMarkup(conversion) {
    return (
      '<span class="syntax-fn">min</span>' +
      '<span class="syntax-punct">(</span>' +
      '<span class="syntax-num">' +
      converter.formatCoefficient(conversion.vh) +
      "</span>" +
      '<span class="syntax-unit">vh</span>' +
      '<span class="syntax-punct">, </span>' +
      '<span class="syntax-num">' +
      converter.formatCoefficient(conversion.vw) +
      "</span>" +
      '<span class="syntax-unit">vw</span>' +
      '<span class="syntax-punct">)</span>'
    );
  }

  function renderConversion(design, conversion) {
    var value = readInputNumber(elements.valueInput);
    var valueIsValid = value !== null;
    var dimensionsAreValid = Boolean(design);

    markInvalid(elements.valueInput, !valueIsValid);
    elements.valueShell.classList.toggle("is-invalid", !valueIsValid);
    markInvalid(elements.designWidth, !dimensionsAreValid);
    markInvalid(elements.designHeight, !dimensionsAreValid);
    elements.dimensionRow.classList.toggle(
      "is-invalid",
      !dimensionsAreValid
    );

    elements.outputCard.classList.toggle("is-invalid", !conversion);
    elements.copyButton.disabled = !conversion;

    if (!conversion) {
      state.conversion = null;
      state.expression = "";
      elements.cssOutput.textContent = "Enter a valid size to continue.";
      elements.outputDesignLabel.textContent = design
        ? formatMeasurement(design.width) + " × " + formatMeasurement(design.height)
        : "—";
      elements.outputPixelSize.textContent = "—";
      elements.valueHelp.textContent = dimensionsAreValid
        ? "Enter a non-zero value to generate the CSS expression."
        : "Enter a positive design width and height to continue.";
      elements.calcText.textContent = "The converter needs a non-zero value and a valid design canvas.";
      return;
    }

    state.conversion = conversion;
    state.expression = conversion.expression;
    elements.cssOutput.innerHTML = outputMarkup(conversion);
    elements.cssOutput.setAttribute("aria-label", conversion.expression);
    elements.outputDesignLabel.textContent =
      formatMeasurement(design.width) + " × " + formatMeasurement(design.height);
    elements.outputPixelSize.textContent = converter.formatNumber(conversion.designPx, 4) + "px";

    if (conversion.mode === "vw") {
      elements.valueHelp.textContent =
        "At " +
        formatMeasurement(design.width) +
        "px wide, " +
        converter.formatCoefficient(conversion.value) +
        "vw renders as " +
        converter.formatNumber(conversion.designPx, 4) +
        "px.";
      elements.calcText.innerHTML =
        '<span class="math-token">' +
        converter.formatCoefficient(conversion.value) +
        "vw</span> × <span class=\"math-token\">" +
        converter.formatNumber(conversion.ratio, 4) +
        '</span> = <span class="math-accent">' +
        converter.formatCoefficient(conversion.vh) +
        "vh</span> height term; width term stays <span class=\"math-token\">" +
        converter.formatCoefficient(conversion.vw) +
        "vw</span>.";
    } else if (conversion.mode === "percent") {
      elements.valueHelp.textContent =
        converter.formatCoefficient(conversion.value) +
        "% of " +
        formatMeasurement(design.width) +
        "px = " +
        converter.formatNumber(conversion.designPx, 4) +
        "px, mapped to " +
        converter.formatCoefficient(conversion.vw) +
        "vw and " +
        converter.formatCoefficient(conversion.vh) +
        "vh.";
      elements.calcText.innerHTML =
        '<span class="math-token">' +
        converter.formatCoefficient(conversion.value) +
        '%</span> × <span class="math-token">' +
        formatMeasurement(design.width) +
        'px</span> ÷ 100 = <span class="math-token">' +
        converter.formatNumber(conversion.designPx, 4) +
        'px</span>; ÷ <span class="math-token">' +
        formatMeasurement(design.height) +
        'px</span> × 100 = <span class="math-accent">' +
        converter.formatCoefficient(conversion.vh) +
        "vh</span>; ÷ <span class=\"math-token\">" +
        formatMeasurement(design.width) +
        'px</span> × 100 = <span class="math-accent">' +
        converter.formatCoefficient(conversion.vw) +
        "vw</span>.";
    } else if (conversion.mode === "vh") {
      elements.valueHelp.textContent =
        "At " +
        formatMeasurement(design.height) +
        "px tall, " +
        converter.formatCoefficient(conversion.value) +
        "vh renders as " +
        converter.formatNumber(conversion.designPx, 4) +
        "px.";
      elements.calcText.innerHTML =
        '<span class="math-token">' +
        converter.formatCoefficient(conversion.value) +
        "vh</span> × <span class=\"math-token\">" +
        converter.formatNumber(design.height / design.width, 4) +
        '</span> = <span class="math-accent">' +
        converter.formatCoefficient(conversion.vw) +
        "vw</span> width term; height term stays <span class=\"math-token\">" +
        converter.formatCoefficient(conversion.vh) +
        "vh</span>.";
    } else if (conversion.mode === "rem") {
      elements.valueHelp.textContent =
        converter.formatCoefficient(conversion.value) +
        "rem = " +
        converter.formatNumber(conversion.designPx, 4) +
        "px at a " +
        converter.REM_BASE +
        "px root, mapped to " +
        converter.formatCoefficient(conversion.vw) +
        "vw and " +
        converter.formatCoefficient(conversion.vh) +
        "vh.";
      elements.calcText.innerHTML =
        '<span class="math-token">' +
        converter.formatCoefficient(conversion.value) +
        'rem</span> × <span class="math-token">' +
        converter.REM_BASE +
        'px</span> = <span class="math-token">' +
        converter.formatNumber(conversion.designPx, 4) +
        'px</span>; ÷ <span class="math-token">' +
        formatMeasurement(design.height) +
        'px</span> × 100 = <span class="math-accent">' +
        converter.formatCoefficient(conversion.vh) +
        "vh</span>; ÷ <span class=\"math-token\">" +
        formatMeasurement(design.width) +
        'px</span> × 100 = <span class="math-accent">' +
        converter.formatCoefficient(conversion.vw) +
        "vw</span>.";
    } else {
      elements.valueHelp.textContent =
        converter.formatNumber(conversion.value, 4) +
        "px equals " +
        converter.formatCoefficient(conversion.vw) +
        "vw and " +
        converter.formatCoefficient(conversion.vh) +
        "vh at this design size.";
      elements.calcText.innerHTML =
        '<span class="math-token">' +
        formatMeasurement(conversion.value) +
        "px</span> ÷ <span class=\"math-token\">" +
        formatMeasurement(design.height) +
        'px</span> × 100 = <span class="math-accent">' +
        converter.formatCoefficient(conversion.vh) +
        "vh</span>; ÷ <span class=\"math-token\">" +
        formatMeasurement(design.width) +
        'px</span> × 100 = <span class="math-accent">' +
        converter.formatCoefficient(conversion.vw) +
        "vw</span>.";
    }
  }

  function referencePixelHeadMarkup(mode, design) {
    if (mode === "vw") {
      return "Exact pixel size <span>(at " + formatMeasurement(design.width) + "px)</span>";
    }
    if (mode === "vh") {
      return "Exact pixel size <span>(at " + formatMeasurement(design.height) + "px)</span>";
    }
    if (mode === "rem") {
      return "Exact pixel size <span>(" + converter.REM_BASE + "px root)</span>";
    }
    if (mode === "percent") {
      return "Exact pixel size <span>(at " + formatMeasurement(design.width) + "px wide)</span>";
    }
    return "Exact pixel size <span>(design px)</span>";
  }

  function renderReference(design, conversion) {
    var mode = state.mode;
    var unit = MODE_UNITS[mode] || mode;
    var unitName = mode === "percent" ? "percent" : unit;
    var samples = TABLE_SAMPLES[mode] || TABLE_SAMPLES.vw;

    elements.referenceRows.textContent = "";
    elements.referenceUnitHead.textContent = "Original " + unitName;
    elements.referenceCaption.textContent =
      "Common " +
      unitName +
      " values, their exact pixel size at the selected design size, and the equivalent min(vh, vw) expression.";
    elements.referenceNote.innerHTML = REFERENCE_NOTES[mode] || REFERENCE_NOTES.vw;

    if (!design) {
      elements.referenceAspect.textContent = "—";
      elements.referenceIntro.textContent = "Enter a valid design width and height to update this table.";
      elements.referenceRatio.textContent = "—";
      elements.referenceFormula.textContent = "—";
      elements.referencePixelHead.innerHTML = "Exact pixel size <span>(check design)</span>";

      var invalidRow = document.createElement("tr");
      var invalidCell = document.createElement("td");
      invalidCell.colSpan = 3;
      invalidCell.textContent = "A valid design size is required.";
      invalidRow.appendChild(invalidCell);
      elements.referenceRows.appendChild(invalidRow);
      return;
    }

    elements.referenceAspect.textContent = design.aspect.label + " " + design.aspect.orientation;
    elements.referenceIntro.innerHTML =
      "For a <strong>" +
      formatMeasurement(design.width) +
      " × " +
      formatMeasurement(design.height) +
      "</strong> design (" +
      formatMeasurement(design.width) +
      " ÷ " +
      formatMeasurement(design.height) +
      " = <span>" +
      converter.formatNumber(design.aspect.ratio, 4) +
      "</span>):";
    elements.referenceRatio.textContent = converter.formatNumber(design.aspect.ratio, 4);
    elements.referenceFormula.textContent =
      formatMeasurement(design.width) + " ÷ " + formatMeasurement(design.height);
    elements.referencePixelHead.innerHTML = referencePixelHeadMarkup(mode, design);

    var currentValue = conversion ? conversion.value : null;
    var fragment = document.createDocumentFragment();

    samples.forEach(function (sample) {
      var rowConversion = converter.convert({
        mode: mode,
        value: sample,
        designWidth: design.width,
        designHeight: design.height
      });

      if (!rowConversion) {
        return;
      }

      var row = document.createElement("tr");
      var isCurrent =
        conversion !== null &&
        conversion.mode === mode &&
        currentValue !== null &&
        Math.abs(currentValue - sample) <= 0.0005;

      if (isCurrent) {
        row.className = "is-current";
      }

      var unitCell = document.createElement("td");
      unitCell.textContent = converter.formatCoefficient(sample) + unit;

      var pxCell = document.createElement("td");
      pxCell.textContent = converter.formatNumber(rowConversion.designPx, 4) + "px";

      var expressionCell = document.createElement("td");
      var code = document.createElement("code");
      code.textContent = rowConversion.expression;
      expressionCell.appendChild(code);

      row.appendChild(unitCell);
      row.appendChild(pxCell);
      row.appendChild(expressionCell);
      fragment.appendChild(row);
    });

    elements.referenceRows.appendChild(fragment);
  }

  function updateScreenPresetUI(screen, design) {
    var activeKey = null;

    if (screen) {
      if (
        design &&
        screen.width === design.width &&
        screen.height === design.height
      ) {
        activeKey = "design";
      } else {
        Object.keys(SCREEN_PRESETS).some(function (key) {
          var preset = SCREEN_PRESETS[key];
          var matches = screen.width === preset.width && screen.height === preset.height;

          if (matches) {
            activeKey = key;
          }

          return matches;
        });
      }
    }

    elements.screenPresetButtons.forEach(function (button) {
      var key = button.getAttribute("data-screen-preset");
      var active = key === activeKey;

      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function setPreviewPlaceholder(message) {
    elements.stageMessage.textContent = message;
    elements.stageMessage.hidden = false;
    elements.testerStage.classList.add("is-invalid");
    elements.previewScale.textContent = "—";
    elements.previewRendered.textContent = "—";
    elements.previewRenderedDetail.textContent = "waiting for valid input";
    elements.previewControl.textContent = "—";
    elements.previewControl.removeAttribute("data-control");
    elements.previewControlDetail.textContent = "no active constraint";
  }

  function renderPreview(design, conversion) {
    var screen = readScreen();
    var screenWidthIsValid = readInputNumber(elements.screenWidth) !== null;
    var screenHeightIsValid = readInputNumber(elements.screenHeight) !== null;

    markInvalid(elements.screenWidth, !screenWidthIsValid);
    markInvalid(elements.screenHeight, !screenHeightIsValid);
    updateScreenPresetUI(screen, design);

    if (screen) {
      elements.previewAspect.textContent = screen.aspect.label;
      elements.previewDimensions.textContent =
        formatMeasurement(screen.width) + " × " + formatMeasurement(screen.height);
    } else {
      elements.previewAspect.textContent = "—";
      elements.previewDimensions.textContent = "check dimensions";
    }

    state.preview = null;

    if (!screen) {
      setPreviewPlaceholder("Check the viewport values");
      updatePreviewFrame();
      return;
    }

    if (!conversion) {
      setPreviewPlaceholder("Enter a valid value and design size");
      updatePreviewFrame();
      return;
    }

    var fit = converter.atViewport(conversion, screen.width, screen.height);

    if (!fit) {
      setPreviewPlaceholder("Preview unavailable");
      updatePreviewFrame();
      return;
    }

    state.preview = {
      screen: screen,
      fit: fit
    };

    elements.stageMessage.hidden = true;
    elements.testerStage.classList.remove("is-invalid");
    elements.previewRendered.textContent = converter.pixelLabel(fit.rendered, 2);
    elements.previewRenderedDetail.textContent =
      (fit.rendered < 0 ? "negative · " : "") +
      "vh " +
      converter.pixelLabel(fit.heightPx, 2) +
      " · vw " +
      converter.pixelLabel(fit.widthPx, 2);
    elements.previewControl.removeAttribute("data-control");

    if (fit.control === "balanced") {
      elements.previewControl.textContent = "Balanced";
      elements.previewControl.setAttribute("data-control", "balanced");
      elements.previewControlDetail.textContent = "both axes equal";
    } else if (fit.control === "vh") {
      elements.previewControl.textContent = "Height";
      elements.previewControl.setAttribute("data-control", "vh");
      elements.previewControlDetail.textContent = "vh term is smaller";
    } else {
      elements.previewControl.textContent = "Width";
      elements.previewControl.setAttribute("data-control", "vw");
      elements.previewControlDetail.textContent = "vw term is smaller";
    }

    updatePreviewFrame();

    window.requestAnimationFrame(layoutPreview);
  }

  function updatePreviewTheme() {
    if (!state.previewReady) {
      return;
    }

    var frameDocument = elements.previewFrame.contentDocument;

    if (!frameDocument || !frameDocument.documentElement) {
      return;
    }

    frameDocument.documentElement.setAttribute("data-theme", state.resolvedScheme);
  }

  function updatePreviewFrame() {
    if (!state.previewReady) {
      return;
    }

    var frameDocument = elements.previewFrame.contentDocument;

    if (!frameDocument) {
      return;
    }

    var root = frameDocument.documentElement;
    root.setAttribute("data-theme", state.resolvedScheme);

    if (!state.conversion || !state.preview) {
      root.style.setProperty("--test-size", "0px");
      root.removeAttribute("data-control");
      return;
    }

    root.style.setProperty("--test-size", state.conversion.magnitudeExpression);
    root.setAttribute("data-control", state.preview.fit.control);
  }

  function layoutPreview() {
    if (!state.preview) {
      elements.previewScale.textContent = "—";
      return;
    }

    var stageWidth = elements.testerStage.clientWidth;
    var stageHeight = elements.testerStage.clientHeight;

    if (!stageWidth || !stageHeight) {
      return;
    }

    var availableWidth = Math.max(80, stageWidth - (stageWidth < 460 ? 36 : 64));
    var availableHeight = Math.max(80, stageHeight - (stageHeight < 300 ? 30 : 44));
    var screen = state.preview.screen;
    var scale = Math.min(
      availableWidth / screen.width,
      availableHeight / screen.height,
      1
    );
    var safeScale = Math.max(0.02, scale);
    var displayWidth = screen.width * safeScale;
    var displayHeight = screen.height * safeScale;

    elements.previewFrame.style.width = screen.width + "px";
    elements.previewFrame.style.height = screen.height + "px";
    elements.previewFrame.style.transform = "scale(" + safeScale + ")";
    elements.previewFrameWrap.style.width = displayWidth + "px";
    elements.previewFrameWrap.style.height = displayHeight + "px";
    elements.previewScale.textContent = "Scale " + Math.round(safeScale * 100) + "%";
  }

  function render() {
    updateModeUI();

    var design = readDesign();
    updateDesignUI(design);
    renderCustomPresets(design);
    persistDesign(design);

    var value = readInputNumber(elements.valueInput);
    var conversion =
      design && value !== null
        ? converter.convert({
            mode: state.mode,
            value: value,
            designWidth: design.width,
            designHeight: design.height
          })
        : null;

    renderConversion(design, conversion);
    renderReference(design, conversion);
    renderPreview(design, conversion);
  }

  function switchMode(nextMode) {
    if (nextMode === state.mode || !MODE_LABELS[nextMode]) {
      return;
    }

    var currentValue = readInputNumber(elements.valueInput);
    var design = readDesign();

    if (currentValue !== null && design) {
      var pixels = designPixels(currentValue, state.mode, design);
      elements.valueInput.value = formatInputValue(designValue(pixels, nextMode, design));
    }

    state.mode = nextMode;
    render();
  }

  function showToast(message) {
    window.clearTimeout(state.toastTimer);
    elements.toastText.textContent = message;
    elements.toast.classList.add("is-visible");
    state.toastTimer = window.setTimeout(function () {
      elements.toast.classList.remove("is-visible");
    }, 2200);
  }

  function resetCopyButton() {
    elements.copyButton.classList.remove("is-copied");
    elements.copyButtonText.textContent = "Copy CSS";
    elements.copyButton.setAttribute("aria-label", "Copy CSS value");
  }

  async function copyExpression() {
    if (!state.expression) {
      return;
    }

    var expression = state.expression;
    var ownerDocument = elements.converterPanel.ownerDocument || document;
    var ownerWindow = ownerDocument.defaultView || window;

    try {
      if (ownerWindow.navigator.clipboard && ownerWindow.isSecureContext) {
        try {
          await ownerWindow.navigator.clipboard.writeText(expression);
        } catch (error) {
          fallbackCopy(expression, ownerDocument);
        }
      } else {
        fallbackCopy(expression, ownerDocument);
      }

      window.clearTimeout(state.copyTimer);
      elements.copyButton.classList.add("is-copied");
      elements.copyButtonText.textContent = "Copied";
      elements.copyButton.setAttribute("aria-label", "CSS value copied");
      showToast("Copied " + expression);

      state.copyTimer = window.setTimeout(resetCopyButton, 1800);
    } catch (error) {
      showToast("Copy failed — select the CSS value instead");
    }
  }

  function fallbackCopy(text, targetDocument) {
    var doc = targetDocument || document;
    var body = doc.body || doc.documentElement;
    var textarea = doc.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.opacity = "0";
    body.appendChild(textarea);
    textarea.select();

    var copied = doc.execCommand("copy");
    textarea.remove();

    if (!copied) {
      throw new Error("Copy command was unavailable");
    }
  }

  function handleDesignPreset(button) {
    elements.designWidth.value = button.getAttribute("data-design-w");
    elements.designHeight.value = button.getAttribute("data-design-h");
    render();
  }

  function saveCurrentPreset() {
    var design = readDesign();

    if (!design) {
      showToast("Set a valid design size first");
      return;
    }

    var alreadySaved =
      isBuiltInPreset(design) ||
      state.customPresets.some(function (preset) {
        return designMatchesPreset(design, preset);
      });

    if (alreadySaved) {
      showToast("That design size is already a preset");
      return;
    }

    if (state.customPresets.length >= MAX_CUSTOM_PRESETS) {
      showToast("Preset limit reached — remove one first");
      return;
    }

    state.customPresets.push({
      width: design.width,
      height: design.height
    });

    var stored = persistCustomPresets();
    render();
    showToast(
      stored
        ? "Saved " + formatPresetLabel(design) + " preset"
        : "Preset added for this session — local storage unavailable"
    );
  }

  function selectCustomPreset(index) {
    var preset = state.customPresets[index];

    if (!preset) {
      return;
    }

    elements.designWidth.value = preset.width;
    elements.designHeight.value = preset.height;
    render();
  }

  function removeCustomPreset(index) {
    var preset = state.customPresets[index];

    if (!preset) {
      return;
    }

    state.customPresets.splice(index, 1);

    var stored = persistCustomPresets();
    render();
    showToast(
      stored
        ? "Removed " + formatPresetLabel(preset) + " preset"
        : "Preset removed for this session"
    );
  }

  function setThemeChoice(choice) {
    if (
      state.settings.theme === choice ||
      (choice !== "system" && choice !== "custom" && !THEMES[choice])
    ) {
      return;
    }

    state.settings.theme = choice;
    persistSettings();
    applyTheme();
    updateSettingsUI();
  }

  function setCustomThemeColor(key, value) {
    if (CUSTOM_COLOR_KEYS.indexOf(key) === -1 || !isHexColor(value)) {
      return;
    }

    var next = value.toLowerCase();

    if (
      state.settings.customTheme[key] === next &&
      state.settings.theme === "custom"
    ) {
      return;
    }

    state.settings.customTheme[key] = next;
    state.settings.theme = "custom";
    persistSettings();
    applyTheme();
    updateSettingsUI();
  }

  function setCustomThemeScheme(scheme) {
    if (scheme !== "light" && scheme !== "dark") {
      return;
    }

    if (
      state.settings.customTheme.scheme === scheme &&
      state.settings.theme === "custom"
    ) {
      return;
    }

    state.settings.customTheme.scheme = scheme;
    state.settings.theme = "custom";
    persistSettings();
    applyTheme();
    updateSettingsUI();
  }

  function resetCustomTheme() {
    state.settings.customTheme = cloneCustomTheme(DEFAULT_CUSTOM_THEME);
    state.settings.theme = "custom";
    persistSettings();
    applyTheme();
    updateSettingsUI();
    showToast("Custom theme reset");
  }

  function setFontScale(scale) {
    var nextScale = Number(scale);

    if (!Number.isFinite(nextScale)) {
      return;
    }

    nextScale = Math.min(MAX_FONT_SCALE, Math.max(MIN_FONT_SCALE, nextScale));
    nextScale = Math.round(nextScale * 100) / 100;

    if (state.settings.fontScale === nextScale) {
      return;
    }

    state.settings.fontScale = nextScale;
    persistSettings();
    applyFontScale();
    updateSettingsUI();
  }

  function setDefaultUnit(unit) {
    if (state.settings.defaultUnit === unit || !MODE_UNITS[unit]) {
      return;
    }

    state.settings.defaultUnit = unit;
    persistSettings();

    if (state.mode !== unit) {
      switchMode(unit);
    }

    updateSettingsUI();
  }

  function setShowCalculation(show) {
    state.settings.showCalculation = Boolean(show);
    persistSettings();
    updateSettingsUI();
  }

  function setShowSection(key, show) {
    if (
      key !== "showHome" &&
      key !== "showFitTest" &&
      key !== "showReference" &&
      key !== "showMethod"
    ) {
      return;
    }

    state.settings[key] = Boolean(show);
    persistSettings();
    updateSettingsUI();
  }

  function resetSettings() {
    state.settings.theme = DEFAULT_SETTINGS.theme;
    state.settings.defaultUnit = DEFAULT_SETTINGS.defaultUnit;
    state.settings.showCalculation = DEFAULT_SETTINGS.showCalculation;
    state.settings.showHome = DEFAULT_SETTINGS.showHome;
    state.settings.showFitTest = DEFAULT_SETTINGS.showFitTest;
    state.settings.showReference = DEFAULT_SETTINGS.showReference;
    state.settings.showMethod = DEFAULT_SETTINGS.showMethod;
    state.settings.fontScale = DEFAULT_SETTINGS.fontScale;
    state.settings.customTheme = cloneCustomTheme(DEFAULT_SETTINGS.customTheme);

    persistSettings();
    applyTheme();
    applyFontScale();

    if (state.mode !== state.settings.defaultUnit) {
      switchMode(state.settings.defaultUnit);
    }

    updateSettingsUI();
  }

  function openSettings() {
    if (elements.settingsDialog.open) {
      return;
    }

    updateSettingsUI();
    document.body.classList.add("settings-open");

    if (typeof elements.settingsDialog.showModal === "function") {
      elements.settingsDialog.showModal();
    } else {
      elements.settingsDialog.setAttribute("open", "");
    }
  }

  function supportsPinnedWindow() {
    return Boolean(
      window.isSecureContext &&
      window.documentPictureInPicture &&
      typeof window.documentPictureInPicture.requestWindow === "function"
    );
  }

  function syncPipTheme() {
    if (!state.pipWindow) {
      return;
    }

    var pipDocument = state.pipWindow.document;

    if (!pipDocument || !pipDocument.documentElement) {
      return;
    }

    var theme = themeMeta(state.resolvedTheme);

    applyCustomThemeVars(
      pipDocument.documentElement,
      state.settings.customTheme
    );
    pipDocument.documentElement.setAttribute("data-theme", state.resolvedTheme);
    pipDocument.documentElement.setAttribute(
      "data-theme-choice",
      state.settings.theme
    );
    pipDocument.documentElement.setAttribute("data-theme-scheme", theme.scheme);
    pipDocument.documentElement.style.colorScheme = theme.scheme;

    var themeColor = pipDocument.querySelector('meta[name="theme-color"]');

    if (!themeColor) {
      themeColor = pipDocument.createElement("meta");
      themeColor.setAttribute("name", "theme-color");
      pipDocument.head.appendChild(themeColor);
    }

    themeColor.setAttribute("content", theme.color);
  }

  function syncPipFontScale() {
    if (!state.pipWindow) {
      return;
    }

    var pipDocument = state.pipWindow.document;

    if (!pipDocument || !pipDocument.documentElement) {
      return;
    }

    pipDocument.documentElement.style.fontSize =
      state.settings.fontScale * 16 + "px";
    pipDocument.documentElement.setAttribute(
      "data-font-scale",
      String(state.settings.fontScale)
    );
  }

  function updatePinButton(pinned) {
    elements.pinButton.classList.toggle("is-active", pinned);
    elements.pinButton.setAttribute("aria-pressed", pinned ? "true" : "false");
    elements.pinButton.setAttribute(
      "title",
      pinned
        ? "Bring the converter back to the page"
        : "Keep the converter above other windows"
    );
    elements.pinButtonLabel.textContent = pinned ? "Bring back" : "Pin on top";
  }

  function createPipBar() {
    var pipDocument = state.pipWindow.document;
    var bar = pipDocument.createElement("div");
    bar.className = "pip-bar";
    bar.innerHTML =
      '<span class="pip-bar-brand">' +
      '<span class="brand-mark" aria-hidden="true">m()</span>' +
      '<span class="pip-bar-copy"><strong>minfit</strong>' +
      "<small>Pinned above other apps</small></span></span>" +
      '<button type="button" class="pip-return" aria-label="Bring the converter back to the page">Bring back</button>';
    bar.querySelector(".pip-return").addEventListener(
      "click",
      restorePinnedConverter
    );
    return bar;
  }

  function createPipPlaceholder() {
    var placeholder = document.createElement("article");
    placeholder.className = "panel pip-placeholder";
    placeholder.innerHTML =
      '<div class="pip-placeholder-inner">' +
      '<span class="brand-mark" aria-hidden="true">m()</span>' +
      '<div class="pip-placeholder-copy"><strong>Converter is pinned on top</strong>' +
      "<p>Use the floating minfit window while you work in other apps.</p></div>" +
      '<button type="button" class="pip-return">Bring it back</button>' +
      "</div>";
    placeholder.querySelector(".pip-return").addEventListener(
      "click",
      restorePinnedConverter
    );
    return placeholder;
  }

  async function pinConverter() {
    if (state.pipWindow) {
      restorePinnedConverter();
      return;
    }

    if (!supportsPinnedWindow()) {
      showToast("Pinned windows need Chrome or Edge");
      return;
    }

    var pipWindow;

    try {
      pipWindow = await window.documentPictureInPicture.requestWindow({
        width: 480,
        height: 720
      });
    } catch (error) {
      showToast("Could not open the pinned window");
      return;
    }

    state.pipWindow = pipWindow;
    state.pipReturn = {
      parent: elements.converterPanel.parentNode,
      next: elements.converterPanel.nextSibling
    };
    state.pipPlaceholder = createPipPlaceholder();

    var pipDocument = pipWindow.document;

    pipDocument.title = "minfit · pinned";

    var charset = pipDocument.createElement("meta");
    charset.setAttribute("charset", "utf-8");
    pipDocument.head.appendChild(charset);

    var viewport = pipDocument.createElement("meta");
    viewport.setAttribute("name", "viewport");
    viewport.setAttribute("content", "width=device-width, initial-scale=1");
    pipDocument.head.appendChild(viewport);

    var base = pipDocument.createElement("base");
    base.href = document.baseURI;
    pipDocument.head.appendChild(base);

    $$('link[rel="stylesheet"]').forEach(function (link) {
      var copy = pipDocument.createElement("link");
      copy.rel = "stylesheet";
      copy.href = link.href;
      pipDocument.head.appendChild(copy);
    });

    $$("style").forEach(function (style) {
      var copy = pipDocument.createElement("style");
      copy.textContent = style.textContent;
      pipDocument.head.appendChild(copy);
    });

    if (!pipDocument.body) {
      pipDocument.documentElement.appendChild(pipDocument.createElement("body"));
    }

    pipDocument.body.className = "pip-body";
    pipDocument.body.appendChild(createPipBar());
    state.pipReturn.parent.insertBefore(
      state.pipPlaceholder,
      elements.converterPanel
    );
    pipDocument.body.appendChild(elements.converterPanel);
    pipDocument.body.appendChild(elements.toast);

    elements.workspace.classList.add("is-pinned");
    document.body.classList.add("is-pinned");
    updatePinButton(true);
    syncPipTheme();
    syncPipFontScale();

    pipWindow.addEventListener("pagehide", function () {
      restorePinnedConverter();
    });

    window.requestAnimationFrame(function () {
      if (state.pipWindow !== pipWindow) {
        return;
      }

      var input = pipDocument.getElementById("valueInput");

      if (input) {
        input.focus();
        input.select();
      }
    });
  }

  function restorePinnedConverter() {
    var pipWindow = state.pipWindow;
    var pipReturn = state.pipReturn;
    var placeholder = state.pipPlaceholder;

    if (!pipWindow || !pipReturn) {
      return;
    }

    state.pipWindow = null;
    state.pipReturn = null;
    state.pipPlaceholder = null;

    if (placeholder && placeholder.parentNode) {
      placeholder.parentNode.insertBefore(elements.converterPanel, placeholder);
      placeholder.remove();
    } else if (pipReturn.parent) {
      pipReturn.parent.insertBefore(elements.converterPanel, pipReturn.next);
    }

    document.body.appendChild(elements.toast);
    elements.workspace.classList.remove("is-pinned");
    document.body.classList.remove("is-pinned");
    updatePinButton(false);

    if (!pipWindow.closed) {
      pipWindow.close();
    }
  }

  function handleScreenPreset(button) {
    var key = button.getAttribute("data-screen-preset");
    var dimensions;

    if (key === "design") {
      var design = readDesign();

      if (!design) {
        showToast("Set a valid design size first");
        return;
      }

      dimensions = { width: design.width, height: design.height };
    } else {
      dimensions = SCREEN_PRESETS[key];
    }

    if (!dimensions) {
      return;
    }

    elements.screenWidth.value = dimensions.width;
    elements.screenHeight.value = dimensions.height;
    render();

    window.requestAnimationFrame(layoutPreview);
  }

  function mountPreview() {
    elements.previewFrame.addEventListener("load", function () {
      state.previewReady = true;
      updatePreviewTheme();
      updatePreviewFrame();
      layoutPreview();
    });

    elements.previewFrame.srcdoc = PREVIEW_DOCUMENT;
  }

  function bindEvents() {
    elements.modeButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        switchMode(button.getAttribute("data-unit-mode"));
      });
    });

    elements.designPresetButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        handleDesignPreset(button);
      });
    });

    elements.savePresetButton.addEventListener("click", saveCurrentPreset);

    elements.settingsButton.addEventListener("click", openSettings);

    elements.pinButton.addEventListener("click", pinConverter);

    elements.themeChoiceButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        setThemeChoice(button.getAttribute("data-theme-choice"));
      });
    });

    elements.customColorInputs.forEach(function (input) {
      input.addEventListener("input", function () {
        setCustomThemeColor(input.getAttribute("data-custom-color"), input.value);
      });
    });

    elements.customSchemeButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        setCustomThemeScheme(button.getAttribute("data-custom-scheme"));
      });
    });

    elements.resetCustomThemeButton.addEventListener("click", resetCustomTheme);

    elements.defaultUnitButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        setDefaultUnit(button.getAttribute("data-default-unit"));
      });
    });

    elements.showCalculationToggle.addEventListener("change", function () {
      setShowCalculation(elements.showCalculationToggle.checked);
    });

    elements.fontScaleInput.addEventListener("input", function () {
      setFontScale(Number(elements.fontScaleInput.value) / 100);
    });

    [
      [elements.showHomeToggle, "showHome"],
      [elements.showFitTestToggle, "showFitTest"],
      [elements.showReferenceToggle, "showReference"],
      [elements.showMethodToggle, "showMethod"]
    ].forEach(function (entry) {
      entry[0].addEventListener("change", function () {
        setShowSection(entry[1], entry[0].checked);
      });
    });

    elements.resetSettingsButton.addEventListener("click", resetSettings);

    elements.settingsDialog.addEventListener("click", function (event) {
      if (event.target === elements.settingsDialog) {
        elements.settingsDialog.close();
      }
    });

    elements.settingsDialog.addEventListener("close", function () {
      document.body.classList.remove("settings-open");
    });

    elements.customPresetList.addEventListener("click", function (event) {
      var removeButton = event.target.closest("[data-custom-preset-remove]");

      if (removeButton) {
        removeCustomPreset(Number(removeButton.getAttribute("data-custom-preset-remove")));
        return;
      }

      var selectButton = event.target.closest("[data-custom-preset-index]");

      if (selectButton) {
        selectCustomPreset(Number(selectButton.getAttribute("data-custom-preset-index")));
      }
    });

    elements.screenPresetButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        handleScreenPreset(button);
      });
    });

    [elements.valueInput, elements.designWidth, elements.designHeight, elements.screenWidth, elements.screenHeight].forEach(function (input) {
      input.addEventListener("input", render);
    });

    function selectValue() {
      elements.valueInput.focus({ preventScroll: true });
      elements.valueInput.select();
    }

    elements.valueShell.addEventListener("click", function (event) {
      if (event.target !== elements.valueInput) {
        elements.valueInput.focus({ preventScroll: true });
      }
    });

    elements.valueShell.addEventListener("dblclick", function (event) {
      event.preventDefault();
      selectValue();
    });

    var lastTouchTapTime = 0;
    var lastTouchTapX = 0;
    var lastTouchTapY = 0;
    var touchStartX = 0;
    var touchStartY = 0;

    elements.valueShell.addEventListener("touchstart", function (event) {
      var touch = event.changedTouches[0];

      if (touch) {
        touchStartX = touch.clientX;
        touchStartY = touch.clientY;
      }
    }, { passive: true });

    elements.valueShell.addEventListener("touchend", function (event) {
      var touch = event.changedTouches[0];

      if (!touch) {
        return;
      }

      var moved = Math.abs(touch.clientX - touchStartX) > 12 ||
        Math.abs(touch.clientY - touchStartY) > 12;

      if (moved) {
        lastTouchTapTime = 0;
        return;
      }

      var now = Date.now();
      var isDoubleTap = now - lastTouchTapTime < 350 &&
        Math.abs(touch.clientX - lastTouchTapX) < 32 &&
        Math.abs(touch.clientY - lastTouchTapY) < 32;

      if (isDoubleTap) {
        lastTouchTapTime = 0;
        event.preventDefault();
        selectValue();
        return;
      }

      lastTouchTapTime = now;
      lastTouchTapX = touch.clientX;
      lastTouchTapY = touch.clientY;
    }, { passive: false });

    elements.copyButton.addEventListener("click", copyExpression);

    if ("ResizeObserver" in window) {
      var observer = new ResizeObserver(function () {
        layoutPreview();
      });
      observer.observe(elements.testerStage);
    } else {
      window.addEventListener("resize", layoutPreview);
    }

    window.addEventListener("resize", layoutPreview);
  }

  function init() {
    state.settings = loadSettings();
    state.mode = state.settings.defaultUnit;
    applyTheme();
    applyFontScale();
    bindSystemThemeListener();

    elements.pinButton.hidden = !supportsPinnedWindow();
    updatePinButton(false);

    var savedDesign = loadSavedDesign();

    if (savedDesign) {
      elements.designWidth.value = savedDesign.width;
      elements.designHeight.value = savedDesign.height;
    }

    state.customPresets = loadSavedPresets();

    mountPreview();
    bindEvents();
    updateSettingsUI();
    render();
    resetCopyButton();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
