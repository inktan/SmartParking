export function LayoutResultPreview({
  React,
  scheme,
  template,
  paint,
  ariaLabel = "计算方案布局图预览",
}) {
  const h = React.createElement;
  const canvas = React.useRef(null);
  const [size, setSize] = React.useState({ width: 0, height: 0 });
  const [zoom, setZoom] = React.useState(1);
  React.useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setSize({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      });
    });
    observer.observe(canvas.current);
    return () => observer.disconnect();
  }, []);
  React.useEffect(() => setZoom(1), [scheme]);
  React.useEffect(() => {
    const { width, height } = size;
    if (!width || !height) return;
    const element = canvas.current;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    element.width = Math.round(width * ratio);
    element.height = Math.round(height * ratio);
    const context = element.getContext("2d");
    context.scale(ratio, ratio);
    context.fillStyle = "#fff";
    context.fillRect(0, 0, width, height);
    const points = scheme.shapes
      .filter((shape) => shape.visible !== false)
      .flatMap((shape) => shape.points);
    if (!points.length) return;
    let minX = Infinity,
      minY = Infinity,
      maxX = -Infinity,
      maxY = -Infinity;
    for (const point of points) {
      minX = Math.min(minX, point.x);
      minY = Math.min(minY, point.y);
      maxX = Math.max(maxX, point.x);
      maxY = Math.max(maxY, point.y);
    }
    const scale =
      Math.min(
        (width - 40) / Math.max(1, maxX - minX),
        (height - 40) / Math.max(1, maxY - minY),
      ) * zoom;
    paint(
      context,
      scheme.shapes,
      {
        s: scale,
        x: width / 2 - ((minX + maxX) / 2) * scale,
        y: height / 2 + ((minY + maxY) / 2) * scale,
      },
      [],
      new Set(),
      new Set(),
      template,
      false,
      scheme.parameters,
    );
  }, [scheme, template, paint, size, zoom]);
  return h(
    "div",
    { className: "layout-result-preview" },
    h("canvas", {
      ref: canvas,
      role: "img",
      "aria-label": ariaLabel,
    }),
    h(
      "div",
      {
        className: "layout-preview-controls",
        role: "group",
        "aria-label": "布局预览缩放",
      },
      h(
        "button",
        {
          type: "button",
          "aria-label": "缩小布局预览",
          onClick: () => setZoom((value) => Math.max(0.5, value / 1.5)),
        },
        "−",
      ),
      h("button", { type: "button", onClick: () => setZoom(1) }, "适合窗口"),
      h(
        "button",
        {
          type: "button",
          "aria-label": "放大布局预览",
          onClick: () => setZoom((value) => Math.min(8, value * 1.5)),
        },
        "+",
      ),
    ),
  );
}
