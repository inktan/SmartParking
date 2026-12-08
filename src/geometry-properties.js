import { validateShape } from "./cad-geometry.js";

export const areaKinds = [
  "boundary",
  "tower",
  "opening",
  "obstacle",
  "core",
  "equipment",
  "mainnonparking",
  "nonmotor",
  "nonmotor-mezzanine",
  "toolroom",
  "substation",
  "room",
  "foyer",
  "lightwell",
  "courtyard",
  "airdefense",
  "region",
  "ramp",
];
export const lineKinds = [
  "cad-line",
  "road",
  "walkway",
  "roomwall",
  "wallline",
  "dimension",
  "grid",
  "roadmark",
];
export function geometryGroup(shape) {
  if (!shape.closed || shape.points.length < 3) return "line";
  if (shape.symbolId || ["parking", "column", "symbol"].includes(shape.kind))
    return "object";
  return "area";
}
function isBoundaryLine(shape) {
  return (
    !shape.closed &&
    !shape.symbolId &&
    !["parking", "column", "symbol", "dimension", "grid"].includes(
      shape.kind,
    ) &&
    !/Text|Dimension/i.test(shape.entityType ?? "") &&
    shape.points.length >= 2
  );
}
export function canConvertToArea(shape) {
  return (
    isBoundaryLine(shape) &&
    new Set(shape.points.map((p) => `${p.x},${p.y}`)).size >= 3
  );
}
export function canJoinToArea(shapes) {
  return shapes.length > 1 && shapes.every(isBoundaryLine);
}
export function joinToArea(shapes) {
  if (shapes.some((shape) => shape.locked))
    throw Error("请先解锁对象再合并为区域");
  if (!canJoinToArea(shapes))
    throw Error("请选择用于同一闭合轮廓的开放线段或多段线");
  const points = shapes[0].points.map((p) => ({ ...p }));
  const remaining = shapes
    .slice(1)
    .map((shape) => shape.points.map((p) => ({ ...p })));
  const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) <= 1;
  while (remaining.length) {
    const candidates = remaining
      .map((ring, index) => ({ ring, index }))
      .filter(
        ({ ring }) =>
          near(points.at(-1), ring[0]) || near(points.at(-1), ring.at(-1)),
      );
    if (candidates.length !== 1)
      throw Error(
        candidates.length
          ? "所选线条存在分叉，请只选择一个闭合轮廓"
          : "所选线条不连续或端点缺口超过 1 mm，请检查后重试",
      );
    const { ring, index } = candidates[0];
    if (!near(points.at(-1), ring[0])) ring.reverse();
    points.push(...ring.slice(1));
    remaining.splice(index, 1);
  }
  if (!near(points[0], points.at(-1)))
    throw Error("轮廓尚未闭合，请补齐线段后重试");
  return convertToArea({ ...shapes[0], points });
}
export function convertToArea(shape) {
  if (shape.locked) throw Error("请先解锁对象再转为区域");
  if (!canConvertToArea(shape))
    throw Error("请选择至少有三个不同顶点的开放多段线");
  const points = shape.points.map((p) => ({ ...p }));
  // CAD frequently repeats the first point instead of setting the closed flag.
  if (
    Math.hypot(points[0].x - points.at(-1).x, points[0].y - points.at(-1).y) <=
    1
  )
    points.pop();
  return validateShape({
    ...shape,
    points,
    kind: "region",
    closed: true,
    width: 0,
    symbolId: "",
    beforeChamfer: null,
    generated: false,
    arcCenter: null,
    arcRadius: 0,
    arcStart: 0,
    arcSweep: 0,
    appearance: {
      ...shape.appearance,
      fillType: "solid",
      fillColor: "#dcecff",
      fillOpacity: 0.3,
    },
  });
}
export function geometryKinds(shape) {
  const group = geometryGroup(shape);
  if (group === "line")
    return lineKinds.filter(
      (kind) => kind !== "walkway" || shape.kind === "walkway",
    );
  if (group === "area")
    return areaKinds.includes(shape.kind)
      ? areaKinds
      : [shape.kind, ...areaKinds];
  return [...new Set([shape.kind, "parking", "column", "symbol"])];
}
export function geometryTypeLabel(shape) {
  return { line: "功能类型", area: "区域用途", object: "功能类型" }[
    geometryGroup(shape)
  ];
}
export function lineWidthLabel(kind) {
  return {
    road: "车道宽度 mm",
    walkway: "走道宽度 mm",
    roomwall: "墙线宽度 mm",
  }[kind];
}
export function changeGeometryType(shape, kind, parameters, labels, layers) {
  if (shape.locked) throw Error("请先解锁对象再调整用途");
  if (!geometryKinds(shape).includes(kind))
    throw Error("请选择与当前线或区域几何匹配的用途");
  const group = geometryGroup(shape);
  const defaults = {
    road: parameters.roadWidth,
    walkway: parameters.walkwayWidth,
    roomwall: parameters.wallThickness,
  };
  return {
    ...shape,
    kind,
    closed: group === "line" ? false : shape.closed,
    ...(group === "object"
      ? {}
      : {
          layer: labels[kind] ?? layers[kind]?.[0] ?? kind,
          width: defaults[kind] ?? 0,
          symbolId: "",
          color: "",
          fill: "",
          generated: false,
          beforeChamfer: null,
          // Reclassifying a sampled arc as a design region/line uses its existing points.
          ...(kind === "roadmark"
            ? {}
            : { arcCenter: null, arcRadius: 0, arcStart: 0, arcSweep: 0 }),
        }),
  };
}
