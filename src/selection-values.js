import { geometryGroup } from "./geometry-properties.js";

export function commonValue(values) {
  return {
    value: values[0],
    mixed: values.some((value) => !Object.is(value, values[0])),
  };
}

export function selectionGroup(shapes) {
  if (!shapes.length) return null;
  const group = geometryGroup(shapes[0]);
  return shapes.every(
    (shape) =>
      geometryGroup(shape) === group &&
      (group !== "object" || shape.kind === shapes[0].kind),
  )
    ? group
    : null;
}

export function patchAppearance(shape, patch) {
  if (shape.locked) return shape;
  return {
    ...shape,
    appearance: patch === null ? null : { ...shape.appearance, ...patch },
  };
}
