export function buildParkingArray(start, end, parameters, type) {
  const length = Math.hypot(end.x - start.x, end.y - start.y);
  if (length < 1) throw Error("两点距离过短，请重新指定阵列线段");
  if (!type || type.kind !== "parking" ||
      ![type.width, type.height].every((value) => Number.isFinite(value) && value > 0) ||
      !Number.isFinite(type.bounds?.minX)) throw Error("请选择尺寸完整的停车位类型");
  if (!Number.isInteger(parameters.baysPerColumn) || parameters.baysPerColumn < 1 ||
      ![parameters.columnSize, parameters.clearance].every((value) => Number.isFinite(value) && value >= 0))
    throw Error("请检查柱宽、缓冲和柱间隔");
  const axis = { x: (end.x - start.x) / length, y: (end.y - start.y) / length };
  const left = { x: -axis.y, y: axis.x };
  const world = (x, y) => ({ x: start.x + axis.x * x + left.x * y, y: start.y + axis.y * x + left.y * y });
  const shapes = [];
  let offset = 0;
  for (let index = 0; index < 10000; index++) {
    const gap = (type.parkingType === "mechanical" || index % parameters.baysPerColumn === 0)
      ? parameters.columnSize + parameters.clearance : 0;
    const from = offset + gap;
    if (from + type.width > length + 1) return shapes;
    shapes.push({
      points: [world(from, 0), world(from + type.width, 0), world(from + type.width, type.height), world(from, type.height)],
      symbolId: type.id,
      parkingType: type.parkingType,
      placementPoint: world(from - type.bounds.minX, 0),
      layer: type.type,
      role: "original-line-array",
    });
    offset = from + type.width;
  }
  throw Error("阵列超过 10,000 组，请缩短线段");
}
