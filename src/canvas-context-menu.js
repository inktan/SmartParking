import {
  geometryKinds,
  geometryGroup,
  geometryTypeLabel,
  canConvertToArea,
  canJoinToArea,
} from "./geometry-properties.js";
import { areaKinds } from "./geometry-properties.js";
import { BoundaryMeasurements } from "./boundary-measurements.js";
import { boundaryGroupOf } from "./boundary-groups.js";

export function CanvasContextMenu({
  React,
  menu,
  selected,
  library,
  labels,
  onClose,
  onAction,
  onKind,
  onType,
  groups = [],
  onBoundaryGroup,
}) {
  const h = React.createElement;
  const ref = React.useRef(null);
  const [position, setPosition] = React.useState({ x: menu.x, y: menu.y });
  const object = selected.length === 1 ? selected[0] : null;
  const editable = selected.some((shape) => !shape.locked);
  const group = selected.length ? geometryGroup(selected[0]) : null;
  const batchPurpose =
    selected.length > 1 &&
    ["line", "area"].includes(group) &&
    selected.every((shape) => geometryGroup(shape) === group);
  const purposeKinds = object
    ? geometryKinds(object)
    : batchPurpose
      ? geometryKinds(selected[0]).filter((kind) =>
          selected.every((shape) => geometryKinds(shape).includes(kind)),
        )
      : [];
  const purposeValue =
    selected.every((shape) => shape.kind === selected[0].kind) &&
    purposeKinds.includes(selected[0]?.kind)
      ? selected[0].kind
      : "";
  const boundariesOnly =
    selected.length > 0 && selected.every((shape) => shape.kind === "boundary");
  const selectedGroups = new Set(selected.map(boundaryGroupOf));
  const groupOptions = [
    ...new Set([1, ...groups.map((group) => group.id)]),
  ].sort((a, b) => a - b);
  const nextGroup = Math.max(...groupOptions) + 1;
  React.useLayoutEffect(() => {
    const bounds = ref.current.getBoundingClientRect();
    setPosition({
      x: Math.max(8, Math.min(menu.x, window.innerWidth - bounds.width - 8)),
      y: Math.max(8, Math.min(menu.y, window.innerHeight - bounds.height - 8)),
    });
  }, [menu]);
  React.useEffect(() => {
    const previous = document.activeElement;
    ref.current?.focus();
    const dismiss = (event) => {
      if (!ref.current?.contains(event.target)) onClose();
    };
    window.addEventListener("pointerdown", dismiss);
    window.addEventListener("wheel", dismiss, { passive: true });
    window.addEventListener("resize", onClose);
    window.addEventListener("blur", onClose);
    return () => {
      window.removeEventListener("pointerdown", dismiss);
      window.removeEventListener("wheel", dismiss);
      window.removeEventListener("resize", onClose);
      window.removeEventListener("blur", onClose);
      if (previous?.isConnected) previous.focus();
    };
  }, [onClose]);
  const types = object
    ? library.filter((type) => type.kind === object.kind)
    : [];
  const field = (label, value, options, change) =>
    h(
      "label",
      { className: "canvas-context-field" },
      label,
      h(
        "select",
        {
          "aria-label": label,
          value,
          disabled: !editable,
          onChange: (event) => {
            change(event.target.value);
            onClose();
          },
        },
        ...options,
      ),
    );
  return h(
    "div",
    {
      ref,
      className: "canvas-context-menu",
      role: "dialog",
      "aria-label": "图元快捷操作",
      tabIndex: -1,
      style: { left: position.x, top: position.y },
      onContextMenu: (event) => event.preventDefault(),
      onKeyDown: (event) => {
        event.stopPropagation();
        if (event.key === "Escape") {
          event.preventDefault();
          onClose();
        }
      },
    },
    h(
      "strong",
      null,
      selected.length > 1
        ? `已选 ${selected.length} 个图元`
        : object?.label || labels[object?.kind] || "图元操作",
    ),
    (object || batchPurpose) &&
      field(
        object
          ? geometryTypeLabel(object)
          : group === "area"
            ? "区域用途"
            : "线条用途",
        purposeValue,
        [
          ...(!purposeValue
            ? [
                h(
                  "option",
                  { key: "", value: "", disabled: true },
                  "多种用途，请选择统一用途",
                ),
              ]
            : []),
          ...purposeKinds.map((kind) =>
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
        ],
        onKind,
      ),
    batchPurpose &&
      selected.some((shape) => shape.locked) &&
      h("small", null, "锁定的图元将保留原用途"),
    object &&
      areaKinds.includes(object.kind) &&
      h(BoundaryMeasurements, { React, shape: object }),
    boundariesOnly &&
      h(
        "label",
        { className: "canvas-context-field" },
        "地库边界组",
        h(
          "select",
          {
            "aria-label": "地库边界组",
            value:
              selectedGroups.size === 1 ? boundaryGroupOf(selected[0]) : "",
            onChange: (event) => {
              onBoundaryGroup(Number(event.target.value));
              onClose();
            },
          },
          selectedGroups.size > 1 &&
            h("option", { value: "", disabled: true }, "多个组"),
          ...groupOptions.map((id) =>
            h("option", { key: id, value: id }, `组${id}`),
          ),
          nextGroup <= 9999 &&
            h("option", { value: nextGroup }, `新建组（组${nextGroup}）`),
        ),
      ),
    types.length > 0 &&
      field(
        "类型属性",
        object.symbolId || "",
        [
          h("option", { key: "", value: "", disabled: true }, "选择类型"),
          ...types.map((type) =>
            h(
              "option",
              { key: type.id, value: type.id },
              `${type.family} · ${type.type}`,
            ),
          ),
        ],
        (id) => onType(types.find((type) => type.id === id)),
      ),
    object?.locked && h("small", null, "解锁后可修改类型与旋转"),
    h(
      "div",
      { className: "canvas-context-actions" },
      ...[
        ...(canJoinToArea(selected)
          ? [
              [
                "join-area",
                "合并线段为区域",
                selected.some((shape) => shape.locked),
              ],
            ]
          : []),
        ...(selected.some(canConvertToArea)
          ? [
              [
                "to-area",
                "转为区域",
                !selected.some(
                  (shape) => canConvertToArea(shape) && !shape.locked,
                ),
              ],
            ]
          : []),
        ["lock", "锁定 / 解锁", false],
        ["rotate", "旋转 90°", !editable],
        ["copy", "复制", false],
        ["delete", "删除未锁定", !editable],
      ].map(([action, label, disabled]) =>
        h(
          "button",
          {
            key: action,
            type: "button",
            disabled,
            onClick: () => {
              onAction(action);
              onClose();
            },
          },
          label,
        ),
      ),
    ),
  );
}
