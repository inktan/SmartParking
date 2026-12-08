// Extend the drawn centreline datum to the outline while keeping the usable
// full-width corridor in points. Editing an endpoint invalidates its old datum.
export function roadCenterlinePoints(road) {
  if (road.kind !== "road" || !road.boundaryTerminals) return road.points;
  const points = [...road.points];
  for (const [key, index] of [
    ["start", 0],
    ["end", points.length - 1],
  ]) {
    const terminal = road.boundaryTerminals[key],
      p = points[index];
    if (
      p &&
      terminal?.from &&
      terminal?.to &&
      Math.hypot(p.x - terminal.from.x, p.y - terminal.from.y) < 0.01 &&
      Number.isFinite(terminal.to.x) &&
      Number.isFinite(terminal.to.y)
    )
      points[index] = terminal.to;
  }
  return points;
}
