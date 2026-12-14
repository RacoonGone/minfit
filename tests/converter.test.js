"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const converter = require("../converter.js");

const DESIGN = { designWidth: 1920, designHeight: 1080 };

function convertVw(value) {
  return converter.convert({
    ...DESIGN,
    mode: "vw",
    value
  });
}

test("matches the supplied 16:9 vw reference rows", () => {
  const rows = [
    { value: 1, vh: "1.7778", vw: "1", px: 19.2 },
    { value: 2, vh: "3.5556", vw: "2", px: 38.4 },
    { value: 5, vh: "8.8889", vw: "5", px: 96 },
    { value: 10, vh: "17.7778", vw: "10", px: 192 },
    { value: 25, vh: "44.4444", vw: "25", px: 480 },
    { value: 50, vh: "88.8889", vw: "50", px: 960 }
  ];

  for (const row of rows) {
    const result = convertVw(row.value);

    assert.ok(result);
    assert.equal(result.expression, `min(${row.vh}vh, ${row.vw}vw)`);
    assert.equal(converter.formatNumber(result.designPx, 4), String(row.px));
  }
});

test("converts px into the matching min(vh, vw) expression", () => {
  const result = converter.convert({
    ...DESIGN,
    mode: "px",
    value: 100
  });

  assert.ok(result);
  assert.equal(result.expression, "min(9.2593vh, 5.2083vw)");
  assert.equal(result.designPx, 100);
});

test("converts percentages of the design width into min(vh, vw)", () => {
  const result = converter.convert({
    ...DESIGN,
    mode: "percent",
    value: 10
  });

  assert.ok(result);
  assert.equal(result.expression, "min(17.7778vh, 10vw)");
  assert.equal(converter.formatNumber(result.designPx, 4), "192");

  const portrait = converter.convert({
    mode: "percent",
    value: 10,
    designWidth: 1080,
    designHeight: 1920
  });
  assert.equal(portrait.expression, "min(5.625vh, 10vw)");
  assert.equal(converter.formatNumber(portrait.designPx, 4), "108");
});

test("converts vh into the matching min(vh, vw) expression", () => {
  const result = converter.convert({
    ...DESIGN,
    mode: "vh",
    value: 10
  });

  assert.ok(result);
  assert.equal(result.expression, "min(10vh, 5.625vw)");
  assert.equal(converter.formatNumber(result.designPx, 4), "108");

  const designViewport = converter.atViewport(result, 1920, 1080);
  assert.equal(designViewport.control, "balanced");
  assert.equal(converter.formatNumber(designViewport.rendered, 2), "108");
});

test("converts rem using a 16px root and the design canvas", () => {
  const result = converter.convert({
    ...DESIGN,
    mode: "rem",
    value: 2
  });

  assert.ok(result);
  assert.equal(converter.REM_BASE, 16);
  assert.equal(result.remBase, 16);
  assert.equal(result.designPx, 32);
  assert.equal(result.expression, "min(2.963vh, 1.6667vw)");
  assert.equal(converter.formatNumber(result.designPx, 4), "32");
});

test("rem conversions depend on the design dimensions", () => {
  const hd = converter.convert({
    mode: "rem",
    value: 1,
    designWidth: 1280,
    designHeight: 720
  });
  const fullHd = converter.convert({
    mode: "rem",
    value: 1,
    designWidth: 1920,
    designHeight: 1080
  });

  assert.equal(hd.expression, "min(2.2222vh, 1.25vw)");
  assert.equal(fullHd.expression, "min(1.4815vh, 0.8333vw)");
});

test("1280x720 and 1920x1080 share vw expressions", () => {
  const hd = converter.convert({
    mode: "vw",
    value: 10,
    designWidth: 1280,
    designHeight: 720
  });
  const fullHd = convertVw(10);

  assert.equal(hd.expression, fullHd.expression);
});

test("px conversions depend on the design dimensions", () => {
  const hd = converter.convert({
    mode: "px",
    value: 100,
    designWidth: 1280,
    designHeight: 720
  });
  const fullHd = converter.convert({
    mode: "px",
    value: 100,
    designWidth: 1920,
    designHeight: 1080
  });

  assert.equal(hd.expression, "min(13.8889vh, 7.8125vw)");
  assert.equal(fullHd.expression, "min(9.2593vh, 5.2083vw)");
  assert.notEqual(hd.expression, fullHd.expression);
});

test("atViewport fits the design frame like contain", () => {
  const result = convertVw(10);

  const designViewport = converter.atViewport(result, 1920, 1080);
  assert.equal(designViewport.control, "balanced");
  assert.equal(converter.formatNumber(designViewport.rendered, 2), "192");

  const shortViewport = converter.atViewport(result, 1920, 800);
  assert.equal(shortViewport.control, "vh");
  assert.equal(converter.formatNumber(shortViewport.rendered, 2), "142.22");

  const portraitViewport = converter.atViewport(result, 1080, 1920);
  assert.equal(portraitViewport.control, "vw");
  assert.equal(converter.formatNumber(portraitViewport.rendered, 2), "108");

  const ultrawideViewport = converter.atViewport(result, 2560, 1080);
  assert.equal(ultrawideViewport.control, "vh");
  assert.equal(converter.formatNumber(ultrawideViewport.rendered, 2), "192");
});

test("reports common aspect ratios and orientation", () => {
  assert.deepEqual(converter.getAspect(1920, 1080), {
    ratio: 1920 / 1080,
    label: "16:9",
    orientation: "landscape"
  });
  assert.equal(converter.getAspect(1080, 1920).label, "9:16");
  assert.equal(converter.getAspect(1080, 1920).orientation, "portrait");
  assert.equal(converter.getAspect(1080, 1080).label, "1:1");
});

test("converts negative inputs as negative min() coefficients", () => {
  const vw = convertVw(-10);
  assert.ok(vw);
  assert.equal(vw.expression, "min(-17.7778vh, -10vw)");
  assert.equal(vw.magnitudeExpression, "max(17.7778vh, 10vw)");
  assert.equal(vw.designPx, -192);

  const px = converter.convert({
    ...DESIGN,
    mode: "px",
    value: -100
  });
  assert.equal(px.expression, "min(-9.2593vh, -5.2083vw)");
  assert.equal(px.magnitudeExpression, "max(9.2593vh, 5.2083vw)");
  assert.equal(px.designPx, -100);

  const rem = converter.convert({
    ...DESIGN,
    mode: "rem",
    value: -2
  });
  assert.equal(rem.expression, "min(-2.963vh, -1.6667vw)");
  assert.equal(rem.magnitudeExpression, "max(2.963vh, 1.6667vw)");
  assert.equal(rem.designPx, -32);

  const percent = converter.convert({
    ...DESIGN,
    mode: "percent",
    value: -10
  });
  assert.equal(percent.expression, "min(-17.7778vh, -10vw)");
  assert.equal(percent.magnitudeExpression, "max(17.7778vh, 10vw)");
  assert.equal(percent.designPx, -192);

  const designViewport = converter.atViewport(vw, 1920, 1080);
  assert.equal(designViewport.control, "balanced");
  assert.equal(converter.formatNumber(designViewport.rendered, 2), "-192");

  const ultrawide = converter.atViewport(vw, 2560, 1080);
  assert.equal(ultrawide.control, "vw");
  assert.equal(converter.formatNumber(ultrawide.rendered, 2), "-256");

  const portrait = converter.atViewport(vw, 1080, 1920);
  assert.equal(portrait.control, "vh");
  assert.equal(converter.formatNumber(portrait.rendered, 2), "-341.33");
});

test("rejects zero, empty, and non-finite input", () => {
  assert.equal(converter.convert({ ...DESIGN, mode: "vw", value: 0 }), null);
  assert.equal(converter.convert({ ...DESIGN, mode: "vw", value: -0 }), null);
  assert.equal(converter.convert({ ...DESIGN, mode: "vw", value: "" }), null);
  assert.equal(converter.convert({ ...DESIGN, mode: "px", value: Infinity }), null);
  assert.equal(converter.convert({ ...DESIGN, value: 10 }), null);
});

test("formats coefficients without trailing zeroes", () => {
  assert.equal(converter.formatCoefficient(5), "5");
  assert.equal(converter.formatCoefficient(17.777777777), "17.7778");
  assert.equal(converter.formatCoefficient(-17.777777777), "-17.7778");
  assert.equal(converter.formatCoefficient(0.00001234), "0.00001234");
});
