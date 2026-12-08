export function useDraggablePanel(React, panelKey) {
  const ref = React.useRef(null);
  const gesture = React.useRef(null);
  const [position, setPosition] = React.useState(null);
  const [dragging, setDragging] = React.useState(false);
  const bounds = () => {
    const panel = ref.current;
    if (getComputedStyle(panel).position === "fixed")
      return {
        left: 0,
        top: 0,
        width: document.documentElement.clientWidth,
        height: document.documentElement.clientHeight,
      };
    const parent = panel.parentElement;
    const rect = parent.getBoundingClientRect();
    return {
      left: rect.left,
      top: rect.top,
      width: parent.clientWidth,
      height: parent.clientHeight,
    };
  };
  const clamp = (point) => {
    const panel = ref.current,
      parent = panel?.parentElement;
    if (!parent) return point;
    const area = bounds();
    return {
      x: Math.max(8, Math.min(point.x, area.width - panel.offsetWidth - 8)),
      y: Math.max(8, Math.min(point.y, area.height - panel.offsetHeight - 8)),
    };
  };
  React.useEffect(() => {
    setPosition(null);
    setDragging(false);
    gesture.current = null;
    const panel = ref.current;
    if (!panel) return;
    const adjust = () =>
      setPosition((old) => {
        if (!old) return old;
        const next = clamp(old);
        return next.x === old.x && next.y === old.y ? old : next;
      });
    const observer = new ResizeObserver(adjust);
    observer.observe(panel);
    observer.observe(panel.parentElement);
    window.addEventListener("resize", adjust);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", adjust);
    };
  }, [panelKey]);
  const finish = () => {
    gesture.current = null;
    setDragging(false);
  };
  return {
    ref,
    style: position
      ? { left: position.x, top: position.y, bottom: "auto", transform: "none" }
      : undefined,
    headingProps: {
      title: "按住拖动计算结果面板",
      "data-dragging": dragging ? "true" : undefined,
      onPointerDown: (event) => {
        if (event.button !== 0 || event.target.closest("button,input,select,a"))
          return;
        const panelRect = ref.current.getBoundingClientRect();
        const parent = bounds();
        gesture.current = {
          pointerId: event.pointerId,
          x: event.clientX,
          y: event.clientY,
          left: panelRect.left - parent.left,
          top: panelRect.top - parent.top,
        };
        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.setPointerCapture(event.pointerId);
        setDragging(true);
      },
      onPointerMove: (event) => {
        const start = gesture.current;
        if (!start || start.pointerId !== event.pointerId) return;
        setPosition(
          clamp({
            x: start.left + event.clientX - start.x,
            y: start.top + event.clientY - start.y,
          }),
        );
      },
      onPointerUp: finish,
      onPointerCancel: finish,
      onLostPointerCapture: finish,
    },
  };
}
