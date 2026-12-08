import { createHash } from "node:crypto";
import * as G from "./geometry.js";
import { point, shape, insertion, fail, key, remove } from "./model.js";
import { lockedParkingAccess } from "./parking-access.js";
import { assertObjectBudget } from "./calculation-budget.js";

export function numbers(s) {
  const used = new Set(
    s.shapes
      .filter((x) => x.kind === "parking" && x.locked && x.label)
      .map((x) => x.label),
  );
  let n = 0;
  for (const x of s.shapes
    .filter((x) => x.kind === "parking" && x.parkingType !== "end")
    .sort(
      (a, b) =>
        insertion(b).y - insertion(a).y || insertion(a).x - insertion(b).x,
    )) {
    if (x.locked) continue;
    let text;
    do {
      text = String(++n);
    } while (used.has(text));
    x.label = text;
  }
}
export function walls(s) {
  remove(s, (x) => x.kind === "wallline" && x.generated && !x.locked);
  const bound = G.boundary(s);
  if (s.parameters.wallThickness <= 0) return;
  for (const p of G.polygons(
    bound.difference(G.buffer(bound, -s.parameters.wallThickness, 1, 1, 16)),
  ))
    s.shapes.push({
      ...G.fromPolygon(p, "wallline", "地库_墙体"),
      fill: "#222222",
    });
}
export function columns(s) {
  const p = s.parameters;
  remove(s, (x) => x.kind === "column" && x.generated && !x.locked);
  const bound = G.boundary(s),
    cars = s.shapes.filter(
      (x) =>
        x.kind === "parking" && x.parkingType !== "end" && x.points.length >= 4,
    ),
    index = new G.SpatialIndex(),
    seen = new Set();
  for (const o of G.obstacles(s)) index.add(o.g);
  for (const access of lockedParkingAccess(s)) index.add(access.forecourt);
  index.add(G.roadSpace(s));
  for (const x of s.shapes.filter((x) => x.kind === "parking"))
    index.add(G.geometry(x));
  for (const car of cars) {
    const [a, b, , d] = car.points,
      w = Math.hypot(b.x - a.x, b.y - a.y),
      h = Math.hypot(d.x - a.x, d.y - a.y);
    if (w < 1 || h < 1) continue;
    const ux = (b.x - a.x) / w,
      uy = (b.y - a.y) / w,
      nx = (d.x - a.x) / h,
      ny = (d.y - a.y) / h,
      cx = (a.x + b.x) / 2,
      cy = (a.y + b.y) / 2,
      offset = w / 2 + p.clearance / 2 + p.columnSize / 2;
    const depths =
      p.columnMode === "big"
        ? [((2 * h + p.secondaryRoadWidth) / 2 - p.secondaryRoadWidth) / 2]
        : [p.columnSetback + p.columnSize / 2, h];
    for (const depth of depths)
      for (const sign of [-1, 1]) {
        const x = cx + sign * offset * ux + depth * nx,
          y = cy + sign * offset * uy + depth * ny,
          k = key(point(x, y));
        if (seen.has(k)) continue;
        seen.add(k);
        const sh = shape({
            kind: "column",
            layer: "地库_结构柱",
            generated: true,
            points: G.rect(
              x,
              y,
              p.columnSize,
              p.columnSize,
              Math.atan2(uy, ux),
            ),
          }),
          g = G.geometry(sh);
        if (
          bound.covers(g) &&
          !index.query(g).some((o) => G.collides(g, o))
        ) {
          assertObjectBudget(s);
          s.shapes.push(sh);
          index.add(g);
        }
      }
  }
}
export function mark(
  s,
  kind,
  targetId = null,
  anchor = null,
  axis = null,
  regionPoints = null,
) {
  const sh = regionPoints
    ? shape({ kind: "region", points: regionPoints })
    : targetId
      ? s.shapes.find((x) => x.id === targetId && x.closed)
      : null;
  if (targetId && !sh)
    fail(400, "NO_MARK_REGION", "标注区域已不存在，请重新圈选柱区");
  if (regionPoints && regionPoints.length < 3)
    fail(400, "INVALID_MARK_REGION", "请圈选至少三个点组成的柱区");
  const filter = sh ? G.geometry(sh) : null,
    cols = s.shapes.filter(
      (x) =>
        x.kind === "column" &&
        (!filter || filter.intersects(G.geometry(x).getEnvelope())),
    );
  if (!cols.length)
    fail(
      400,
      "NO_COLUMNS",
      "请先点柱子，再选择包含柱子的区域进行轴网或尺寸标注",
    );
  const groups = new Map();
  for (const x of cols) {
    const a = Math.atan2(
        x.points[1].y - x.points[0].y,
        x.points[1].x - x.points[0].x,
      ),
      k = a.toFixed(6);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push({ x, a });
  }
  const angle = [...groups.values()].sort((a, b) => b.length - a.length)[0][0]
    .a;
  const centers = cols.map((x) =>
    G.turn(G.pts(G.geometry(x).getCentroid())[0], -angle),
  );
  const minX = Math.min(...centers.map((v) => v.x)),
    maxX = Math.max(...centers.map((v) => v.x)),
    minY = Math.min(...centers.map((v) => v.y)),
    maxY = Math.max(...centers.map((v) => v.y));
  const horizontal =
      axis === "x" || (axis !== "y" && maxX - minX >= maxY - minY),
    a = anchor ? G.turn(anchor, -angle) : point(minX - 4000, minY - 4000),
    values = [];
  for (const v of centers
    .map((v) => (horizontal ? v.x : v.y))
    .sort((a, b) => a - b))
    if (!values.length || v - values.at(-1) >= 152.4) values.push(v);
  const scope = regionPoints
    ? "selection-" +
      createHash("sha256")
        .update(JSON.stringify(regionPoints))
        .digest("hex")
        .slice(0, 16)
    : (targetId ?? "all");
  const tag = `original-${kind}-${scope}-${horizontal ? "x" : "y"}`;
  remove(s, (x) => x.generated && !x.locked && x.role === tag);
  const add = (k, ps, label) =>
    s.shapes.push(
      shape({
        kind: k,
        layer: k === "grid" ? "G-GRID-BSMT" : "A-ANNO-DIMS",
        points: ps.map((p) => G.turn(p, angle)),
        closed: false,
        generated: true,
        label,
        role: tag,
      }),
    );
  const position = horizontal ? a.y : a.x,
    center = horizontal ? (minY + maxY) / 2 : (minX + maxX) / 2;
  if (kind === "grid") {
    const end =
      position +
      Math.sign(center - position) * (Math.abs(center - position) + 15240);
    values.forEach((v, i) =>
      add(
        "grid",
        horizontal
          ? [point(v, position), point(v, end)]
          : [point(position, v), point(end, v)],
        horizontal
          ? String(i + 1)
          : i < 26
            ? String.fromCharCode(65 + i)
            : "A" + (i - 25),
      ),
    );
  } else if (values.length >= 2) {
    const end = position + (position < center ? -4572 : 4572);
    for (let i = 1; i < values.length; i++)
      add(
        "dimension",
        horizontal
          ? [point(values[i - 1], position), point(values[i], position)]
          : [point(position, values[i - 1]), point(position, values[i])],
        String(Math.round(values[i] - values[i - 1])),
      );
    add(
      "dimension",
      horizontal
        ? [point(values[0], end), point(values.at(-1), end)]
        : [point(end, values[0]), point(end, values.at(-1))],
      String(Math.round(values.at(-1) - values[0])),
    );
  }
}
