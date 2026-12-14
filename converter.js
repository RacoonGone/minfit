(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.MinFitConverter = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var REM_BASE = 16;

  var COMMON_RATIOS = [
    { ratio: 21 / 9, label: "21:9" },
    { ratio: 16 / 9, label: "16:9" },
    { ratio: 16 / 10, label: "16:10" },
    { ratio: 3 / 2, label: "3:2" },
    { ratio: 4 / 3, label: "4:3" },
    { ratio: 1, label: "1:1" },
    { ratio: 9 / 16, label: "9:16" },
    { ratio: 3 / 4, label: "3:4" },
    { ratio: 2 / 3, label: "2:3" }
  ];

  function trimZeros(value) {
    if (value.indexOf(".") === -1) {
      return value;
    }
    return value.replace(/\.?0+$/, "");
  }

  function toPositiveNumber(value) {
    var number = typeof value === "number" ? value : Number(value);
    return Number.isFinite(number) && number > 0 ? number : null;
  }

  function toNonZeroNumber(value) {
    var number = typeof value === "number" ? value : Number(value);
    return Number.isFinite(number) && number !== 0 ? number : null;
  }

  function formatNumber(value, maxDecimals) {
    var decimals = typeof maxDecimals === "number" ? maxDecimals : 4;
    if (!Number.isFinite(value)) {
      return "—";
    }

    var threshold = 0.5 * Math.pow(10, -decimals);
    var safeValue = Math.abs(value) < threshold ? 0 : value;
    var formatted = trimZeros(safeValue.toFixed(decimals));

    return formatted === "-0" ? "0" : formatted;
  }

  function formatCoefficient(value) {
    if (!Number.isFinite(value)) {
      return "0";
    }

    var absolute = Math.abs(value);
    var decimals = 4;

    if (absolute > 0 && absolute < 0.01) {
      decimals = 6;
    }
    if (absolute > 0 && absolute < 0.0001) {
      decimals = 8;
    }

    var formatted = trimZeros(value.toFixed(decimals));

    return formatted === "-0" ? "0" : formatted;
  }

  function getAspect(width, height) {
    var safeWidth = toPositiveNumber(width);
    var safeHeight = toPositiveNumber(height);

    if (safeWidth === null || safeHeight === null) {
      return null;
    }

    var ratio = safeWidth / safeHeight;
    var match = null;

    COMMON_RATIOS.some(function (candidate) {
      if (Math.abs(ratio - candidate.ratio) <= 0.005) {
        match = candidate;
        return true;
      }
      return false;
    });

    var orientation = "square";
    if (ratio > 1.01) {
      orientation = "landscape";
    } else if (ratio < 0.99) {
      orientation = "portrait";
    }

    return {
      ratio: ratio,
      label: match ? match.label : formatNumber(ratio, 2) + ":1",
      orientation: orientation
    };
  }

  function convert(options) {
    var settings = options || {};
    var value = toNonZeroNumber(settings.value);
    var designWidth = toPositiveNumber(settings.designWidth);
    var designHeight = toPositiveNumber(settings.designHeight);
    var mode = settings.mode;

    if (
      value === null ||
      designWidth === null ||
      designHeight === null ||
      (mode !== "px" &&
        mode !== "vw" &&
        mode !== "vh" &&
        mode !== "rem" &&
        mode !== "percent")
    ) {
      return null;
    }

    var vh;
    var vw;
    var designPx;

    if (mode === "vw") {
      vh = value * (designWidth / designHeight);
      vw = value;
      designPx = (value / 100) * designWidth;
    } else if (mode === "percent") {
      designPx = (value / 100) * designWidth;
      vh = (designPx / designHeight) * 100;
      vw = (designPx / designWidth) * 100;
    } else if (mode === "vh") {
      vh = value;
      vw = value * (designHeight / designWidth);
      designPx = (value / 100) * designHeight;
    } else if (mode === "rem") {
      designPx = value * REM_BASE;
      vh = (designPx / designHeight) * 100;
      vw = (designPx / designWidth) * 100;
    } else {
      vh = (value / designHeight) * 100;
      vw = (value / designWidth) * 100;
      designPx = value;
    }

    var absoluteVh = Math.abs(vh);
    var absoluteVw = Math.abs(vw);
    var expression =
      "min(" +
      formatCoefficient(vh) +
      "vh, " +
      formatCoefficient(vw) +
      "vw)";
    var magnitudeExpression =
      value < 0
        ? "max(" +
          formatCoefficient(absoluteVh) +
          "vh, " +
          formatCoefficient(absoluteVw) +
          "vw)"
        : "min(" +
          formatCoefficient(absoluteVh) +
          "vh, " +
          formatCoefficient(absoluteVw) +
          "vw)";

    return {
      mode: mode,
      value: value,
      designWidth: designWidth,
      designHeight: designHeight,
      designPx: designPx,
      remBase: REM_BASE,
      vh: vh,
      vw: vw,
      ratio: designWidth / designHeight,
      aspect: getAspect(designWidth, designHeight),
      magnitudeExpression: magnitudeExpression,
      expression: expression
    };
  }

  function atViewport(conversion, screenWidth, screenHeight) {
    var width = toPositiveNumber(screenWidth);
    var height = toPositiveNumber(screenHeight);

    if (!conversion || width === null || height === null) {
      return null;
    }

    var heightPx = (conversion.vh / 100) * height;
    var widthPx = (conversion.vw / 100) * width;
    var rendered = Math.min(heightPx, widthPx);
    var difference = Math.abs(heightPx - widthPx);
    var balanced = difference <= Math.max(0.001, Math.abs(rendered) * 1e-9);

    return {
      heightPx: heightPx,
      widthPx: widthPx,
      rendered: rendered,
      difference: difference,
      control: balanced ? "balanced" : heightPx < widthPx ? "vh" : "vw",
      aspect: getAspect(width, height)
    };
  }

  function pixelLabel(value, decimals) {
    return formatNumber(value, typeof decimals === "number" ? decimals : 2) + "px";
  }

  return {
    REM_BASE: REM_BASE,
    convert: convert,
    atViewport: atViewport,
    getAspect: getAspect,
    formatNumber: formatNumber,
    formatCoefficient: formatCoefficient,
    pixelLabel: pixelLabel
  };
});
