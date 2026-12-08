import GeometryFactory from "jsts/org/locationtech/jts/geom/GeometryFactory.js";
import { SCHEME_OBJECT_LIMIT, SCHEME_OBJECT_LIMIT_LABEL } from "./limits.js";
import Coordinate from "jsts/org/locationtech/jts/geom/Coordinate.js";
import BufferOp from "jsts/org/locationtech/jts/operation/buffer/BufferOp.js";
import BufferParameters from "jsts/org/locationtech/jts/operation/buffer/BufferParameters.js";
import IsValidOp from "jsts/org/locationtech/jts/operation/valid/IsValidOp.js";
import "jsts/org/locationtech/jts/monkey.js";

const EPS = 1e-7,
  TAU = Math.PI * 2;
const factory = new GeometryFactory();
export const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y });
export const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
export const mul = (a, n) => ({ x: a.x * n, y: a.y * n });
export const dot = (a, b) => a.x * b.x + a.y * b.y;
const cross = (a, b) => a.x * b.y - a.y * b.x;
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const uid = () => crypto.randomUUID().replaceAll("-", "");
const angle = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const mod = (a) => ((a % TAU) + TAU) % TAU;
export const isArc = (shape) =>
  !!shape.arcCenter && shape.arcRadius > 0 && Math.abs(shape.arcSweep) > EPS;
const fullCircle = (shape) => Math.abs(shape.arcSweep) >= TAU - EPS;
function arcParameter(shape, p) {
  const a = angle(shape.arcCenter, p);
  return (
    mod((a - shape.arcStart) * Math.sign(shape.arcSweep)) /
    Math.abs(shape.arcSweep)
  );
}
function onArc(shape, p) {
  return fullCircle(shape) || arcParameter(shape, p) <= 1 + EPS;
}
export function project(p, a, b, clamp = true) {
  const v = sub(b, a),
    length = dot(v, v);
  let t = length < EPS ? 0 : dot(sub(p, a), v) / length;
  if (clamp) t = Math.max(0, Math.min(1, t));
  return { point: add(a, mul(v, t)), t };
}
export function lineIntersection(a, b, c, d, finiteA = true, finiteB = true) {
  const u = sub(b, a),
    v = sub(d, c),
    denominator = cross(u, v);
  if (
    Math.abs(denominator) <
    EPS * Math.max(1, Math.hypot(u.x, u.y) * Math.hypot(v.x, v.y))
  )
    return null;
  const t = cross(sub(c, a), v) / denominator,
    s = cross(sub(c, a), u) / denominator;
  if (
    (finiteA && (t < -EPS || t > 1 + EPS)) ||
    (finiteB && (s < -EPS || s > 1 + EPS))
  )
    return null;
  return { point: add(a, mul(u, t)), t, s };
}
function lineCircle(edge, circle, finite = true) {
  const v = sub(edge.b, edge.a),
    w = sub(edge.a, circle.arcCenter);
  const a = dot(v, v),
    b = 2 * dot(v, w),
    c = dot(w, w) - circle.arcRadius ** 2;
  const discriminant = b * b - 4 * a * c;
  if (a < EPS || discriminant < -EPS) return [];
  return [
    ...new Set([
      (-b - Math.sqrt(Math.max(0, discriminant))) / (2 * a),
      (-b + Math.sqrt(Math.max(0, discriminant))) / (2 * a),
    ]),
  ]
    .filter((t) => !finite || (t >= -EPS && t <= 1 + EPS))
    .map((t) => add(edge.a, mul(v, t)))
    .filter((p) => onArc(circle, p));
}
function circleCircle(a, b) {
  const d = distance(a.arcCenter, b.arcCenter),
    r = a.arcRadius,
    s = b.arcRadius;
  if (d < EPS || d > r + s + EPS || d < Math.abs(r - s) - EPS) return [];
  const x = (r * r - s * s + d * d) / (2 * d),
    h = Math.sqrt(Math.max(0, r * r - x * x));
  const v = mul(sub(b.arcCenter, a.arcCenter), 1 / d),
    center = add(a.arcCenter, mul(v, x));
  return [
    add(center, mul({ x: -v.y, y: v.x }, h)),
    add(center, mul({ x: v.y, y: -v.x }, h)),
  ].filter((p) => onArc(a, p) && onArc(b, p));
}
export function edges(shape) {
  if (isArc(shape)) return [{ arc: shape, shape, ring: -1, index: 0 }];
  return [shape.points, ...(shape.holes ?? [])].flatMap((ring, r) => {
    const closed = r > 0 || shape.closed;
    return ring.slice(0, closed ? ring.length : -1).map((a, index) => ({
      a,
      b: ring[(index + 1) % ring.length],
      shape,
      ring: r - 1,
      index,
    }));
  });
}
export function intersections(a, b) {
  if (a.arc && b.arc) return circleCircle(a.arc, b.arc);
  if (a.arc || b.arc)
    return a.arc ? lineCircle(b, a.arc) : lineCircle(a, b.arc);
  const result = lineIntersection(a.a, a.b, b.a, b.b);
  return result ? [result.point] : [];
}
export function nearestEdge(shape, p) {
  return edges(shape)
    .map((edge) => {
      if (edge.arc) {
        const v = sub(p, edge.arc.arcCenter),
          length = Math.hypot(v.x, v.y);
        const point = add(
          edge.arc.arcCenter,
          mul(v, edge.arc.arcRadius / (length || 1)),
        );
        const nearest = onArc(shape, point)
          ? point
          : [shape.points[0], shape.points.at(-1)].sort(
              (a, b) => distance(a, p) - distance(b, p),
            )[0];
        return { ...edge, point: nearest, distance: distance(nearest, p) };
      }
      const result = project(p, edge.a, edge.b);
      return { ...edge, ...result, distance: distance(result.point, p) };
    })
    .sort((a, b) => a.distance - b.distance)[0];
}
function polygon(shape) {
  const ring = (points) =>
    factory.createLinearRing(
      [...points, points[0]].map((p) => new Coordinate(p.x, p.y)),
    );
  return factory.createPolygon(
    ring(shape.points),
    (shape.holes ?? []).map(ring),
  );
}
export function validateShape(shape) {
  const rings = [shape.points, ...(shape.holes ?? [])];
  if (
    rings.some(
      (ring, index) =>
        ring.length < (shape.closed || index > 0 ? 3 : 2) ||
        ring.length > 20000 ||
        ring.some(
          (p) =>
            !Number.isFinite(p.x) ||
            !Number.isFinite(p.y) ||
            Math.abs(p.x) > 1e8 ||
            Math.abs(p.y) > 1e8,
        ),
    )
  )
    throw Error("坐标或顶点数量无效，请调整后重试");
  for (const ring of rings)
    for (let i = 1; i < ring.length; i++)
      if (distance(ring[i - 1], ring[i]) < EPS) throw Error("相邻顶点不能重合");
  if (shape.closed) {
    const geometry = polygon(shape);
    if (geometry.getArea() < 0.01 || !new IsValidOp(geometry).isValid())
      throw Error("编辑会使区域自交、孔洞越界或面积为零，原图形已保留");
  }
  return shape;
}
export function updateShapes(shapes, replacements) {
  const map = new Map(
    replacements.map(({ source, shapes: changed }) => {
      if (source.locked) throw Error("请先解锁要编辑的对象");
      changed.forEach(validateShape);
      return [source.id, changed];
    }),
  );
  const result = shapes.flatMap((shape) => map.get(shape.id) ?? [shape]);
  if (result.length > SCHEME_OBJECT_LIMIT)
    throw Error(
      `单方案最多 ${SCHEME_OBJECT_LIMIT_LABEL} 个对象，请减少阵列数量`,
    );
  return result;
}
function editable(shape) {
  return { ...shape, generated: false, beforeChamfer: null };
}
export function transformShape(
  shape,
  transform,
  { copy = false, rotation = 0, mirror = false } = {},
) {
  const result = {
    ...editable(shape),
    id: copy ? uid() : shape.id,
    points: shape.points.map(transform),
    holes: (shape.holes ?? []).map((ring) => ring.map(transform)),
    placementPoint: shape.placementPoint
      ? transform(shape.placementPoint)
      : null,
    rotation: mirror
      ? rotation - (shape.rotation ?? 0)
      : (shape.rotation ?? 0) + rotation,
  };
  if (copy) result.sourceHandle = "";
  if (isArc(shape)) {
    result.arcCenter = transform(shape.arcCenter);
    const start = transform(
      add(shape.arcCenter, {
        x: shape.arcRadius * Math.cos(shape.arcStart),
        y: shape.arcRadius * Math.sin(shape.arcStart),
      }),
    );
    result.arcStart = angle(result.arcCenter, start);
    result.arcSweep = shape.arcSweep * (mirror ? -1 : 1);
  }
  return result;
}
export const translation = (a, b) => (p) => add(p, sub(b, a));
export function scaleShape(shape, center, factor) {
  if (!Number.isFinite(factor) || factor <= 0)
    throw Error("缩放系数必须是大于 0 的有效数值");
  if (!center || !Number.isFinite(center.x) || !Number.isFinite(center.y))
    throw Error("请设置有效的缩放基点");
  const result = transformShape(shape, (p) =>
    add(center, mul(sub(p, center), factor)),
  );
  for (const key of ["width", "textHeight"])
    if (Number.isFinite(shape[key])) result[key] = shape[key] * factor;
  if (isArc(shape)) result.arcRadius = shape.arcRadius * factor;
  if (result.width > 50000)
    throw Error("缩放后线宽超过 50000 mm，请检查缩放系数或先调整线宽");
  validateShape(result);
  return result;
}
export const rotation = (center, radians) => (p) => {
  const v = sub(p, center),
    c = Math.cos(radians),
    s = Math.sin(radians);
  return add(center, { x: v.x * c - v.y * s, y: v.x * s + v.y * c });
};
export function reflection(a, b) {
  if (distance(a, b) < EPS) throw Error("镜像轴需要两个不同的点");
  return (p) => sub(mul(project(p, a, b, false).point, 2), p);
}
function fromPolygon(geometry, source) {
  if (geometry.isEmpty()) throw Error("操作后区域为空，原区域已保留");
  const parts = [];
  const visit = (g) => {
    if (g.getGeometryType() === "Polygon") {
      const points = (ring) =>
        ring
          .getCoordinates()
          .slice(0, -1)
          .map((c) => ({ x: c.x, y: c.y }));
      parts.push({
        ...editable(source),
        id: parts.length ? uid() : source.id,
        points: points(g.getExteriorRing()),
        holes: Array.from({ length: g.getNumInteriorRing() }, (_, i) =>
          points(g.getInteriorRingN(i)),
        ),
        arcCenter: null,
        arcRadius: 0,
        arcSweep: 0,
      });
    } else
      for (let i = 0; i < g.getNumGeometries(); i++) {
        const part = g.getGeometryN(i);
        if (part !== g) visit(part);
      }
  };
  visit(geometry);
  if (!parts.length) throw Error("操作后没有有效区域");
  return parts;
}
function arcShape(source, start, sweep) {
  const count = Math.max(8, Math.ceil(Math.abs(sweep) / (Math.PI / 90)));
  const closed = Math.abs(sweep) >= TAU - EPS;
  const points = Array.from({ length: closed ? count : count + 1 }, (_, i) => {
    const a = start + (sweep * i) / count;
    return add(source.arcCenter, {
      x: source.arcRadius * Math.cos(a),
      y: source.arcRadius * Math.sin(a),
    });
  });
  return {
    ...editable(source),
    arcStart: start,
    arcSweep: sweep,
    points,
    closed,
    holes: [],
  };
}
export function offsetShape(shape, value) {
  if (!Number.isFinite(value) || Math.abs(value) < EPS || Math.abs(value) > 1e7)
    throw Error("请输入非零且合理的偏移距离（mm）");
  if (isArc(shape)) {
    const radius =
      shape.arcRadius +
      (fullCircle(shape) ? value : -Math.sign(shape.arcSweep) * value);
    if (radius <= EPS) throw Error("偏移后圆弧半径必须大于零");
    return [
      arcShape({ ...shape, arcRadius: radius }, shape.arcStart, shape.arcSweep),
    ];
  }
  if (shape.closed)
    return fromPolygon(
      BufferOp.bufferOp(
        polygon(shape),
        value,
        new BufferParameters(8, 2, 2, 5),
      ),
      shape,
    );
  const lines = edges(shape)
    .filter((edge) => edge.ring === -1)
    .map(({ a, b }) => {
      const v = sub(b, a),
        length = distance(a, b);
      if (length < EPS) throw Error("线段长度为零，无法偏移");
      const normal = mul({ x: -v.y, y: v.x }, value / length);
      return { a: add(a, normal), b: add(b, normal) };
    });
  const points = [lines[0].a];
  for (let i = 1; i < lines.length; i++) {
    const previous = lines[i - 1],
      current = lines[i];
    const hit = lineIntersection(
      previous.a,
      previous.b,
      current.a,
      current.b,
      false,
      false,
    );
    if (hit && distance(hit.point, current.a) > Math.abs(value) * 100)
      throw Error("此转角偏移后过长，请先调整顶点");
    points.push(hit?.point ?? previous.b);
  }
  points.push(lines.at(-1).b);
  return [{ ...editable(shape), points }];
}
export function moveGrip(shape, ringIndex, index, point, insert = false) {
  if (isArc(shape)) throw Error("圆弧请使用移动、旋转、偏移或修剪工具");
  const result = structuredClone(editable(shape));
  const ring = ringIndex < 0 ? result.points : result.holes[ringIndex];
  if (insert) ring.splice(index + 1, 0, point);
  else ring[index] = point;
  return validateShape(result);
}
export function removeGrip(shape, ringIndex, index) {
  const result = structuredClone(editable(shape)),
    ring = ringIndex < 0 ? result.points : result.holes[ringIndex];
  ring.splice(index, 1);
  return validateShape(result);
}
export function chamferShape(shape, ringIndex, index, cut) {
  if (isArc(shape) || !(cut > 0))
    throw Error("请选择多段线的转角，并输入大于零的倒角距离");
  const result = structuredClone(editable(shape)),
    ring = ringIndex < 0 ? result.points : result.holes[ringIndex];
  if (
    !(shape.closed || ringIndex >= 0) &&
    (index === 0 || index === ring.length - 1)
  )
    throw Error("端点没有转角，请点取中间顶点");
  const p = ring[index],
    a = ring[(index + ring.length - 1) % ring.length],
    b = ring[(index + 1) % ring.length];
  if (cut >= distance(a, p) || cut >= distance(b, p))
    throw Error("倒角距离必须小于相邻两条边的长度");
  if (Math.abs(cross(sub(a, p), sub(b, p))) < EPS)
    throw Error("共线顶点不能倒角");
  ring.splice(
    index,
    1,
    add(p, mul(sub(a, p), cut / distance(a, p))),
    add(p, mul(sub(b, p), cut / distance(b, p))),
  );
  return validateShape(result);
}
export function trimShape(shape, cutter, click) {
  if (cutter.arc && shape.closed && !isArc(shape))
    throw Error("修剪闭合区域时，请选择直线作为切割边");
  if (shape.closed && !isArc(shape)) {
    const v = sub(cutter.b, cutter.a),
      length = distance(cutter.a, cutter.b),
      u = mul(v, 1 / length);
    const side = cross(v, sub(click, cutter.a));
    if (Math.abs(side) < EPS) throw Error("请点取切割线一侧要移除的区域边界");
    const normal = mul({ x: -u.y, y: u.x }, side > 0 ? -1 : 1);
    const extent =
      Math.max(
        ...[shape.points, ...(shape.holes ?? [])]
          .flat()
          .map((p) => distance(p, cutter.a)),
        length,
      ) *
        4 +
      10000;
    const a = add(cutter.a, mul(u, extent)),
      b = add(cutter.a, mul(u, -extent));
    return fromPolygon(
      polygon(shape).intersection(
        polygon({
          points: [
            a,
            b,
            add(b, mul(normal, extent)),
            add(a, mul(normal, extent)),
          ],
          holes: [],
        }),
      ),
      shape,
    );
  }
  if (isArc(shape)) {
    const allCuts = intersections(edges(shape)[0], cutter)
      .map((p) => arcParameter(shape, p))
      .sort((a, b) => a - b)
      .filter((t, i, all) => i === 0 || t - all[i - 1] > EPS);
    if (fullCircle(shape)) {
      if (allCuts.length < 2) throw Error("修剪整圆需要两个交点");
      const [a, b] = allCuts,
        t = arcParameter(shape, click);
      const [start, end] = t > a && t < b ? [b, a + 1] : [a, b];
      return [
        arcShape(
          shape,
          shape.arcStart + shape.arcSweep * start,
          shape.arcSweep * (end - start),
        ),
      ];
    }
    const cuts = allCuts.filter((t) => t > EPS && t < 1 - EPS);
    if (!cuts.length) throw Error("切割边与圆弧没有可用交点");
    const t = arcParameter(shape, click),
      bounds = [0, ...cuts, 1];
    const index = Math.max(
      0,
      bounds.findIndex((end, i) => i > 0 && t < end) - 1,
    );
    let intervals = bounds
      .slice(0, -1)
      .map((start, i) => [start, bounds[i + 1]])
      .filter((_, i) => i !== index);
    return intervals.map(([a, b], i) => ({
      ...arcShape(
        shape,
        shape.arcStart + shape.arcSweep * a,
        shape.arcSweep * (b - a),
      ),
      id: i ? uid() : shape.id,
    }));
  }
  const shapeEdges = edges(shape),
    nearest = nearestEdge(shape, click),
    cuts = [];
  shapeEdges.forEach((edge, index) =>
    intersections(edge, cutter).forEach((p) =>
      cuts.push(index + project(p, edge.a, edge.b).t),
    ),
  );
  const end = shape.points.length - 1;
  const boundaries = [0, ...cuts.filter((t) => t > EPS && t < end - EPS), end]
    .sort((a, b) => a - b)
    .filter((t, i, all) => i === 0 || t - all[i - 1] > EPS);
  if (boundaries.length < 3) throw Error("切割边与多段线没有可用交点");
  const t = nearest.index + nearest.t;
  let index = boundaries.findIndex((bound, i) => i > 0 && t <= bound) - 1;
  index = Math.max(0, index);
  const slice = (start, finish) => {
    const at = (v) => {
      const i = Math.min(Math.floor(v), end - 1);
      return add(
        shape.points[i],
        mul(sub(shape.points[i + 1], shape.points[i]), v - i),
      );
    };
    return [
      at(start),
      ...shape.points.filter((_, i) => i > start + EPS && i < finish - EPS),
      at(finish),
    ];
  };
  return [
    [0, boundaries[index]],
    [boundaries[index + 1], end],
  ]
    .filter(([a, b]) => b - a > EPS)
    .map(([a, b], i) => ({
      ...editable(shape),
      id: i ? uid() : shape.id,
      points: slice(a, b),
    }));
}
export function extendShape(shape, cutter, click) {
  if (isArc(shape)) {
    if (fullCircle(shape)) throw Error("整圆没有可延伸的端点");
    const circle = { ...shape, arcSweep: TAU };
    const hits = intersections({ arc: circle }, cutter);
    const start =
      distance(click, shape.points[0]) < distance(click, shape.points.at(-1));
    const direction = Math.sign(shape.arcSweep),
      end = shape.arcStart + shape.arcSweep;
    const options = hits
      .map((p) => ({
        p,
        delta: mod(
          (angle(shape.arcCenter, p) - (start ? shape.arcStart : end)) *
            direction *
            (start ? -1 : 1),
        ),
      }))
      .filter(
        ({ delta }) =>
          delta > EPS && delta + Math.abs(shape.arcSweep) <= TAU + EPS,
      )
      .sort((a, b) => a.delta - b.delta);
    if (!options.length) throw Error("圆弧延伸方向与目标边没有交点");
    const delta = options[0].delta * direction;
    return arcShape(
      shape,
      start ? shape.arcStart - delta : shape.arcStart,
      shape.arcSweep + delta,
    );
  }
  const result = structuredClone(editable(shape));
  if (shape.closed) {
    if (cutter.arc) throw Error("延伸闭合区域边界时，请选择直线作为目标边");
    const edge = nearestEdge(shape, click),
      ring = edge.ring < 0 ? result.points : result.holes[edge.ring],
      n = ring.length,
      i = edge.index;
    const a = lineIntersection(
      ring[(i + n - 1) % n],
      ring[i],
      cutter.a,
      cutter.b,
      false,
      false,
    );
    const b = lineIntersection(
      ring[(i + 1) % n],
      ring[(i + 2) % n],
      cutter.a,
      cutter.b,
      false,
      false,
    );
    if (!a || !b) throw Error("相邻边与目标边平行，无法延伸此边界");
    ring[i] = a.point;
    ring[(i + 1) % n] = b.point;
  } else {
    const start =
      distance(click, shape.points[0]) < distance(click, shape.points.at(-1));
    const endpoint = start ? 0 : result.points.length - 1,
      adjacent = start ? 1 : endpoint - 1;
    const a = shape.points[adjacent],
      b = shape.points[endpoint];
    const hits = cutter.arc
      ? lineCircle({ a, b }, cutter.arc, false)
      : [lineIntersection(a, b, cutter.a, cutter.b, false, true)?.point].filter(
          Boolean,
        );
    const options = hits
      .map((point) => ({ point, t: project(point, a, b, false).t }))
      .filter((hit) => hit.t > 1 + EPS)
      .sort((a, b) => a.t - b.t);
    if (!options.length) throw Error("端点延伸方向与目标边没有交点");
    result.points[endpoint] = options[0].point;
  }
  return validateShape(result);
}
export function boxContains(point, a, b) {
  return (
    point.x >= Math.min(a.x, b.x) &&
    point.x <= Math.max(a.x, b.x) &&
    point.y >= Math.min(a.y, b.y) &&
    point.y <= Math.max(a.y, b.y)
  );
}
export function selectBox(shape, a, b, crossing) {
  const points = [shape.points, ...(shape.holes ?? [])].flat();
  if (!crossing) return points.every((p) => boxContains(p, a, b));
  if (points.some((p) => boxContains(p, a, b))) return true;
  const rect = [
    { x: a.x, y: a.y },
    { x: b.x, y: a.y },
    { x: b.x, y: b.y },
    { x: a.x, y: b.y },
  ];
  const sides = edges({ points: rect, closed: true });
  return edges(shape).some((edge) =>
    sides.some((side) => intersections(edge, side).length),
  );
}

// A uniform spatial index keeps snap searches local, including in large drawings.
export class SnapIndex {
  constructor(shapes) {
    this.edges = shapes.flatMap(edges);
    const points = shapes.flatMap((shape) => shape.points);
    const bounds = points.reduce(
      (b, p) => ({
        minX: Math.min(b.minX, p.x),
        minY: Math.min(b.minY, p.y),
        maxX: Math.max(b.maxX, p.x),
        maxY: Math.max(b.maxY, p.y),
      }),
      { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity },
    );
    this.cell = Math.max(
      100,
      Math.hypot(bounds.maxX - bounds.minX, bounds.maxY - bounds.minY) /
        Math.max(1, Math.sqrt(this.edges.length)) || 1000,
    );
    this.cells = new Map();
    this.large = [];
    for (const edge of this.edges) {
      const bounds = edge.arc
        ? {
            minX: edge.arc.arcCenter.x - edge.arc.arcRadius,
            maxX: edge.arc.arcCenter.x + edge.arc.arcRadius,
            minY: edge.arc.arcCenter.y - edge.arc.arcRadius,
            maxY: edge.arc.arcCenter.y + edge.arc.arcRadius,
          }
        : {
            minX: Math.min(edge.a.x, edge.b.x),
            maxX: Math.max(edge.a.x, edge.b.x),
            minY: Math.min(edge.a.y, edge.b.y),
            maxY: Math.max(edge.a.y, edge.b.y),
          };
      edge.bounds = bounds;
      const range = this.range(bounds);
      if ((range.x1 - range.x0 + 1) * (range.y1 - range.y0 + 1) > 256) {
        this.large.push(edge);
        continue;
      }
      for (let x = range.x0; x <= range.x1; x++)
        for (let y = range.y0; y <= range.y1; y++) {
          const key = `${x},${y}`;
          if (!this.cells.has(key)) this.cells.set(key, []);
          this.cells.get(key).push(edge);
        }
    }
  }
  range(b) {
    return {
      x0: Math.floor(b.minX / this.cell),
      x1: Math.floor(b.maxX / this.cell),
      y0: Math.floor(b.minY / this.cell),
      y1: Math.floor(b.maxY / this.cell),
    };
  }
  query(p, tolerance) {
    const bounds = {
        minX: p.x - tolerance,
        maxX: p.x + tolerance,
        minY: p.y - tolerance,
        maxY: p.y + tolerance,
      },
      r = this.range(bounds);
    let candidates;
    if ((r.x1 - r.x0 + 1) * (r.y1 - r.y0 + 1) > 10000) candidates = this.edges;
    else {
      const found = new Set(this.large);
      for (let x = r.x0; x <= r.x1; x++)
        for (let y = r.y0; y <= r.y1; y++)
          for (const edge of this.cells.get(`${x},${y}`) ?? []) found.add(edge);
      candidates = [...found];
    }
    return candidates.filter(
      ({ bounds: b }) =>
        b.minX <= bounds.maxX &&
        b.maxX >= bounds.minX &&
        b.minY <= bounds.maxY &&
        b.maxY >= bounds.minY,
    );
  }
  snap(
    p,
    {
      tolerance,
      base,
      exclude = new Set(),
      modes,
      grid = 0,
      ortho = false,
    } = {},
  ) {
    const nearby = this.query(p, tolerance).filter(
      (edge) => !exclude.has(edge.shape.id),
    );
    const candidates = [];
    const addCandidate = (point, type) => {
      const d = distance(point, p);
      if (
        d <= tolerance &&
        (!ortho ||
          !base ||
          Math.min(Math.abs(point.x - base.x), Math.abs(point.y - base.y)) <
            EPS)
      )
        candidates.push({ point, type, distance: d });
    };
    const enabled = (type) => modes?.[type] !== false;
    for (const edge of nearby) {
      if (edge.arc) {
        const shape = edge.arc;
        if (enabled("center")) addCandidate(shape.arcCenter, "center");
        if (enabled("endpoint") && !fullCircle(shape)) {
          addCandidate(shape.points[0], "endpoint");
          addCandidate(shape.points.at(-1), "endpoint");
        }
        if (enabled("midpoint")) {
          const a = shape.arcStart + shape.arcSweep / 2;
          addCandidate(
            add(shape.arcCenter, {
              x: shape.arcRadius * Math.cos(a),
              y: shape.arcRadius * Math.sin(a),
            }),
            "midpoint",
          );
        }
        if (base) {
          const d = distance(base, shape.arcCenter),
            a = angle(shape.arcCenter, base);
          if (enabled("tangent") && d > shape.arcRadius + EPS)
            for (const t of [
              a - Math.acos(shape.arcRadius / d),
              a + Math.acos(shape.arcRadius / d),
            ]) {
              const point = add(shape.arcCenter, {
                x: shape.arcRadius * Math.cos(t),
                y: shape.arcRadius * Math.sin(t),
              });
              if (onArc(shape, point)) addCandidate(point, "tangent");
            }
          if (enabled("perpendicular") && d > EPS)
            for (const sign of [1, -1]) {
              const point = add(
                shape.arcCenter,
                mul(sub(base, shape.arcCenter), (sign * shape.arcRadius) / d),
              );
              if (onArc(shape, point)) addCandidate(point, "perpendicular");
            }
        }
      } else {
        if (enabled("endpoint")) {
          addCandidate(edge.a, "endpoint");
          addCandidate(edge.b, "endpoint");
        }
        if (enabled("midpoint"))
          addCandidate(mul(add(edge.a, edge.b), 0.5), "midpoint");
        if (base && enabled("perpendicular")) {
          const projected = project(base, edge.a, edge.b, false);
          if (projected.t >= 0 && projected.t <= 1)
            addCandidate(projected.point, "perpendicular");
        }
      }
    }
    if (enabled("intersection"))
      for (let i = 0; i < nearby.length; i++)
        for (let j = i + 1; j < nearby.length; j++) {
          const a = nearby[i],
            b = nearby[j];
          if (
            a.bounds.maxX < b.bounds.minX ||
            a.bounds.minX > b.bounds.maxX ||
            a.bounds.maxY < b.bounds.minY ||
            a.bounds.minY > b.bounds.maxY
          )
            continue;
          intersections(a, b).forEach((point) =>
            addCandidate(point, "intersection"),
          );
        }
    candidates.sort((a, b) => a.distance - b.distance);
    if (candidates.length) return candidates[0];
    if (grid > 0)
      return {
        point: {
          x:
            base && ortho && Math.abs(p.x - base.x) < EPS
              ? base.x
              : Math.round(p.x / grid) * grid,
          y:
            base && ortho && Math.abs(p.y - base.y) < EPS
              ? base.y
              : Math.round(p.y / grid) * grid,
        },
        type: "grid",
      };
    return { point: p, type: null };
  }
}
