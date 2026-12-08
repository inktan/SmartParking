import * as G from "./geometry.js";
import {
  point,
  shape,
  id,
  distance,
  key,
  insertion,
  fail,
  remove,
} from "./model.js";

const move = (a, v, d) => point(a.x + v.x * d, a.y + v.y * d);
export function restoreRoads(s) {
  if (!s.roadSnapshot) {
    for (const x of s.shapes.filter((x) => x.beforeChamfer && !x.locked)) {
      x.points = x.beforeChamfer;
      x.beforeChamfer = null;
    }
    return;
  }
  if (s.shapes.some((x) => x.locked && x.role.startsWith("source-chamfer")))
    fail(409, "LOCKED", "出图道路中有新锁定对象，请解锁或撤销后再倒角复原");
  remove(s, (x) => x.role.startsWith("source-chamfer") && !x.locked);
  for (const x of s.roadSnapshot)
    if (!s.shapes.some((y) => y.id === x.id)) s.shapes.push(structuredClone(x));
  s.roadSnapshot = null;
}
export function roadGraph(s, roads) {
  let g = G.union(roads.map(G.geometry));
  if (s.shapes.some((x) => x.kind === "boundary"))
    g = g.intersection(G.buffer(G.boundary(s), -s.parameters.wallThickness));
  const edges = [];
  for (const l of G.lines(g))
    for (const e of G.segments(G.pts(l))) {
      if (e.length <= 1) continue;
      const segment = G.line([e.a, e.b]),
        owner = roads.find(
          (r) =>
            G.geometry(r).intersection(segment).getLength() >=
            segment.getLength() - 0.01,
        );
      edges.push({ ...e, owner });
    }
  const nodes = new Map();
  for (const e of edges)
    for (const [a, b] of [
      [e.a, e.b],
      [e.b, e.a],
    ]) {
      const k = key(a);
      if (!nodes.has(k)) nodes.set(k, []);
      nodes.get(k).push({ edge: e, at: a, other: b });
    }
  return { edges, nodes };
}
function arc(center, radius, start, sweep, circle = false) {
  const count = Math.max(
    8,
    Math.ceil(
      Math.abs(sweep) /
        (2 * Math.acos(Math.max(-1, 1 - 0.25 / Math.max(1, radius)))),
    ),
  );
  return shape({
    kind: "roadmark",
    layer: "车道中心线",
    generated: true,
    closed: circle,
    role: "source-chamfer" + (circle ? "-endcircle" : "-arc"),
    arcCenter: center,
    arcRadius: radius,
    arcStart: start,
    arcSweep: sweep,
    points: Array.from({ length: circle ? count : count + 1 }, (_, i) =>
      point(
        center.x + radius * Math.cos(start + (sweep * i) / count),
        center.y + radius * Math.sin(start + (sweep * i) / count),
      ),
    ),
  });
}
export function chamfer(s) {
  restoreRoads(s);
  const p = s.parameters,
    roads = s.shapes.filter((x) => x.kind === "road");
  if (!roads.length) fail(400, "NO_ROADS", "请先绘制道路再执行出图倒角");
  const { edges, nodes } = roadGraph(s, roads),
    marks = [],
    newRoads = [];
  const leaf = (a) => nodes.get(key(a)).length === 1,
    ends = (e) => (leaf(e.a) ? 1 : 0) + (leaf(e.b) ? 1 : 0);
  const eligible = (e) =>
    e.owner &&
    !e.owner.locked &&
    e.length > 1 &&
    (ends(e) !== 1 ||
      e.length >= p.chamferRadius + p.endCircleOffset + p.endCircleRadius);
  if (p.chamferRadius > 0)
    for (const values of nodes.values())
      for (let i = 0; i < values.length; i++)
        for (let j = i + 1; j < values.length; j++) {
          const a = values[i],
            b = values[j],
            r = p.chamferRadius;
          if (
            !eligible(a.edge) ||
            !eligible(b.edge) ||
            a.edge.length < r ||
            b.edge.length < r
          )
            continue;
          const u = point(
              (a.other.x - a.at.x) / a.edge.length,
              (a.other.y - a.at.y) / a.edge.length,
            ),
            v = point(
              (b.other.x - b.at.x) / b.edge.length,
              (b.other.y - b.at.y) / b.edge.length,
            );
          if (Math.abs(u.x * v.x + u.y * v.y) > 1e-7) continue;
          const center = point(
              a.at.x + (u.x + v.x) * r,
              a.at.y + (u.y + v.y) * r,
            ),
            startPoint = move(a.at, u, r),
            endPoint = move(a.at, v, r),
            start = Math.atan2(
              startPoint.y - center.y,
              startPoint.x - center.x,
            ),
            end = Math.atan2(endPoint.y - center.y, endPoint.x - center.x);
          let sweep = end - start;
          while (sweep > Math.PI) sweep -= Math.PI * 2;
          while (sweep < -Math.PI) sweep += Math.PI * 2;
          marks.push(arc(center, r, start, sweep));
        }
  for (const e of edges) {
    if (!e.owner || e.owner.locked) continue;
    let a = e.a,
      b = e.b;
    const u = point((b.x - a.x) / e.length, (b.y - a.y) / e.length),
      n = ends(e);
    if (n === 1 && e.length >= p.endCircleOffset) {
      const first = leaf(a),
        end = first ? a : b,
        v = first ? u : point(-u.x, -u.y);
      const centerOf = (x) =>
        point(
          x.points.reduce((n, v) => n + v.x, 0) / x.points.length,
          x.points.reduce((n, v) => n + v.y, 0) / x.points.length,
        );
      if (
        !s.shapes.some(
          (x) =>
            x.kind === "ramp" &&
            distance(end, x.placementPoint ?? centerOf(x)) < 2000,
        ) &&
        p.endCircleRadius > 0
      ) {
        const center = move(end, v, p.endCircleOffset);
        marks.push(arc(center, p.endCircleRadius, 0, Math.PI * 2, true));
        if (first) a = move(center, v, p.endCircleRadius);
        else b = move(center, v, p.endCircleRadius);
      }
    } else if (
      n === 2 &&
      e.length >= p.endCircleOffset * 2 &&
      p.endCircleRadius > 0
    ) {
      const c = move(a, u, -p.endCircleOffset),
        d = move(b, u, p.endCircleOffset);
      marks.push(
        arc(c, p.endCircleRadius, 0, Math.PI * 2, true),
        arc(d, p.endCircleRadius, 0, Math.PI * 2, true),
      );
      a = move(c, u, -p.endCircleRadius);
      b = move(d, u, p.endCircleRadius);
    }
    if (distance(a, b) > 1)
      newRoads.push({
        ...structuredClone(e.owner),
        id: id(),
        points: [a, b],
        closed: false,
        generated: true,
        role: "source-chamfer-line:" + e.owner.id,
        beforeChamfer: null,
      });
  }
  s.roadSnapshot = structuredClone(roads);
  remove(s, (x) => x.kind === "road" && !x.locked);
  s.shapes.push(...newRoads, ...marks);
}
export function returnQuery(s) {
  const roads = s.roadSnapshot ?? s.shapes.filter((x) => x.kind === "road");
  if (!roads.length) fail(400, "NO_ROADS", "请先绘制车道，再查询回车候选");
  const bound = s.shapes.some((x) => x.kind === "boundary")
    ? G.buffer(G.boundary(s), -s.parameters.wallThickness)
    : null;
  const { edges, nodes } = roadGraph(s, roads),
    cars = s.shapes
      .filter(
        (x) =>
          x.kind === "parking" && (!bound || bound.covers(G.at(insertion(x)))),
      )
      .sort((a, b) => a.id.localeCompare(b.id)),
    issues = [],
    seen = new Set();
  for (const e of edges) {
    let { a, b } = e;
    if (Math.abs(b.x - a.x) >= Math.abs(b.y - a.y) ? a.x > b.x : a.y < b.y)
      [a, b] = [b, a];
    const first = nodes.get(key(a)).length === 1,
      last = nodes.get(key(b)).length === 1;
    let target, code, message;
    if (first || last) {
      if (e.length < s.parameters.endLength) continue;
      target = first ? a : b;
      code = "RETURN_END_REVIEW";
      message = "尽端回车候选";
    } else if (e.length > s.parameters.loopReturnLength) {
      const t = s.parameters.loopReturnLength / e.length;
      target = point(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
      code = "RETURN_LOOP_REVIEW";
      message = "环道联通候选";
    }
    if (!target) continue;
    const car = [...cars].sort(
        (a, b) =>
          distance(insertion(a), target) - distance(insertion(b), target),
      )[0],
      owner = e.owner?.id;
    if (!car) {
      issues.push({
        code: "RETURN_WITHOUT_PARKING",
        message: message + "：当前范围内没有停车实例",
        shapeIds: owner ? [owner] : [],
        location: target,
      });
      continue;
    }
    const k = code + car.id;
    if (seen.has(k)) continue;
    seen.add(k);
    issues.push({
      code,
      message:
        message +
        "：最近车位" +
        (car.label || "") +
        `，定位点距查询位置${(distance(insertion(car), target) / 1000).toFixed(1)}m；请复核`,
      shapeIds: owner ? [car.id, owner] : [car.id],
      location: G.pts(G.geometry(car).getCentroid())[0],
    });
  }
  return issues;
}
