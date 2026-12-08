export function BoundaryGroupDialog({ React, groups, onClose, onSelect }) {
  const h = React.createElement;
  const [selected, setSelected] = React.useState(groups[0]?.id);
  const ref = React.useRef(null);
  React.useEffect(() => {
    const previous = document.activeElement;
    ref.current?.querySelector("select")?.focus();
    return () => previous?.isConnected && previous.focus();
  }, []);
  return h(
    "div",
    {
      className: "modal-backdrop",
      onKeyDown: (event) => {
        event.stopPropagation();
        if (event.key === "Escape") {
          event.preventDefault();
          onClose();
        }
        if (event.key === "Tab") {
          const fields = [...ref.current.querySelectorAll("select,button")];
          if (
            document.activeElement ===
            (event.shiftKey ? fields[0] : fields.at(-1))
          ) {
            event.preventDefault();
            (event.shiftKey ? fields.at(-1) : fields[0]).focus();
          }
        }
      },
    },
    h(
      "div",
      {
        ref,
        className: "modal",
        role: "dialog",
        "aria-modal": true,
        "aria-labelledby": "boundary-group-title",
      },
      h("h2", { id: "boundary-group-title" }, "选择寻路的地库边界组"),
      h(
        "p",
        null,
        "本次只计算所选组。组内每个独立地库分别保持内部连通，其他组保留现状。",
      ),
      h(
        "label",
        { className: "canvas-context-field" },
        "计算组",
        h(
          "select",
          {
            "aria-label": "计算组",
            value: selected,
            onChange: (event) => setSelected(Number(event.target.value)),
          },
          ...groups.map((group) =>
            h(
              "option",
              { key: group.id, value: group.id },
              `组${group.id}（${group.count} 个边界）`,
            ),
          ),
        ),
      ),
      h(
        "button",
        {
          type: "button",
          className: "primary wide",
          onClick: () => onSelect(selected),
        },
        "开始寻路",
      ),
      h(
        "button",
        { type: "button", className: "quiet wide", onClick: onClose },
        "取消",
      ),
    ),
  );
}
