import { test } from "node:test";
import assert from "node:assert/strict";
import * as G from "../server/geometry.js";
import { scheme, shape, point } from "../server/model.js";
import { run } from "../server/engine.js";
import { assertRoadNetwork, roadComponents } from "../server/routing.js";
import {
  localRegionScheme,
  localJobScheme,
} from "../server/boundary-groups.js";
import { routeCandidates } from "../server/route-candidates.js";

const rect = (kind, x, y, w, h) => shape({ kind, points: G.rect(x, y, w, h) });
const road = (points, extra = {}) =>
  shape({
    kind: "road",
    closed: false,
    width: 6000,
    points: points.map(([x, y]) => point(x, y)),
    ...extra,
  });

test("global routing retains previous generated roads and connects new aisles at full width", () => {
  const existing = road(
    [
      [-20000, -10000],
      [-20000, 10000],
    ],
    { generated: true, width: 7000 },
  );
  const s = scheme({
    shapes: [rect("boundary", 0, 0, 60000, 40000), existing],
  });
  const before = JSON.stringify(s);
  const result = run(s, { operation: "routes" });
  assert.equal(JSON.stringify(s), before);
  assert.deepEqual(
    result.shapes.find((x) => x.id === existing.id),
    existing,
  );
  assert.ok(result.shapes.filter((x) => x.kind === "road").length > 1);
  assert.equal(roadComponents(result).length, 1);
  assertRoadNetwork(result);
});

test("local routing connects crossing generated roads without changing their full geometry", () => {
  const region = rect("region", 0, 0, 60000, 40000);
  const existing = road(
    [
      [-45000, 0],
      [45000, 0],
    ],
    { generated: true },
  );
  const outside = rect("parking", 90000, 90000, 2500, 6000);
  const s = scheme({ shapes: [region, existing, outside] });
  const result = run(s, { operation: "local-routes", targetId: region.id });
  assert.deepEqual(
    result.shapes.find((x) => x.id === existing.id),
    existing,
  );
  assert.deepEqual(
    result.shapes.find((x) => x.id === outside.id),
    outside,
  );
  const scoped = localRegionScheme(result, region.id);
  assert.equal(roadComponents(scoped).length, 1);
  assertRoadNetwork(scoped);
  assertRoadNetwork(localJobScheme({ result, targetId: region.id }, s));
  const added = result.shapes.find(
    (x) => x.kind === "road" && x.id !== existing.id,
  );
  added.points[0] = point(90000, 90000);
  assert.throws(
    () => assertRoadNetwork(localJobScheme({ result, targetId: region.id }, s)),
    { code: "INVALID_ROAD_NETWORK" },
  );
});

test("existing road direction and position guide bounded candidate planning", () => {
  const existing = road(
    [
      [-10000, -5000],
      [10000, 5000],
    ],
    { generated: true },
  );
  const s = scheme({
    shapes: [rect("boundary", 0, 0, 60000, 40000), existing],
  });
  const choices = routeCandidates(s);
  assert.equal(choices.length, 12);
  assert.ok(choices.some((x) => x.strategy === "既有车道方向"));
  assert.ok(choices.every((x) => x.anchor));
});
