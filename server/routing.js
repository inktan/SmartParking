import DistanceOp from "jsts/org/locationtech/jts/operation/distance/DistanceOp.js";
import FlatQueue from "flatqueue";
import * as G from "./geometry.js";
import { gauge, counter, pulse, phase } from "./calculation-monitor.js";
import { point, shape, key, distance, fail } from "./model.js";
import { lockedParkingAccess, parkingAccessIssues } from "./parking-access.js";
import { garageRegions } from "./boundary-groups.js";

export function serveLockedParking(s, free) {
  const inside = G.buffer(G.boundary(s), -s.parameters.wallThickness);
  const obstacles = roadObstacles(s);
  for (const access of lockedParkingAccess(s)) {
    if (
      !inside.covers(access.forecourt) ||
      obstacles.some(
        (o) =>
          o.shape.id !== access.car.id && G.collides(o.g, access.forecourt),
      )
    )
      fail(
        422,
        "LOCKED_PARKING_ACCESS",
        "锁定车位进出侧空间被占用或超出边界，请调整车位方向或障碍物",
      );
    const space = G.roadSpace(s);
    if (
      G.coversWithinPrecision(space, access.maneuver) ||
      G.coversWithinPrecision(space, access.adjacentManeuver)
    )
      continue;
    if (!free.covers(access.centerline))
      fail(
        422,
        "LOCKED_PARKING_ACCESS",
        "锁定车位进出侧无法布置足宽车道，请调整局部范围或车位方向",
      );
    s.shapes.push(
      shape({
        kind: "road",
        layer: "车道中心线",
        closed: false,
        generated: true,
        width: s.parameters.roadWidth,
        role: "locked-parking-access",
        points: G.pts(access.centerline),
      }),
    );
  }
}

// Parking that survives a route refresh is fixed geometry, including locked bays.
export function roadObstacles(s) {
  return [
    ...G.obstacles(s),
    ...s.shapes
      .filter((x) => x.kind === "parking")
      .map((x) => ({ shape: x, g: G.geometry(x) })),
  ];
}

export function roadComponents(s, region = null) {
  const inside = region
    ? G.buffer(region, -s.parameters.wallThickness)
    : s.shapes.some((x) => x.kind === "boundary")
      ? G.buffer(G.boundary(s), -s.parameters.wallThickness)
      : null;
  const roads = s.shapes.filter((x) => x.kind === "road");
  // Connectivity outside the garage cannot connect two internal aisles.
  const entries = roads.flatMap((r) =>
    G.lines(inside ? G.geometry(r).intersection(inside) : G.geometry(r)).map(
      (g) => ({ shape: r, g }),
    ),
  );
  const groups = [];
  const index = new G.SpatialIndex();
  for (const entry of entries) index.add(entry.g, entry);
  const pending = new Set(entries);
  while (pending.size) {
    const group = [pending.values().next().value];
    pending.delete(group[0]);
    for (let i = 0; i < group.length; i++) {
      for (const entry of index.query(group[i].g, 0.01)) {
        if (!pending.has(entry)) continue;
        if (group[i].g.distance(entry.g) <= 0.01) {
          group.push(entry);
          pending.delete(entry);
        }
      }
    }
    groups.push(group);
  }
  return groups;
}

export function assertRoadNetwork(s) {
  const roads = s.shapes.filter((x) => x.kind === "road");
  if (!roads.length)
    fail(422, "NO_FEASIBLE_ROUTES", "当前范围无法生成满足宽度要求的车道");
  const inside = G.buffer(G.boundary(s), -s.parameters.wallThickness);
  const obstacles = new G.SpatialIndex();
  for (const o of roadObstacles(s)) obstacles.add(o.g);
  const footprints = G.roadSpaceParts(s);
  const space = G.union(footprints);
  const outsideArea = Math.max(
    space.difference(inside).getArea(),
    ...footprints.map((g) => g.difference(inside).getArea()),
  );
  const collisionArea = Math.max(
    ...footprints.map((g) =>
      obstacles.query(g).some((o) => G.collides(g, o)) ? 2 : 0,
    ),
  );
  if (outsideArea > 1 || collisionArea > 1)
    fail(
      422,
      "INVALID_ROAD_NETWORK",
      outsideArea > 1
        ? `车道转接处超出墙内边界 ${(outsideArea / 1e6).toFixed(3)} ㎡`
        : `车道与固定车位或障碍物重叠 ${(collisionArea / 1e6).toFixed(3)} ㎡`,
    );
  if (garageRegions(s).some((region) => roadComponents(s, region).length > 1))
    fail(
      422,
      "DISCONNECTED_ROUTES",
      "无法在地库内部连通全部车道，请调整固定车位、障碍物或保留道路",
    );
  const issues = parkingAccessIssues(s);
  if (issues.length) fail(422, issues[0].code, issues[0].message);
}

// Join aisle components with shortest visible paths through the centreline free space.
// Vertices of the clearance-expanded obstacles provide routes around fixed bays.
export function orthogonalConnection(points, angle, safe) {
  const [a, b] = points.map((p) => G.turn(p, -angle));
  if (Math.abs(a.x - b.x) < 0.01 || Math.abs(a.y - b.y) < 0.01)
    return safe.covers(G.line(points)) ? points : null;
  for (const elbow of [point(a.x, b.y), point(b.x, a.y)]) {
    const path = [points[0], G.turn(elbow, angle), points[1]];
    if (safe.covers(G.line(path))) return path;
  }
  return null;
}

export function connectRoads(
  s,
  free,
  angle = (s.parameters.roadAngle * Math.PI) / 180,
) {
  return phase("路网连通搜索", () => connectRoadNetwork(s, free, angle));
}

function connectRoadNetwork(s, free, angle) {
  let groups = roadComponents(s);
  if (groups.length <= 1) return;
  const safe = G.prepared(free);
  // Join directly visible components before building an obstacle visibility graph.
  const geometries = groups.map((group) => G.union(group.map((e) => e.g)));
  const groupIndex = new G.SpatialIndex();
  geometries.forEach((g, i) => groupIndex.add(g, i));
  const parents = groups.map((_, i) => i);
  const root = (i) => {
    while (parents[i] !== i) {
      parents[i] = parents[parents[i]];
      i = parents[i];
    }
    return i;
  };
  const direct = [];
  for (let i = 0; i < groups.length; i++)
    for (let j = i + 1; j < groups.length; j++) {
      const points = DistanceOp.nearestPoints(geometries[i], geometries[j]).map(
        (p) => point(p.x, p.y),
      );
      direct.push({ i, j, points, length: distance(...points) });
    }
  const ordered = direct.sort((a, b) => a.length - b.length);
  // Exhaust axis-aligned joins first. Diagonal links are an obstacle/boundary
  // fallback, not a shortcut across otherwise regular parking rows.
  for (const orthogonal of [true, false])
    for (const edge of ordered) {
      if (root(edge.i) === root(edge.j) || edge.length <= 0.01) continue;
      counter("routingDirectTests");
      const path = orthogonal
        ? orthogonalConnection(edge.points, angle, safe)
        : edge.points;
      if (!path) continue;
      const connector = G.line(path);
      if (!safe.covers(connector)) continue;
      s.shapes.push(
        shape({
          kind: "road",
          layer: "车道中心线",
          closed: false,
          generated: true,
          width: s.parameters.roadWidth,
          role: "fishbone-link",
          points: path,
        }),
      );
      parents[root(edge.i)] = root(edge.j);
      for (const i of groupIndex.query(connector, 0.01))
        if (geometries[i].distance(connector) <= 0.01)
          parents[root(i)] = root(edge.j);
    }
  groups = roadComponents(s);
  if (groups.length <= 1) return;
  const vertices = G.polygons(free).flatMap((p) => [
    ...G.pts(p.getExteriorRing()).slice(0, -1),
    ...Array.from({ length: p.getNumInteriorRing() }, (_, i) =>
      G.pts(p.getInteriorRingN(i)).slice(0, -1),
    ).flat(),
  ]);
  const nodes = new Map();
  const add = (p) => nodes.set(key(p), p);
  vertices.forEach(add);
  for (const group of groups)
    for (const entry of group) G.pts(entry.g).forEach(add);
  const remainingGeometries = groups.map((group) =>
    G.union(group.map((e) => e.g)),
  );
  for (let i = 0; i < groups.length; i++)
    for (let j = i + 1; j < groups.length; j++) {
      const a = remainingGeometries[i];
      const b = remainingGeometries[j];
      DistanceOp.nearestPoints(a, b).forEach((p) => add(point(p.x, p.y)));
    }
  const ps = [...nodes.values()];
  gauge("routingNodes", ps.length);
  gauge("routingPairs", (ps.length * (ps.length - 1)) / 2);
  if (ps.length > 1200)
    fail(422, "ROUTING_LIMIT", "道路连接区域过于复杂，请缩小局部寻路范围");
  // Build visibility only for nodes A* actually expands. Reuse each undirected
  // edge across nodes and later component joins, including failed visibility.
  const graph = new Array(ps.length);
  const edgeCache = new Map();
  const neighbors = (i) =>
    (graph[i] ??= (() => {
      const edges = [];
      for (let j = 0; j < ps.length; j++) {
        if (i === j) continue;
        const key = Math.min(i, j) * ps.length + Math.max(i, j);
        if (!edgeCache.has(key)) {
          counter("routingPairsTested");
          if (j % 128 === 0) pulse();
          const points = [ps[Math.min(i, j)], ps[Math.max(i, j)]];
          const orthogonal = orthogonalConnection(points, angle, safe);
          const path = orthogonal ?? points;
          const edge = G.line(path);
          edgeCache.set(
            key,
            orthogonal || safe.covers(edge)
              ? [
                  edge.getLength() * (orthogonal ? 1 : 1.5),
                  path.length === 3 ? path[1] : null,
                ]
              : null,
          );
        } else counter("routingVisibilityCacheHits");
        const entry = edgeCache.get(key);
        if (entry) edges.push([j, ...entry]);
      }
      return edges;
    })());
  while (groups.length > 1) {
    const source = G.union(groups[0].map((e) => e.g));
    const targets = G.union(groups.slice(1).flatMap((g) => g.map((e) => e.g)));
    const costs = ps.map((p) =>
      source.distance(G.at(p)) <= 0.01 ? 0 : Infinity,
    );
    const prev = ps.map(() => -1),
      bends = ps.map(() => null),
      visited = new Set();
    // Multi-source A*: Euclidean distance to any remaining component is an
    // admissible heuristic. Visibility edges already reserve the full width.
    const heuristic = ps.map((p) => targets.distance(G.at(p)));
    const queue = new FlatQueue();
    costs.forEach((cost, i) => {
      if (cost === 0) queue.push(i, heuristic[i]);
    });
    const targetNodes = heuristic.map((d) => d <= 0.01);
    let end = -1;
    while (queue.length) {
      const next = queue.pop();
      if (visited.has(next)) continue;
      if (targetNodes[next]) {
        end = next;
        break;
      }
      visited.add(next);
      counter("routingExpandedNodes");
      for (const [j, length, bend] of neighbors(next))
        if (costs[next] + length < costs[j]) {
          costs[j] = costs[next] + length;
          prev[j] = next;
          bends[j] = bend;
          queue.push(j, costs[j] + heuristic[j]);
        }
    }
    if (end < 0)
      fail(
        422,
        "DISCONNECTED_ROUTES",
        "固定车位或障碍物隔断了车道，无法生成内部完全连通的路网",
      );
    const path = [];
    for (let i = end; i >= 0; i = prev[i]) {
      path.unshift(ps[i]);
      if (bends[i]) path.unshift(bends[i]);
    }
    s.shapes.push(
      shape({
        kind: "road",
        layer: "车道中心线",
        closed: false,
        generated: true,
        width: s.parameters.roadWidth,
        points: path,
      }),
    );
    const joined = roadComponents(s);
    if (joined.length >= groups.length)
      fail(422, "DISCONNECTED_ROUTES", "道路连接未形成有效交点，请调整道路");
    groups = joined;
  }
}
