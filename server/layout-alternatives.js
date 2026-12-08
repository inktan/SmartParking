import * as G from "./geometry.js";
import { id, fail } from "./model.js";

function bounds(shapes) {
  const points = shapes.flatMap((x) => [
    ...x.points,
    ...(x.holes ?? []).flat(),
  ]);
  return points.reduce(
    (box, p) => ({
      minX: Math.min(box.minX, p.x),
      maxX: Math.max(box.maxX, p.x),
      minY: Math.min(box.minY, p.y),
      maxY: Math.max(box.maxY, p.y),
    }),
    { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity },
  );
}

export function selectLayouts(job, selectedIds) {
  if (selectedIds === undefined) return { result: job.result, selected: [] };
  if (
    !Array.isArray(selectedIds) ||
    !selectedIds.length ||
    selectedIds.length > 5 ||
    new Set(selectedIds).size !== selectedIds.length
  )
    fail(400, "INVALID_LAYOUT_SELECTION", "请勾选一至五个可用方案");
  const selected = (job.alternatives ?? []).filter((x) =>
    selectedIds.includes(x.id),
  );
  if (selected.length !== selectedIds.length)
    fail(400, "INVALID_LAYOUT_SELECTION", "所选布局不存在，请重新计算");
  // The stored ranking decides which selected layout stays at the original location.
  const result = structuredClone(selected[0].result);
  const original = bounds(result.shapes);
  const gap = Math.max(10000, (original.maxX - original.minX) * 0.08);
  let left = original.minX;
  const top = original.minY - gap;
  let group = Math.max(
    0,
    ...result.shapes
      .filter((x) => x.kind === "boundary")
      .map((x) => x.boundaryGroup ?? 1),
  );
  for (const choice of selected.slice(1)) {
    const preview = choice.previewScheme;
    const region = G.boundary(preview);
    const box = bounds(preview.shapes.filter((x) => x.kind === "boundary"));
    const dx = left - box.minX,
      dy = top - box.maxY;
    const move = (p) => ({ ...p, x: p.x + dx, y: p.y + dy });
    const groups = new Map();
    const copiedIds = new Map(
      preview.shapes.map((object) => [object.id, id()]),
    );
    for (const source of preview.shapes) {
      // Clip objects crossing the calculation boundary before copying them.
      const geometry = G.geometry(source);
      const contained = region.covers(geometry);
      const pieces = contained
        ? [geometry]
        : source.closed
          ? G.polygons(geometry.intersection(region))
          : G.lines(geometry.intersection(region));
      for (const [pieceIndex, piece] of pieces.entries()) {
        if (piece.isEmpty()) continue;
        const object = structuredClone(source);
        object.id = pieceIndex === 0 ? copiedIds.get(source.id) : id();
        if (object.parkingRoadId)
          object.parkingRoadId = copiedIds.get(object.parkingRoadId) ?? "";
        object.sourceHandle = "";
        if (!contained) {
          object.beforeChamfer = null;
          object.arcCenter = null;
          object.arcRadius = object.arcStart = object.arcSweep = 0;
        }
        if (source.closed) {
          const polygon = G.fromPolygon(
            piece,
            source.kind,
            source.layer,
            source.generated,
          );
          object.points = polygon.points;
          object.holes = polygon.holes;
        } else object.points = G.pts(piece);
        object.points = object.points.map(move);
        object.holes = (object.holes ?? []).map((ring) => ring.map(move));
        if (object.placementPoint)
          object.placementPoint = move(object.placementPoint);
        if (object.arcCenter) object.arcCenter = move(object.arcCenter);
        if (object.beforeChamfer)
          object.beforeChamfer = object.beforeChamfer.map(move);
        if (object.kind === "boundary") {
          const old = object.boundaryGroup ?? 1;
          if (!groups.has(old)) groups.set(old, ++group);
          if (group > 9999)
            fail(400, "BOUNDARY_GROUP_LIMIT", "边界组数量已达上限");
          object.boundaryGroup = groups.get(old);
          object.label = `候选${choice.id.replace("rank-", "")} · ${choice.metrics.physicalCount}个车位`;
        }
        result.shapes.push(object);
      }
    }
    left += box.maxX - box.minX + gap;
  }
  G.validate(result);
  return { result, selected };
}
