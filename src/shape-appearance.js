const color = (value, fallback) =>
  /^#[\da-f]{6}$/i.test(value ?? "") ? value : fallback;
const number = (value, fallback, min, max) =>
  Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback;
export function appearance(shape) {
  const source = shape.appearance ?? {};
  return {
    line: ["inherit", "none", "solid", "dash", "dot", "dashdot"].includes(
      source.line,
    )
      ? source.line
      : "inherit",
    lineColor: color(source.lineColor, null),
    lineWidth: number(source.lineWidth, null, 0.1, 20),
    lineScale: number(source.lineScale, 1, 0.1, 100),
    lineOpacity: number(source.lineOpacity, 1, 0, 1),
    fillType: ["inherit", "none", "solid", "gradient", "hatch"].includes(
      source.fillType,
    )
      ? source.fillType
      : "inherit",
    fillColor: color(source.fillColor, "#e8e8e8"),
    fillColor2: color(source.fillColor2, "#ffffff"),
    fillOpacity: number(source.fillOpacity, 1, 0, 1),
  };
}
export function lineDash(mode, width, scale = 1) {
  return (
    { solid: [], dash: [6, 3], dot: [1, 2], dashdot: [6, 2, 1, 2] }[mode] ?? []
  ).map((value) => value * width * scale);
}
const unitsPerPoint = (scale) => (25.4 / 72) * scale;
function fillPath(shape, map) {
  return [shape.points, ...(shape.holes ?? [])]
    .map(
      (ring) =>
        ring
          .map((point, index) => {
            const p = map(point);
            return `${index ? "L" : "M"}${p.x},${p.y}`;
          })
          .join(" ") + "Z",
    )
    .join(" ");
}
export function paintAppearanceFill(ctx, shape, map, scale, zoom) {
  const style = appearance(shape);
  if (!shape.closed || !["solid", "gradient", "hatch"].includes(style.fillType))
    return;
  const path = new Path2D(fillPath(shape, map));
  const points = shape.points.map(map);
  ctx.save();
  ctx.globalAlpha *= style.fillOpacity;
  ctx.fillStyle = style.fillColor;
  if (style.fillType === "gradient") {
    const gradient = ctx.createLinearGradient(
      Math.min(...points.map((p) => p.x)),
      0,
      Math.max(...points.map((p) => p.x)),
      0,
    );
    gradient.addColorStop(0, style.fillColor);
    gradient.addColorStop(1, style.fillColor2);
    ctx.fillStyle = gradient;
  } else if (style.fillType === "hatch") {
    const tile = ctx.canvas.ownerDocument.createElement("canvas");
    tile.width = tile.height = Math.max(
      4,
      Math.min(256, Math.round(8 * unitsPerPoint(scale) * zoom)),
    );
    const pen = tile.getContext("2d"),
      size = tile.width;
    pen.strokeStyle = style.fillColor;
    pen.lineWidth = Math.max(0.6, unitsPerPoint(scale) * zoom * 0.5);
    pen.beginPath();
    for (const offset of [-size, 0, size]) {
      pen.moveTo(offset, size);
      pen.lineTo(offset + size, 0);
    }
    pen.stroke();
    ctx.fillStyle = ctx.createPattern(tile, "repeat");
  }
  ctx.fill(path, "evenodd");
  ctx.restore();
}
// Override stroke calls rather than geometry, retaining imported symbols and annotations.
export function appearanceContext(ctx, shape, scale, zoom) {
  const style = appearance(shape);
  return new Proxy(ctx, {
    get(target, key) {
      if (key === "fill" && style.fillType !== "inherit") return () => {};
      if (key === "stroke")
        return (...args) => {
          if (style.line === "none") return;
          target.save();
          if (style.lineColor) target.strokeStyle = style.lineColor;
          if (style.lineWidth !== null)
            target.lineWidth = style.lineWidth * unitsPerPoint(scale) * zoom;
          if (style.line !== "inherit")
            target.setLineDash(
              lineDash(
                style.line,
                Math.max(1, target.lineWidth),
                style.lineScale,
              ),
            );
          else if (style.lineScale !== 1)
            target.setLineDash(
              target.getLineDash().map((value) => value * style.lineScale),
            );
          target.globalAlpha *= style.lineOpacity;
          target.stroke(...args);
          target.restore();
        };
      const value = Reflect.get(target, key, target);
      return typeof value === "function" ? value.bind(target) : value;
    },
    set(target, key, value) {
      Reflect.set(target, key, value, target);
      return true;
    },
  });
}
export function svgAppearance(shape, markup, scale, id, includeFill = true) {
  if (!shape.appearance) return markup;
  const style = appearance(shape),
    unit = unitsPerPoint(scale);
  const prefix = id.replace(/[^a-zA-Z0-9_-]/g, "");
  const attr = (tag, key, value) =>
    tag
      .replace(new RegExp(`\\s${key}="[^"]*"`, "g"), "")
      .replace(/\/?>(?=$)/, (end) => ` ${key}="${value}"${end}`);
  const lines = markup.replace(/<(?:path|circle)\b[^>]*>/g, (tag) => {
    if (tag.includes("data-number-circle")) return tag;
    if (style.fillType !== "inherit") tag = attr(tag, "fill", "none");
    if (style.line === "none") tag = attr(tag, "stroke", "none");
    else if (style.lineColor) tag = attr(tag, "stroke", style.lineColor);
    const width =
      style.lineWidth !== null
        ? style.lineWidth * unit
        : Number(tag.match(/stroke-width="([\d.]+)"/)?.[1] ?? 65);
    if (style.lineWidth !== null) tag = attr(tag, "stroke-width", width);
    if (style.line !== "inherit")
      tag = attr(
        tag,
        "stroke-dasharray",
        lineDash(style.line, width, style.lineScale).join(" "),
      );
    else if (style.lineScale !== 1) {
      const dash = tag.match(/stroke-dasharray="([\d.,\s]+)"/)?.[1];
      if (dash)
        tag = attr(
          tag,
          "stroke-dasharray",
          dash
            .trim()
            .split(/[\s,]+/)
            .map((value) => Number(value) * style.lineScale)
            .join(" "),
        );
    }
    return attr(tag, "stroke-opacity", style.lineOpacity);
  });
  if (
    !includeFill ||
    !shape.closed ||
    !["solid", "gradient", "hatch"].includes(style.fillType)
  )
    return lines;
  let fill = style.fillColor,
    defs = "";
  if (style.fillType === "gradient") {
    defs = `<defs><linearGradient id="${prefix}"><stop stop-color="${style.fillColor}"/><stop offset="1" stop-color="${style.fillColor2}"/></linearGradient></defs>`;
    fill = `url(#${prefix})`;
  } else if (style.fillType === "hatch") {
    const size = 8 * unit;
    defs = `<defs><pattern id="${prefix}" patternUnits="userSpaceOnUse" width="${size}" height="${size}"><path d="M${-size},${size}L0,0M0,${size}L${size},0M${size},${size}L${2 * size},0" stroke="${style.fillColor}" stroke-width="${unit * 0.5}"/></pattern></defs>`;
    fill = `url(#${prefix})`;
  }
  return `${defs}<path d="${fillPath(shape, (p) => ({ x: p.x, y: -p.y }))}" fill="${fill}" fill-rule="evenodd" fill-opacity="${style.fillOpacity}" stroke="none"/>${lines}`;
}
