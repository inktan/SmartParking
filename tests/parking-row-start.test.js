import { test } from "node:test";
import assert from "node:assert/strict";
import { scheme, shape, point } from "../server/model.js";
import { layout } from "../server/layout.js";
import { parkingRows } from "../server/parking-row-alignment.js";
import { check } from "../server/engine.js";

const example = (transform = (p) => p) => {
  const road = (points) =>
    shape({
      kind: "road",
      closed: false,
      width: 6000,
      points: points.map(([x, y]) => transform(point(x, y))),
    });
  return scheme({
    parameters: { drawingColumns: false, allowParallel: false },
    shapes: [
      shape({
        kind: "boundary",
        points: [
          [-30000, -15000],
          [20000, -15000],
          [32000, 15000],
          [-30000, 15000],
        ].map(([x, y]) => transform(point(x, y))),
      }),
      road([
        [-24000, -9000],
        [19000, -9000],
      ]),
      road([
        [-24000, 9000],
        [27000, 9000],
      ]),
      road([
        [-24000, -9000],
        [-24000, 9000],
      ]),
    ],
  });
};

for (const [name, transform, untransform] of [
  ["left side", (p) => p, (p) => p],
  ["right side", (p) => point(-p.x, p.y), (p) => point(-p.x, p.y)],
  ["rotated", (p) => point(-p.y, p.x), (p) => point(p.y, -p.x)],
])
  test(`back-to-back rows start at the adjoining road on the ${name} and retain 31 bays`, () => {
    const s = example(transform);
    const original = structuredClone(s.shapes);
    layout(s);
    const cars = s.shapes.filter((x) => x.kind === "parking");
    assert.equal(cars.length, 31);
    for (const object of original)
      assert.deepEqual(
        s.shapes.find((x) => x.id === object.id),
        object,
      );
    const rows = parkingRows({
      ...s,
      shapes: cars.map((car) => ({
        ...car,
        points: car.points.map(untransform),
      })),
    });
    assert.equal(rows.length, 2);
    for (const row of rows) assert.ok(Math.abs(row.low + 20400) < 0.1);
    const [a, b] = rows.sort((a, b) => b.slots.length - a.slots.length);
    for (const slot of b.slots)
      assert.ok(
        a.slots.some(
          (other) =>
            Math.abs(other.low - slot.low) < 0.1 &&
            Math.abs(other.high - slot.high) < 0.1,
        ),
      );
    assert.ok(
      !check(s).some((x) =>
        [
          "ROAD_COLLISION",
          "ROAD_OBSTACLE",
          "COLLISION",
          "OBSTACLE",
          "OUTSIDE",
          "DISCONNECTED",
        ].includes(x.code),
      ),
    );
  });
