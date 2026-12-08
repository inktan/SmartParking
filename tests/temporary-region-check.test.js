import { test } from "node:test";
import assert from "node:assert/strict";
import * as G from "../server/geometry.js";
import { scheme, shape, point } from "../server/model.js";
import { check } from "../server/engine.js";

const rect = (kind, x, y, w, h, extra = {}) =>
  shape({ kind, points: G.rect(x, y, w, h), ...extra });
const base = (...shapes) =>
  scheme({
    shapes: [rect("boundary", -30000, -30000, 10000, 10000), ...shapes],
  });
const outsideIds = (s) =>
  check(s)
    .filter((issue) => issue.code === "OUTSIDE")
    .flatMap((issue) => issue.shapeIds);

test("temporary regions cover manual, locked and generated bays, including boundary contact", () => {
  const cars = [
    rect("parking", 0, 0, 2500, 6000),
    rect("parking", 3000, 0, 2500, 6000, { locked: true }),
    rect("parking", 6000, 0, 2500, 6000, { generated: true }),
  ];
  const regions = cars.map((car) =>
    shape({ kind: "region", points: car.points }),
  );
  assert.deepEqual(outsideIds(base(...cars, ...regions)), []);
});

test("partial overlap, region holes, open regions and unrelated polygons do not exempt bays", () => {
  const car = rect("parking", 0, 0, 2500, 6000);
  const regions = [
    rect("region", 0, 0, 2000, 6000),
    rect("region", -1000, -1000, 5000, 8000, {
      holes: [G.rect(500, 500, 1000, 1000)],
    }),
    rect("region", -1000, -1000, 5000, 8000, { closed: false }),
    rect("text", -1000, -1000, 5000, 8000),
  ];
  for (const region of regions)
    assert.deepEqual(outsideIds(base(car, region)), [car.id]);
});

test("ordinary boundary checks still work with and without temporary regions", () => {
  const inside = rect("parking", -29000, -29000, 2500, 6000);
  const outside = rect("parking", 0, 0, 2500, 6000);
  assert.deepEqual(outsideIds(base(inside, outside)), [outside.id]);
  assert.deepEqual(
    outsideIds(base(inside, outside, rect("region", 10000, 10000, 5000, 8000))),
    [outside.id],
  );
  assert.deepEqual(outsideIds(scheme({ shapes: [outside] })), []);
});

test("a temporary region exempts road outside warnings while preserving collisions", () => {
  const car = rect("parking", 0, 0, 2500, 6000);
  const other = rect("parking", 1000, 0, 2500, 6000);
  const obstacle = rect("obstacle", 0, 0, 500, 500);
  const road = shape({
    kind: "road",
    closed: false,
    width: 6000,
    points: [point(-5000, 0), point(10000, 0)],
  });
  const issues = check(
    base(car, other, obstacle, road, rect("region", 0, 0, 30000, 30000)),
  );
  const codes = new Set(issues.map((issue) => issue.code));
  assert.ok(!codes.has("OUTSIDE"));
  assert.ok(!codes.has("ROAD_OUTSIDE"));
  for (const code of [
    "COLLISION",
    "OBSTACLE",
    "ROAD_COLLISION",
    "ROAD_OBSTACLE",
  ])
    assert.ok(codes.has(code), code);
});

test("new generated roads need their full width inside a closed calculation region, including holes", () => {
  const road = shape({
    kind: "road",
    closed: false,
    width: 6000,
    generated: true,
    points: [point(-5000, 0), point(5000, 0)],
  });
  const warned = (region) =>
    check(base(road, region)).some(
      (issue) =>
        issue.code === "ROAD_OUTSIDE" && issue.shapeIds.includes(road.id),
    );
  assert.equal(warned(rect("region", 0, 0, 10000, 6000)), false);
  assert.equal(warned(rect("region", 0, 0, 10000, 5999)), true);
  assert.equal(
    warned(rect("region", 0, 0, 20000, 12000, { closed: false })),
    true,
  );
  assert.equal(
    warned(
      rect("region", 0, 0, 20000, 12000, {
        holes: [G.rect(0, 0, 1000, 1000)],
      }),
    ),
    true,
  );
  assert.equal(warned(rect("region", 30000, 0, 20000, 12000)), true);
});
