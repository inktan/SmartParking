import { test } from "node:test";
import assert from "node:assert/strict";
import * as G from "../server/geometry.js";
import { scheme, shape, point } from "../server/model.js";
import { run, check } from "../server/engine.js";
import { assertRoadNetwork, roadComponents } from "../server/routing.js";
import {
  parkingAccess,
  parkingAccessIssues,
} from "../server/parking-access.js";
import { Jobs } from "../server/jobs.js";

const rect = (kind, x, y, w, h, extra = {}) =>
  shape({ kind, points: G.rect(x, y, w, h), ...extra });
const road = (a, b) =>
  shape({ kind: "road", closed: false, width: 6000, points: [a, b] });
const base = (shapes) =>
  scheme({ shapes: [rect("boundary", 0, 0, 70000, 50000), ...shapes] });
const locked = (extra = {}) =>
  rect("parking", 0, 0, 2500, 6000, { locked: true, ...extra });

test("a connected aisle at the head of a locked bay cannot substitute for its entry aisle", () => {
  const car = locked();
  const s = base([car, road(point(-15000, 6000), point(15000, 6000))]);
  assert.equal(roadComponents(s).length, 1);
  assert.ok(
    check(s).some(
      (x) => x.code === "LOCKED_PARKING_ACCESS" && x.shapeIds.includes(car.id),
    ),
  );
  assert.throws(() => assertRoadNetwork(s), { code: "LOCKED_PARKING_ACCESS" });
});

test("a full-width existing aisle directly at the tail/entry edge is accepted", () => {
  const s = base([locked(), road(point(-15000, -6000), point(15000, -6000))]);
  assertRoadNetwork(s);
  assert.deepEqual(parkingAccessIssues(s), []);
});

test("shifted full-width entrance aisles tolerate buffer rounding but reject a genuine width shortage", () => {
  const car = locked();
  car.points = car.points.map((p) => point(p.x, p.y + 0.00365));
  const aisle = road(point(-15000, -6100.99635), point(15000, -6100.99635));
  const s = base([car, aisle]);
  const access = parkingAccess(car, s.parameters);
  assert.ok(access.maneuver.difference(G.roadSpace(s)).getArea() > 1);
  assert.deepEqual(parkingAccessIssues(s), []);
  aisle.width = 5999.8;
  assert.ok(
    parkingAccessIssues(s).some((x) => x.code === "LOCKED_PARKING_ACCESS"),
  );
});

test("locked entrance bounds use a containing temporary region even with an unrelated garage", () => {
  const car = locked();
  const aisle = road(point(-15000, -6000), point(15000, -6000));
  const temporary = rect("region", 0, 0, 70000, 50000);
  const s = scheme({
    shapes: [
      rect("boundary", 100000, 100000, 70000, 50000),
      car,
      aisle,
      temporary,
    ],
  });
  assert.deepEqual(parkingAccessIssues(s), []);
  s.shapes.push(rect("obstacle", 0, -6000, 1000, 1000));
  assert.ok(
    parkingAccessIssues(s).some((x) => x.code === "LOCKED_PARKING_ACCESS"),
  );
  s.shapes.pop();
  temporary.points = G.rect(0, 0, 70000, 8000);
  assert.ok(
    parkingAccessIssues(s).some((x) => x.code === "LOCKED_PARKING_ACCESS"),
  );
  s.shapes = s.shapes.filter((x) => x.id !== temporary.id);
  assert.ok(
    parkingAccessIssues(s).some((x) => x.code === "LOCKED_PARKING_ACCESS"),
  );
});

test("rotation and reflection preserve the template entry direction instead of using the envelope", () => {
  const transforms = [
    {
      map: (p) => point(-p.y, p.x),
      road: road(point(6000, -15000), point(6000, 15000)),
      outward: point(1, 0),
    },
    {
      map: (p) => point(p.x, -p.y),
      road: road(point(-15000, 6000), point(15000, 6000)),
      outward: point(0, 1),
    },
  ];
  for (const transform of transforms) {
    const car = locked();
    car.points = car.points.map(transform.map);
    const s = base([car, transform.road]);
    const access = parkingAccess(car, s.parameters);
    assert.ok(Math.abs(access.outward.x - transform.outward.x) < 1e-8);
    assert.ok(Math.abs(access.outward.y - transform.outward.y) < 1e-8);
    assertRoadNetwork(s);
  }
});

test("parallel bays require access along the long side, not the short head/tail edge", () => {
  const points = G.rect(0, 0, 6000, 2400);
  const car = shape({
    kind: "parking",
    locked: true,
    parkingType: "parallel",
    points: [points[3], points[0], points[1], points[2]],
  });
  const s = base([car, road(point(-15000, -4200), point(15000, -4200))]);
  assertRoadNetwork(s);
  assert.equal(
    G.line([
      parkingAccess(car, s.parameters).start,
      parkingAccess(car, s.parameters).end,
    ]).getLength(),
    6000,
  );
});

test("routing serves every locked bay in a row and new bays and columns cannot block the entries", () => {
  const cars = Array.from({ length: 12 }, (_, i) =>
    rect(
      "parking",
      -16000 + i * 2500 + Math.floor(i / 3) * 600,
      6000,
      2500,
      6000,
      { locked: true, generated: true },
    ),
  );
  const s = base(cars),
    before = JSON.stringify(s);
  const routed = run(s, { operation: "routes" });
  assert.equal(JSON.stringify(s), before);
  for (const car of cars)
    assert.deepEqual(
      routed.shapes.find((x) => x.id === car.id),
      car,
    );
  assert.ok(routed.shapes.some((x) => x.kind === "parking" && !x.locked));
  assert.deepEqual(parkingAccessIssues(routed), []);
  assertRoadNetwork(routed);
  const documented = run(routed, { operation: "document" });
  assert.deepEqual(parkingAccessIssues(documented), []);
  assertRoadNetwork(documented);
});

test("a fixed object in the entry court or an entry facing the wall rejects all route candidates", () => {
  for (const s of [
    base([locked(), rect("obstacle", 0, -5000, 1000, 1000)]),
    base([rect("parking", 0, -20000, 2500, 6000, { locked: true })]),
  ]) {
    const before = JSON.stringify(s),
      candidates = [];
    assert.throws(() => run(s, { operation: "routes" }, () => {}, candidates), {
      code: "NO_FEASIBLE_ROUTES",
    });
    assert.equal(JSON.stringify(s), before);
    assert.ok(candidates.every((x) => x.valid === false));
  }
});

test("invalid locked bay geometry reports its identity instead of guessing an entry direction", () => {
  const car = locked();
  car.points[2].x += 500;
  const s = base([car, road(point(-15000, -7000), point(15000, -7000))]);
  assert.ok(
    check(s).some(
      (x) =>
        x.code === "INVALID_PARKING_DIRECTION" && x.shapeIds.includes(car.id),
    ),
  );
  assert.throws(() => run(s, { operation: "routes" }), {
    code: "NO_FEASIBLE_ROUTES",
  });
});

test("a completed result with connected roads but no entry access cannot be applied", () => {
  let saved = false;
  const jobs = new Jobs({
    scheme() {
      return { shapes: [] };
    },
    save() {
      saved = true;
    },
  });
  const id = "b".repeat(32);
  jobs.jobs.set(id, {
    id,
    operation: "routes",
    status: "completed",
    result: base([locked(), road(point(-15000, 6000), point(15000, 6000))]),
  });
  assert.throws(() => jobs.apply(id, "editor"), {
    code: "LOCKED_PARKING_ACCESS",
  });
  assert.equal(saved, false);
});
