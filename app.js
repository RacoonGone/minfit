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
    unitToggle: $("#unitToggle"),
    modeButtons: $$("[data-unit-mode]"),
    valueInput: $("#valueInput"),
    valueUnit: $("#valueUnit"),
    valueShell: $("#valueShell"),
    valueHelp: $("#valueHelp"),
    scaleHint: $("#scaleHint"),
    designWidth: $("#designWidth"),
    designHeight: $("#designHeight"),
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
    themeChoiceButtons: $$("[data-theme-choice]"),
    defaultUnitButtons: $$("[data-default-unit]"),
    showCalculationToggle: $("#showCalculationToggle"),
    showFitTestToggle: $("#showFitTestToggle"),
    showReferenceToggle: $("#showReferenceToggle"),
    showMethodToggle: $("#showMethodToggle"),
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
    rem: [0.5, 1, 1.5, 2, 3, 4]
  };

  var MODE_LABELS = {
    px: "Input value in design pixels",
    vw: "Input value in viewport width units",
    vh: "Input value in viewport height units",
    rem: "Input value in root em units"
  };

  var REFERENCE_NOTES = {
    vw:
      "<strong>1280 × 720 and 1920 × 1080 share the same expressions</strong> because both are 16:9. The pixel values differ because vw follows each design width.",
    vh:
      "<strong>vh keeps the height term exact.</strong> The width cap is the height term scaled by the design ratio, so 16:9 canvases share expressions while pixel values follow each design height.",
    px:
      "<strong>Pixel inputs are anchored to the design canvas.</strong> Changing the width or height redistributes the same pixel size between the vh and vw terms.",
    rem:
      "<strong>1rem is treated as 16px.</strong> The pixel result is then mapped onto the design canvas, so changing the design size changes the coefficients, not the rem basis."
  };

  var DESIGN_STORAGE_KEY = "minfit.design";
  var CUSTOM_PRESETS_STORAGE_KEY = "minfit.designPresets";
  var SETTINGS_STORAGE_KEY = "minfit.settings";
  var MAX_CUSTOM_PRESETS = 8;
  var DEFAULT_SETTINGS = {
    theme: "light",
    defaultUnit: "vw",
    showCalculation: true,
    showFitTest: true,
    showReference: true,
    showMethod: true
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
      showFitTest: DEFAULT_SETTINGS.showFitTest,
      showReference: DEFAULT_SETTINGS.showReference,
      showMethod: DEFAULT_SETTINGS.showMethod
    },
    resolvedTheme: DEFAULT_SETTINGS.theme,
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
    if (mode === "vw") {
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
    if (mode === "vw") {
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
      showFitTest: DEFAULT_SETTINGS.showFitTest,
      showReference: DEFAULT_SETTINGS.showReference,
      showMethod: DEFAULT_SETTINGS.showMethod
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
        saved.theme === "light" ||
        saved.theme === "dark" ||
        saved.theme === "system"
      ) {
        settings.theme = saved.theme;
      }

      if (
        saved.defaultUnit === "px" ||
        saved.defaultUnit === "vw" ||
        saved.defaultUnit === "vh" ||
        saved.defaultUnit === "rem"
      ) {
        settings.defaultUnit = saved.defaultUnit;
      }

      if (typeof saved.showCalculation === "boolean") {
        settings.showCalculation = saved.showCalculation;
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
          showFitTest: state.settings.showFitTest,
          showReference: state.settings.showReference,
          showMethod: state.settings.showMethod
        })
      );
      return true;
    } catch (error) {
      return false;
    }
  }

  function resolveTheme(choice) {
    if (choice === "system") {
      return systemThemeQuery && systemThemeQuery.matches ? "dark" : "light";
    }

    return choice === "dark" ? "dark" : "light";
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
    state.resolvedTheme = resolved;

    document.documentElement.setAttribute("data-theme", resolved);
    document.documentElement.setAttribute("data-theme-choice", state.settings.theme);

    var themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) {
      themeColor.setAttribute("content", resolved === "dark" ? "#18130e" : "#f4efe6");
    }

    updatePreviewTheme();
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

    elements.valueUnit.textContent = state.mode;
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

    elements.defaultUnitButtons.forEach(function (button) {
      var active = button.getAttribute("data-default-unit") === state.settings.defaultUnit;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });

    elements.showCalculationToggle.checked = state.settings.showCalculation;
    elements.showFitTestToggle.checked = state.settings.showFitTest;
    elements.showReferenceToggle.checked = state.settings.showReference;
    elements.showMethodToggle.checked = state.settings.showMethod;
    elements.calcNote.hidden = !state.settings.showCalculation;
    applySectionVisibility();
  }

  function applySectionVisibility() {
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
      elements.scaleHint.textContent =
        state.mode === "rem" ? "1rem = " + converter.REM_BASE + "px" : "1" + state.mode + " = —";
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
    $(".dimension-row").classList.toggle("is-invalid", !dimensionsAreValid);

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
    return "Exact pixel size <span>(design px)</span>";
  }

  function renderReference(design, conversion) {
    var mode = state.mode;
    var samples = TABLE_SAMPLES[mode] || TABLE_SAMPLES.vw;

    elements.referenceRows.textContent = "";
    elements.referenceUnitHead.textContent = "Original " + mode;
    elements.referenceCaption.textContent =
      "Common " +
      mode +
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
      unitCell.textContent = converter.formatCoefficient(sample) + mode;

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

    frameDocument.documentElement.setAttribute("data-theme", state.resolvedTheme);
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
    root.setAttribute("data-theme", state.resolvedTheme);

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

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(state.expression);
      } else {
        fallbackCopy(state.expression);
      }

      window.clearTimeout(state.copyTimer);
      elements.copyButton.classList.add("is-copied");
      elements.copyButtonText.textContent = "Copied";
      elements.copyButton.setAttribute("aria-label", "CSS value copied");
      showToast("Copied " + state.expression);

      state.copyTimer = window.setTimeout(resetCopyButton, 1800);
    } catch (error) {
      showToast("Copy failed — select the CSS value instead");
    }
  }

  function fallbackCopy(text) {
    var textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();

    var copied = document.execCommand("copy");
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
      (choice !== "light" && choice !== "dark" && choice !== "system")
    ) {
      return;
    }

    state.settings.theme = choice;
    persistSettings();
    applyTheme();
    updateSettingsUI();
  }

  function setDefaultUnit(unit) {
    if (
      state.settings.defaultUnit === unit ||
      (unit !== "px" && unit !== "vw" && unit !== "vh" && unit !== "rem")
    ) {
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
    state.settings.showFitTest = DEFAULT_SETTINGS.showFitTest;
    state.settings.showReference = DEFAULT_SETTINGS.showReference;
    state.settings.showMethod = DEFAULT_SETTINGS.showMethod;

    persistSettings();
    applyTheme();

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

    elements.themeChoiceButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        setThemeChoice(button.getAttribute("data-theme-choice"));
      });
    });

    elements.defaultUnitButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        setDefaultUnit(button.getAttribute("data-default-unit"));
      });
    });

    elements.showCalculationToggle.addEventListener("change", function () {
      setShowCalculation(elements.showCalculationToggle.checked);
    });

    [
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
    bindSystemThemeListener();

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
