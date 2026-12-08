// Shared by the Worker, API and browser. A shape is stored once, even when
// the winning result and several previews refer to the same objects.
export const SHAPE_DEFAULTS = {
  kind: "obstacle",
  layer: "设计",
  beforeChamfer: null,
  closed: true,
  locked: false,
  generated: false,
  parkingType: "standard",
  width: 0,
  capacity: 1,
  label: "",
  visible: true,
  role: "",
  color: "",
  fill: "",
  textHeight: 0,
  rotation: 0,
  sourceHandle: "",
  entityType: "",
  symbolId: "",
  placementPoint: null,
  arcCenter: null,
  arcRadius: 0,
  arcStart: 0,
  arcSweep: 0,
};

export function packJobResults(value) {
  const shapeTable = [],
    identities = new WeakMap();
  const encodeShape = (shape) => {
    if (identities.has(shape)) return identities.get(shape);
    const index = shapeTable.length,
      compact = {};
    identities.set(shape, index);
    for (const [key, field] of Object.entries(shape)) {
      if (Object.hasOwn(SHAPE_DEFAULTS, key) && field === SHAPE_DEFAULTS[key])
        continue;
      if (
        (key === "holes" || key === "points") &&
        Array.isArray(field) &&
        field.length === 0
      )
        continue;
      compact[key] = field;
    }
    shapeTable.push(compact);
    return index;
  };
  const encodeScheme = (scheme) =>
    scheme
      ? {
          ...scheme,
          shapes: scheme.shapes.map(encodeShape),
          roadSnapshot: scheme.roadSnapshot?.map(encodeShape) ?? null,
        }
      : null;
  return {
    ...value,
    resultFormat: "shared-shapes-v1",
    shapeTable,
    result: encodeScheme(value.result),
    previewScheme: encodeScheme(value.previewScheme),
    alternatives:
      value.alternatives?.map((choice) => ({
        ...choice,
        result: encodeScheme(choice.result),
        previewScheme: encodeScheme(choice.previewScheme),
      })) ?? [],
  };
}

export function unpackJobResults(packet) {
  if (packet.resultFormat !== "shared-shapes-v1") return packet;
  const { shapeTable, resultFormat, ...value } = packet;
  const shapes = shapeTable.map((shape) => ({
    ...SHAPE_DEFAULTS,
    points: [],
    holes: [],
    ...shape,
  }));
  const decodeScheme = (scheme) =>
    scheme
      ? {
          ...scheme,
          shapes: scheme.shapes.map((index) => shapes[index]),
          roadSnapshot:
            scheme.roadSnapshot?.map((index) => shapes[index]) ?? null,
        }
      : null;
  return {
    ...value,
    result: decodeScheme(value.result),
    previewScheme: decodeScheme(value.previewScheme),
    alternatives: value.alternatives.map((choice) => ({
      ...choice,
      result: decodeScheme(choice.result),
      previewScheme: decodeScheme(choice.previewScheme),
    })),
  };
}
