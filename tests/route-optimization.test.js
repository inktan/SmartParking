import { test } from "node:test";
import assert from "node:assert/strict";
import * as G from "../server/geometry.js";
import { run, check } from "../server/engine.js";
import { scheme, shape, point } from "../server/model.js";
import { routeCandidates } from "../server/route-candidates.js";
import { assertRoadNetwork } from "../server/routing.js";
import { localRegionScheme } from "../server/boundary-groups.js";
import { statistics } from "../server/statistics.js";

test("acute road joins retain road width without inventing miter spikes beyond the garage", () => {
  const road = shape({
    kind: "road",
    width: 6000,
    closed: false,
    points: [point(-20000, 13000), point(-26000, 16000), point(-25000, -15000)],
  });
  const s = scheme({
    shapes: [
      shape({ kind: "boundary", points: G.rect(0, 0, 60000, 40000) }),
      road,
    ],
  });
  const inside = G.buffer(G.boundary(s), -s.parameters.wallThickness);
  assert.ok(
    G.buffer(G.geometry(road), 3000, 2, 2).difference(inside).getArea() > 1,
  );
  assert.ok(G.footprint(road, s.parameters).difference(inside).getArea() <= 1);
  assert.ok(G.roadSpace(s).difference(inside).getArea() <= 1);
  assertRoadNetwork(s);
});

test("candidate planning retains baseline directions and adds geometry-guided orientations within a bounded search", () => {
  const s = scheme({
    shapes: [shape({ kind: "boundary", points: G.rect(0, 0, 60000, 40000) })],
  });
  assert.equal(routeCandidates(s).length, 6);
  s.shapes.push(
    shape({
      kind: "parking",
      locked: true,
      points: G.rect(0, 0, 2500, 6000, Math.PI / 6),
    }),
  );
  const choices = routeCandidates(s);
  assert.equal(choices.length, 12);
  assert.ok(choices.slice(0, 6).every((x) => x.anchor === null));
  assert.ok(
    choices
      .slice(6)
      .some(
        (x) =>
          Math.abs(x.angle - Math.PI / 6) < 1e-8 &&
          x.strategy === "锁定车位方向",
      ),
  );
});

test("a large angled local region with twelve fixed bays produces a verified layout instead of rejecting all candidates", () => {
  const region = shape({
    kind: "region",
    points: [
      point(-31900, 37500),
      point(84700, 41800),
      point(78300, -26500),
      point(-16600, -47300),
      point(-75500, -6400),
    ],
  });
  const cars = Array.from({ length: 12 }, (_, i) => {
    const right = 26100 - i * 2500 - Math.floor((i + 1) / 3) * 600;
    return shape({
      kind: "parking",
      locked: true,
      generated: true,
      points: [
        point(right, 9900),
        point(right - 2500, 9900),
        point(right - 2500, 15900),
        point(right, 15900),
      ],
    });
  });
  const s = scheme({ shapes: [region, ...cars] }),
    before = JSON.stringify(s),
    candidates = [];
  const result = run(
    s,
    { operation: "local-routes", targetId: region.id },
    () => {},
    candidates,
  );
  const scoped = localRegionScheme(result, region.id);
  assert.equal(JSON.stringify(s), before);
  assert.equal(
    result.shapes.some((x) => x.kind === "boundary"),
    false,
  );
  for (const car of cars)
    assert.deepEqual(
      result.shapes.find((x) => x.id === car.id),
      car,
    );
  assertRoadNetwork(scoped);
  assert.deepEqual(
    check(scoped).filter((x) => x.code !== "DEAD_END"),
    [],
  );
  assert.ok(statistics(scoped).physicalCount >= 250);
  assert.equal(candidates.length, 14);
  assert.equal(
    statistics(scoped).weightedCount,
    Math.max(...candidates.filter((x) => x.valid).map((x) => x.weightedCount)),
  );
  assert.ok(candidates.slice(0, 6).some((x) => x.valid));
});
