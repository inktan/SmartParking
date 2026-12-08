export function IssueMarkerTooltip({ React, canvas, shapes, issues = [], hidden, view, size }) {
  const [hovered, setHovered] = React.useState(null);
  const tooltip = React.useRef(null);
  const markers = React.useMemo(() => {
    const messages = new Map();
    for (const issue of issues)
      for (const id of issue.shapeIds ?? []) {
        if (!messages.has(id)) messages.set(id, new Set());
        messages.get(id).add(issue.message);
      }
    return shapes.filter((shape) => shape.visible && !hidden.has(shape.layer) &&
      shape.points.length >= 2 && messages.has(shape.id)).map((shape) => ({
      id: shape.id,
      x: view.x + shape.points[0].x * view.s + 12,
      y: view.y - shape.points[0].y * view.s - 12,
      messages: [...messages.get(shape.id)],
    }));
  }, [shapes, issues, hidden, view]);
  React.useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    setHovered(null);
    const clear = () => setHovered(null);
    const move = (event) => {
      if (event.buttons) return clear();
      const rect = element.getBoundingClientRect();
      const x = event.clientX - rect.left, y = event.clientY - rect.top;
      // Use the same screen position and radius as the painted exclamation mark.
      let hit = null, nearest = 8;
      for (const marker of markers) {
        const distance = Math.hypot(x - marker.x, y - marker.y);
        if (distance <= nearest) { hit = marker; nearest = distance; }
      }
      setHovered((previous) => previous === hit ? previous : hit);
    };
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerleave", clear);
    element.addEventListener("pointerdown", clear);
    element.addEventListener("wheel", clear);
    return () => {
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerleave", clear);
      element.removeEventListener("pointerdown", clear);
      element.removeEventListener("wheel", clear);
    };
  }, [canvas, markers]);
  React.useLayoutEffect(() => {
    if (!hovered || !tooltip.current) return;
    const element = tooltip.current;
    element.style.left = `${Math.max(8, Math.min(hovered.x + 14, size.w - element.offsetWidth - 8))}px`;
    element.style.top = `${Math.max(8, hovered.y + 14 + element.offsetHeight <= size.h - 8
      ? hovered.y + 14 : hovered.y - element.offsetHeight - 14)}px`;
  }, [hovered, size]);
  if (!hovered) return null;
  return React.createElement("div", {
    ref: tooltip, role: "tooltip", className: "canvas-issue-tooltip",
    style: { maxWidth: Math.max(100, Math.min(320, size.w - 16)) },
  }, ...hovered.messages.map((message, index) => React.createElement("div", { key: index }, message)));
}
