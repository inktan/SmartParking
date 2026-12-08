import { areaKinds, lineKinds } from "./geometry-properties.js";

const isHatch = (shape) => ["HATCH", "MPOLYGON"].includes(shape.entityType);
function ringKey(points) {
  const values = points.map(
    (p) => `${Math.round(p.x * 1000)},${Math.round(p.y * 1000)}`,
  );
  if (values.length > 1 && values[0] === values.at(-1)) values.pop();
  if (!values.length) return "";
  const start = values.indexOf([...values].sort()[0]);
  const forward = values
    .map((_, i) => values[(start + i) % values.length])
    .join(";");
  const reverse = values
    .map((_, i) => values[(start - i + values.length) % values.length])
    .join(";");
  return forward < reverse ? forward : reverse;
}

// CAD stores hatches and their construction outlines separately. Keep both native
// objects, but only classify the filled area when identical outlines would erase holes.
export function mapCadImport(shapes, mapping) {
  const filledRings = new Set();
  for (const shape of shapes) {
    const kind = mapping[shape.layer];
    if (isHatch(shape) && areaKinds.includes(kind))
      for (const ring of [shape.points, ...(shape.holes ?? [])])
        filledRings.add(`${kind}:${ringKey(ring)}`);
  }
  return shapes.map((shape) => {
    const kind = mapping[shape.layer];
    const closed = shape.closed && shape.points.length >= 3;
    const valid = closed ? areaKinds.includes(kind) : lineKinds.includes(kind);
    const outlineOfFill =
      closed &&
      !isHatch(shape) &&
      filledRings.has(`${kind}:${ringKey(shape.points)}`);
    return { ...shape, kind: valid && !outlineOfFill ? kind : "cad" };
  });
}
