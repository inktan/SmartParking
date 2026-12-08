import { test } from "node:test";
import assert from "node:assert/strict";
import * as G from "../server/geometry.js";
import { scheme, shape, point } from "../server/model.js";
import { run } from "../server/engine.js";
import {
  orthogonalConnection,
  assertRoadNetwork,
  roadComponents,
} from "../server/routing.js";
import {
  addPerimeterRoads,
  extendRoadTerminals,
  orthogonalZones,
  axisDifference,
} from "../server/route-geometry.js";
import { routeCandidates } from "../server/route-candidates.js";
import { roadCenterlinePoints } from "../src/road-centerline.js";
import { localRegionScheme } from "../server/boundary-groups.js";

const boundary = () =>
  shape({ kind: "boundary", points: G.rect(0, 0, 60000, 40000) });
const road = (a, b, extra = {}) =>
  shape({
    kind: "road",
    closed: false,
    generated: true,
    role: "fishbone-branch",
    width: 6000,
    points: [point(...a), point(...b)],
    ...extra,
  });

test("a free terminal extends to the inner wall and its centreline datum meets the boundary exactly", () => {
  const aisle = road([-20000, 0], [20000, 0]);
  const s = scheme({ shapes: [boundary(), aisle] });
  extendRoadTerminals(s, G.boundary(s), []);
  assert.equal(aisle.points[0].x, -29600);
  assert.equal(aisle.points[1].x, 29600);
  assert.deepEqual(roadCenterlinePoints(aisle), [
    point(-30000, 0),
    point(30000, 0),
  ]);
  assertRoadNetwork(s);
  aisle.points[1] = point(18000, 0);
  assert.deepEqual(
    roadCenterlinePoints(aisle)[1],
    aisle.points[1],
    "editing invalidates the old datum",
  );
});

test("fixed objects, locked roads and connected ends are never extended through", () => {
  const aisle = road([-20000, 0], [20000, 0]);
  const blocker = G.polygon(G.rect(25000, 0, 2000, 10000));
  const s = scheme({ shapes: [boundary(), aisle] });
  extendRoadTerminals(s, G.boundary(s), [blocker]);
  assert.equal(aisle.points[1].x, 20000);
  assert.equal(aisle.boundaryTerminals?.end, undefined);
  const locked = road([-20000, 0], [20000, 0], { locked: true });
  const joined = road([-20000, 10000], [20000, 10000]);
  const crossing = road([20000, 5000], [20000, 15000]);
  const fixed = scheme({ shapes: [boundary(), locked, joined, crossing] });
  extendRoadTerminals(fixed, G.boundary(fixed), []);
  assert.equal(locked.points[1].x, 20000);
  assert.equal(joined.points[1].x, 20000);
  const retained = road([-20000, 0], [20000, 0]);
  const existing = scheme({ shapes: [boundary(), retained] });
  extendRoadTerminals(
    existing,
    G.boundary(existing),
    [],
    new Set([retained.id]),
  );
  assert.deepEqual(retained.points, [point(-20000, 0), point(20000, 0)]);
});

test("oblique terminal reference hits the sloping outline without pushing the full-width corridor outside", () => {
  const s = scheme({
    shapes: [
      shape({
        kind: "boundary",
        points: [
          point(-30000, -20000),
          point(30000, -20000),
          point(20000, 20000),
          point(-30000, 20000),
        ],
      }),
      road([-20000, 0], [20000, 0]),
    ],
  });
  const aisle = s.shapes[1];
  extendRoadTerminals(s, G.boundary(s), []);
  const end = roadCenterlinePoints(aisle).at(-1);
  assert.ok(Math.abs(end.x - 25000) < 0.02);
  assertRoadNetwork(s);
});

test("perimeter inset choices are validated and persist in every candidate without changing the source", () => {
  const s = scheme({ shapes: [boundary()] });
  const alternatives = [];
  const result = run(
    s,
    { operation: "routes", perimeterRoadOffset: 12000 },
    () => {},
    [],
    alternatives,
  );
  assert.equal(result.parameters.perimeterRoadOffset, 12000);
  assert.equal(s.parameters.perimeterRoadOffset, 0);
  assert.ok(
    alternatives.every(
      (choice) => choice.result.parameters.perimeterRoadOffset === 12000,
    ),
  );
  assert.throws(
    () => run(s, { operation: "routes", perimeterRoadOffset: -1 }),
    { code: "INVALID_PERIMETER_OFFSET" },
  );
});

test("regular free space chooses an orthogonal dogleg including rotated coordinate systems", () => {
  const free = G.prepared(G.polygon(G.rect(0, 0, 100000, 100000)));
  for (const angle of [0, Math.PI / 6]) {
    const points = [point(-10000, -12000), point(10000, 12000)].map((p) =>
      G.turn(p, angle),
    );
    const path = orthogonalConnection(points, angle, free);
    assert.equal(path.length, 3);
    for (const segment of G.segments(path))
      assert.ok(
        axisDifference(
          Math.atan2(segment.b.y - segment.a.y, segment.b.x - segment.a.x),
          angle,
        ) < 1e-8,
      );
  }
});

test("perimeter candidate forms a closed full-width lane and retains space for an outer parking row", () => {
  const s = scheme({ shapes: [boundary()] });
  const region = G.boundary(s);
  const free = G.buffer(
    region,
    -s.parameters.wallThickness - s.parameters.roadWidth / 2 - 1,
    2,
    2,
  );
  addPerimeterRoads(s, region, free);
  const aisle = s.shapes.find((x) => x.kind === "road");
  assert.equal(aisle.role, "boundary-loop");
  assert.deepEqual(aisle.points[0], aisle.points.at(-1));
  assert.ok(G.geometry(aisle).distance(region.getBoundary()) >= 9400 - 0.02);
  assertRoadNetwork(s);
});

const trapezoid = () =>
  shape({
    kind: "boundary",
    points: [
      point(-70000, -50000),
      point(70000, -50000),
      point(40000, 50000),
      point(-70000, 50000),
    ],
  });
test("trapezoid zones cover the garage without overlap and use two distinct orthogonal systems", () => {
  const s = scheme({ shapes: [trapezoid()] });
  const region = G.boundary(s);
  const zones = orthogonalZones(region, 0, s.parameters);
  assert.equal(zones.length, 2);
  assert.ok(zones[0].region.intersection(zones[1].region).getArea() < 1);
  assert.ok(
    Math.abs(G.union(zones.map((x) => x.region)).getArea() - region.getArea()) <
      1,
  );
  assert.ok(axisDifference(zones[0].angle, zones[1].angle) > Math.PI / 18);
  const candidates = routeCandidates(s);
  assert.ok(candidates.some((x) => x.perimeter));
  assert.ok(candidates.some((x) => x.zoned));
  assert.ok(candidates.length <= 14);
});

test("rebuilding replaces unlocked roads, retains locked roads and never mutates the input", () => {
  const old = road([-20000, -5000], [20000, -5000]);
  const locked = road([-20000, 5000], [20000, 5000], { locked: true });
  const s = scheme({ shapes: [boundary(), old, locked] });
  const before = JSON.stringify(s);
  const result = run(s, { operation: "routes", preserveRoads: false });
  assert.equal(JSON.stringify(s), before);
  assert.equal(
    result.shapes.some((x) => x.id === old.id),
    false,
  );
  assert.deepEqual(
    result.shapes.find((x) => x.id === locked.id),
    locked,
  );
  assertRoadNetwork(result);
});

test("local rebuild preserves the exterior fragments of a crossing road and all unrelated objects", () => {
  const region = shape({ kind: "region", points: G.rect(0, 0, 60000, 40000) });
  const old = road([-50000, 0], [50000, 0]);
  const other = road([80000, 0], [90000, 0]);
  const s = scheme({ shapes: [region, old, other] });
  const result = run(s, {
    operation: "local-routes",
    targetId: region.id,
    preserveRoads: false,
  });
  assert.deepEqual(
    result.shapes.find((x) => x.id === other.id),
    other,
  );
  const fragments = result.shapes.filter(
    (x) => x.id === old.id || x.id.startsWith(old.id + "-outside-"),
  );
  assert.equal(fragments.length, 2);
  assert.equal(
    fragments.reduce((n, x) => n + G.geometry(x).getLength(), 0),
    40000,
  );
  const scoped = localRegionScheme(result, region.id);
  assert.equal(roadComponents(scoped).length, 1);
  assertRoadNetwork(scoped);
});

test("a multi-garage rebuild never restores old interiors while preserving the intervening exterior", () => {
  const b1 = boundary(),
    b2 = shape({ kind: "boundary", points: G.rect(90000, 0, 60000, 40000) });
  const old = road([-50000, 0], [140000, 0]);
  const s = scheme({ shapes: [b1, b2, old] });
  const result = run(s, { operation: "routes", preserveRoads: false });
  const fragments = result.shapes.filter(
    (x) => x.id === old.id || x.id.startsWith(old.id + "-outside-"),
  );
  assert.equal(fragments.length, 3);
  assert.equal(
    fragments.reduce((n, x) => n + G.geometry(x).getLength(), 0),
    70000,
  );
  for (const fragment of fragments)
    assert.equal(
      G.geometry(fragment).intersection(G.boundary(s)).getLength(),
      0,
    );
});

test("irregular route search includes verified perimeter and mixed-system layouts with no overlap", () => {
  const s = scheme({ shapes: [trapezoid()] });
  const candidates = [],
    alternatives = [];
  const result = run(
    s,
    { operation: "routes" },
    () => {},
    candidates,
    alternatives,
  );
  assert.ok(
    candidates.some((x) => x.strategy === "多正交分区" && x.valid),
    JSON.stringify(candidates),
  );
  assert.ok(candidates.some((x) => x.strategy === "沿边内缩车道" && x.valid));
  assertRoadNetwork(result);
  assert.ok(result.shapes.some((x) => x.kind === "parking"));
});
