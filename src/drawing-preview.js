export function applyDrawingFonts(svg, parameters) {
  const {
    drawingFontFamily: family,
    drawingFontSize: size,
    drawingFontWeight: weight,
  } = parameters;
  if (!family && !size && !weight) return svg;
  const document = new DOMParser().parseFromString(svg, "image/svg+xml");
  const ratio = Number.isFinite(size) && size > 0 ? size / 13 : 1;
  for (const text of document.querySelectorAll("text")) {
    if (family) text.setAttribute("font-family", family);
    if (weight) text.setAttribute("font-weight", weight);
    const original = Number(text.getAttribute("font-size"));
    if (original > 0 && ratio !== 1)
      text.setAttribute("font-size", String(original * ratio));
  }
  return new XMLSerializer().serializeToString(document.documentElement);
}

export function DrawingPreview({ React, markup }) {
  const h = React.createElement;
  const viewport = React.useRef(null),
    paper = React.useRef(null),
    drag = React.useRef(null);
  const [view, setView] = React.useState({ zoom: 1, x: 0, y: 0 });
  const [dragging, setDragging] = React.useState(false);
  React.useEffect(() => {
    const element = viewport.current;
    const wheel = (event) => {
      event.preventDefault();
      const bounds = paper.current.getBoundingClientRect();
      setView((old) => {
        const zoom = Math.min(
          10,
          Math.max(0.1, old.zoom * Math.exp(-event.deltaY * 0.0015)),
        );
        const factor = zoom / old.zoom;
        return {
          zoom,
          x: old.x - (event.clientX - bounds.left) * (factor - 1),
          y: old.y - (event.clientY - bounds.top) * (factor - 1),
        };
      });
    };
    element.addEventListener("wheel", wheel, { passive: false });
    return () => element.removeEventListener("wheel", wheel);
  }, []);
  const endDrag = () => {
    drag.current = null;
    setDragging(false);
  };
  return h(
    "div",
    {
      className: "sheet-view preview-viewport",
      ref: viewport,
      style: { cursor: dragging ? "grabbing" : "default" },
      onPointerDown: (event) => {
        if (event.button !== 1) return;
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { x: event.clientX, y: event.clientY };
        setDragging(true);
      },
      onPointerMove: (event) => {
        if (!drag.current) return;
        const dx = event.clientX - drag.current.x,
          dy = event.clientY - drag.current.y;
        drag.current = { x: event.clientX, y: event.clientY };
        setView((old) => ({ ...old, x: old.x + dx, y: old.y + dy }));
      },
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
      onLostPointerCapture: endDrag,
      onAuxClick: (event) => {
        if (event.button === 1) event.preventDefault();
      },
    },
    h(
      "div",
      { className: "preview-navigation" },
      h("span", null, `${Math.round(view.zoom * 100)}%`),
      h(
        "button",
        { type: "button", onClick: () => setView({ zoom: 1, x: 0, y: 0 }) },
        "重置视图",
      ),
      h("small", null, "滚轮缩放 · 按住中键拖动"),
    ),
    h("div", {
      ref: paper,
      className: "sheet-paper",
      "aria-label": "地库成果图",
      style: {
        transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})`,
        transformOrigin: "0 0",
      },
      dangerouslySetInnerHTML: { __html: markup },
    }),
  );
}
