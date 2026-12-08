import * as G from "./geometry.js";
import { shape, point, distance } from "./model.js";
import { assertObjectBudget } from "./calculation-budget.js";

const quarter = Math.PI / 2;
export const axisDifference = (a, b) => {
  const d = (((a - b) % quarter) + quarter) % quarter;
  return Math.min(d, quarter - d);
};

// Group long boundary edges into orthogonal families instead of treating each
// tessellated arc edge as a new layout direction.
export function boundaryAxes(region, p) {
  const bins = [];
  for (const polygon of G.polygons(region)) {
    const ring = G.pts(polygon.getExteriorRing());
    for (const edge of G.segments(ring)) {
      if (edge.length < Math.max(p.roadWidth, 2 * p.bayWidth)) continue;
      const angle = Math.atan2(edge.b.y - edge.a.y, edge.b.x - edge.a.x);
      let bin = bins.find(
        (bin) => axisDifference(bin.angle, angle) < Math.PI / 60,
      );
      if (!bin) bins.push((bin = { angle, length: 0, edge }));
      bin.length += edge.length;
      if (edge.length > bin.edge.length) bin.edge = edge;
    }
  }
  return bins.sort((a, b) => b.length - a.length);
}

// A boundary band and its complementary core are disjoint calculation zones.
// Both share the garage-wide collision index during parking placement.
export function orthogonalZones(region, angle, p) {
  const edge = boundaryAxes(region, p).find(
    (axis) => axisDifference(axis.angle, angle) > Math.PI / 18,
  )?.edge;
  if (!edge) return [];
  const ux = (edge.b.x - edge.a.x) / edge.length;
  const uy = (edge.b.y - edge.a.y) / edge.length;
  let nx = -uy,
    ny = ux;
  const mid = point((edge.a.x + edge.b.x) / 2, (edge.a.y + edge.b.y) / 2);
  if (!region.covers(G.at(point(mid.x + nx, mid.y + ny)))) {
    nx = -nx;
    ny = -ny;
  }
  const box = region.getEnvelopeInternal();
  const reach = Math.hypot(box.getWidth(), box.getHeight()) * 2;
  const step = 2 * p.bayLength + p.roadWidth;
  const depth = Math.min(
    step * 2,
    Math.min(box.getWidth(), box.getHeight()) * 0.4,
  );
  if (depth < step || edge.length < 2 * step) return [];
  const world = (along, inward) =>
    point(mid.x + ux * along + nx * inward, mid.y + uy * along + ny * inward);
  const band = region.intersection(
    G.polygon([
      world(-reach, -reach),
      world(reach, -reach),
      world(reach, depth),
      world(-reach, depth),
    ]),
  );
  const core = region.difference(band);
  if (Math.min(band.getArea(), core.getArea()) < step * step) return [];
  return [
    { region: core, angle },
    { region: band, angle: Math.atan2(uy, ux) },
  ];
}

export function addPerimeterRoads(s, region, free) {
  const p = s.parameters;
  // Leave room for one parking row between the wall and the perimeter aisle.
  const offset =
    p.perimeterRoadOffset || p.wallThickness + p.roadWidth / 2 + p.bayLength;
  const inset = G.buffer(
    region,
    -Math.max(offset, p.wallThickness + p.roadWidth / 2 + 1),
    2,
    2,
  );
  for (const polygon of G.polygons(inset)) {
    for (const piece of G.lines(polygon.getExteriorRing().intersection(free))) {
      if (piece.getLength() < p.roadWidth * 2) continue;
      const road = shape({
        kind: "road",
        layer: "车道中心线",
        closed: false,
        generated: true,
        role: "boundary-loop",
        width: p.roadWidth,
        points: G.pts(piece),
      });
      const inside = G.buffer(region, -p.wallThickness);
      if (!G.coversWithinPrecision(inside, G.footprint(road, p))) continue;
      assertObjectBudget(s);
      s.shapes.push(road);
    }
  }
}

// Extend only free ends, never through another aisle or a fixed object. A full
// width road must stop at the inner wall face, earlier on an oblique boundary.
export function extendRoadTerminals(
  s,
  region,
  obstacles,
  retainedIds = new Set(),
) {
  const p = s.parameters;
  const inside = G.buffer(region, -p.wallThickness);
  const safe = G.prepared(inside);
  const blocked = new G.SpatialIndex();
  for (const obstacle of obstacles)
    blocked.add(G.buffer(obstacle, p.clearance + 1));
  const roads = s.shapes.filter((x) => x.kind === "road");
  const network = new G.SpatialIndex();
  const geometries = new Map();
  for (const road of roads) {
    const g = G.geometry(road);
    geometries.set(road.id, g);
    network.add(g, road);
  }
  for (const road of roads.filter(
    (x) =>
      x.generated &&
      !x.locked &&
      !retainedIds.has(x.id) &&
      x.role !== "boundary-loop",
  )) {
    for (const end of [0, road.points.length - 1]) {
      const a = road.points[end],
        b = road.points[end === 0 ? 1 : end - 1];
      const length = distance(a, b);
      if (
        length < 1 ||
        network
          .query(G.at(a), 0.02)
          .some(
            (other) =>
              other.id !== road.id &&
              G.geometry(other).distance(G.at(a)) < 0.02,
          )
      )
        continue;
      const ux = (a.x - b.x) / length,
        uy = (a.y - b.y) / length;
      const reach = 3 * p.roadWidth;
      const ray = G.line([a, point(a.x + ux * reach, a.y + uy * reach)]);
      const pieces = G.lines(ray.intersection(inside));
      const piece = pieces.find((piece) => piece.distance(G.at(a)) < 0.02);
      if (!piece) continue;
      const target = G.pts(piece).sort(
        (c, d) => distance(a, d) - distance(a, c),
      )[0];
      const max = distance(a, target);
      if (max < 0.02 || max >= reach - 0.02) continue;
      const extension = G.line([a, target]);
      if (
        network
          .query(extension)
          .some(
            (other) =>
              other.id !== road.id && G.geometry(other).intersects(extension),
          )
      )
        continue;
      const tailSpace = G.buffer(
        extension,
        (road.width || p.roadWidth) / 2,
        2,
        1,
      );
      if (blocked.query(tailSpace).some((g) => G.collides(g, tailSpace)))
        continue;
      const feasible = (t) => {
        const tail = G.line([a, point(a.x + ux * t, a.y + uy * t)]);
        const footprint = G.buffer(tail, (road.width || p.roadWidth) / 2, 2, 1);
        return (
          safe.covers(footprint) &&
          !blocked.query(footprint).some((g) => G.collides(g, footprint))
        );
      };
      let lo = 0,
        hi = max;
      if (feasible(max)) lo = max;
      else
        for (let n = 0; n < 16; n++) {
          const mid = (lo + hi) / 2;
          if (feasible(mid)) lo = mid;
          else hi = mid;
        }
      if (lo > 1) {
        road.points[end] = point(a.x + ux * lo, a.y + uy * lo);
        network.remove(geometries.get(road.id));
        const g = G.geometry(road);
        network.add(g, road);
        geometries.set(road.id, g);
      }
      const outlinePiece = G.lines(ray.intersection(region)).find(
        (piece) => piece.distance(G.at(a)) < 0.02,
      );
      if (outlinePiece) {
        const to = G.pts(outlinePiece).sort(
          (c, d) => distance(a, d) - distance(a, c),
        )[0];
        if (
          distance(a, to) < reach - 0.02 &&
          region.getBoundary().distance(G.at(to)) < 0.02
        ) {
          road.boundaryTerminals ??= {};
          road.boundaryTerminals[end === 0 ? "start" : "end"] = {
            from: { ...road.points[end] },
            to,
          };
        }
      }
    }
  }
}
