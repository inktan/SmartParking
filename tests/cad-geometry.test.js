import { test } from "node:test";
import assert from "node:assert/strict";
import { shape } from "../server/model.js";
import { validate, polygon } from "../server/geometry.js";
import { scheme } from "../server/model.js";
import {
  edges,
  intersections,
  SnapIndex,
  transformShape,
  scaleShape,
  translation,
  rotation,
  reflection,
  offsetShape,
  moveGrip,
  removeGrip,
  chamferShape,
  trimShape,
  extendShape,
  updateShapes,
  selectBox,
  validateShape,
  distance,
} from "../src/cad-geometry.js";

const p = (x, y) => ({ x, y });
const rect = (x = 0, y = 0, w = 100, h = 100) => [
  p(x, y),
  p(x + w, y),
  p(x + w, y + h),
  p(x, y + h),
];
const line = (points) => shape({ kind: "cad-line", closed: false, points });
const area = (points = rect(), holes = []) =>
  shape({ kind: "boundary", points, holes });
const close = (a, b) =>
  assert.ok(
    distance(a, b) < 1e-5,
    `${JSON.stringify(a)} != ${JSON.stringify(b)}`,
  );
const circle = () =>
  shape({
    kind: "roadmark",
    points: rect(-10, -10, 20, 20),
    closed: true,
    arcCenter: p(0, 0),
    arcRadius: 10,
    arcStart: 0,
    arcSweep: Math.PI * 2,
  });

test("uniform scaling preserves a chosen base, holes and source identity", () => {
  const source = area(rect(), [rect(20, 20, 10, 10)]);
  source.placementPoint = p(25, 30);
  const before = structuredClone(source),
    base = p(10, 20);
  const enlarged = scaleShape(source, base, 20);
  close(enlarged.points[0], p(-190, -380));
  close(enlarged.holes[0][0], p(210, 20));
  close(enlarged.placementPoint, p(310, 220));
  assert.equal(enlarged.id, source.id);
  const restored = scaleShape(enlarged, base, 0.05);
  for (let i = 0; i < source.points.length; i++)
    close(restored.points[i], source.points[i]);
  assert.deepEqual(source, before);
  validate(scheme({ shapes: [enlarged] }));
});

test("scaling keeps arc geometry, line widths and text sizes consistent", () => {
  const source = circle();
  source.width = 200;
  source.textHeight = 50;
  const scaled = scaleShape(source, p(10, 20), 3);
  close(scaled.arcCenter, p(-20, -40));
  assert.equal(scaled.arcRadius, 30);
  assert.equal(scaled.arcSweep, source.arcSweep);
  assert.equal(scaled.width, 600);
  assert.equal(scaled.textHeight, 150);
  assert.ok(Math.abs(scaled.arcStart - source.arcStart) < 1e-6);
});

test("invalid scaling factors, excessive coordinates and locked edits cannot partially update a selection", () => {
  const source = area(),
    before = structuredClone(source);
  for (const factor of [0, -1, NaN, Infinity])
    assert.throws(() => scaleShape(source, p(0, 0), factor), /缩放系数/);
  assert.throws(() => scaleShape(source, p(0, 0), 1e10), /坐标/);
  const locked = { ...source, id: "locked", locked: true };
  assert.throws(
    () =>
      updateShapes(
        [source, locked],
        [
          { source, shapes: [scaleShape(source, p(0, 0), 2)] },
          { source: locked, shapes: [scaleShape(locked, p(0, 0), 2)] },
        ],
      ),
    /解锁/,
  );
  assert.deepEqual(source, before);
});

test("CAD transforms preserve holes, arc metadata and source objects; copied IDs are unique", () => {
  const source = area(rect(), [rect(20, 20, 10, 10)]),
    before = structuredClone(source);
  const moved = transformShape(source, translation(p(0, 0), p(40, 60)));
  close(moved.points[0], p(40, 60));
  close(moved.holes[0][0], p(60, 80));
  const rotated = transformShape(source, rotation(p(0, 0), Math.PI / 2), {
    rotation: Math.PI / 2,
  });
  close(rotated.points[1], p(0, 100));
  const mirrored = transformShape(circle(), reflection(p(0, 0), p(0, 1)), {
    mirror: true,
    rotation: Math.PI,
  });
  assert.equal(mirrored.arcSweep, -2 * Math.PI);
  assert.ok(Math.abs(Math.abs(mirrored.arcStart) - Math.PI) < 1e-6);
  const copies = Array.from({ length: 10 }, () =>
    transformShape(source, translation(p(0, 0), p(0, 0)), { copy: true }),
  );
  assert.equal(new Set([source.id, ...copies.map((copy) => copy.id)]).size, 11);
  assert.deepEqual(source, before);
  validateShape(moved);
  validateShape(rotated);
});

test("closed offsets grow outer rings, shrink holes and reject collapsing regions", () => {
  const source = area(rect(), [rect(30, 30, 40, 40)]);
  const expanded = offsetShape(source, 10)[0];
  assert.equal(polygon(expanded.points, expanded.holes).getArea(), 14000);
  assert.equal(expanded.holes.length, 1);
  assert.throws(() => offsetShape(source, -1000), /为空/);
  const concave = area([
    p(0, 0),
    p(40, 0),
    p(40, 40),
    p(60, 40),
    p(60, 0),
    p(100, 0),
    p(100, 100),
    p(60, 100),
    p(60, 60),
    p(40, 60),
    p(40, 100),
    p(0, 100),
  ]);
  const split = offsetShape(concave, -11);
  assert.equal(split.length, 2);
  assert.notEqual(split[0].id, split[1].id);
  split.forEach(validateShape);
});

test("open offsets join parallel and angled edges; arc offsets retain analytic geometry", () => {
  const offset = offsetShape(line([p(0, 0), p(100, 0), p(100, 100)]), 10)[0];
  assert.deepEqual(offset.points, [p(0, 10), p(90, 10), p(90, 100)]);
  const collinear = offsetShape(line([p(0, 0), p(50, 0), p(100, 0)]), -10)[0];
  assert.deepEqual(collinear.points, [p(0, -10), p(50, -10), p(100, -10)]);
  const expandedCircle = offsetShape(circle(), 5)[0];
  assert.equal(expandedCircle.arcRadius, 15);
  close(expandedCircle.points[0], p(15, 0));
});

test("grips edit exterior and hole rings, insert and remove vertices, and reject self intersection", () => {
  const source = area(rect(), [rect(20, 20, 10, 10)]);
  const inserted = moveGrip(source, -1, 0, p(50, -10), true);
  assert.equal(inserted.points.length, 5);
  assert.deepEqual(removeGrip(inserted, -1, 1).points, source.points);
  assert.equal(moveGrip(source, 0, 0, p(19, 20)).holes[0][0].x, 19);
  assert.throws(() => moveGrip(source, -1, 1, p(-50, 70)), /自交/);
  assert.throws(() => moveGrip(source, 0, 0, p(-30, -30)), /孔洞/);
  assert.throws(
    () => removeGrip(area([p(0, 0), p(100, 0), p(0, 100)]), -1, 0),
    /顶点/,
  );
});

test("equal-distance chamfers keep regions closed and validate excessive distances", () => {
  const result = chamferShape(area(), -1, 0, 10);
  assert.equal(result.closed, true);
  assert.deepEqual(result.points.slice(0, 2), [p(0, 10), p(10, 0)]);
  assert.equal(polygon(result.points).getArea(), 9950);
  assert.throws(() => chamferShape(area(), -1, 1, 100), /小于/);
  assert.throws(
    () => chamferShape(line([p(0, 0), p(100, 0)]), -1, 0, 10),
    /端点/,
  );
});

test("trimming a closed region keeps a valid boundary and clips its holes", () => {
  const source = area(rect(), [rect(20, 20, 20, 20)]);
  const cutter = edges(line([p(50, -10), p(50, 110)]))[0];
  const result = trimShape(source, cutter, p(100, 50));
  assert.equal(result.length, 1);
  assert.equal(result[0].closed, true);
  assert.equal(polygon(result[0].points, result[0].holes).getArea(), 4600);
  assert.equal(result[0].holes.length, 1);
  validateShape(result[0]);
});

test("open polyline trimming removes the clicked span and preserves both remaining branches", () => {
  const source = line([p(0, 0), p(100, 0), p(100, 100), p(0, 100)]);
  const cutter = edges(line([p(50, -100), p(50, 200)]))[0];
  const result = trimShape(source, cutter, p(100, 50));
  assert.equal(result.length, 2);
  assert.deepEqual(result[0].points, [p(0, 0), p(50, 0)]);
  assert.deepEqual(result[1].points, [p(50, 100), p(0, 100)]);
  assert.notEqual(result[0].id, result[1].id);
});

test("circle trimming handles a cut at the arc's zero-angle seam", () => {
  const source = circle(),
    cutter = edges(line([p(-20, 0), p(20, 0)]))[0];
  const result = trimShape(source, cutter, p(0, 10));
  assert.equal(result.length, 1);
  assert.equal(result[0].closed, false);
  assert.ok(Math.abs(result[0].arcSweep - Math.PI) < 1e-6);
  assert.ok(result[0].points.every((point) => point.y <= 1e-6));
});

test("extension follows open endpoints and can move a closed boundary edge to a target", () => {
  const source = line([p(0, 0), p(10, 0)]),
    cutter = edges(line([p(20, -10), p(20, 10)]))[0];
  close(extendShape(source, cutter, p(9, 0)).points[1], p(20, 0));
  assert.throws(
    () => extendShape(source, edges(line([p(0, 10), p(30, 10)]))[0], p(9, 0)),
    /没有交点/,
  );
  const extended = extendShape(
    area(),
    edges(line([p(150, -10), p(150, 110)]))[0],
    p(100, 50),
  );
  assert.equal(polygon(extended.points).getArea(), 15000);
});

test("directional selection includes boundaries and finds crossing segments with endpoints outside", () => {
  const crossing = line([p(-100, 50), p(200, 50)]);
  assert.equal(selectBox(crossing, p(0, 0), p(100, 100), true), true);
  assert.equal(selectBox(crossing, p(0, 0), p(100, 100), false), false);
  assert.equal(selectBox(area(), p(-1, -1), p(101, 101), false), true);
});

test("spatial snapping finds endpoints, midpoints, intersections and perpendicular feet", () => {
  const horizontal = line([p(0, 0), p(100, 0)]),
    vertical = line([p(30, -60), p(30, 50)]);
  const index = new SnapIndex([horizontal, vertical]);
  assert.equal(index.snap(p(1, 1), { tolerance: 3 }).type, "endpoint");
  assert.equal(index.snap(p(49, 1), { tolerance: 3 }).type, "midpoint");
  const intersection = index.snap(p(31, 1), { tolerance: 3 });
  close(intersection.point, p(30, 0));
  assert.equal(intersection.type, "intersection");
  const foot = index.snap(p(69, 1), { tolerance: 3, base: p(70, 40) });
  close(foot.point, p(70, 0));
  assert.equal(foot.type, "perpendicular");
  const excluded = index.snap(p(1, 1), {
    tolerance: 3,
    exclude: new Set([horizontal.id]),
  });
  assert.equal(excluded.type, null);
  assert.equal(
    index.snap(p(1, 1), { tolerance: 3, modes: { endpoint: false } }).type,
    null,
  );
});

test("analytic tangent and arc intersections respect the swept part of a circle", () => {
  const source = circle(),
    index = new SnapIndex([source]);
  const target = p(5, Math.sqrt(75));
  const snap = index.snap(target, { tolerance: 0.1, base: p(20, 0) });
  assert.equal(snap.type, "tangent");
  close(snap.point, target);
  const arc = { ...source, closed: false, arcStart: 0, arcSweep: Math.PI / 2 };
  assert.equal(
    intersections(edges(arc)[0], edges(line([p(-20, 5), p(20, 5)]))[0]).length,
    1,
  );
  assert.equal(
    new SnapIndex([arc]).snap(p(5, -Math.sqrt(75)), {
      tolerance: 0.1,
      base: p(20, 0),
    }).type,
    null,
  );
});

test("edits are atomic, reject locked objects, and remain accepted by the server geometry model", () => {
  const a = area(),
    b = area(rect(200, 0));
  const invalid = {
    ...b,
    points: [p(0, 0), p(100, 100), p(100, 0), p(0, 100)],
  };
  const original = structuredClone([a, b]);
  assert.throws(() =>
    updateShapes(
      [a, b],
      [
        {
          source: a,
          shapes: [transformShape(a, translation(p(0, 0), p(10, 10)))],
        },
        { source: b, shapes: [invalid] },
      ],
    ),
  );
  assert.deepEqual([a, b], original);
  assert.throws(
    () =>
      updateShapes(
        [{ ...a, locked: true }],
        [{ source: { ...a, locked: true }, shapes: [] }],
      ),
    /解锁/,
  );
  const result = updateShapes([a], [{ source: a, shapes: offsetShape(a, 10) }]);
  assert.doesNotThrow(() => validate(scheme({ shapes: result })));
});
