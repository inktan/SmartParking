// JSTS is the JavaScript port of JTS, the same topology model as NetTopologySuite.
import GeometryFactory from "jsts/org/locationtech/jts/geom/GeometryFactory.js";
import PrecisionModel from "jsts/org/locationtech/jts/geom/PrecisionModel.js";
import Coordinate from "jsts/org/locationtech/jts/geom/Coordinate.js";
import BufferOp from "jsts/org/locationtech/jts/operation/buffer/BufferOp.js";
import BufferParameters from "jsts/org/locationtech/jts/operation/buffer/BufferParameters.js";
import IsValidOp from "jsts/org/locationtech/jts/operation/valid/IsValidOp.js";
import AffineTransformation from "jsts/org/locationtech/jts/geom/util/AffineTransformation.js";
import RBush from "rbush";
import {
  SCHEME_OBJECT_LIMIT,
  SCHEME_OBJECT_LIMIT_LABEL,
} from "../src/limits.js";
import UnaryUnionOp from "jsts/org/locationtech/jts/operation/union/UnaryUnionOp.js";
import IndexedPointInAreaLocator from "jsts/org/locationtech/jts/algorithm/locate/IndexedPointInAreaLocator.js";
import Location from "jsts/org/locationtech/jts/geom/Location.js";
import RobustLineIntersector from "jsts/org/locationtech/jts/algorithm/RobustLineIntersector.js";
import "jsts/org/locationtech/jts/monkey.js";
import { phase, counter } from "./calculation-monitor.js";
import { fail, shape, point, parameters, key, distance } from "./model.js";

export const factory = new GeometryFactory(new PrecisionModel(100));
const c = (p) => new Coordinate(p.x, p.y);
export const pts = (g) => g.getCoordinates().map((v) => point(v.x, v.y));
export const line = (points) => factory.createLineString(points.map(c));
export const at = (p) => factory.createPoint(c(p));
export function polygon(points, holes = []) {
  if (points.length < 3) fail(400, "INVALID_POLYGON", "闭合区域至少需要三个点");
  const ring = (ps) => factory.createLinearRing([...ps, ps[0]].map(c));
  const g = factory.createPolygon(ring(points), holes.map(ring));
  const error = new IsValidOp(g).getValidationError();
  if (error)
    fail(400, "INVALID_POLYGON", "区域边界无效：" + error.getMessage());
  return g;
}
export const geometry = (s) =>
  s.closed ? polygon(s.points, s.holes) : line(s.points);
export const empty = () => factory.createPolygon();
export const union = (gs) =>
  phase("几何合并", () => {
    counter("unionCalls");
    counter("unionInputs", gs.length);
    if (!gs.length) return empty();
    if (gs.length === 1) return gs[0];
    return UnaryUnionOp.union(factory.createGeometryCollection(gs));
  });
export function buffer(g, value, cap = 1, join = 1, segments = 8) {
  const p = new BufferParameters(segments, cap, join, 5);
  return phase("几何缓冲", () => {
    counter("bufferCalls");
    return BufferOp.bufferOp(g, value, p);
  });
}
// Buffered geometry uses a 0.01 mm precision grid. Discard overlap slivers
// thinner than that grid, even when a long shared edge makes their area > 1.
export function collisionArea(a, b) {
  const ea = a.getEnvelopeInternal(),
    eb = b.getEnvelopeInternal();
  if (
    a.isEmpty() ||
    b.isEmpty() ||
    Math.min(ea.getMaxX(), eb.getMaxX()) -
      Math.max(ea.getMinX(), eb.getMinX()) <=
      0.01 ||
    Math.min(ea.getMaxY(), eb.getMaxY()) -
      Math.max(ea.getMinY(), eb.getMinY()) <=
      0.01
  )
    return 0;
  if (!a.intersects(b)) return 0;
  const overlap = a.intersection(b);
  const area = overlap.getArea();
  return area > 1 && buffer(overlap, -0.01).getArea() > 1 ? area : 0;
}
export const collides = (a, b) => collisionArea(a, b) > 0;
export function prepared(g, tolerance = 0) {
  const envelope = g.getEnvelopeInternal(),
    rectangle = g.isRectangle();
  const locator = new IndexedPointInAreaLocator(g);
  let boundaryIndex;
  return {
    covers(other) {
      const otherEnvelope = other.getEnvelopeInternal();
      if (
        g.isEmpty() ||
        other.isEmpty() ||
        otherEnvelope.getMinX() < envelope.getMinX() - tolerance ||
        otherEnvelope.getMinY() < envelope.getMinY() - tolerance ||
        otherEnvelope.getMaxX() > envelope.getMaxX() + tolerance ||
        otherEnvelope.getMaxY() > envelope.getMaxY() + tolerance
      )
        return false;
      if (rectangle) return true;
      if (locator.locate(other.getCoordinate()) === Location.EXTERIOR)
        return tolerance > 0 && coversWithinPrecision(g, other);
      if (other.getGeometryType() === "Point") return true;
      if (other.getNumGeometries() > 1) return g.covers(other);
      if (!boundaryIndex) {
        boundaryIndex = new SpatialIndex();
        for (const ring of lines(g.getBoundary()))
          for (const e of segments(pts(ring))) {
            const segment = line([e.a, e.b]);
            boundaryIndex.add(segment, {
              a: segment.getCoordinateN(0),
              b: segment.getCoordinateN(1),
            });
          }
      }
      if (tolerance === 0 && other.getGeometryType() === "LineString") {
        // Split each tested line at boundary crossings and classify its open
        // intervals. This is exact containment, without rebuilding a polygon
        // topology graph for every candidate visibility edge.
        const coordinates = other.getCoordinates(),
          intersector = new RobustLineIntersector();
        for (let i = 1; i < coordinates.length; i++) {
          const a = coordinates[i - 1],
            b = coordinates[i];
          if (locator.locate(b) === Location.EXTERIOR) return false;
          const dx = b.x - a.x,
            dy = b.y - a.y,
            length2 = dx * dx + dy * dy;
          if (!length2) continue;
          const cuts = [0, 1];
          for (const edge of boundaryIndex.query(
            factory.createLineString([a, b]),
          )) {
            intersector.computeIntersection(a, b, edge.a, edge.b);
            for (let j = 0; j < intersector.getIntersectionNum(); j++) {
              const p = intersector.getIntersection(j);
              cuts.push(
                Math.max(
                  0,
                  Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / length2),
                ),
              );
            }
          }
          cuts.sort((a, b) => a - b);
          for (let j = 1; j < cuts.length; j++) {
            if (cuts[j] === cuts[j - 1]) continue;
            const t = (cuts[j] + cuts[j - 1]) / 2;
            if (
              locator.locate(new Coordinate(a.x + dx * t, a.y + dy * t)) ===
              Location.EXTERIOR
            )
              return false;
          }
        }
        return true;
      }
      // Away from the boundary a connected test geometry is entirely inside.
      // Touching, concavity and enclosed holes retain the exact topology test.
      return (
        !boundaryIndex.query(other).length ||
        g.covers(other) ||
        (tolerance > 0 && coversWithinPrecision(g, other))
      );
    },
  };
}
export function coversWithinPrecision(container, g) {
  if (container.covers(g)) return true;
  const outside = g.difference(container);
  return outside.getArea() <= 1 || buffer(outside, -0.01).getArea() <= 1;
}
export function parts(g, type) {
  if (g.isEmpty()) return [];
  if (
    g.getGeometryType() === type ||
    (type === "LineString" && g.getGeometryType() === "LinearRing")
  )
    return [g];
  if (
    !g.getGeometryType().includes("Multi") &&
    g.getGeometryType() !== "GeometryCollection"
  )
    return [];
  return Array.from({ length: g.getNumGeometries() }, (_, i) =>
    parts(g.getGeometryN(i), type),
  ).flat();
}
export const polygons = (g) => parts(g, "Polygon");
export const lines = (g) => parts(g, "LineString");
export function fromPolygon(g, kind, layer, generated = true) {
  return shape({
    kind,
    layer,
    generated,
    points: pts(g.getExteriorRing()).slice(0, -1),
    holes: Array.from({ length: g.getNumInteriorRing() }, (_, i) =>
      pts(g.getInteriorRingN(i)).slice(0, -1),
    ),
  });
}
export function rect(x, y, w, h, a = 0) {
  return [
    [-w / 2, -h / 2],
    [w / 2, -h / 2],
    [w / 2, h / 2],
    [-w / 2, h / 2],
  ].map(([u, v]) =>
    point(
      x + u * Math.cos(a) - v * Math.sin(a),
      y + u * Math.sin(a) + v * Math.cos(a),
    ),
  );
}
export const turn = (p, a) =>
  point(
    p.x * Math.cos(a) - p.y * Math.sin(a),
    p.x * Math.sin(a) + p.y * Math.cos(a),
  );
export const rotate = (g, a) =>
  AffineTransformation.rotationInstance(a).transform(g);
export const transform = (g, ux, uy, nx, ny, o) =>
  new AffineTransformation(
    ux,
    uy,
    -o.x * ux - o.y * uy,
    nx,
    ny,
    -o.x * nx - o.y * ny,
  ).transform(g);
export const obstacleKinds = new Set([
  "obstacle",
  "tower",
  "core",
  "equipment",
  "ramp",
  "column",
  "room",
  "nonmotor",
  "lightwell",
  "courtyard",
  "foyer",
  "mainnonparking",
  "toolroom",
  "substation",
  "roomwall",
]);
export const isObstacle = (x) => obstacleKinds.has(x.kind);
export function boundary(s) {
  const gs = s.shapes.filter((x) => x.kind === "boundary").map(geometry);
  if (!gs.length) fail(400, "NO_BOUNDARY", "请先绘制或指定地库边界");
  return union(gs);
}
export const footprint = (x, p) =>
  x.kind === "road"
    ? buffer(geometry(x), (x.width > 0 ? x.width : p.roadWidth) / 2, 2, 1)
    : x.kind === "roomwall"
      ? buffer(geometry(x), x.width / 2, 3, 2)
      : geometry(x);
export function obstacles(s) {
  const openings = union(
    s.shapes.filter((x) => x.kind === "opening").map(geometry),
  );
  return s.shapes.filter(isObstacle).map((x) => ({
    shape: x,
    g:
      x.kind === "tower"
        ? geometry(x).difference(openings)
        : footprint(x, s.parameters),
  }));
}
export const segments = (ps) =>
  ps.slice(1).map((b, i) => ({ a: ps[i], b, length: distance(ps[i], b) }));
export function roadSpaceParts(s) {
  const roads = s.shapes.filter((x) => x.kind === "road"),
    gs = roads.map((x) => footprint(x, s.parameters)),
    nodes = new Map();
  for (const r of roads)
    for (const e of segments(r.points).filter((e) => e.length > 1))
      for (const [a, b] of [
        [e.a, e.b],
        [e.b, e.a],
      ]) {
        const k = key(a);
        if (!nodes.has(k)) nodes.set(k, []);
        nodes.get(k).push({ a, b });
      }
  for (const es of nodes.values()) {
    if (es.length < 2) continue;
    const vectors = es.map((e) => {
      const d = distance(e.a, e.b);
      return point((e.b.x - e.a.x) / d, (e.b.y - e.a.y) / d);
    });
    let pair = [0, 1],
      dot = Infinity;
    for (let i = 0; i < vectors.length; i++)
      for (let j = i + 1; j < vectors.length; j++) {
        const v = vectors[i].x * vectors[j].x + vectors[i].y * vectors[j].y;
        if (v < dot) {
          dot = v;
          pair = [i, j];
        }
      }
    if (dot > 0.999999999) continue;
    const a = es[0].a,
      d = s.parameters.roadWidth / 2,
      [v, w] = pair.map((i) => vectors[i]);
    gs.push(
      buffer(
        line([
          point(a.x + v.x * d, a.y + v.y * d),
          a,
          point(a.x + w.x * d, a.y + w.y * d),
        ]),
        d,
        2,
        1,
      ),
    );
  }
  return gs;
}
export const roadSpace = (s) => union(roadSpaceParts(s));
export class SpatialIndex {
  constructor() {
    this.tree = new RBush(16);
    this.entries = new Map();
  }
  bounds(g, padding = 0) {
    const e = g.getEnvelopeInternal();
    return {
      minX: e.getMinX() - padding,
      minY: e.getMinY() - padding,
      maxX: e.getMaxX() + padding,
      maxY: e.getMaxY() + padding,
    };
  }
  add(g, value = g) {
    if (g.isEmpty()) return;
    if (this.entries.has(g)) this.remove(g);
    const item = { ...this.bounds(g), value };
    this.tree.insert(item);
    this.entries.set(g, item);
  }
  remove(g) {
    const item = this.entries.get(g);
    if (item) this.tree.remove(item);
    this.entries.delete(g);
  }
  query(g, padding = 0) {
    if (g.isEmpty()) return [];
    const result = this.tree
      .search(this.bounds(g, padding))
      .map((item) => item.value);
    counter("spatialQueries");
    counter("spatialHits", result.length);
    return result;
  }
}
export function validate(s) {
  if (!s || !Array.isArray(s.shapes) || !Array.isArray(s.sources))
    fail(400, "INVALID_JSON", "项目数据格式无效");
  s.parameters = { ...parameters, ...s.parameters };
  const p = s.parameters;
  if (s.shapes.length > SCHEME_OBJECT_LIMIT)
    fail(
      400,
      "TOO_MANY_OBJECTS",
      `单方案最多 ${SCHEME_OBJECT_LIMIT_LABEL} 个对象`,
    );
  if (new Set(s.shapes.map((x) => x.id)).size !== s.shapes.length)
    fail(400, "DUPLICATE_ID", "对象编号重复");
  const ranges = {
    bayWidth: [1000, 10000],
    bayLength: [2000, 15000],
    roadWidth: [2000, 20000],
    columnSize: [100, 3000],
    baysPerColumn: [1, 10],
    clearance: [0, 2000],
    wallThickness: [0, 2000],
    startOffset: [0, 20000],
    lossPercent: [0, 99.999999],
    required: [0, 1e9],
    miniWeight: [0, 1e6],
    tandemWeight: [0, 1e6],
    endLength: [1000, 1e9],
    walkwayWidth: [500, 20000],
    chamferRadius: [0, 20000],
    loopReturnLength: [1000, 1000000],
    numberRadius: [0, 5000],
    numberTextSize: [0.1, 20],
    drawingScale: [1, 5000],
    miniWidth: [1000, 10000],
    miniLength: [2000, 15000],
    parallelWidth: [1000, 10000],
    parallelLength: [2000, 15000],
    endCircleOffset: [0, 20000],
    endCircleRadius: [0, 10000],
    roadAngle: [-1e9, 1e9],
    perimeterRoadOffset: [0, 50000],
    columnSetback: [-1e9, 1e9],
    secondaryRoadWidth: [2000, 20000],
  };
  for (const [k, [min, max]] of Object.entries(ranges))
    if (!Number.isFinite(p[k]) || p[k] < min || p[k] > max)
      fail(400, "INVALID_PARAMETERS", "参数超出允许范围：" + k);
  if (!["big", "small"].includes(p.columnMode))
    fail(400, "INVALID_DRAWING_PARAMETERS", "大小柱网参数无效");
  const finitePoint = (v) =>
    v &&
    Number.isFinite(v.x) &&
    Number.isFinite(v.y) &&
    Math.abs(v.x) <= 1e10 &&
    Math.abs(v.y) <= 1e10;
  if (
    s.sources.some(
      (x) =>
        !Number.isFinite(x.scale) ||
        x.scale <= 0 ||
        !Number.isFinite(x.rotation) ||
        !finitePoint(x.origin),
    )
  )
    fail(400, "INVALID_TRANSFORM", "原图坐标变换无效");
  if (
    s.roadSnapshot &&
    (s.roadSnapshot.length > 4000 ||
      new Set(s.roadSnapshot.map((x) => x.id)).size !== s.roadSnapshot.length ||
      s.roadSnapshot.some(
        (x) =>
          x.kind !== "road" ||
          x.points.length < 2 ||
          x.points.length > 20000 ||
          x.points.some((v) => !finitePoint(v)),
      ))
  )
    fail(400, "INVALID_ROAD_SNAPSHOT", "原始道路备份无效");
  for (let i = 0; i < s.shapes.length; i++) {
    const x = (s.shapes[i] = shape(s.shapes[i]));
    if (
      x.kind === "boundary" &&
      (!Number.isInteger(x.boundaryGroup) ||
        x.boundaryGroup < 1 ||
        x.boundaryGroup > 9999)
    )
      fail(400, "INVALID_BOUNDARY_GROUP", "地库边界组必须为 1 至 9999 的整数");
    if (
      !Array.isArray(x.points) ||
      x.points.length < 2 ||
      x.points.length > 20000 ||
      !Array.isArray(x.holes) ||
      x.holes.length > 1000 ||
      [...x.points, ...x.holes.flat()].some((v) => !finitePoint(v))
    )
      fail(400, "INVALID_GEOMETRY", "对象坐标无效");
    if (
      !Number.isFinite(x.width) ||
      x.width < 0 ||
      x.width > 50000 ||
      !Number.isInteger(x.capacity) ||
      x.capacity < 1 ||
      x.capacity > 100
    )
      fail(400, "INVALID_OBJECT", "对象宽度或机械容量无效");
    if (
      x.arcCenter &&
      (!finitePoint(x.arcCenter) ||
        ![x.arcRadius, x.arcStart, x.arcSweep].every(Number.isFinite) ||
        x.arcRadius <= 0 ||
        x.arcRadius > 1e8 ||
        Math.abs(x.arcSweep) > 6.283285307179586)
    )
      fail(400, "INVALID_ARC", "圆弧参数无效");
    if (x.kind !== "cad") geometry(x);
  }
  return s;
}
