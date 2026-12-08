import test from "node:test";
import assert from "node:assert/strict";
import { boundaryMeasurements } from "../src/boundary-measurements.js";

const rectangle = (x, y, width, height) => [
  { x, y },
  { x: x + width, y },
  { x: x + width, y: y + height },
  { x, y: y + height },
];
test("boundary dimensions convert mm to metres and square metres without changing geometry", () => {
  const shape = { closed: true, points: rectangle(1e9, 1e9, 10000, 5000) };
  const before = structuredClone(shape);
  assert.deepEqual(boundaryMeasurements(shape), { perimeter: 30, area: 50 });
  assert.deepEqual(
    boundaryMeasurements({ ...shape, points: [...shape.points].reverse() }),
    { perimeter: 30, area: 50 },
  );
  assert.deepEqual(shape, before);
  shape.points[1].x += 5000;
  assert.equal(boundaryMeasurements(shape).area, 62.5);
});
test("holes reduce net area and include internal boundary lengths; open lines have no area popup", () => {
  assert.deepEqual(
    boundaryMeasurements({
      closed: true,
      points: rectangle(0, 0, 10000, 10000),
      holes: [rectangle(2000, 2000, 2000, 3000)],
    }),
    { area: 94, perimeter: 50 },
  );
  assert.equal(
    boundaryMeasurements({
      closed: false,
      points: rectangle(0, 0, 10000, 5000),
    }),
    null,
  );
});
