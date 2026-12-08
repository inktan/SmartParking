import { test } from "node:test";
import assert from "node:assert/strict";
import * as G from "../server/geometry.js";
import { scheme, shape, point } from "../server/model.js";
import {
  alignBackToBack,
  parkingRows,
} from "../server/parking-row-alignment.js";
import { run, check } from "../server/engine.js";

const bay = (x, side, extra = {}) =>
  shape({
    kind: "parking",
    generated: true,
    points: [
      point(x, side * 6000),
      point(x + 2500, side * 6000),
      point(x + 2500, 0),
      point(x, 0),
    ],
    ...extra,
  });
const row = (start, count, side, extra = {}) =>
  Array.from({ length: count }, (_, i) =>
    bay(start + i * 2500 + Math.floor(i / 3) * 600, side, extra),
  );
const base = (cars) =>
  scheme({
    shapes: [
      shape({ kind: "boundary", points: G.rect(0, 0, 120000, 60000) }),
      ...cars,
    ],
  });
const intervals = (cars) =>
  cars.map((car) => [
    Math.min(car.points[0].x, car.points[1].x),
    Math.max(car.points[0].x, car.points[1].x),
  ]);

test("the longer back-to-back row supplies bay divisions and column gaps to the shorter row", () => {
  const reference = row(0, 7, 1),
    opposite = row(1250, 5, -1),
    s = base([...reference, ...opposite]);
  alignBackToBack(s, new Set([...reference, ...opposite].map((x) => x.id)));
  for (const car of reference)
    assert.deepEqual(
      s.shapes.find((x) => x.id === car.id),
      car,
    );
  const aligned = s.shapes.filter(
    (x) => x.kind === "parking" && !reference.some((r) => r.id === x.id),
  );
  assert.ok(aligned.length >= 4);
  const grid = intervals(reference);
  for (const [low, high] of intervals(aligned))
    assert.ok(
      grid.some(
        ([a, b]) => Math.abs(a - low) < 0.01 && Math.abs(b - high) < 0.01,
      ),
    );
  assert.ok(
    intervals(aligned).some(([low]) => low === 8100),
    "column gaps must be copied with the bay positions",
  );
});

test("rotated rows align in their own axis and retain opposite vehicle orientations", () => {
  const reference = row(0, 7, 1),
    opposite = row(1250, 5, -1),
    s = base([...reference, ...opposite]);
  for (const car of [...reference, ...opposite])
    car.points = car.points.map((p) => G.turn(p, Math.PI / 5));
  alignBackToBack(s, new Set([...reference, ...opposite].map((x) => x.id)));
  const rows = parkingRows(s);
  assert.equal(rows.length, 2);
  const master = rows.find((x) => x.slots.length === 7),
    other = rows.find((x) => x !== master);
  assert.ok((master.rear - master.front) * (other.rear - other.front) < 0);
  for (const slot of other.slots)
    assert.ok(
      master.slots.some(
        (x) =>
          Math.abs(x.low - slot.low) < 0.01 &&
          Math.abs(x.high - slot.high) < 0.01,
      ),
    );
});

test("locked bays remain fixed and supply the alignment grid even when their row is shorter", () => {
  const locked = row(1250, 5, -1, { locked: true }),
    editable = row(0, 7, 1),
    s = base([...locked, ...editable]);
  alignBackToBack(s, new Set(editable.map((x) => x.id)));
  for (const car of locked)
    assert.deepEqual(
      s.shapes.find((x) => x.id === car.id),
      car,
    );
  const other = s.shapes.filter((x) => x.kind === "parking" && !x.locked);
  for (const [low, high] of intervals(other))
    if (high > 1250 && low < 14350)
      assert.ok(intervals(locked).some(([a, b]) => a === low && b === high));
  assert.ok(
    s.shapes.some((x) => x.id === editable.at(-1).id),
    "unpaired end bays outside the shared span must remain intact",
  );
});

test("rows with different depths share bay divisions while retaining their own depth and type", () => {
  const reference = row(0, 7, 1, { symbolId: "standard-6000" }),
    opposite = row(1250, 5, -1, { symbolId: "standard-5500" });
  for (const car of opposite)
    for (const p of car.points) if (p.y === -6000) p.y = -5500;
  const s = base([...reference, ...opposite]);
  alignBackToBack(s, new Set([...reference, ...opposite].map((x) => x.id)));
  const aligned = s.shapes.filter(
    (x) => x.kind === "parking" && !reference.some((r) => r.id === x.id),
  );
  assert.ok(aligned.length > 0);
  for (const car of aligned) {
    assert.equal(car.symbolId, "standard-5500");
    assert.equal(Math.round(G.geometry(car).getArea() / 2500), 5500);
    assert.ok(
      intervals(reference).some(
        ([a, b]) =>
          Math.abs(a - car.points[0].x) < 0.01 &&
          Math.abs(b - car.points[1].x) < 0.01,
      ),
    );
  }
});

test("blocked aligned slots stay empty instead of shifting off the reference grid", () => {
  const reference = row(0, 7, 1),
    opposite = row(1250, 5, -1),
    s = base([...reference, ...opposite]);
  const obstacle = shape({
    kind: "column",
    points: G.rect(9000, -3000, 500, 500),
  });
  s.shapes.push(obstacle);
  alignBackToBack(s, new Set([...reference, ...opposite].map((x) => x.id)));
  const other = s.shapes.filter(
    (x) => x.kind === "parking" && !reference.some((r) => r.id === x.id),
  );
  for (const car of other) {
    assert.ok(
      G.geometry(car).intersection(G.geometry(obstacle)).getArea() <= 1,
    );
    assert.ok(
      intervals(reference).some(
        ([a, b]) => a === car.points[0].x && b === car.points[1].x,
      ),
    );
  }
});

test("conflicting fixed rows are rejected without moving their locked bays", () => {
  const cars = [
      ...row(0, 7, 1, { locked: true }),
      ...row(1250, 5, -1, { locked: true }),
    ],
    s = base(cars),
    before = JSON.stringify(s);
  assert.throws(() => alignBackToBack(s, new Set()), {
    code: "LOCKED_ROW_ALIGNMENT",
  });
  assert.equal(JSON.stringify(s), before);
});

test("full layout aligns opposing rows while preserving road and obstacle checks", () => {
  const road = (points) =>
    shape({ kind: "road", closed: false, width: 6000, points });
  const s = scheme({
    shapes: [
      shape({ kind: "boundary", points: G.rect(0, 0, 80000, 40000) }),
      road([point(-34000, 9000), point(34000, 9000)]),
      road([point(-34000, -9000), point(28000, -9000)]),
      road([point(-34000, -9000), point(-34000, 9000)]),
    ],
  });
  const result = run(s, { operation: "layout" }),
    rows = parkingRows(result);
  let pairs = 0;
  for (let i = 0; i < rows.length; i++)
    for (let j = i + 1; j < rows.length; j++) {
      const a = rows[i],
        b = rows[j];
      if (
        Math.abs(a.rear - b.rear) > 10 ||
        (a.rear - a.front) * (b.rear - b.front) >= 0 ||
        Math.abs(a.u.x - b.u.x) + Math.abs(a.u.y - b.u.y) > 1e-5
      )
        continue;
      if (Math.min(a.high, b.high) - Math.max(a.low, b.low) < 2500) continue;
      pairs++;
      const [long, short] = a.high - a.low >= b.high - b.low ? [a, b] : [b, a];
      for (const slot of short.slots)
        assert.ok(
          long.slots.some(
            (x) =>
              Math.abs(x.low - slot.low) < 0.01 &&
              Math.abs(x.high - slot.high) < 0.01,
          ),
        );
    }
  assert.ok(pairs > 0);
  assert.deepEqual(
    check(result).filter((x) =>
      [
        "COLLISION",
        "ROAD_COLLISION",
        "ROAD_OBSTACLE",
        "OBSTACLE",
        "OUTSIDE",
      ].includes(x.code),
    ),
    [],
  );
});
