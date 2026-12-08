import { test } from "node:test";
import assert from "node:assert/strict";
import { mapCadImport } from "../src/cad-import.js";

test("layer area mapping preserves fill holes without assigning its construction outlines", () => {
  const outer = [
    { x: 0, y: 0 },
    { x: 100, y: 0 },
    { x: 100, y: 100 },
    { x: 0, y: 100 },
  ];
  const hole = [
    { x: 20, y: 20 },
    { x: 40, y: 20 },
    { x: 40, y: 40 },
    { x: 20, y: 40 },
  ];
  const hatch = {
    id: "hatch",
    kind: "cad",
    layer: "填充",
    closed: true,
    points: outer,
    holes: [hole],
    entityType: "HATCH",
  };
  const outlines = [outer, hole].map((points, i) => ({
    id: "line" + i,
    kind: "cad",
    layer: "填充",
    closed: true,
    points: [...points.slice(1), points[0]].reverse(),
    entityType: "AcDbPolyline",
  }));
  const open = { ...outlines[0], id: "open", closed: false };
  const result = mapCadImport([hatch, ...outlines, open], { 填充: "boundary" });
  assert.deepEqual(
    result.map((s) => s.kind),
    ["boundary", "cad", "cad", "cad"],
  );
  assert.deepEqual(result[0].holes, [hole]);
  assert.equal(hatch.kind, "cad");
  assert.equal(mapCadImport([open], { 填充: "road" })[0].kind, "road");
});
