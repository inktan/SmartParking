import { test } from "node:test";
import assert from "node:assert/strict";
import { shape, parameters } from "../server/model.js";
import {
  geometryGroup,
  geometryKinds,
  geometryTypeLabel,
  changeGeometryType,
  areaKinds,
  lineKinds,
  canConvertToArea,
  convertToArea,
  joinToArea,
} from "../src/geometry-properties.js";

const line = shape({
  kind: "cad-line",
  closed: false,
  points: [
    { x: 0, y: 0 },
    { x: 10000, y: 0 },
  ],
});
const area = shape({
  kind: "region",
  points: [
    { x: 0, y: 0 },
    { x: 10000, y: 0 },
    { x: 10000, y: 10000 },
    { x: 0, y: 10000 },
  ],
  holes: [
    [
      { x: 100, y: 100 },
      { x: 200, y: 100 },
      { x: 100, y: 200 },
    ],
  ],
});
const labels = {
    road: "车道中心线",
    walkway: "走道中心线",
    tower: "塔楼结构轮廓",
  },
  layers = { road: ["地库_主车道中心线"] };

test("open CAD polylines convert atomically to validated regions with holes and source identity", () => {
  const imported = {
    ...area,
    kind: "cad",
    closed: false,
    sourceHandle: "AB",
    sourceId: "source",
    points: [...area.points, area.points[0]],
    holes: area.holes,
  };
  assert.equal(canConvertToArea(imported), true);
  const converted = convertToArea(imported);
  assert.equal(converted.closed, true);
  assert.equal(converted.kind, "region");
  assert.equal(converted.points.length, 4);
  assert.equal(converted.sourceHandle, "AB");
  assert.deepEqual(converted.holes, area.holes);
  assert.equal(converted.appearance.fillType, "solid");
  assert.equal(imported.closed, false);
  assert.equal(canConvertToArea(line), false);
  assert.throws(() => convertToArea({ ...imported, locked: true }), /解锁/);
  assert.throws(
    () =>
      convertToArea({
        ...imported,
        holes: [],
        points: [
          { x: 0, y: 0 },
          { x: 10, y: 10 },
          { x: 0, y: 10 },
          { x: 10, y: 0 },
        ],
      }),
    /自交/,
  );
  assert.throws(
    () =>
      convertToArea({
        ...imported,
        holes: [],
        points: [
          { x: 0, y: 0 },
          { x: 5, y: 0 },
          { x: 10, y: 0 },
        ],
      }),
    /面积为零/,
  );
});
test("separate CAD lines join by endpoints, rejecting gaps, branches and locked lines", () => {
  const edges = area.points.map((p, i) => ({
    ...line,
    id: String(i),
    points: [p, area.points[(i + 1) % 4]],
  }));
  const joined = joinToArea([
    edges[0],
    edges[2],
    { ...edges[1], points: [...edges[1].points].reverse() },
    edges[3],
  ]);
  assert.equal(joined.closed, true);
  assert.equal(joined.points.length, 4);
  assert.equal(joined.id, edges[0].id);
  assert.deepEqual(edges[0].points, [area.points[0], area.points[1]]);
  assert.throws(() => joinToArea(edges.slice(0, 3)), /尚未闭合/);
  assert.throws(() => joinToArea([edges[0], edges[2]]), /不连续/);
  assert.throws(
    () => joinToArea([edges[0], { ...edges[1], locked: true }]),
    /解锁/,
  );
  assert.throws(
    () => joinToArea([edges[0], edges[1], edges[1], edges[2], edges[3]]),
    /分叉/,
  );
});

test("property choices are based on open/closed geometry instead of a mismatched stored type", () => {
  assert.equal(geometryGroup(line), "line");
  assert.equal(geometryTypeLabel(line), "功能类型");
  const selectableLines = lineKinds.filter((kind) => kind !== "walkway");
  assert.deepEqual(geometryKinds(line), selectableLines);
  assert.deepEqual(
    geometryKinds({ ...line, kind: "mainnonparking" }),
    selectableLines,
  );
  assert.equal(geometryGroup({ ...line, closed: true }), "line");
  assert.equal(geometryGroup(area), "area");
  assert.deepEqual(geometryKinds(area), areaKinds);
  assert.equal(geometryGroup({ ...area, kind: "parking" }), "object");
  assert.equal(geometryGroup({ ...area, symbolId: "template" }), "object");
});

test("line uses retain vertices, stay open and receive the right width and layer", () => {
  const road = changeGeometryType(line, "road", parameters, labels, layers);
  assert.equal(road.closed, false);
  assert.equal(road.width, parameters.roadWidth);
  assert.equal(road.layer, labels.road);
  assert.deepEqual(road.points, line.points);
  assert.throws(
    () => changeGeometryType(road, "walkway", parameters, labels, layers),
    /匹配/,
  );
  const walkway = { ...road, kind: "walkway", width: parameters.walkwayWidth };
  const generic = changeGeometryType(
    walkway,
    "cad-line",
    parameters,
    labels,
    layers,
  );
  assert.equal(generic.width, 0);
  assert.deepEqual(generic.points, line.points);
  const malformed = changeGeometryType(
    { ...line, closed: true, kind: "mainnonparking" },
    "road",
    parameters,
    labels,
    layers,
  );
  assert.equal(malformed.closed, false);
  assert.throws(
    () => changeGeometryType(line, "tower", parameters, labels, layers),
    /匹配/,
  );
});

test("area uses preserve holes, identity and closure and protect locked geometry", () => {
  const changed = changeGeometryType(area, "tower", parameters, labels, layers);
  assert.equal(changed.id, area.id);
  assert.equal(changed.closed, true);
  assert.equal(changed.width, 0);
  assert.deepEqual(changed.points, area.points);
  assert.deepEqual(changed.holes, area.holes);
  assert.equal(changed.layer, labels.tower);
  assert.throws(
    () => changeGeometryType(area, "road", parameters, labels, layers),
    /匹配/,
  );
  assert.throws(
    () =>
      changeGeometryType(
        { ...area, locked: true },
        "tower",
        parameters,
        labels,
        layers,
      ),
    /解锁/,
  );
});
