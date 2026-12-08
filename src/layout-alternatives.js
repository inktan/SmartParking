import { JobPreview } from "./job-preview.js";

export function LayoutAlternatives({
  React,
  job,
  onChange,
  template,
  paint,
  request,
}) {
  const h = React.createElement;
  const choices = job.alternatives;
  const selected = job.selectedAlternativeIds ?? [choices[0].id];
  const active =
    choices.find((x) => x.id === job.activeAlternativeId) ?? choices[0];
  const format = (n) =>
    Number(n).toLocaleString("zh-CN", { maximumFractionDigits: 1 });
  return h(
    "div",
    { className: "layout-alternatives" },
    h(
      "div",
      {
        className: "layout-choice-list",
        role: "group",
        "aria-label": "候选布局方案",
      },
      h("strong", null, `可用方案 · 前${choices.length}名`),
      ...choices.map((choice, index) =>
        h(
          "div",
          {
            key: choice.id,
            className:
              "layout-choice" + (choice.id === active.id ? " is-active" : ""),
          },
          h("input", {
            type: "checkbox",
            checked: selected.includes(choice.id),
            "aria-label": `勾选方案${index + 1}`,
            onChange: (event) =>
              onChange({
                ...job,
                selectedAlternativeIds: event.target.checked
                  ? [...selected, choice.id]
                  : selected.filter((id) => id !== choice.id),
              }),
          }),
          h(
            "button",
            {
              type: "button",
              "aria-pressed": active.id === choice.id,
              onClick: () =>
                onChange({ ...job, activeAlternativeId: choice.id }),
            },
            h("span", null, `方案 ${index + 1}${index === 0 ? " · 推荐" : ""}`),
            h("small", null, choice.name),
            h("b", null, `${format(choice.metrics.physicalCount)} 个车位`),
          ),
        ),
      ),
      h(
        "p",
        { className: "layout-choice-hint" },
        `已勾选 ${selected.length} 个。最高分方案保留原位，其余方案并列放在图形下方。`,
      ),
    ),
    h(
      "div",
      { className: "layout-choice-preview" },
      h(JobPreview, {
        React,
        jobId: job.id,
        choiceId: active.id,
        scheme: active.previewScheme,
        request,
        template,
        paint,
      }),
    ),
    h(
      "div",
      { className: "layout-choice-metrics", "aria-live": "polite" },
      h("span", null, `方案 ${choices.indexOf(active) + 1}`),
      h("b", null, format(active.metrics.physicalCount)),
      h("span", null, "实物停车位"),
      h("small", null, `折算车位 ${format(active.metrics.weightedCount)}`),
    ),
  );
}
