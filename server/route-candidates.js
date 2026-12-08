import * as G from "./geometry.js";
import { parkingAccess } from "./parking-access.js";
import {
  boundaryAxes,
  axisDifference,
  orthogonalZones,
} from "./route-geometry.js";

const quarter = Math.PI / 2;
const axis = (angle) => ((angle % quarter) + quarter) % quarter;
const difference = (a, b) =>
  Math.min(Math.abs(axis(a) - axis(b)), quarter - Math.abs(axis(a) - axis(b)));

// Keep six baseline choices, up to six geometry-guided choices and two
// irregular-garage choices. The search stays bounded at fourteen candidates.
// Strategy proposals remain data; they never relax geometric constraints.
export function routeCandidates(s) {
  const base = (s.parameters.roadAngle * Math.PI) / 180;
  const fixed = s.shapes
    .filter((x) => x.kind === "parking" && x.locked && x.parkingType !== "end")
    .map((car) => parkingAccess(car, s.parameters));
  const directions = fixed
    .map((access) => ({
      angle: Math.atan2(access.u.y, access.u.x),
      length: G.geometry(access.car).getArea(),
      strategy: "锁定车位方向",
    }))
    .sort((a, b) => b.length - a.length);
  const boundaryDirections = G.polygons(G.boundary(s))
    .flatMap((g) => G.segments(G.pts(g.getExteriorRing())))
    .sort((a, b) => b.length - a.length)
    .map((edge) => ({
      angle: Math.atan2(edge.b.y - edge.a.y, edge.b.x - edge.a.x),
      strategy: "边界长边方向",
    }));
  const roadDirections = s.shapes
    .filter((x) => x.kind === "road")
    .flatMap((road) => G.segments(road.points))
    .filter((edge) => edge.length > 1)
    .sort((a, b) => b.length - a.length)
    .map((edge) => ({
      angle: Math.atan2(edge.b.y - edge.a.y, edge.b.x - edge.a.x),
      anchor: edge.a,
      strategy: "既有车道方向",
    }));
  const alternative = [
    ...directions,
    ...roadDirections,
    ...boundaryDirections,
  ].find((d) => difference(d.angle, base) > Math.PI / 180);
  const axes = [
    { angle: base, strategy: "基准方向", anchor: roadDirections[0]?.anchor },
  ];
  if (alternative)
    axes.push({ ...alternative, angle: axis(alternative.angle) });
  const candidates = axes.flatMap(({ angle, strategy, anchor }) =>
    [angle, angle + quarter].flatMap((orientation) =>
      [0, 1 / 3, 2 / 3].map((phase) => ({
        angle: orientation,
        phase,
        strategy,
        // Align the first grid to a real entry aisle instead of an arbitrary envelope offset.
        anchor:
          strategy !== "基准方向" && fixed[0]
            ? G.pts(fixed[0].centerline)[0]
            : (anchor ?? roadDirections[0]?.anchor ?? null),
      })),
    ),
  );
  const region = G.boundary(s);
  const families = boundaryAxes(region, s.parameters);
  // Only irregular garages need the extra searches; ordinary rectangles retain
  // their bounded six/twelve choices and avoid paying for duplicate layouts.
  if (
    families.some((family) => axisDifference(family.angle, base) > Math.PI / 18)
  ) {
    candidates.push({
      angle: base,
      phase: 0,
      anchor: roadDirections[0]?.anchor ?? null,
      strategy: "沿边内缩车道",
      perimeter: true,
    });
    if (orthogonalZones(region, base, s.parameters).length)
      candidates.push({
        angle: base,
        phase: 0,
        anchor: roadDirections[0]?.anchor ?? null,
        strategy: "多正交分区",
        perimeter: true,
        zoned: true,
      });
  }
  return candidates;
}
