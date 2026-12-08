import * as G from "./geometry.js";
import { point, distance, fail } from "./model.js";

// Matches the template rendering transform (Lc/Yr): p0-p1 is the entry/tail
// edge, p3-p2 is the head/wheel-stop edge. Never infer orientation from the
// envelope or winding: those lose the direction after rotations/reflections.
export function parkingAccess(car, parameters) {
  if (car.parkingType === "end") return null;
  const [a, b, c, d] = car.points;
  const w = a && b ? distance(a, b) : 0;
  const h = a && d ? distance(a, d) : 0;
  if (
    car.points.length !== 4 ||
    w < 1 ||
    h < 1 ||
    car.holes?.length ||
    Math.abs((b.x - a.x) * (d.x - a.x) + (b.y - a.y) * (d.y - a.y)) >
      w * h * 1e-6 ||
    Math.hypot(c.x - b.x - d.x + a.x, c.y - b.y - d.y + a.y) > 1
  )
    fail(
      422,
      "INVALID_PARKING_DIRECTION",
      "锁定车位轮廓无法确定进出方向，请恢复矩形车位后重试",
    );

  // Parallel parking enters via the long side p1-p2. The layout algorithm
  // rotates its vertex order specifically to keep that side next to the aisle.
  const [start, end] = car.parkingType === "parallel" ? [b, c] : [a, b];
  const length = distance(start, end);
  const u = point((end.x - start.x) / length, (end.y - start.y) / length);
  const middle = point((start.x + end.x) / 2, (start.y + end.y) / 2);
  const center = point((a.x + c.x) / 2, (a.y + c.y) / 2);
  const depth = distance(center, middle);
  const outward = point(
    (middle.x - center.x) / depth,
    (middle.y - center.y) / depth,
  );
  const gap = parameters.clearance + 1;
  const move = (p, amount) =>
    point(p.x + outward.x * amount, p.y + outward.y * amount);
  const strip = (near, far) =>
    G.polygon([
      move(start, near),
      move(end, near),
      move(end, far),
      move(start, far),
    ]);
  return {
    car,
    start,
    end,
    u,
    outward,
    location: middle,
    forecourt: strip(0, gap + parameters.roadWidth),
    adjacentManeuver: strip(0, parameters.roadWidth),
    maneuver: strip(gap, gap + parameters.roadWidth),
    centerline: G.line([
      move(start, gap + parameters.roadWidth / 2),
      move(end, gap + parameters.roadWidth / 2),
    ]),
  };
}

export function lockedParkingAccess(s) {
  const cars = s.shapes.filter(
    (x) => x.kind === "parking" && x.locked && x.parkingType !== "end",
  );
  if (!cars.length) return [];
  const space = G.roadSpace(s);
  return cars.map((car) => {
    const access = parkingAccess(car, s.parameters);
    if (G.coversWithinPrecision(space, access.adjacentManeuver))
      access.forecourt = access.adjacentManeuver;
    return access;
  });
}

export function parkingAccessIssues(s) {
  const cars = s.shapes.filter(
    (x) => x.kind === "parking" && x.locked && x.parkingType !== "end",
  );
  if (!cars.length) return [];
  const inside = s.shapes.some((x) => x.kind === "boundary")
    ? G.buffer(G.boundary(s), -s.parameters.wallThickness)
    : null;
  const space = G.roadSpace(s);
  const temporaryRegions = s.shapes
    .filter((x) => x.kind === "region" && x.closed)
    .map((x) => {
      const region = G.geometry(x);
      return { region, inside: G.buffer(region, -s.parameters.wallThickness) };
    });
  const index = new G.SpatialIndex();
  for (const o of G.obstacles(s)) index.add(o.g, o);
  for (const car of s.shapes.filter((x) => x.kind === "parking"))
    index.add(G.geometry(car), { shape: car, g: G.geometry(car) });
  const issues = [];
  for (const car of cars) {
    let access;
    try {
      access = parkingAccess(car, s.parameters);
    } catch (error) {
      if (error.code !== "INVALID_PARKING_DIRECTION") throw error;
      issues.push({
        code: error.code,
        message: error.message,
        shapeIds: [car.id],
        location: car.points[0],
      });
      continue;
    }
    const adjacent = G.coversWithinPrecision(space, access.adjacentManeuver);
    const forecourt = adjacent ? access.adjacentManeuver : access.forecourt;
    const served = adjacent || G.coversWithinPrecision(space, access.maneuver);
    const carGeometry = G.geometry(car);
    const bounds = temporaryRegions
      .filter((x) => x.region.covers(carGeometry))
      .map((x) => x.inside);
    if (inside) bounds.push(inside);
    const outside =
      bounds.length > 0 &&
      !bounds.some((bound) => G.coversWithinPrecision(bound, forecourt));
    const blockers = index
      .query(forecourt)
      .filter((o) => o.shape.id !== car.id && G.collides(o.g, forecourt));
    if (outside || blockers.length || !served)
      issues.push({
        code: "LOCKED_PARKING_ACCESS",
        message: "锁定车位进出侧缺少足宽车道或被其他对象阻挡",
        shapeIds: [car.id, ...blockers.map((o) => o.shape.id)],
        location: access.location,
      });
  }
  return issues;
}
