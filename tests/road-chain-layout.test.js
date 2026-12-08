import { test } from "node:test";
import assert from "node:assert/strict";
import * as G from "../server/geometry.js";
import { scheme, shape, point } from "../server/model.js";
import { layout } from "../server/layout.js";
import { check } from "../server/engine.js";
import {
  roadChains,
  rectanglesOverlap,
  parkingStationPlan,
} from "../server/road-chain-layout.js";

test("division-based station counts agree with enumeration across column gaps and negative row datums", () => {
  for (const gap of [0, 600, 5000])
    for (const allowMini of [true, false]) {
      const p = {
        bayWidth: 2500,
        miniWidth: 2300,
        columnSize: gap,
        clearance: 0,
        baysPerColumn: 3,
        allowMini,
      };
      const pitch = 3 * 2500 + gap,
        minWidth = allowMini ? 2300 : 2500;
      for (let low = -19000; low < 19000; low += 731) {
        const high = low + 15371,
          expected = [];
        for (let module = -10; module <= 10; module++)
          for (let slot = 0; slot < 3; slot++) {
            const station = module * pitch + gap + slot * 2500;
            if (station >= low - 0.01 && station + minWidth <= high + 0.01)
              expected.push(station);
          }
        const plan = parkingStationPlan(low, high, p),
          actual = [];
        for (
          let i = 0, x = plan.first;
          i < plan.count;
          i++, x += 2500 + ((plan.slot + i) % 3 === 0 ? gap : 0)
        )
          actual.push(x);
        assert.deepEqual(actual, expected);
      }
    }
});

test("a terminal slot too short for a standard bay accepts a mini bay when enabled", () => {
  for (const allowMini of [true, false]) {
    const s = scheme({
      parameters: { allowMini, allowParallel: false },
      shapes: [
        shape({ kind: "boundary", points: G.rect(4000, 0, 30000, 24000) }),
        road(point(0, 0), point(8000, 0)),
      ],
    });
    layout(s);
    const cars = s.shapes.filter((x) => x.kind === "parking");
    assert.equal(cars.filter((x) => x.parkingType === "standard").length, 4);
    assert.equal(
      cars.filter((x) => x.parkingType === "mini").length,
      allowMini ? 2 : 0,
    );
    assert.deepEqual(
      check(s).filter((x) => errors.has(x.code)),
      [],
    );
  }
});

const road = (a, b) =>
  shape({ kind: "road", closed: false, width: 6000, points: [a, b] });
const errors = new Set([
  "ROAD_OUTSIDE",
  "ROAD_OBSTACLE",
  "ROAD_COLLISION",
  "COLLISION",
  "OBSTACLE",
  "OUTSIDE",
  "DISCONNECTED",
]);

for (const angle of [0, Math.PI / 2, Math.PI / 6])
  test(`road sides share stations and mirror their bays at angle ${angle}`, () => {
    const turn = (p) => G.turn(p, angle);
    const r = road(turn(point(-30000, 0)), turn(point(30000, 0)));
    const s = scheme({
      parameters: { allowParallel: false },
      shapes: [
        shape({
          kind: "boundary",
          points: G.rect(0, 0, 80000, 24000).map(turn),
        }),
        r,
      ],
    });
    layout(s);
    const cars = s.shapes.filter((x) => x.kind === "parking");
    assert.ok(cars.length >= 36);
    assert.ok(
      cars.every((x) => x.role === "road-chain" && x.parkingRoadId === r.id),
    );
    const stations = (side) =>
      cars
        .filter((x) => x.parkingSide === side)
        .map((x) => x.parkingStation)
        .sort((a, b) => a - b);
    assert.deepEqual(stations(1), stations(-1));
    for (const a of cars.filter((x) => x.parkingSide === 1)) {
      const b = cars.find(
        (x) => x.parkingSide === -1 && x.parkingStation === a.parkingStation,
      );
      const left = a.points.map((p) => G.turn(p, -angle));
      const right = b.points.map((p) => G.turn(p, -angle));
      for (let i = 0; i < 4; i++) {
        assert.ok(Math.abs(left[i].x - right[i].x) < 0.01);
        assert.ok(Math.abs(left[i].y + right[i].y) < 0.01);
      }
    }
    assert.deepEqual(
      check(s).filter((x) => errors.has(x.code)),
      [],
    );
    const before = cars.map((x) => JSON.stringify(x.points)).sort();
    layout(s);
    assert.deepEqual(
      s.shapes
        .filter((x) => x.kind === "parking")
        .map((x) => JSON.stringify(x.points))
        .sort(),
      before,
    );
  });

test("road chains merge overlapping segments, avoid holes and keep the other side on its grid", () => {
  const boundary = shape({
    kind: "boundary",
    points: G.rect(0, 0, 80000, 24000),
    holes: [G.rect(0, 7000, 7000, 4000)],
  });
  const s = scheme({
    parameters: { allowParallel: false },
    shapes: [
      boundary,
      road(point(-30000, 0), point(10000, 0)),
      road(point(0, 0), point(30000, 0)),
    ],
  });
  assert.equal(roadChains(s)[0].chains.length, 1);
  layout(s);
  const cars = s.shapes.filter((x) => x.kind === "parking");
  assert.ok(cars.length > 20);
  for (const car of cars)
    assert.ok(G.geometry(boundary).covers(G.geometry(car)));
  assert.equal(
    new Set(cars.map((x) => `${x.parkingSide}:${x.parkingStation}`)).size,
    cars.length,
  );
  assert.ok(
    cars.filter((x) => x.parkingSide === 1).length <
      cars.filter((x) => x.parkingSide === -1).length,
  );
  assert.deepEqual(
    check(s).filter((x) => errors.has(x.code)),
    [],
  );
});

test("rectangle SAT agrees with exact collision checks for separated, touching and penetrating rotated bays", () => {
  const a = G.rect(0, 0, 2500, 6000, 0.4);
  for (const angle of [0, 0.4, 1.2])
    for (const x of [0, 500, 2500, 7000, -7000]) {
      const b = G.rect(x, 0, 2500, 6000, angle);
      assert.equal(
        rectanglesOverlap(a, b),
        G.collides(G.polygon(a), G.polygon(b)),
      );
    }
});

test("R-tree searches filter distant boxes and allow removing only the changed bays", () => {
  const index = new G.SpatialIndex();
  const geometries = [];
  for (let y = 0; y < 32; y++)
    for (let x = 0; x < 32; x++) {
      const g = G.polygon(G.rect(x * 10000, y * 10000, 2500, 6000));
      geometries.push(g);
      index.add(g);
    }
  const query = G.polygon(G.rect(100000, 100000, 100, 100));
  assert.deepEqual(index.query(query), [geometries[330]]);
  index.remove(geometries[330]);
  assert.deepEqual(index.query(query), []);
  assert.deepEqual(index.query(geometries[0]), [geometries[0]]);
});

test("prepared coverage retains exact concavity and enclosed-hole checks", () => {
  const polygon = G.polygon(G.rect(0, 0, 40000, 40000), [
    G.rect(0, 0, 4000, 6000),
  ]);
  const prepared = G.prepared(polygon);
  for (let x = -22000; x <= 22000; x += 2000)
    for (let y = -16000; y <= 16000; y += 4000) {
      const box = G.polygon(G.rect(x, y, 5000, 7000));
      assert.equal(prepared.covers(box), polygon.covers(box));
    }
  const line = G.line([point(-15000, 0), point(15000, 0)]);
  assert.equal(prepared.covers(line), false);
  const box = G.polygon(G.rect(0, 0, 10000, 12000));
  assert.equal(prepared.covers(box), false);
});
