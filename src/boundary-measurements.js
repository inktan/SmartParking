export function boundaryMeasurements(shape) {
  if (!shape?.closed || shape.points.length < 3) return null;
  const measure = (ring) => {
    if (ring.length < 3) return { area: 0, perimeter: 0 };
    const origin = ring[0];
    let area = 0,
      perimeter = 0;
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        b = ring[(i + 1) % ring.length];
      area +=
        (a.x - origin.x) * (b.y - origin.y) -
        (b.x - origin.x) * (a.y - origin.y);
      perimeter += Math.hypot(b.x - a.x, b.y - a.y);
    }
    return { area: Math.abs(area) / 2, perimeter };
  };
  const outer = measure(shape.points);
  for (const hole of shape.holes ?? []) {
    const inner = measure(hole);
    outer.area -= inner.area;
    outer.perimeter += inner.perimeter;
  }
  return {
    area: Math.max(0, outer.area) / 1e6,
    perimeter: outer.perimeter / 1000,
  };
}

export function BoundaryMeasurements({ React, shape }) {
  const values = boundaryMeasurements(shape);
  if (!values) return null;
  const h = React.createElement;
  const format = (value) =>
    value.toLocaleString("zh-CN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  return h(
    "dl",
    { className: "boundary-measurements", "aria-label": "边界尺寸" },
    h(
      "div",
      null,
      h("dt", null, "周长"),
      h("dd", null, `${format(values.perimeter)} m`),
    ),
    h(
      "div",
      null,
      h("dt", null, "面积"),
      h("dd", null, `${format(values.area)} m²`),
    ),
  );
}
