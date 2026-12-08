import { test } from "node:test";
import assert from "node:assert/strict";
import { shape } from "../server/model.js";
import {
  commonValue,
  selectionGroup,
  patchAppearance,
} from "../src/selection-values.js";

const points = [
  { x: 0, y: 0 },
  { x: 2500, y: 0 },
  { x: 2500, y: 6000 },
  { x: 0, y: 6000 },
];
test("batch groups are based on geometry, while distinct object classes cannot be edited together", () => {
  const area = shape({ kind: "region", points });
  const line = shape({
    kind: "road",
    closed: false,
    points: points.slice(0, 2),
  });
  assert.equal(selectionGroup([area, { ...area, kind: "tower" }]), "area");
  assert.equal(selectionGroup([line, { ...line, kind: "cad-line" }]), "line");
  assert.equal(selectionGroup([area, line]), null);
  assert.equal(
    selectionGroup([
      shape({ kind: "column", points }),
      shape({ kind: "column", points }),
    ]),
    "object",
  );
  assert.equal(
    selectionGroup([
      shape({ kind: "column", points }),
      shape({ kind: "parking", points }),
    ]),
    null,
  );
  assert.deepEqual(commonValue([1, 1]), { value: 1, mixed: false });
  assert.equal(commonValue([1, 2]).mixed, true);
});

test("one batch style patch preserves each object's other properties, holes and source identity", () => {
  const originals = [
    shape({
      kind: "region",
      points,
      holes: [points.map((p) => ({ x: p.x / 10 + 100, y: p.y / 10 + 100 }))],
      sourceHandle: "source-A",
      appearance: {
        lineColor: "#ff0000",
        lineWidth: 1,
        fillType: "solid",
        fillColor: "#123456",
        customStyle: "keep",
      },
    }),
    shape({
      kind: "region",
      points,
      sourceHandle: "source-B",
      appearance: { lineColor: "#0000ff", lineWidth: 3 },
    }),
  ];
  const before = structuredClone(originals);
  const changed = originals.map((object) =>
    patchAppearance(object, { lineWidth: 2 }),
  );
  for (let i = 0; i < changed.length; i++) {
    assert.deepEqual(changed[i], {
      ...before[i],
      appearance: { ...before[i].appearance, lineWidth: 2 },
    });
    assert.deepEqual(originals[i], before[i]);
  }
  const locked = { ...originals[0], locked: true };
  assert.equal(patchAppearance(locked, { fillColor: "#ffffff" }), locked);
  assert.equal(patchAppearance(originals[0], null).appearance, null);
});
