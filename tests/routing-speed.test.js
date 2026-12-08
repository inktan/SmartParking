import { test } from "node:test";
import assert from "node:assert/strict";
import * as G from "../server/geometry.js";
import { scheme, shape, point } from "../server/model.js";
import { connectRoads, assertRoadNetwork } from "../server/routing.js";
import {
  startMonitor,
  monitorSnapshot,
} from "../server/calculation-monitor.js";

test("indexed line containment matches exact topology for holes, concavity, boundary touches and doglegs", () => {
  const regions = [
    G.polygon(G.rect(0, 0, 100, 100), [G.rect(0, 0, 20, 30)]),
    G.polygon([
      point(0, 0),
      point(100, 0),
      point(100, 30),
      point(30, 30),
      point(30, 100),
      point(0, 100),
    ]),
    G.union([
      G.polygon(G.rect(-60, 0, 50, 100)),
      G.polygon(G.rect(60, 0, 50, 100)),
    ]),
  ];
  let state = 129837;
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
  for (const region of regions) {
    const prepared = G.prepared(region);
    const paths = [
      [point(-50, -50), point(50, -50)],
      [point(-50, 0), point(50, 0)],
      [point(0, 0), point(100, 0), point(100, 30)],
      [point(-10, -15), point(10, -15)],
      [point(0, 30), point(30, 30), point(30, 100)],
    ];
    for (let i = 0; i < 500; i++) {
      const a = point(
          Math.floor(random() * 240) - 120,
          Math.floor(random() * 180) - 60,
        ),
        b = point(
          Math.floor(random() * 240) - 120,
          Math.floor(random() * 180) - 60,
        );
      paths.push(i % 2 ? [a, point(a.x, b.y), b] : [a, b]);
    }
    for (const points of paths) {
      const line = G.line(points);
      assert.equal(
        prepared.covers(line),
        region.covers(line),
        JSON.stringify(points),
      );
    }
  }
});

test("A* only checks needed visibility pairs instead of eagerly compiling the complete graph", () => {
  const rect = (kind, x, y, w, h) =>
    shape({ kind, points: G.rect(x, y, w, h) });
  const road = (x) =>
    shape({
      kind: "road",
      closed: false,
      width: 6000,
      points: [point(x, -5000), point(x, 5000)],
    });
  const obstacles = [rect("tower", 0, 0, 10000, 30000)];
  for (const x of [-22000, 22000])
    for (const y of [-22000, 22000])
      obstacles.push(rect("tower", x, y, 1000, 1000));
  const s = scheme({
    shapes: [
      rect("boundary", 0, 0, 60000, 60000),
      ...obstacles,
      road(-15000),
      road(15000),
    ],
  });
  const p = s.parameters;
  const free = G.buffer(
    G.boundary(s),
    -p.wallThickness - p.roadWidth / 2 - 1,
    2,
    2,
  ).difference(
    G.buffer(
      G.union(obstacles.map(G.geometry)),
      p.roadWidth / 2 + p.clearance + 1,
      2,
      2,
    ),
  );
  startMonitor(() => {});
  connectRoads(s, free);
  assertRoadNetwork(s);
  const m = monitorSnapshot();
  assert.ok(m.counters.routingExpandedNodes > 0);
  assert.ok(
    m.counters.routingPairsTested < m.gauges.routingPairs,
    `${m.counters.routingPairsTested} of ${m.gauges.routingPairs} pairs`,
  );
});
