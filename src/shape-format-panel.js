import { appearance } from "./shape-appearance.js";
import { commonValue } from "./selection-values.js";

export function ShapeFormatPanel({
  React,
  shape,
  shapes,
  defaults,
  defaultsForShape,
  onChange,
  onPatch,
}) {
  const selected = shapes ?? [shape],
    target = shape ?? selected[0];
  const multi = selected.length > 1;
  defaults ??= defaultsForShape?.(target) ?? { stroke: "#333333" };
  const styles = selected.map((item) => {
    const style = appearance(item);
    if (multi)
      style.lineColor =
        style.lineColor ?? defaultsForShape?.(item)?.stroke ?? defaults.stroke;
    return style;
  });
  const h = React.createElement,
    style = styles[0];
  const mixed = (key) =>
    multi && commonValue(styles.map((item) => item[key])).mixed;
  const update = (key, value) =>
    onPatch
      ? onPatch({ [key]: value })
      : onChange({ ...(target.appearance ?? {}), [key]: value });
  const select = (label, key, choices) =>
    h(
      "label",
      { className: "shape-format-field" },
      label,
      h(
        "select",
        {
          "aria-label": label,
          value: mixed(key) ? "__mixed__" : style[key],
          onChange: (event) => update(key, event.target.value),
        },
        mixed(key) &&
          h("option", { value: "__mixed__", disabled: true }, "多个值"),
        ...choices.map(([value, text]) =>
          h("option", { key: value, value }, text),
        ),
      ),
    );
  const color = (label, key, fallback) =>
    h(
      "label",
      { className: "shape-format-field" },
      label,
      h(
        "span",
        { className: "shape-format-mixed-color" },
        h("input", {
          type: "color",
          "aria-label": label,
          value: style[key] ?? fallback,
          onChange: (event) => update(key, event.target.value),
        }),
        mixed(key) && h("small", { className: "shape-format-mixed" }, "多个值"),
      ),
    );
  const opacity = (label, key) =>
    h(
      "label",
      { className: "shape-format-field" },
      label,
      h(
        "span",
        { className: "shape-opacity" },
        h("input", {
          type: "range",
          min: 0,
          max: 100,
          step: 1,
          "aria-label": label,
          value: Math.round((1 - style[key]) * 100),
          "aria-valuetext": mixed(key)
            ? "多个值"
            : `${Math.round((1 - style[key]) * 100)}%`,
          onChange: (event) =>
            update(key, 1 - Number(event.target.value) / 100),
        }),
        mixed(key) ? "多个值" : `${Math.round((1 - style[key]) * 100)}%`,
      ),
    );
  return h(
    "fieldset",
    {
      className: "shape-format-panel",
      disabled: selected.every((item) => item.locked),
    },
    h("legend", null, multi ? "批量设置形状格式" : "设置形状格式"),
    h(
      "details",
      { open: true },
      h("summary", null, "线条"),
      select("线条样式", "line", [
        ["inherit", "沿用默认"],
        ["none", "无线条"],
        ["solid", "实线"],
        ["dash", "虚线"],
        ["dot", "点线"],
        ["dashdot", "点划线"],
      ]),
      (mixed("line") || !["solid", "none"].includes(style.line)) &&
        h(
          "label",
          {
            className: "shape-format-field",
          },
          "线型比例",
          h("input", {
            type: "number",
            min: 0.1,
            max: 100,
            step: 0.5,
            "aria-label": "线型比例",
            title: "等比调整虚线、点划线的线段和间隔，1 为默认大小",
            value: mixed("lineScale") ? "" : style.lineScale,
            placeholder: mixed("lineScale") ? "多个值" : "默认",
            onChange: (event) => {
              const value = Number(event.target.value);
              if (
                event.target.value !== "" &&
                Number.isFinite(value) &&
                value > 0
              )
                update("lineScale", value);
            },
          }),
        ),
      (mixed("line") || style.line !== "none") &&
        h(
          React.Fragment,
          null,
          color("线条颜色", "lineColor", defaults.stroke),
          h(
            "label",
            { className: "shape-format-field" },
            "线宽（pt）",
            h("input", {
              type: "number",
              min: 0.1,
              max: 20,
              step: 0.25,
              "aria-label": "线宽（pt）",
              value: mixed("lineWidth") ? "" : (style.lineWidth ?? ""),
              placeholder: mixed("lineWidth") ? "多个值" : "默认",
              onChange: (event) =>
                update(
                  "lineWidth",
                  event.target.value === "" ? null : Number(event.target.value),
                ),
            }),
          ),
          opacity("线条透明度", "lineOpacity"),
        ),
    ),
    selected.every((item) => item.closed)
      ? h(
          "details",
          { open: true },
          h("summary", null, "填充"),
          select("填充样式", "fillType", [
            ["inherit", "沿用默认"],
            ["none", "无填充"],
            ["solid", "纯色填充"],
            ["gradient", "渐变填充"],
            ["hatch", "斜线填充"],
          ]),
          styles.some((item) => !["none", "inherit"].includes(item.fillType)) &&
            h(
              React.Fragment,
              null,
              color("填充颜色", "fillColor"),
              styles.some((item) => item.fillType === "gradient") &&
                color("渐变结束颜色", "fillColor2"),
              opacity("填充透明度", "fillOpacity"),
            ),
        )
      : h("small", null, "开放线条不支持区域填充"),
    h(
      "button",
      {
        type: "button",
        className: "quiet wide",
        onClick: () => (onPatch ? onPatch(null) : onChange(null)),
      },
      "恢复默认样式",
    ),
  );
}
