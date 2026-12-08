export function RoutingOptionsDialog({
  React,
  groups,
  request,
  roadCount,
  parameters,
  onClose,
  onConfirm,
}) {
  const h = React.createElement;
  const [preserveRoads, setPreserveRoads] = React.useState(true);
  const [perimeterRoadOffset, setPerimeterRoadOffset] = React.useState(
    parameters.perimeterRoadOffset ?? 0,
  );
  const [group, setGroup] = React.useState(
    request.boundaryGroup ?? groups[0]?.id,
  );
  const ref = React.useRef(null);
  React.useEffect(() => {
    const previous = document.activeElement;
    ref.current?.querySelector("input,select,button")?.focus();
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
          const fields = [
            ...ref.current.querySelectorAll("input,select,button"),
          ];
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
        className: "modal routing-options",
        role: "dialog",
        "aria-modal": true,
        "aria-labelledby": "routing-options-title",
      },
      h("h2", { id: "routing-options-title" }, "寻路设置"),
      h(
        "p",
        null,
        `当前方案有 ${roadCount} 个道路网元素。请选择本次寻路如何处理既有道路。`,
      ),
      h(
        "label",
        { className: "mapping-row" },
        h("span", null, "保留既有道路网"),
        h("input", {
          type: "radio",
          name: "routing-road-policy",
          checked: preserveRoads,
          onChange: () => setPreserveRoads(true),
        }),
      ),
      h(
        "p",
        { className: "subtle" },
        "保留原有道路的位置和宽度，在其基础上连接并补充车道。",
      ),
      h(
        "label",
        { className: "mapping-row" },
        h("span", null, "重建计算范围内的道路网"),
        h("input", {
          type: "radio",
          name: "routing-road-policy",
          checked: !preserveRoads,
          onChange: () => setPreserveRoads(false),
        }),
      ),
      h(
        "p",
        { className: "subtle" },
        "替换范围内未锁定的道路；锁定道路和范围外的道路保留。结果确认应用后才修改方案。",
      ),
      request.operation === "routes" &&
        groups.length > 1 &&
        h(
          "label",
          { className: "mapping-row" },
          h("span", null, "计算组"),
          h(
            "select",
            {
              "aria-label": "计算组",
              value: group,
              onChange: (event) => setGroup(Number(event.target.value)),
            },
            ...groups.map((item) =>
              h(
                "option",
                { key: item.id, value: item.id },
                `组 ${item.id}（${item.count} 个边界）`,
              ),
            ),
          ),
        ),
      h(
        "label",
        { className: "mapping-row" },
        h("span", null, "沿边车道内缩距离（mm）"),
        h("input", {
          type: "number",
          min: 0,
          max: 50000,
          step: 100,
          "aria-label": "沿边车道内缩距离",
          value: perimeterRoadOffset,
          onChange: (event) =>
            setPerimeterRoadOffset(Number(event.target.value)),
        }),
      ),
      h(
        "p",
        { className: "subtle" },
        `0 为自动：墙厚 + 半车道宽 + 一排车位深度，当前为 ${parameters.wallThickness + parameters.roadWidth / 2 + parameters.bayLength} mm。比较沿边与分区候选，优先采用区域内的正交方向。`,
      ),
      h(
        "button",
        {
          type: "button",
          className: "primary wide",
          disabled:
            !Number.isFinite(perimeterRoadOffset) ||
            perimeterRoadOffset < 0 ||
            perimeterRoadOffset > 50000,
          onClick: () =>
            onConfirm({
              preserveRoads,
              boundaryGroup: group,
              perimeterRoadOffset,
            }),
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
