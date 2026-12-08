import * as G from "./geometry.js";
import { shape, point, distance, remove } from "./model.js";
import { phase, counter, gauge, pulse } from "./calculation-monitor.js";
import { assertRoadNetwork } from "./routing.js";
import { assertObjectBudget } from "./calculation-budget.js";

// Parking bays are rectangles. SAT avoids a topology overlay for two rectangles
// after the R-tree has narrowed the search to their immediate neighbours.
export function rectanglesOverlap(a, b) {
  for (const ring of [a, b])
    for (const edge of [0, 1]) {
      const p = ring[edge],
        q = ring[edge + 1],
        length = distance(p, q);
      const ux = (q.x - p.x) / length,
        uy = (q.y - p.y) / length;
      const interval = (ps) => {
        let lo = Infinity,
          hi = -Infinity;
        for (const p of ps) {
          const value = p.x * ux + p.y * uy;
          lo = Math.min(lo, value);
          hi = Math.max(hi, value);
        }
        return [lo, hi];
      };
      const x = interval(a),
        y = interval(b);
      if (Math.min(x[1], y[1]) - Math.max(x[0], y[0]) <= 0.01) return false;
    }
  return true;
}

export function roadChains(s) {
  const groups = [];
  for (const road of s.shapes.filter((x) => x.kind === "road"))
    for (const edge of G.segments(road.points)) {
      if (edge.length <= 1) continue;
      let ux = (edge.b.x - edge.a.x) / edge.length,
        uy = (edge.b.y - edge.a.y) / edge.length;
      if (ux < -1e-6 || (Math.abs(ux) <= 1e-6 && uy < 0)) {
        ux = -ux;
        uy = -uy;
      }
      let group = groups.find(
        (x) => Math.abs(x.ux - ux) + Math.abs(x.uy - uy) < 1e-6,
      );
      if (!group) {
        group = { ux, uy, chains: [] };
        groups.push(group);
      }
      const normal = -edge.a.x * uy + edge.a.y * ux;
      const start = edge.a.x * ux + edge.a.y * uy,
        end = edge.b.x * ux + edge.b.y * uy;
      group.chains.push({
        normal,
        lo: Math.min(start, end),
        hi: Math.max(start, end),
        width: road.width > 0 ? road.width : s.parameters.roadWidth,
        roadIds: [road.id],
      });
    }
  for (const group of groups) {
    const merged = [];
    for (const chain of group.chains.sort(
      (a, b) => a.normal - b.normal || a.lo - b.lo,
    )) {
      const previous = merged.at(-1);
      if (
        previous &&
        Math.abs(previous.normal - chain.normal) < 0.01 &&
        previous.width === chain.width &&
        chain.lo <= previous.hi + 0.01
      ) {
        previous.hi = Math.max(previous.hi, chain.hi);
        previous.roadIds.push(...chain.roadIds);
      } else merged.push({ ...chain });
    }
    group.chains = merged;
  }
  return groups;
}

// Return false for fixed bay grids or an explicit start-point edit: those need
// the constraint-preserving row editor. Ordinary route rows are generated once.
export function parkingStationPlan(low, high, p) {
  const width = p.bayWidth,
    gap = p.columnSize + p.clearance,
    group = p.baysPerColumn,
    pitch = group * width + gap,
    minWidth = p.allowMini ? Math.min(width, p.miniWidth) : width;
  // A periodic row is an integer interval. Division determines its first and
  // last slot directly; no 50 mm stepping or per-slot search is needed.
  const firstModule = Math.floor((low - gap) / pitch);
  const firstSlot = Math.min(
    group,
    Math.max(0, Math.ceil((low - firstModule * pitch - gap - 0.01) / width)),
  );
  const first = firstModule * group + firstSlot;
  const lastModule = Math.floor((high - minWidth - gap + 0.01) / pitch);
  const lastSlot = Math.min(
    group - 1,
    Math.floor((high - minWidth - lastModule * pitch - gap + 0.01) / width),
  );
  const last = lastModule * group + lastSlot;
  const module = Math.floor(first / group),
    slot = first - module * group;
  return {
    count: Math.max(0, last - first + 1),
    first: module * pitch + gap + slot * width,
    slot,
    gap,
  };
}

export function layoutRoadChains(s, targetId, progress, startPoint) {
  if (
    startPoint ||
    s.shapes.some((x) => x.kind === "parking" && (!x.generated || x.locked))
  )
    return false;
  const groups = phase("编译车道串", () => roadChains(s));
  if (!groups.length) return false;
  const p = s.parameters;
  const target = targetId
    ? s.shapes.find((x) => x.id === targetId && x.closed)
    : null;
  if (targetId && !target) return false;
  const targetGeometry = target ? G.geometry(target) : null;
  remove(
    s,
    (x) =>
      x.generated &&
      !x.locked &&
      ["parking", "column"].includes(x.kind) &&
      (!targetGeometry || targetGeometry.covers(G.geometry(x))),
  );
  const retained = s.shapes.filter((x) => x.kind === "parking");
  phase("排布前车道校验", () => assertRoadNetwork(s));
  const free = phase("编译路网两侧空间", () => {
    let region = G.buffer(G.boundary(s), -p.wallThickness);
    if (targetGeometry) region = region.intersection(targetGeometry);
    region = region.difference(G.roadSpace(s));
    const blocked = [
      ...G.obstacles(s).map((x) => x.g),
      ...retained.map(G.geometry),
    ];
    return blocked.length ? region.difference(G.union(blocked)) : region;
  });
  const occupied = new G.SpatialIndex();
  for (const car of retained) occupied.add(G.geometry(car), car.points);
  const chainCount = groups.reduce(
    (sum, group) => sum + group.chains.length,
    0,
  );
  gauge("layoutStrategy", "road-chain");
  gauge("layoutStrategyIndex", 1);
  gauge("layoutStrategyTotal", 1);
  gauge("roadChains", chainCount);
  gauge("stripsTotal", chainCount * 2);
  let done = 0;
  const types = [
    ["standard", p.bayWidth, p.bayLength],
    ...(p.allowMini ? [["mini", p.miniWidth, p.miniLength]] : []),
    ...(p.allowParallel
      ? [["parallel", p.parallelLength, p.parallelWidth]]
      : []),
  ];
  for (const group of groups) {
    const { ux, uy } = group;
    const project = (x, y) => x * ux + y * uy;
    const min = Math.min(...group.chains.map((x) => x.lo)),
      max = Math.max(...group.chains.map((x) => x.hi));
    // The spine junction is a shared datum for every parallel branch and side.
    const transverse = groups
      .filter((x) => Math.abs(x.ux * ux + x.uy * uy) < 1e-6)
      .flatMap((x) =>
        x.chains.map((chain) => ({
          value: project(-x.uy * chain.normal, x.ux * chain.normal),
          length: chain.hi - chain.lo,
        })),
      )
      .sort((a, b) => b.length - a.length)[0];
    const junction = transverse?.value ?? min;
    const sign = Math.abs(junction - max) < Math.abs(junction - min) ? -1 : 1;
    const datum =
      junction + sign * ((transverse ? p.roadWidth / 2 : 0) + p.startOffset);
    for (const chain of group.chains)
      for (const side of [1, -1]) {
        const world = (along, depth) =>
          point(ux * along - uy * depth, uy * along + ux * depth);
        const near = chain.normal + (side * chain.width) / 2;
        const outline = G.polygon([
          world(chain.lo, near),
          world(chain.hi, near),
          world(chain.hi, near + side * p.bayLength),
          world(chain.lo, near + side * p.bayLength),
        ]);
        const pieces = phase("裁剪车道侧停车带", () =>
          G.polygons(free.intersection(outline)).map((g) =>
            G.prepared(G.transform(g, ux, uy, -uy, ux, point(0, 0)), 0.01),
          ),
        );
        gauge("strip", ++done);
        if (pieces.length)
          phase("逐位试排", () => {
            const low = sign > 0 ? chain.lo - datum : datum - chain.hi;
            const high = sign > 0 ? chain.hi - datum : datum - chain.lo;
            const plan = parkingStationPlan(low, high, p);
            counter("arithmeticRowPlans");
            counter("plannedRowSlots", plan.count);
            for (
              let index = 0, station = plan.first;
              index < plan.count;
              index++,
                station +=
                  p.bayWidth +
                  ((plan.slot + index) % p.baysPerColumn === 0 ? plan.gap : 0)
            ) {
              counter("parkingAttempts");
              for (const [type, width, depth] of types) {
                if (station + width > high + 0.01) continue;
                const local = G.polygon(
                  G.rect(
                    datum + sign * (station + width / 2),
                    near + (side * depth) / 2,
                    width,
                    depth,
                  ),
                );
                counter("chainCoverageTests");
                if (!pieces.some((piece) => piece.covers(local))) continue;
                let points = [
                  world(datum + sign * station, near),
                  world(datum + sign * (station + width), near),
                  world(datum + sign * (station + width), near + side * depth),
                  world(datum + sign * station, near + side * depth),
                ];
                if (type === "parallel")
                  points = [points[3], points[0], points[1], points[2]];
                const geometry = G.polygon(points);
                if (
                  occupied
                    .query(geometry)
                    .some((other) => rectanglesOverlap(points, other))
                )
                  continue;
                const label =
                  type === "standard"
                    ? `停车位_${width}*${depth}`
                    : type === "mini"
                      ? `微型车位_${width}*${depth}`
                      : `平行停车位_${width}*${depth}`;
                const car = shape({
                  kind: "parking",
                  points,
                  generated: true,
                  role: "road-chain",
                  parkingType: type,
                  layer: label,
                  symbolId: "停车位_::" + label,
                  parkingRoadId: chain.roadIds[0],
                  parkingSide: side,
                  parkingStation: station,
                });
                assertObjectBudget(s);
                s.shapes.push(car);
                occupied.add(geometry, points);
                counter("parkingPlacements");
                gauge("currentShapes", s.shapes.length);
                break;
              }
              if (index % 32 === 0) pulse();
            }
          });
        counter("roadChainSidesCompleted");
        progress(Math.floor((done * 90) / (chainCount * 2)));
      }
  }
  return true;
}
