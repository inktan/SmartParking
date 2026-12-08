import * as G from "./geometry.js";
import { fail } from "./model.js";
import { boundaryGroupOf, boundaryGroups } from "../src/boundary-groups.js";

export function resolveBoundaryGroup(s, requested) {
  const groups = boundaryGroups(s.shapes);
  if (!groups.length) fail(400, "NO_BOUNDARY", "请先绘制或指定地库边界");
  if (requested == null && groups.length > 1)
    fail(400, "BOUNDARY_GROUP_REQUIRED", "请选择本次寻路的地库边界组");
  const id = requested ?? groups[0].id;
  if (!Number.isInteger(id) || !groups.some((g) => g.id === id))
    fail(400, "INVALID_BOUNDARY_GROUP", "所选地库边界组不存在，请重新选择");
  return id;
}

export function groupRegion(s, id) {
  return G.union(
    s.shapes
      .filter((x) => x.kind === "boundary" && boundaryGroupOf(x) === id)
      .map(G.geometry),
  );
}

export function garageRegions(s) {
  return boundaryGroups(s.shapes).flatMap(({ id }) =>
    G.polygons(groupRegion(s, id)),
  );
}

export function scopeScheme(s, region, boundaries) {
  return {
    ...s,
    shapes: [
      ...boundaries,
      ...s.shapes.filter(
        (x) => x.kind !== "boundary" && region.intersects(G.geometry(x)),
      ),
    ],
    roadSnapshot:
      s.roadSnapshot?.filter((x) => region.intersects(G.geometry(x))) ?? null,
  };
}

export function groupScheme(s, id, preservedRoads = null) {
  const boundaries = s.shapes.filter(
    (x) => x.kind === "boundary" && boundaryGroupOf(x) === id,
  );
  const region = groupRegion(s, id);
  return clipScopedRoads(
    scopeScheme(s, region, boundaries),
    region,
    preservedRoads,
  );
}

export function runBoundaryGroup(
  s,
  request,
  progress,
  candidates,
  calculate,
  alternatives = [],
) {
  const id = resolveBoundaryGroup(s, request.boundaryGroup);
  const region = groupRegion(s, id);
  const other = G.union(
    s.shapes
      .filter((x) => x.kind === "boundary" && boundaryGroupOf(x) !== id)
      .map(G.geometry),
  );
  if (region.intersection(other).getArea() > 1)
    fail(
      400,
      "BOUNDARY_GROUP_OVERLAP",
      "不同组的地库边界存在重叠，请先调整边界或分组",
    );
  const garages = G.polygons(region);
  const objects = new Map(s.shapes.map((x) => [x.id, x]));
  const restoredSnapshots = new Set();
  let ranked = [{ result: s, count: 0, weightedCount: 0, name: "" }];
  for (let i = 0; i < garages.length; i++) {
    const garage = garages[i];
    const boundary = G.fromPolygon(garage, "boundary", "地库边界", false);
    boundary.boundaryGroup = id;
    const scoped = clipScopedRoads(scopeScheme(s, garage, [boundary]), garage);
    for (const x of scoped.shapes.filter(
      (x) => x.generated && !x.locked && ["parking", "column"].includes(x.kind),
    )) {
      if (!garage.covers(G.geometry(x)))
        fail(
          422,
          "CROSS_SCOPE_OBJECT",
          "待刷新的车位或道路跨越计算边界，请先拆分后重试",
        );
    }
    const choices = [];
    const layouts = [];
    let result;
    try {
      result = calculate(
        scoped,
        request,
        (value) => progress(Math.floor((i * 95 + value) / garages.length)),
        choices,
        layouts,
      );
    } finally {
      candidates.push(
        ...choices.map((choice) => ({
          ...choice,
          boundaryGroup: id,
          garage: i + 1,
          name:
            garages.length > 1
              ? `组${id} · 地库${i + 1} · ${choice.name}`
              : choice.name,
        })),
      );
    }
    ranked = ranked
      .flatMap((previous) =>
        layouts.map((choice) => {
          const objects = new Map(previous.result.shapes.map((x) => [x.id, x]));
          for (const x of scoped.shapes)
            if (x.kind !== "boundary") objects.delete(x.id);
          for (const x of choice.result.shapes)
            if (x.kind !== "boundary") objects.set(x.id, x);
          restoreScopedRoads(objects, s, request.preserveRoads === false ? region : garage, request.preserveRoads !== false);
          return {
            result: { ...previous.result, shapes: [...objects.values()] },
            count: previous.count + choice.count,
            weightedCount: previous.weightedCount + choice.weightedCount,
            name:
              garages.length > 1
                ? `${previous.name}${previous.name ? " / " : ""}地库${i + 1} · ${choice.name}`
                : choice.name,
          };
        }),
      )
      .sort((a, b) => b.count - a.count || b.weightedCount - a.weightedCount)
      .slice(0, 5);
    for (const x of scoped.shapes)
      if (x.kind !== "boundary") objects.delete(x.id);
    for (const x of result.shapes)
      if (x.kind !== "boundary") objects.set(x.id, x);
    restoreScopedRoads(objects, s, request.preserveRoads === false ? region : garage, request.preserveRoads !== false);
    for (const x of scoped.roadSnapshot ?? []) restoredSnapshots.add(x.id);
  }
  const snapshot = s.roadSnapshot?.filter((x) => !restoredSnapshots.has(x.id));
  alternatives.push(
    ...ranked.map((choice) => ({
      ...choice,
      result: {
        ...choice.result,
        roadSnapshot: snapshot?.length ? snapshot : null,
      },
    })),
  );
  return {
    ...s,
    shapes: [...objects.values()],
    roadSnapshot: snapshot?.length ? snapshot : null,
  };
}

export function localRegionScheme(s, targetId, preservedRoads = null) {
  const target = s.shapes.find(
    (x) => x.id === targetId && x.kind === "region" && x.closed,
  );
  if (!target) fail(400, "NO_REGION", "请选择一个闭合的局部计算区");
  const region = G.geometry(target);
  const scoped = scopeScheme(s, region, [
    G.fromPolygon(region, "boundary", "临时计算边界", false),
  ]);
  return clipScopedRoads(scoped, region, preservedRoads);
}

// Roads supplied as design conditions may extend outside either scope type.
// Work on interior centreline fragments; never rewrite their source geometry.
function clipScopedRoads(scoped, region, preservedRoads = null) {
  const wallInside = G.buffer(region, -scoped.parameters.wallThickness);
  scoped.shapes = scoped.shapes.flatMap((object) => {
    if (
      object.kind !== "road" ||
      (preservedRoads !== null &&
        !preservedRoads.some(
          (road) =>
            road.id === object.id &&
            road.width === object.width &&
            JSON.stringify(road.points) === JSON.stringify(object.points),
        )) ||
      G.coversWithinPrecision(
        wallInside,
        G.footprint(object, scoped.parameters),
      )
    )
      return [object];
    const width = object.width > 0 ? object.width : scoped.parameters.roadWidth;
    const inside = G.buffer(
      region,
      -scoped.parameters.wallThickness - width / 2 - 1,
      2,
      2,
    );
    return G.lines(G.geometry(object).intersection(inside)).map(
      (piece, index) => ({
        ...object,
        id: index === 0 ? object.id : `${object.id}-scope-${index}`,
        points: G.pts(piece),
      }),
    );
  });
  return scoped;
}

function restoreScopedRoads(objects, source, region, preserve = true) {
  for (const object of source.shapes.filter(
    (x) => x.kind === "road" && region.intersects(G.geometry(x)),
  )) {
    for (const id of objects.keys())
      if (id.startsWith(`${object.id}-scope-`)) objects.delete(id);
    if (preserve || object.locked) objects.set(object.id, object);
    else {
      objects.delete(object.id);
      // Rebuilding a local scope must not erase the exterior of a crossing road.
      G.lines(G.geometry(object).difference(region)).forEach((piece, index) => {
        const id = index === 0 ? object.id : `${object.id}-outside-${index}`;
        objects.set(id, { ...object, id, points: G.pts(piece) });
      });
    }
  }
}

export function localJobScheme(job, original = null) {
  const roads = original?.shapes.filter((x) => x.kind === "road") ?? [];
  if (job.targetId) return localRegionScheme(job.result, job.targetId, roads);
  // Older completed jobs did not retain targetId. Recover only an exact
  // geometric match with their own temporary preview boundary, never guess.
  const boundary = job.previewScheme?.shapes.find((x) => x.kind === "boundary");
  const target =
    boundary &&
    job.result.shapes.find(
      (x) =>
        x.kind === "region" &&
        x.closed &&
        G.geometry(x).equalsTopo(G.geometry(boundary)),
    );
  if (!target) fail(400, "NO_REGION", "局部计算范围缺失，请重新执行局部寻路");
  return localRegionScheme(job.result, target.id, roads);
}

export function runLocalRegion(
  s,
  request,
  progress,
  candidates,
  calculate,
  alternatives = [],
) {
  const scoped = localRegionScheme(s, request.targetId);
  const region = G.boundary(scoped);
  for (const object of scoped.shapes) {
    if (
      object.generated &&
      !object.locked &&
      ["parking", "column"].includes(object.kind) &&
      !region.covers(G.geometry(object))
    )
      fail(
        422,
        "CROSS_SCOPE_OBJECT",
        "待刷新的车位或道路跨越局部计算区，请先拆分后重试",
      );
  }
  const layouts = [];
  const result = calculate(scoped, request, progress, candidates, layouts);
  alternatives.push(
    ...layouts.map((choice) => ({
      ...choice,
      result: mergeLocalResult(s, scoped, choice.result, region, request.preserveRoads !== false),
    })),
  );
  return mergeLocalResult(s, scoped, result, region, request.preserveRoads !== false);
}

function mergeLocalResult(s, scoped, result, region, preserve = true) {
  const objects = new Map(s.shapes.map((object) => [object.id, object]));
  for (const object of scoped.shapes)
    if (object.kind !== "boundary") objects.delete(object.id);
  for (const object of result.shapes)
    if (object.kind !== "boundary") objects.set(object.id, object);
  restoreScopedRoads(objects, s, region, preserve);
  const restored = new Set(
    (scoped.roadSnapshot ?? []).map((object) => object.id),
  );
  const snapshot = s.roadSnapshot?.filter((object) => !restored.has(object.id));
  return {
    ...s,
    shapes: [...objects.values()],
    roadSnapshot: snapshot?.length ? snapshot : null,
  };
}
