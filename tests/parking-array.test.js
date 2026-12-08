import test from "node:test";
import assert from "node:assert/strict";
import { buildParkingArray } from "../src/parking-array.js";

const parameters = { baysPerColumn: 3, columnSize: 500, clearance: 100 };
const type = { id: "accessible", kind: "parking", parkingType: "accessible", type: "无障碍车位", width: 3700, height: 6000, bounds: { minX: -1250 } };
test("line arrays use selected type dimensions, anchor and column interval", () => {
  const shapes = buildParkingArray({ x: 0, y: 0 }, { x: 20000, y: 0 }, parameters, type);
  assert.equal(shapes.length, 5);
  assert.equal(shapes[0].symbolId, type.id);
  assert.equal(shapes[0].parkingType, "accessible");
  assert.equal(shapes[0].layer, type.type);
  assert.deepEqual(shapes[0].points, [{ x: 600, y: 0 }, { x: 4300, y: 0 }, { x: 4300, y: 6000 }, { x: 600, y: 6000 }]);
  assert.deepEqual(shapes[0].placementPoint, { x: 1850, y: 0 });
  assert.equal(shapes[3].points[0].x, 600 + 3700 * 3 + 600);
  assert.equal(buildParkingArray({ x: 0, y: 0 }, { x: 4000, y: 0 }, parameters, type).length, 0);
});
test("mechanical arrays use full selected group width and work along a rotated axis", () => {
  const mechanical = { ...type, id: "mechanical", parkingType: "mechanical", width: 7500 };
  const shapes = buildParkingArray({ x: 1000, y: 2000 }, { x: 1000, y: 22000 }, parameters, mechanical);
  assert.equal(shapes.length, 2);
  assert.deepEqual(shapes[0].points[0], { x: 1000, y: 2600 });
  assert.deepEqual(shapes[0].points[2], { x: -5000, y: 10100 });
  assert.equal(shapes[1].points[0].y - shapes[0].points[1].y, 600);
  assert.throws(() => buildParkingArray({ x: 0, y: 0 }, { x: 10000, y: 0 }, parameters, null), /停车位类型/);
});
