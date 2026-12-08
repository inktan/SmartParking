import * as G from "./geometry.js";
import { phase, gauge, counter, pulse } from "./calculation-monitor.js";
import { point, shape, distance, fail, remove } from "./model.js";
import { restoreRoads } from "./roads.js";
import { assertRoadNetwork } from "./routing.js";
import { lockedParkingAccess } from "./parking-access.js";
import { alignBackToBack } from "./parking-row-alignment.js";
import { layoutRoadChains } from "./road-chain-layout.js";
import { assertObjectBudget } from "./calculation-budget.js";

export function cutStrips(s) {
  const p = s.parameters,
    bound = G.buffer(G.boundary(s), -p.wallThickness),
    cells = G.polygons(bound.difference(G.roadSpace(s))),
    edge = bound.getBoundary(),
    result = [];
  for (const cell of cells) {
    let remaining = cell;
    const rings = [
      cell.getExteriorRing(),
      ...Array.from({ length: cell.getNumInteriorRing() }, (_, i) =>
        cell.getInteriorRingN(i),
      ),
    ];
    const edges = rings
      .flatMap((r) => G.segments(G.pts(r)))
      .filter((e) => e.length > 1)
      .sort((a, b) => b.length - a.length);
    for (const e of edges) {
      if (G.line([e.a, e.b]).intersection(edge).getLength() > 1) continue;
      let nx = -(e.b.y - e.a.y) / e.length,
        ny = (e.b.x - e.a.x) / e.length;
      const mid = point((e.a.x + e.b.x) / 2, (e.a.y + e.b.y) / 2);
      const inside = (sign) =>
        cell.covers(
          G.at(point(mid.x + sign * nx * 304.8, mid.y + sign * ny * 304.8)),
        );
      if (!inside(1)) {
        if (!inside(-1)) continue;
        nx = -nx;
        ny = -ny;
      }
      const strip = G.polygon([
        e.a,
        e.b,
        point(e.b.x + nx * p.bayLength, e.b.y + ny * p.bayLength),
        point(e.a.x + nx * p.bayLength, e.a.y + ny * p.bayLength),
      ]);
      const region = G.polygons(remaining.intersection(strip))
        .filter((g) => g.getExteriorRing().getNumPoints() >= 5)
        .sort((a, b) => b.getArea() - a.getArea())[0];
      if (!region || region.getArea() < 9290304) continue;
      result.push({ region, a: e.a, b: e.b, normal: point(nx, ny) });
      remaining = remaining.difference(G.buffer(strip, 1));
    }
  }
  return result;
}
export function layout(s, targetId, progress = () => {}, startPoint = null) {
  if (!s.roadSnapshot && layoutRoadChains(s, targetId, progress, startPoint))
    return;
  if (startPoint) return layoutTrial(s, targetId, progress, startPoint, "road");
  // Compare complete layouts after back-to-back alignment, so a better scan
  // phase cannot win by counting bays that the alignment pass later removes.
  let best = null,
    bestCount = -1,
    firstError;
  const strategies = ["road", "reverse", "legacy"];
  const shared = {};
  for (let i = 0; i < strategies.length; i++) {
    gauge("layoutStrategy", strategies[i]);
    gauge("layoutStrategyIndex", i + 1);
    gauge("layoutStrategyTotal", strategies.length);
    const candidate = structuredClone(s);
    try {
      phase("排布策略试算", () =>
        layoutTrial(
          candidate,
          targetId,
          (value) => progress(Math.floor((i * 90 + value) / strategies.length)),
          null,
          strategies[i],
          shared,
        ),
      );
    } catch (error) {
      if (!["LOCKED_ROW_ALIGNMENT", "ROW_TYPE_ALIGNMENT"].includes(error.code))
        throw error;
      firstError ??= error;
      continue;
    }
    const count = candidate.shapes.filter(
      (x) => x.kind === "parking" && x.parkingType !== "end",
    ).length;
    // Equal counts keep the road-side start, which is evaluated first.
    if (count > bestCount) {
      best = candidate;
      bestCount = count;
    }
  }
  if (!best) throw firstError;
  Object.assign(s, best);
}

function layoutTrial(s, targetId, progress, startPoint, strategy, shared = {}) {
  if (s.roadSnapshot) restoreRoads(s);
  const p = s.parameters,
    bound = (shared.bound ??= G.buffer(G.boundary(s), -p.wallThickness)),
    roads = s.shapes.filter((x) => x.kind === "road");
  if (!roads.length) fail(400, "NO_ROADS", "请先绘制车道，再刷新兜圈排位");
  let target = null;
  if (targetId) {
    const x = s.shapes.find(
      (x) => x.id === targetId && x.closed && x.kind !== "parking",
    );
    if (!x) fail(400, "NO_REGION", "请选择一个闭合区域局部刷新");
    target = G.geometry(x);
  }
  let strips = (shared.strips ??= phase("切分停车带", () => cutStrips(s)));
  gauge("stripsTotal", strips.length);
  if (startPoint) {
    const strip = strips.find((x) => x.region.covers(G.at(startPoint)));
    if (!strip)
      fail(400, "NO_ROW", "请点击车道旁目标一排停车区域，不能点在车道中心线上");
    strips = [strip];
    target = strip.region;
  }
  remove(
    s,
    (x) =>
      x.generated &&
      !x.locked &&
      ["parking", "column"].includes(x.kind) &&
      (!target || target.covers(G.geometry(x))),
  );
  phase("排布前车道校验", () => assertRoadNetwork(s));
  const occupied = new G.SpatialIndex();
  const roadIndex = new G.SpatialIndex();
  for (const part of (shared.roadParts ??= G.roadSpaceParts(s)))
    roadIndex.add(part);
  const fixed = [
    ...lockedParkingAccess(s).map((access) => access.forecourt),
    ...G.obstacles(s).map((x) => x.g),
    ...s.shapes.filter((x) => x.kind === "parking").map(G.geometry),
  ];
  const fixedIndex = new G.SpatialIndex();
  for (const g of fixed) fixedIndex.add(g);
  for (const x of s.shapes.filter((x) => x.kind === "parking"))
    occupied.add(G.geometry(x));
  let tried = 0,
    done = 0;
  const modifiableIds = new Set();
  phase("逐位试排", () => {
    for (const strip of strips) {
      gauge("strip", done + 1);
      pulse();
      if (target && !target.intersects(strip.region)) continue;
      const region = target ? strip.region.intersection(target) : strip.region;
      if (region.isEmpty()) continue;
      const length = distance(strip.a, strip.b);
      let ux = (strip.b.x - strip.a.x) / length,
        uy = (strip.b.y - strip.a.y) / length,
        origin = strip.a;
      if (ux < -1e-6 || (Math.abs(ux) < 1e-6 && uy < 0)) {
        ux = -ux;
        uy = -uy;
        origin = strip.b;
      }
      const extended = G.line([
        point(origin.x - ux * p.roadWidth, origin.y - uy * p.roadWidth),
        point(
          origin.x + ux * (length + p.roadWidth),
          origin.y + uy * (length + p.roadWidth),
        ),
      ]);
      const crossings = roads.flatMap((r) => {
        const g = extended.intersection(G.geometry(r));
        return !g.isEmpty() && g.getDimension() === 0 ? G.pts(g) : [];
      });
      const projected = crossings.map(
        (v) => (v.x - origin.x) * ux + (v.y - origin.y) * uy,
      );
      const nearStart = Math.min(...projected.map((v) => Math.abs(v)));
      const nearEnd = Math.min(...projected.map((v) => Math.abs(v - length)));
      const flip =
        strategy === "legacy"
          ? crossings.length === 1
          : strategy === "reverse"
            ? nearEnd >= nearStart
            : nearEnd < nearStart;
      if (flip) {
        origin = point(origin.x + ux * length, origin.y + uy * length);
        ux = -ux;
        uy = -uy;
      }
      if (startPoint) {
        const end = point(origin.x + ux * length, origin.y + uy * length);
        if (distance(startPoint, end) < distance(startPoint, origin)) {
          origin = end;
          ux = -ux;
          uy = -uy;
        }
      }
      const { x: nx, y: ny } = strip.normal,
        toLocal = (g) => G.transform(g, ux, uy, nx, ny, origin),
        local = toLocal(region),
        localBound = toLocal(bound),
        regionTest = G.buffer(local, 10),
        obstacleIndex = new G.SpatialIndex();
      for (const g of fixed) {
        const t = toLocal(g);
        obstacleIndex.add(t);
      }
      const env = local.getEnvelopeInternal(),
        y = env.getMinY();
      let x = env.getMinX() + p.startOffset,
        parkingCount = 0,
        previous = "standard";
      const world = (a, b) =>
        point(origin.x + ux * a + nx * b, origin.y + uy * a + ny * b);
      for (let loop = 0; loop < 10000; loop++) {
        const saved = x;
        const tryCar = (type, w, h, search) => {
          const gap =
            parkingCount % p.baysPerColumn === 0
              ? p.columnSize + p.clearance
              : 0;
          for (let step = 0; ; step++) {
            counter("parkingAttempts");
            if (tried % 128 === 0) pulse();
            if (++tried > 300000)
              fail(
                422,
                "CALCULATION_LIMIT",
                "兜圈试排超过计算上限，请缩小局部区域",
              );
            const pos = saved + step * 50,
              box = G.polygon(
                G.rect(pos + (w + gap) / 2, y + h / 2, w + gap, h),
              );
            const forecourt = G.buffer(
              G.polygon([
                point(pos, y - p.roadWidth * 0.8),
                point(pos + w + gap, y - p.roadWidth),
                point(pos + w + gap, y + h),
                point(pos, y + h),
              ]),
              -10,
            );
            const blocked = obstacleIndex
              .query(forecourt)
              .some((o) => o.intersects(forecourt));
            if (
              !blocked &&
              regionTest.covers(G.buffer(box, -10)) &&
              G.pts(forecourt)
                .slice(0, -1)
                .filter((v) => localBound.covers(G.at(v))).length > 2
            ) {
              let points = [
                world(pos + gap, y),
                world(pos + w + gap, y),
                world(pos + w + gap, y + h),
                world(pos + gap, y + h),
              ];
              if (type === "parallel")
                points = [points[3], points[0], points[1], points[2]];
              const g = G.polygon(points);
              if (
                bound.covers(g) &&
                !roadIndex.query(g).some((o) => G.collides(o, g)) &&
                !fixedIndex.query(g).some((o) => G.collides(o, g)) &&
                !occupied.query(g).some((o) => G.collides(o, g))
              ) {
                const label =
                  type === "mini"
                    ? `微型车位_${p.miniWidth}*${p.miniLength}`
                    : type === "parallel"
                      ? `平行停车位_${p.parallelWidth}*${p.parallelLength}`
                      : `停车位_${p.bayWidth}*${p.bayLength}`;
                return {
                  car: shape({
                    kind: "parking",
                    layer: label,
                    parkingType: type,
                    symbolId: "停车位_::" + label,
                    points,
                    generated: true,
                    role: "original-circle",
                  }),
                  next: pos + w + gap,
                };
              }
            }
            if (
              !search ||
              pos - saved >
                p.parallelLength -
                  (blocked
                    ? (p.columnSize + p.clearance) * 2
                    : (p.columnSize + p.clearance * 2) * 2)
            )
              break;
          }
          return null;
        };
        let result = tryCar("standard", p.bayWidth, p.bayLength, true);
        if (!result && p.allowMini)
          result = tryCar("mini", p.miniWidth, p.miniLength, true);
        if (!result && p.allowParallel)
          result = tryCar("parallel", p.parallelLength, p.parallelWidth, false);
        if (result) {
          assertObjectBudget(s);
          s.shapes.push(result.car);
          counter("parkingPlacements");
          gauge("currentShapes", s.shapes.length);
          modifiableIds.add(result.car.id);
          occupied.add(G.geometry(result.car));
          x = result.next;
          if (result.car.parkingType === "parallel" && previous !== "parallel")
            x += p.columnSize + p.clearance;
          previous = result.car.parkingType;
          parkingCount = (parkingCount + 1) % p.baysPerColumn;
        } else {
          x += 500;
          parkingCount = 0;
          previous = "standard";
        }
        if (env.getMaxX() - x < p.bayWidth + p.columnSize + p.clearance) break;
      }
      progress(
        Math.min(90, Math.floor((++done * 90) / Math.max(1, strips.length))),
      );
    }
  });
  phase("背靠背车位对齐", () => alignBackToBack(s, modifiableIds, target));
}
