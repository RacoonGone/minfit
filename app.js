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
    outputCard: $("#outputCard"),
    cssOutput: $("#cssOutput"),
    outputDesignLabel: $("#outputDesignLabel"),
    outputPixelSize: $("#outputPixelSize"),
    copyButton: $("#copyButton"),
    copyButtonText: $("#copyButtonText"),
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
    referenceWidth: $("#referenceWidth"),
    referenceRows: $("#referenceRows"),
    toast: $("#toast"),
    toastText: $("#toastText")
  };

  var SCREEN_PRESETS = {
    short: { width: 1920, height: 800 },
    ultrawide: { width: 2560, height: 1080 },
    portrait: { width: 1080, height: 1920 },
    square: { width: 1080, height: 1080 }
  };

  var TABLE_SAMPLES = [1, 2, 5, 10, 25, 50];

  var PREVIEW_DOCUMENT = [
    "<!doctype html>",
    '<html lang="en">',
    "<head>",
    '<meta charset="utf-8">',
    "<style>",
    ":root {",
    "  --test-size: 0px;",
    "  --accent-rgb: 244, 83, 0;",
    "  --accent: #f45300;",
    "}",
    ':root[data-control="vh"] { --accent-rgb: 98, 69, 199; --accent: #6245c7; }',
    ':root[data-control="vw"] { --accent-rgb: 8, 107, 74; --accent: #086b4a; }',
    "* { box-sizing: border-box; }",
    "html, body { width: 100%; height: 100%; margin: 0; overflow: hidden; }",
    "body {",
    "  position: relative;",
    "  display: grid;",
    "  place-items: center;",
    "  background: #fbf7f0;",
    "}",
    "body::before {",
    "  position: absolute;",
    "  inset: 0;",
    "  background-image:",
    "    linear-gradient(rgba(21, 18, 13, 0.055) 1px, transparent 1px),",
    "    linear-gradient(90deg, rgba(21, 18, 13, 0.055) 1px, transparent 1px);",
    "  background-size: 5% 5%;",
    "  content: \"\";",
    "  pointer-events: none;",
    "}",
    ".guide {",
    "  position: absolute;",
    "  z-index: 1;",
    "  background: rgba(21, 18, 13, 0.1);",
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
    copyTimer: null,
    toastTimer: null
  };

  function readInputNumber(input) {
    var raw = input.value.trim();

    if (raw === "") {
      return null;
    }

    var value = Number(raw);

    if (!Number.isFinite(value)) {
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
      state.mode === "vw" ? "Input value in viewport width units" : "Input value in pixels"
    );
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

    if (design) {
      elements.ratioLabel.textContent = design.aspect.label;
      elements.ratioDecimal.textContent = converter.formatNumber(design.aspect.ratio, 4);
      elements.scaleHint.textContent = "1vw = " + converter.formatNumber(design.width / 100, 4) + "px";
    } else {
      elements.ratioLabel.textContent = "—";
      elements.ratioDecimal.textContent = "Check size";
      elements.scaleHint.textContent = "1vw = —";
    }

    return activePreset;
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
        ? "Enter a positive value to generate the CSS expression."
        : "Enter a positive design width and height to continue.";
      elements.calcText.textContent = "The converter needs a positive value and a valid design canvas.";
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

  function renderReference(design, conversion) {
    elements.referenceRows.textContent = "";

    if (!design) {
      elements.referenceAspect.textContent = "—";
      elements.referenceIntro.textContent = "Enter a valid design width and height to update this table.";
      elements.referenceRatio.textContent = "—";
      elements.referenceFormula.textContent = "—";
      elements.referenceWidth.textContent = "—";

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
    elements.referenceWidth.textContent = formatMeasurement(design.width);

    var currentVw = conversion ? conversion.vw : null;
    var fragment = document.createDocumentFragment();

    TABLE_SAMPLES.forEach(function (sample) {
      var rowConversion = converter.convert({
        mode: "vw",
        value: sample,
        designWidth: design.width,
        designHeight: design.height
      });

      if (!rowConversion) {
        return;
      }

      var row = document.createElement("tr");
      var isCurrent =
        currentVw !== null && Math.abs(currentVw - sample) <= 0.0005;

      if (isCurrent) {
        row.className = "is-current";
      }

      var vwCell = document.createElement("td");
      vwCell.textContent = sample + "vw";

      var pxCell = document.createElement("td");
      pxCell.textContent = converter.formatNumber(rowConversion.designPx, 4) + "px";

      var expressionCell = document.createElement("td");
      var code = document.createElement("code");
      code.textContent = rowConversion.expression;
      expressionCell.appendChild(code);

      row.appendChild(vwCell);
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

  function updatePreviewFrame() {
    if (!state.previewReady) {
      return;
    }

    var frameDocument = elements.previewFrame.contentDocument;

    if (!frameDocument) {
      return;
    }

    var root = frameDocument.documentElement;

    if (!state.conversion || !state.preview) {
      root.style.setProperty("--test-size", "0px");
      root.removeAttribute("data-control");
      return;
    }

    root.style.setProperty("--test-size", state.conversion.expression);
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

    var conversion = design
      ? converter.convert({
          mode: state.mode,
          value: elements.valueInput.value,
          designWidth: design.width,
          designHeight: design.height
        })
      : null;

    renderConversion(design, conversion);
    renderReference(design, conversion);
    renderPreview(design, conversion);
  }

  function switchMode(nextMode) {
    if (nextMode === state.mode) {
      return;
    }

    var currentValue = readInputNumber(elements.valueInput);
    var design = readDesign();

    if (currentValue !== null && design) {
      if (state.mode === "vw") {
        elements.valueInput.value = formatInputValue((currentValue / 100) * design.width);
      } else {
        elements.valueInput.value = formatInputValue((currentValue / design.width) * 100);
      }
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

    elements.screenPresetButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        handleScreenPreset(button);
      });
    });

    [elements.valueInput, elements.designWidth, elements.designHeight, elements.screenWidth, elements.screenHeight].forEach(function (input) {
      input.addEventListener("input", render);
    });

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
    mountPreview();
    bindEvents();
    render();
    resetCopyButton();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
