import { test } from "node:test";
import assert from "node:assert/strict";
import * as G from "../server/geometry.js";
import { scheme, shape, point } from "../server/model.js";
import { check } from "../server/engine.js";
import { assertRoadNetwork } from "../server/routing.js";

const rect = (kind, x, y, w, h, extra = {}) =>
  shape({ kind, points: G.rect(x, y, w, h), ...extra });
function example(intrusion = 0) {
  const y = -67027.68634999727;
  const road = shape({
    kind: "road",
    closed: false,
    width: 6000,
    points: [point(102943.45, y), point(120943.45, y)],
  });
  const car = rect("parking", 113593.45, y - 6000 + intrusion, 2500, 6000);
  return {
    road,
    car,
    s: scheme({
      shapes: [rect("boundary", 115000, -67000, 50000, 50000), road, car],
    }),
  };
}

test("a long touching edge is not a collision after buffer precision rounding", () => {
  const { road, car, s } = example();
  const a = G.footprint(road, s.parameters),
    b = G.geometry(car);
  assert.ok(a.intersection(b).getArea() > 1);
  assert.equal(G.collides(a, b), false);
  assert.equal(G.collides(b, a), false);
  assert.ok(
    !check(s).some((x) => ["ROAD_OBSTACLE", "ROAD_COLLISION"].includes(x.code)),
  );
  assertRoadNetwork(s);
});

test("real penetration remains an error and is reported once with both objects", () => {
  for (const depth of [0.1, 1, 100]) {
    const { road, car, s } = example(depth);
    const issues = check(s);
    const collisions = issues.filter((x) => x.code === "ROAD_COLLISION");
    assert.equal(collisions.length, 1);
    assert.deepEqual(collisions[0].shapeIds, [car.id, road.id]);
    assert.ok(!issues.some((x) => x.code === "ROAD_OBSTACLE"));
    assert.throws(() => assertRoadNetwork(s), { code: "INVALID_ROAD_NETWORK" });
  }
});

test("touching columns and bays avoid precision slivers while actual overlaps remain", () => {
  const { road, car, s } = example();
  const column = { ...car, id: "column", kind: "column" };
  s.shapes = s.shapes.filter((x) => x.id !== car.id);
  s.shapes.push(column);
  assert.ok(!check(s).some((x) => x.code === "ROAD_OBSTACLE"));
  column.points = column.points.map((p) => ({ x: p.x, y: p.y + 1 }));
  assert.ok(
    check(s).some(
      (x) => x.code === "ROAD_OBSTACLE" && x.shapeIds.includes(road.id),
    ),
  );
  const a = G.polygon(G.rect(0, 0, 2500, 6000));
  assert.equal(
    G.collides(a, G.polygon(G.rect(2500 - 0.004, 0, 2500, 6000))),
    false,
  );
  assert.equal(G.collides(a, G.polygon(G.rect(2499, 0, 2500, 6000))), true);
});
