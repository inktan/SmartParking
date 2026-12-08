import { test } from "node:test";
import assert from "node:assert/strict";
import * as G from "../server/geometry.js";
import { scheme, shape, point } from "../server/model.js";
import { run } from "../server/engine.js";
import { groupScheme } from "../server/boundary-groups.js";
import {
  connectRoads,
  assertRoadNetwork,
  roadComponents,
} from "../server/routing.js";

const rect = (kind, x, y, w, h) => shape({ kind, points: G.rect(x, y, w, h) });
const road = (x, extra = {}) =>
  shape({
    kind: "road",
    closed: false,
    width: 6000,
    points: [point(x, -5000), point(x, 5000)],
    ...extra,
  });

test("nine staggered towers no longer reject routing before geometric search", () => {
  const towers = [];
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      towers.push(
        rect("tower", (i - 1) * 23000, (j - 1) * 25000 + i * 1400, 10000, 6000),
      );
  const existing = shape({
    kind: "road",
    closed: false,
    width: 6000,
    points: [point(-60000, -13000), point(60000, -13000)],
  });
  const s = scheme({
    shapes: [rect("boundary", 0, 0, 90000, 90000), ...towers, existing],
  });
  const before = JSON.stringify(s),
    candidates = [];
  const result = run(s, { operation: "routes" }, () => {}, candidates);
  assert.equal(JSON.stringify(s), before);
  assert.ok(candidates.some((x) => x.valid));
  assert.ok(result.shapes.filter((x) => x.kind === "parking").length > 100);
  for (const tower of towers)
    assert.deepEqual(
      result.shapes.find((x) => x.id === tower.id),
      tower,
    );
  assert.deepEqual(
    result.shapes.find((x) => x.id === existing.id),
    existing,
  );
  const scoped = groupScheme(result, 1);
  assertRoadNetwork(scoped);
  assert.equal(roadComponents(scoped).length, 1);
  for (const tower of towers)
    for (const car of scoped.shapes.filter((x) => x.kind === "parking"))
      assert.equal(G.collides(G.geometry(tower), G.geometry(car)), false);
});

test("A* turns around an expanded tower where a direct connection is blocked", () => {
  const tower = rect("tower", 0, 0, 10000, 30000);
  const s = scheme({
    shapes: [
      rect("boundary", 0, 0, 60000, 50000),
      tower,
      road(-15000),
      road(15000),
    ],
  });
  const originals = structuredClone(s.shapes);
  const p = s.parameters;
  const free = G.buffer(
    G.boundary(s),
    -p.wallThickness - p.roadWidth / 2 - 1,
    2,
    2,
  ).difference(
    G.buffer(G.geometry(tower), p.roadWidth / 2 + p.clearance + 1, 2, 2),
  );
  assert.equal(roadComponents(s).length, 2);
  connectRoads(s, free);
  assert.equal(roadComponents(s).length, 1);
  assert.ok(
    s.shapes.some(
      (x) => x.kind === "road" && x.generated && x.points.length >= 4,
    ),
  );
  assertRoadNetwork(s);
  for (const object of originals)
    assert.deepEqual(
      s.shapes.find((x) => x.id === object.id),
      object,
    );
});

test("a tower barrier that completely separates required roads remains infeasible", () => {
  const s = scheme({
    shapes: [
      rect("boundary", 0, 0, 60000, 50000),
      rect("tower", 0, 0, 10000, 50000),
      road(-15000, { locked: true }),
      road(15000, { locked: true }),
    ],
  });
  const before = JSON.stringify(s);
  assert.throws(() => run(s, { operation: "routes" }), {
    code: "NO_FEASIBLE_ROUTES",
  });
  assert.equal(JSON.stringify(s), before);
});
