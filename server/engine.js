import * as G from "./geometry.js";
import {
  phase as measure,
  gauge,
  counter,
  pulse,
  publishRoadNetwork,
} from "./calculation-monitor.js";
import * as D from "./drawing.js";
import { layout } from "./layout.js";
import { chamfer, restoreRoads } from "./roads.js";
import { statistics } from "./statistics.js";
import {
  roadObstacles,
  roadComponents,
  connectRoads,
  assertRoadNetwork,
  serveLockedParking,
} from "./routing.js";
import { parkingAccessIssues } from "./parking-access.js";
import { routeCandidates } from "./route-candidates.js";
import { addPerimeterRoads, extendRoadTerminals, orthogonalZones } from "./route-geometry.js";
import {
  runBoundaryGroup,
  runLocalRegion,
  garageRegions,
} from "./boundary-groups.js";
import { shape, point, key, fail, remove } from "./model.js";
import { assertRoutingBudget, assertObjectBudget } from "./calculation-budget.js";

export function check(s) {
  const p = s.parameters,
    issues = [],
    bound = s.shapes.some((x) => x.kind === "boundary") ? G.boundary(s) : null,
    obs = roadObstacles(s),
    roads = s.shapes.filter((x) => x.kind === "road"),
    spaceParts = G.roadSpaceParts(s);
  const add = (code, message, shapeIds, location = null) =>
    issues.push({ code, message, shapeIds, location });
  const center = (g) => G.pts(g.getCentroid())[0];
  const obstacleIndex = new G.SpatialIndex();
  for (const o of obs) obstacleIndex.add(o.g, o);
  const temporaryRegionIndex = new G.SpatialIndex();
  if (bound)
    for (const region of s.shapes.filter(
      (x) => x.kind === "region" && x.closed,
    ))
      temporaryRegionIndex.add(G.geometry(region));
  const roadFootprintIndex = new G.SpatialIndex();
  const roadSpaceIndex = new G.SpatialIndex();
  for (const part of spaceParts) roadSpaceIndex.add(part);
  const preparedBound = bound ? G.prepared(bound) : null;
  for (const r of roads) {
    const g = G.footprint(r, p),
      location = center(g);
    roadFootprintIndex.add(g, { shape: r, g });
    const crossingDesignRoad = (!r.generated || r.locked) && bound &&
      [bound, ...temporaryRegionIndex.query(g)].some((region) =>
        region.intersection(G.geometry(r)).getLength() > 1);
    if (
      bound &&
      !crossingDesignRoad &&
      !G.coversWithinPrecision(bound, g) &&
      !temporaryRegionIndex
        .query(g)
        .some((region) => G.coversWithinPrecision(region, g))
    )
      add("ROAD_OUTSIDE", "车道超出地库边界", [r.id], location);
    for (const o of obstacleIndex.query(g))
      if (o.shape.kind !== "parking" && G.collides(g, o.g))
        add(
          "ROAD_OBSTACLE",
          "车道与障碍物或柱碰撞",
          [r.id, o.shape.id],
          location,
        );
  }
  const index = new G.SpatialIndex();
  for (const x of s.shapes.filter((x) => x.kind === "parking")) {
    const g = G.geometry(x),
      location = center(g);
    if (
      bound &&
      !preparedBound.covers(g) &&
      !temporaryRegionIndex.query(g).some((region) => region.covers(g))
    )
      add("OUTSIDE", "车位超出地库边界", [x.id], location);
    for (const o of index.query(g))
      if (G.collides(g, o.g))
        add("COLLISION", "车位重叠", [x.id, o.shape.id], location);
    for (const o of obstacleIndex.query(g))
      if (o.shape.kind !== "parking" && G.collides(g, o.g))
        add("OBSTACLE", "车位与障碍物或柱碰撞", [x.id, o.shape.id], location);
    const collidingRoads = roadFootprintIndex
      .query(g)
      .filter((road) => G.collides(g, road.g));
    if (
      collidingRoads.length ||
      roadSpaceIndex.query(g).some((part) => G.collides(g, part))
    )
      add(
        "ROAD_COLLISION",
        "车位侵入车道",
        [x.id, ...collidingRoads.map((road) => road.shape.id)],
        location,
      );
    index.add(g, { shape: x, g });
  }
  const roadGeoms = roads.map((shape) => ({ shape, g: G.geometry(shape) }));
  for (const r of roads)
    for (const end of [r.points[0], r.points.at(-1)]) {
      const pt = G.at(end),
        near = roadGeoms
          .filter((x) => x.shape.id !== r.id)
          .map((x) => ({ ...x, d: x.g.distance(pt) }))
          .sort((a, b) => a.d - b.d)[0];
      if (near && near.d > 1 && near.d < 500)
        add(
          "ROAD_GAP",
          "车道端点存在小于 500 mm 的断口",
          [r.id, near.shape.id],
          end,
        );
    }
  const edges = G.lines(G.union(roadGeoms.map((x) => x.g)))
      .flatMap((l) => G.segments(G.pts(l)))
      .filter((e) => e.length > 1),
    nodes = new Map();
  for (const e of edges)
    for (const v of [e.a, e.b]) nodes.set(key(v), (nodes.get(key(v)) ?? 0) + 1);
  for (const e of edges.filter((e) => e.length >= p.endLength))
    for (const v of [e.a, e.b]) {
      if (
        nodes.get(key(v)) !== 1 ||
        s.shapes.some(
          (x) =>
            x.kind === "ramp" &&
            G.geometry(x).distance(G.at(v)) <= p.roadWidth / 2,
        )
      )
        continue;
      const owner = roadGeoms.find(
        (x) => x.g.intersection(G.line([e.a, e.b])).getLength() > 1,
      );
      add(
        "DEAD_END",
        "长尽端车道：请核对回车空间",
        owner ? [owner.shape.id] : [],
        v,
      );
    }
  for (let i = 0; i < roadGeoms.length; i++)
    for (let j = i + 1; j < roadGeoms.length; j++)
      if (roadGeoms[i].g.intersection(roadGeoms[j].g).getLength() > 1)
        add("DUPLICATE_ROAD", "车道中心线存在重叠", [roads[i].id, roads[j].id]);
  if (roads.length) {
    const components = (bound ? garageRegions(s) : [null]).flatMap((region) => {
      const parts = roadComponents(s, region);
      return parts.length > 1 ? parts.slice(1) : [];
    });
    if (components.length)
      add("DISCONNECTED", "地库内部车道未完全连通，不能作为有效寻路方案", [
        ...new Set(
          components.flatMap((group) => group.map((entry) => entry.shape.id)),
        ),
      ]);
  }
  return [...parkingAccessIssues(s), ...issues].slice(0, 1000);
}
function generateRoads(
  s,
  angle,
  phase,
  targetId,
  local,
  anchor = null,
  options = {},
) {
  const p = s.parameters;
  let region = G.boundary(s);
  if (local) {
    const x = s.shapes.find(
      (x) => x.id === targetId && x.closed && x.kind !== "parking",
    );
    if (!x) fail(400, "NO_REGION", "局部寻路需选中一个闭合区域");
    region = region.intersection(G.geometry(x));
    if (region.isEmpty() || region.getArea() <= 1)
      fail(400, "EMPTY_LOCAL_REGION", "局部计算区必须与地库边界有面积交集");
  }
  // Every road present when routing starts is part of the network to retain,
  // including roads generated by an earlier run.
  const existingSpace = G.roadSpace(s);
  const retainedRoadIds = new Set(
    s.shapes.filter((x) => x.kind === "road").map((x) => x.id),
  );
  // Discard only replaceable objects; every retained parking bay blocks roads.
  remove(
    s,
    (x) =>
      ["parking", "column"].includes(x.kind) &&
      x.generated &&
      !x.locked &&
      (!local || region.covers(G.geometry(x))),
  );
  const obs = G.union(roadObstacles(s).map((x) => x.g));
  const g = G.rotate(
    G.buffer(region, -p.wallThickness - p.roadWidth / 2 - 1, 2, 2).difference(
      G.buffer(obs, p.roadWidth / 2 + p.clearance + 1, 2, 2),
    ),
    -angle,
  );
  const noRoadSpace = () => {
    const bounds = region.getEnvelopeInternal();
    fail(
      422,
      "NO_FEASIBLE_ROUTES",
      `当前区域约 ${(bounds.getWidth() / 1000).toFixed(2)} × ${(bounds.getHeight() / 1000).toFixed(2)} 米，车道宽 ${p.roadWidth} mm；扣除墙厚和障碍物后无法生成足宽车道，请核对图形单位、实际尺寸和车道宽度`,
    );
  };
  if (g.isEmpty()) noRoadSpace();
  const free = G.rotate(g, angle);
  const zones = options.zoned ? orthogonalZones(region, angle, p) : [];
  const grids = zones.length ? zones : [{ region, angle }];
  for (const [zoneIndex, zone] of grids.entries()) {
    const gridAngle = zone.angle;
    const grid = G.rotate(free.intersection(zone.region), -gridAngle);
    if (grid.isEmpty()) continue;
    const e = grid.getEnvelopeInternal();
    const step = 2 * p.bayLength + p.roadWidth,
      ls = [];
    const anchorPhase = anchor
      ? ((((G.turn(anchor, -gridAngle).y - e.getMinY() - p.bayLength) / step) %
          1) +
          1) %
        1
      : 0;
    for (
      let y = e.getMinY() + p.bayLength + ((anchorPhase + phase) % 1) * step;
      y < e.getMaxY();
      y += step
    )
      ls.push(G.line([point(e.getMinX() - 1, y), point(e.getMaxX() + 1, y)]));
    if (!ls.length)
      ls.push(
        G.line([
          point(e.getMinX() - 1, e.centre().y),
          point(e.getMaxX() + 1, e.centre().y),
        ]),
      );
    const x = phase < 0.5 ? e.getMinX() + 1 : e.getMaxX() - 1;
    ls.push(G.line([point(x, e.getMinY()), point(x, e.getMaxY())]));
    for (const [lineIndex, l] of ls.entries())
      for (const piece of G.lines(l.intersection(grid)))
        if (piece.getLength() >= p.bayWidth) {
          const road = shape({
            kind: "road",
            layer: "车道中心线",
            closed: false,
            generated: true,
            role:
              lineIndex === ls.length - 1
                ? "fishbone-spine"
                : "fishbone-branch",
            width: p.roadWidth,
            points: G.pts(G.rotate(piece, gridAngle)),
            routingZone: zones.length ? zoneIndex + 1 : 0,
          });
          if (!G.coversWithinPrecision(existingSpace, G.footprint(road, p))) {
            assertObjectBudget(s);
            s.shapes.push(road);
          }
        }
  }
  if (options.perimeter) addPerimeterRoads(s, region, free);
  serveLockedParking(s, free);
  if (!s.shapes.some((x) => x.kind === "road")) noRoadSpace();
  connectRoads(s, free, angle);
  extendRoadTerminals(
    s,
    region,
    roadObstacles(s).map((x) => x.g),
    retainedRoadIds,
  );
  assertRoadNetwork(s);
}
function runSingle(
  input,
  request,
  progress = () => {},
  candidates = [],
  alternatives = [],
) {
  G.validate(input);
  let s = structuredClone(input);
  const p = s.parameters;
  switch (request.operation) {
    case "document": {
      const legacy = new Set([
        "original-grid-all-x",
        "original-grid-all-y",
        "original-dimension-all-x",
        "original-dimension-all-y",
      ]);
      remove(
        s,
        (x) =>
          x.generated &&
          !x.locked &&
          (x.kind === "column" || legacy.has(x.role)),
      );
      layout(s, null, (x) => progress(Math.floor(x / 2)));
      if (p.drawingColumns) D.columns(s);
      progress(65);
      D.numbers(s);
      D.walls(s);
      remove(s, (x) => x.kind === "roadedge" && x.generated && !x.locked);
      break;
    }
    case "layout":
      layout(s, request.targetId, progress);
      break;
    case "adjust-start":
      if (!request.location) fail(400, "NO_POINT", "请选择目标一排的起点位置");
      layout(s, null, progress, request.location);
      break;
    case "routes":
    case "local-routes": {
      if (request.perimeterRoadOffset != null) {
        if (!Number.isFinite(request.perimeterRoadOffset) || request.perimeterRoadOffset < 0 || request.perimeterRoadOffset > 50000)
          fail(400, "INVALID_PERIMETER_OFFSET", "沿边车道内缩距离必须在 0 至 50000 mm 之间");
        p.perimeterRoadOffset = request.perimeterRoadOffset;
      }
      if (s.roadSnapshot) restoreRoads(s);
      if (request.preserveRoads === false)
        remove(s, (x) => x.kind === "road" && !x.locked);
      assertRoutingBudget(s);
      let best = null,
        score = -Infinity;
      let strategies;
      try {
        strategies = routeCandidates(s);
      } catch (error) {
        if (error.code !== "INVALID_PARKING_DIRECTION") throw error;
        fail(422, "NO_FEASIBLE_ROUTES", error.message);
      }
      for (let i = 0; i < strategies.length; i++) {
        gauge("candidate", i + 1);
        gauge("candidateTotal", strategies.length);
        pulse(true);
        let candidate = structuredClone(s);
        const { angle, phase, anchor, strategy, ...options } = strategies[i];
        const candidateName = options.perimeter
          ? `${strategy} · 主方向 ${Math.round((angle * 180) / Math.PI)}°`
          : `方向 ${Math.round((angle * 180) / Math.PI)}° · 偏移 ${(i % 3) + 1}`;
        try {
          measure("生成和连接车道", () =>
            generateRoads(
              candidate,
              angle,
              phase,
              request.targetId,
              request.operation === "local-routes",
              anchor,
              options,
            ),
          );
          publishRoadNetwork(candidate, i + 1);
          const seamVariant = options.zoned && !candidate.shapes.some((x) =>
            x.kind === "parking" && (!x.generated || x.locked))
            ? structuredClone(candidate) : null;
          measure("车位排布", () => layout(candidate, request.targetId));
          if (seamVariant) {
            // Allocate the shared seam from both orthogonal systems, keeping
            // the denser collision-free packing without recomputing the roads.
            seamVariant.shapes.sort((a, b) => (b.routingZone || 0) - (a.routingZone || 0));
            measure("分区交界排布优化", () => layout(seamVariant, request.targetId));
            if (statistics(seamVariant).physicalCount > statistics(candidate).physicalCount)
              candidate = seamVariant;
          }
          measure("车道校验", () => assertRoadNetwork(candidate));
          assertObjectBudget(candidate, 0);
          const m = measure("候选统计", () => statistics(candidate));
          candidates.push({
            name: candidateName,
            count: m.physicalCount,
            weightedCount: m.weightedCount,
            valid: true,
            strategy,
          });
          const value = m.physicalCount;
          alternatives.push({
            result: candidate,
            name: candidates.at(-1).name,
            count: m.physicalCount,
            weightedCount: m.weightedCount,
          });
          alternatives.sort(
            (a, b) => b.count - a.count || b.weightedCount - a.weightedCount,
          );
          alternatives.splice(5);
          if (value > score) {
            score = value;
            best = candidate;
          }
        } catch (error) {
          const geometryFailure =
            [
              "TopologyException",
              "IndexOutOfBoundsException",
              "AssertionFailedException",
              "NotRepresentableException",
              "IllegalArgumentException",
            ].includes(error.name) &&
            /[\\/]node_modules[\\/]jsts[\\/]/.test(error.stack ?? "");
          if (
            ![
              "NO_FEASIBLE_ROUTES",
              "INVALID_ROAD_NETWORK",
              "DISCONNECTED_ROUTES",
              "NO_ROADS",
              "ROUTING_LIMIT",
              "LOCKED_PARKING_ACCESS",
              "INVALID_PARKING_DIRECTION",
              "LOCKED_ROW_ALIGNMENT",
              "ROW_TYPE_ALIGNMENT",
            ].includes(error.code) &&
            !geometryFailure
          )
            throw error;
          candidates.push({
            name: candidateName,
            count: 0,
            weightedCount: 0,
            valid: false,
            reason: geometryFailure
              ? "该方向出现几何退化，已跳过并继续比较其他方案"
              : error.message,
            code: geometryFailure ? "GEOMETRY_CANDIDATE_FAILED" : error.code,
            strategy,
          });
        }
        counter("candidatesCompleted");
        pulse(true);
        progress(Math.floor(((i + 1) * 90) / strategies.length));
      }
      if (!best)
        fail(
          422,
          "NO_FEASIBLE_ROUTES",
          "本次候选未找到可用排布。" +
            (candidates.find((x) => x.reason)?.reason ??
              "请检查车道宽度、固定车位入口和区域边界"),
        );
      s = best;
      break;
    }
    case "columns":
      D.columns(s);
      break;
    case "number":
      D.numbers(s);
      break;
    case "outline":
      D.walls(s);
      break;
    case "grid":
    case "dimensions":
      if (!request.targetId && !request.regionPoints)
        fail(
          400,
          "MARK_SCOPE_REQUIRED",
          "请先圈选需要标注的柱区，再点取标注定位点",
        );
      D.mark(
        s,
        request.operation,
        request.targetId,
        request.location,
        null,
        request.regionPoints,
      );
      break;
    case "chamfer":
      chamfer(s);
      break;
    case "reset-chamfer":
      restoreRoads(s);
      break;
    case "offset": {
      const x = s.shapes.find((x) => x.id === request.targetId && x.closed);
      if (!x) fail(400, "NO_SELECTION", "请选中一个闭合区域");
      if (x.locked) fail(409, "LOCKED", "请先解锁选中区域");
      if (!Number.isFinite(request.value) || Math.abs(request.value) > 10000)
        fail(400, "INVALID_OFFSET", "偏移距离必须在 ±10000 mm 内");
      const ps = G.polygons(G.buffer(G.geometry(x), request.value));
      if (!ps.length) fail(400, "EMPTY_OFFSET", "偏移后区域为空，原区域已保留");
      remove(s, (y) => y === x);
      for (const g of ps)
        s.shapes.push({
          ...G.fromPolygon(g, x.kind, x.layer, x.generated),
          label: x.label,
          ...(x.kind === "boundary" ? { boundaryGroup: x.boundaryGroup } : {}),
        });
      break;
    }
    case "hole": {
      const x = s.shapes.find(
        (x) => x.id === request.targetId && x.closed && x.kind !== "boundary",
      );
      if (!x) fail(400, "NO_REGION", "请选中要扣除的闭合区域");
      if (s.shapes.some((x) => x.kind === "boundary" && x.locked))
        fail(409, "LOCKED", "地库边界已锁定，请先解锁");
      const boundaries = s.shapes.filter((y) => y.kind === "boundary");
      const replacements = boundaries.flatMap((boundary) => {
        const g = G.geometry(boundary);
        if (!g.intersects(G.geometry(x))) return [boundary];
        return G.polygons(g.difference(G.geometry(x))).map((part) => ({
          ...G.fromPolygon(
            part,
            "boundary",
            boundary.layer,
            boundary.generated,
          ),
          boundaryGroup: boundary.boundaryGroup,
          label: boundary.label,
        }));
      });
      if (!replacements.length)
        fail(400, "EMPTY_BOUNDARY", "扣除后地库为空，原边界已保留");
      remove(s, (x) => x.kind === "boundary");
      s.shapes.push(...replacements);
      break;
    }
    case "break-roads": {
      const roads = s.shapes.filter((x) => x.kind === "road" && !x.locked),
        g = G.union(roads.map(G.geometry));
      for (const r of roads) {
        remove(s, (x) => x === r);
        for (const l of G.lines(g.intersection(G.geometry(r))))
          if (l.getLength() > 1)
            s.shapes.push(
              shape({
                kind: "road",
                layer: r.layer,
                closed: false,
                width: r.width,
                generated: r.generated,
                points: G.pts(l),
              }),
            );
      }
      break;
    }
    case "check":
      break;
    default:
      fail(400, "UNKNOWN_OPERATION", "未知计算操作");
  }
  G.validate(s);
  progress(95);
  return s;
}

export function run(
  input,
  request,
  progress = () => {},
  candidates = [],
  alternatives = [],
) {
  if (["routes", "local-routes"].includes(request.operation) && request.perimeterRoadOffset != null) {
    if (!Number.isFinite(request.perimeterRoadOffset) || request.perimeterRoadOffset < 0 || request.perimeterRoadOffset > 50000)
      fail(400, "INVALID_PERIMETER_OFFSET", "沿边车道内缩距离必须在 0 至 50000 mm 之间");
    input = { ...input, parameters: { ...input.parameters, perimeterRoadOffset: request.perimeterRoadOffset } };
  }
  if (request.operation === "local-routes") {
    G.validate(input);
    const result = runLocalRegion(
      structuredClone(input),
      request,
      progress,
      candidates,
      runSingle,
      alternatives,
    );
    G.validate(result);
    return result;
  }
  if (request.operation !== "routes")
    return runSingle(input, request, progress, candidates, alternatives);
  G.validate(input);
  const result = runBoundaryGroup(
    structuredClone(input),
    request,
    progress,
    candidates,
    runSingle,
    alternatives,
  );
  G.validate(result);
  return result;
}
