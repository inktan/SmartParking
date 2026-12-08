import test from "node:test";
import assert from "node:assert/strict";
import {
  appearance,
  appearanceContext,
  lineDash,
  svgAppearance,
} from "../src/shape-appearance.js";

test("appearance clamps invalid values and does not inject arbitrary SVG attributes", () => {
  const style = appearance({
    appearance: {
      lineColor: '"><script>',
      lineWidth: 100,
      fillOpacity: -1,
      fillType: "unknown",
    },
  });
  assert.equal(style.lineColor, null);
  assert.equal(style.lineWidth, 20);
  assert.equal(style.fillOpacity, 0);
  assert.equal(style.fillType, "inherit");
  assert.deepEqual(lineDash("dash", 2), [12, 6]);
});

test("line scale enlarges dashes and spaces without enlarging the stroke, with readable zoomed-out patterns", () => {
  let dash = [];
  const ctx = {
    lineWidth: 0.2,
    globalAlpha: 1,
    save() {},
    restore() {},
    stroke() {},
    setLineDash(value) {
      dash = value;
    },
    getLineDash() {
      return dash;
    },
  };
  appearanceContext(
    ctx,
    { appearance: { line: "dashdot", lineScale: 3 } },
    500,
    0.0001,
  ).stroke();
  assert.deepEqual(dash, [18, 6, 3, 6]);
  assert.equal(ctx.lineWidth, 0.2);
  dash = [10, 5];
  appearanceContext(ctx, { appearance: { lineScale: 2 } }, 500, 0.01).stroke();
  assert.deepEqual(dash, [20, 10]);
  const source =
    '<path d="M0,0L100,0" stroke-width="2" stroke-dasharray="6 3"/>';
  assert.match(
    svgAppearance(
      { appearance: { line: "dashdot", lineScale: 3 } },
      source,
      500,
      "line",
    ),
    /stroke-dasharray="36 12 6 12"/,
  );
  assert.match(
    svgAppearance({ appearance: { lineScale: 2 } }, source, 500, "line"),
    /stroke-dasharray="12 6"/,
  );
  assert.equal(appearance({ appearance: { lineScale: 0 } }).lineScale, 0.1);
  assert.equal(appearance({}).lineScale, 1);
});
test("SVG keeps imported symbol geometry and labels while applying line and fill appearance", () => {
  const shape = {
    closed: true,
    points: [
      { x: 0, y: 0 },
      { x: 1000, y: 0 },
      { x: 1000, y: 1000 },
    ],
    holes: [],
    appearance: {
      line: "dash",
      lineColor: "#ff0000",
      lineWidth: 1,
      fillType: "gradient",
      fillColor: "#123456",
      fillOpacity: 0.5,
    },
  };
  const source =
    '<path data-symbol-stroke="original" d="M0,0L1,1" fill="none" stroke="#000000" stroke-width="65"/><text>Label</text>';
  const output = svgAppearance(shape, source, 500, "test-fill");
  assert.match(output, /linearGradient id="test-fill"/);
  assert.match(output, /fill-opacity="0.5"/);
  assert.match(output, /data-symbol-stroke="original"/);
  assert.match(output, /stroke="#ff0000"/);
  assert.match(output, /stroke-dasharray="/);
  assert.match(output, /<text>Label<\/text>/);
  assert.equal(
    svgAppearance({ ...shape, appearance: null }, source, 500, "reset"),
    source,
  );
});
