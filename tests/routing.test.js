import { test } from "node:test";
import assert from "node:assert/strict";
import * as G from "../server/geometry.js";
import { run, check } from "../server/engine.js";
import { scheme, shape, point } from "../server/model.js";
import { assertRoadNetwork, roadComponents } from "../server/routing.js";
import { Jobs } from "../server/jobs.js";

const rect = (kind, x, y, w, h, extra = {}) =>
  shape({ kind, points: G.rect(x, y, w, h), ...extra });
const road = (points, extra = {}) =>
  shape({ kind: "road", closed: false, width: 6000, points, ...extra });
const errors = new Set([
  "DISCONNECTED",
  "ROAD_OUTSIDE",
  "ROAD_OBSTACLE",
  "ROAD_COLLISION",
  "COLLISION",
  "OBSTACLE",
  "OUTSIDE",
]);

test("automatic routes avoid locked parking with the entire road width and preserve fixed geometry", () => {
  const locked = rect("parking", 0, 0, 2500, 6000, {
    locked: true,
    generated: true,
    label: "保留",
  });
  const s = scheme({ shapes: [rect("boundary", 0, 0, 60000, 40000), locked] });
  const before = JSON.stringify(s),
    candidates = [];
  const result = run(s, { operation: "routes" }, () => {}, candidates);
  assert.equal(JSON.stringify(s), before);
  assert.deepEqual(
    result.shapes.find((x) => x.id === locked.id),
    locked,
  );
  assert.equal(candidates.length, 6);
  assert.equal(roadComponents(result).length, 1);
  assert.ok(result.shapes.filter((x) => x.kind === "parking").length > 1);
  assert.ok(
    G.roadSpace(result).intersection(G.geometry(locked)).getArea() <= 1,
  );
  assert.deepEqual(
    check(result).filter((x) => errors.has(x.code)),
    [],
  );
});

test("trapezoid aisles and routes split by an obstacle are joined inside the garage", () => {
  const s = scheme({
    shapes: [
      shape({
        kind: "boundary",
        points: [
          point(-30000, -20000),
          point(20000, -20000),
          point(30000, 20000),
          point(-25000, 18000),
        ],
      }),
      rect("obstacle", 0, 0, 8000, 16000),
    ],
  });
  const result = run(s, { operation: "routes" });
  assertRoadNetwork(result);
  assert.equal(roadComponents(result).length, 1);
  assert.deepEqual(
    check(result).filter((x) => errors.has(x.code)),
    [],
  );
});

test("a fixed barrier separating two retained roads rejects every candidate and preserves input", () => {
  const s = scheme({
    shapes: [
      rect("boundary", 0, 0, 60000, 40000),
      rect("parking", 0, 0, 6000, 40000, { locked: true }),
      road([point(-20000, -10000), point(-20000, 10000)], { locked: true }),
      road([point(20000, -10000), point(20000, 10000)], { locked: true }),
    ],
  });
  const before = JSON.stringify(s),
    candidates = [];
  assert.throws(() => run(s, { operation: "routes" }, () => {}, candidates), {
    code: "NO_FEASIBLE_ROUTES",
  });
  assert.equal(candidates.length, 6);
  assert.ok(candidates.every((x) => x.valid === false));
  assert.equal(JSON.stringify(s), before);
});

test("road collision checks report locked bays without self-collision issues", () => {
  const car = rect("parking", 0, 0, 2500, 6000, { locked: true });
  const s = scheme({
    shapes: [
      rect("boundary", 0, 0, 60000, 40000),
      car,
      road([point(-20000, 0), point(20000, 0)]),
    ],
  });
  const issues = check(s);
  assert.ok(
    issues.some(
      (x) => x.code === "ROAD_COLLISION" && x.shapeIds.includes(car.id),
    ),
  );
  assert.ok(!issues.some((x) => x.code === "OBSTACLE"));
  assert.throws(() => run(s, { operation: "layout" }), {
    code: "INVALID_ROAD_NETWORK",
  });
});

test("connections outside the boundary cannot make internal aisles connected", () => {
  const s = scheme({
    shapes: [
      rect("boundary", 0, 0, 60000, 40000),
      road([
        point(-20000, 0),
        point(-40000, 0),
        point(-40000, 10000),
        point(20000, 10000),
      ]),
    ],
  });
  assert.equal(roadComponents(s).length, 2);
  assert.ok(check(s).some((x) => x.code === "DISCONNECTED"));
  assert.throws(() => assertRoadNetwork(s), { code: "INVALID_ROAD_NETWORK" });
});

test("local routing must preserve fixed roads and connect to the remaining network", () => {
  const target = rect("region", 10000, 0, 40000, 40000);
  const retained = road([point(-20000, 0), point(15000, 0)], { locked: true });
  const s = scheme({
    shapes: [
      rect("boundary", 0, 0, 80000, 50000),
      target,
      retained,
      rect("parking", 10000, 10000, 2500, 6000, { locked: true }),
    ],
  });
  const result = run(s, { operation: "local-routes", targetId: target.id });
  assert.deepEqual(
    result.shapes.find((x) => x.id === retained.id),
    retained,
  );
  assertRoadNetwork(result);
});

test("a passage narrower than the road width cannot connect retained aisles", () => {
  const s = scheme({
    shapes: [
      rect("boundary", 0, 0, 60000, 40000),
      rect("obstacle", 0, 11000, 6000, 18000),
      rect("obstacle", 0, -11000, 6000, 18000),
      road([point(-20000, -10000), point(-20000, 10000)], { locked: true }),
      road([point(20000, -10000), point(20000, 10000)], { locked: true }),
    ],
  });
  assert.throws(() => run(s, { operation: "routes" }), {
    code: "NO_FEASIBLE_ROUTES",
  });
});

test("applying an invalid completed route cannot save the result", () => {
  let saved = false;
  const jobs = new Jobs({
    scheme() {
      return { shapes: [] };
    },
    save() {
      saved = true;
    },
  });
  const id = "a".repeat(32);
  const result = scheme({
    shapes: [
      rect("boundary", 0, 0, 60000, 40000),
      // The centreline misses the bay; the full road footprint still overlaps it.
      rect("parking", 0, 4000, 2500, 6000, { locked: true }),
      road([point(-20000, 0), point(20000, 0)]),
    ],
  });
  jobs.jobs.set(id, { id, status: "completed", operation: "routes", result });
  assert.throws(() => jobs.apply(id, "editor"), {
    code: "INVALID_ROAD_NETWORK",
  });
  assert.equal(saved, false);
  assert.equal(jobs.get(id).status, "completed");
});
