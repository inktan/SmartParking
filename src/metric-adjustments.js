export function MetricAdjustments({
  React,
  parameters,
  excludedArea,
  onChange,
}) {
  const h = React.createElement;
  return h(
    "fieldset",
    { className: "metric-adjustments" },
    h("legend", null, "调整计算结果"),
    ...[
      ["deductLightwell", "扣除采光井"],
      ["deductCourtyard", "扣除下沉庭院"],
    ].map(([key, label]) =>
      h(
        "label",
        { key },
        h("input", {
          type: "checkbox",
          checked: parameters[key] !== false,
          onChange: (event) => onChange({ [key]: event.target.checked }),
        }),
        label,
      ),
    ),
    h(
      "p",
      null,
      `已扣除面积：${Number(excludedArea || 0).toLocaleString("zh-CN", { maximumFractionDigits: 2 })} ㎡`,
    ),
    h(
      "small",
      null,
      "按区域用途识别，仅扣除边界内的并集面积。调整面积、周长及车地比，不修改边界与布局。",
    ),
  );
}
