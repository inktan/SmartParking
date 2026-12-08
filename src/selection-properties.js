import {
  commonValue,
  selectionGroup,
  patchAppearance,
} from "./selection-values.js";
import {
  geometryKinds,
  geometryTypeLabel,
  changeGeometryType,
  lineWidthLabel,
} from "./geometry-properties.js";
import { ShapeFormatPanel } from "./shape-format-panel.js";

export function SelectionProperties({
  React,
  shapes,
  parameters,
  labels,
  layers,
  defaultsForShape,
  onUpdate,
}) {
  const h = React.createElement,
    group = selectionGroup(shapes);
  if (!group)
    return h(
      "p",
      { className: "subtle" },
      "所选对象包含不同类型，请选择同类线条、区域或构件后批量修改。",
    );
  const editable = shapes.filter((shape) => !shape.locked).length;
  const state = (key) => commonValue(shapes.map((shape) => shape[key]));
  const kinds = geometryKinds(shapes[0]).filter((kind) =>
    shapes.every((shape) => geometryKinds(shape).includes(kind)),
  );
  const type = state("kind"),
    typeLabel = geometryTypeLabel(shapes[0]);
  const update = (key, value) =>
    onUpdate((shape) => ({ ...shape, [key]: value }));
  const field = (label, key, numeric = false) => {
    const current = state(key);
    return h(
      "label",
      { className: "property-label" },
      label,
      h("input", {
        "aria-label": label,
        type: numeric ? "number" : "text",
        min: numeric ? 1 : undefined,
        max: numeric ? (key === "capacity" ? 100 : 50000) : undefined,
        step: numeric ? 1 : undefined,
        value: current.mixed ? "" : (current.value ?? ""),
        placeholder: current.mixed ? "多个值" : "",
        onChange: (event) => {
          const value = event.target.value;
          if (
            !numeric ||
            (value !== "" &&
              Number.isFinite(Number(value)) &&
              Number(value) > 0)
          )
            update(key, numeric ? Number(value) : value);
        },
      }),
    );
  };
  const widthLabel = !type.mixed ? lineWidthLabel(type.value) : null;
  return h(
    "div",
    { className: "selection-properties" },
    h(
      "p",
      { className: "subtle" },
      `批量修改 ${shapes.length} 个${{ line: "线条", area: "区域", object: "同类构件" }[group]}`,
      editable !== shapes.length
        ? `；其中 ${shapes.length - editable} 个已锁定，不会修改`
        : "",
    ),
    h(
      "fieldset",
      { className: "selection-properties-fields", disabled: editable === 0 },
      h("legend", null, "批量对象属性"),
      h(
        "label",
        { className: "property-label" },
        typeLabel,
        h(
          "select",
          {
            "aria-label": typeLabel,
            value:
              type.mixed || !kinds.includes(type.value)
                ? "__mixed__"
                : type.value,
            onChange: (event) =>
              onUpdate((shape) =>
                changeGeometryType(
                  shape,
                  event.target.value,
                  parameters,
                  labels,
                  layers,
                ),
              ),
          },
          (type.mixed || !kinds.includes(type.value)) &&
            h("option", { value: "__mixed__", disabled: true }, "多个值"),
          ...kinds.map((kind) =>
            h(
              "option",
              { key: kind, value: kind, disabled: kind === "walkway" },
              kind === "cad-line"
                ? "普通多段线"
                : kind === "symbol"
                  ? "构件"
                  : (labels[kind] ?? kind),
            ),
          ),
        ),
      ),
      field("名称 / 序号", "label"),
      field("图层", "layer"),
      widthLabel && field(widthLabel, "width", true),
      shapes.every(
        (shape) =>
          shape.kind === "parking" && shape.parkingType === "mechanical",
      ) && field("机械车位容量", "capacity", true),
    ),
    h(ShapeFormatPanel, {
      React,
      shapes,
      defaultsForShape,
      onPatch: (patch) => onUpdate((shape) => patchAppearance(shape, patch)),
    }),
  );
}
