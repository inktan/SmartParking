import { randomUUID } from "node:crypto";

export const id = () => randomUUID().replaceAll("-", "");
export const now = () => new Date().toISOString();
export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}
export function fail(status, code, message) {
  throw new ApiError(status, code, message);
}
export const parameters = {
  bayWidth: 2500,
  bayLength: 6000,
  roadWidth: 6000,
  secondaryRoadWidth: 6000,
  wallThickness: 400,
  clearance: 100,
  columnSize: 500,
  baysPerColumn: 3,
  columnSetback: 700,
  startOffset: 0,
  roadAngle: 0,
  perimeterRoadOffset: 0,
  lossPercent: 10,
  required: 0,
  deductLightwell: true,
  deductCourtyard: true,
  miniWeight: 0.7,
  tandemWeight: 1.5,
  endLength: 26000,
  loopReturnLength: 85000,
  chamferRadius: 5500,
  walkwayWidth: 1200,
  note: "原插件参数参考；需由设计师按项目确认",
  drawingColumns: true,
  drawingTitle: "地下一层平面图",
  columnMode: "small",
  numberCircles: true,
  numberRadius: 1200,
  numberTextSize: 1.5,
  drawingScale: 500,
  allowMini: false,
  allowParallel: true,
  miniWidth: 2300,
  miniLength: 4500,
  parallelWidth: 2400,
  parallelLength: 6000,
  endCircleOffset: 1500,
  endCircleRadius: 800,
};
export function shape(values = {}) {
  return {
    id: id(),
    kind: "obstacle",
    layer: "设计",
    points: [],
    holes: [],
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
    ...(values.kind === "boundary" ? { boundaryGroup: 1 } : {}),
    ...values,
  };
}
export function scheme(values = {}) {
  return {
    id: id(),
    name: "方案 A",
    revision: 0,
    shapes: [],
    sources: [],
    roadSnapshot: null,
    updatedAt: now(),
    ...values,
    parameters: { ...parameters, ...values.parameters },
  };
}
export const point = (x, y) => ({ x, y });
export const distance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
export const key = (p) => `${Math.round(p.x * 100)},${Math.round(p.y * 100)}`;
export const insertion = (s) =>
  s.placementPoint ??
  point(
    (s.points[0].x + s.points[1].x) / 2,
    (s.points[0].y + s.points[1].y) / 2,
  );
export const remove = (s, predicate) => {
  s.shapes = s.shapes.filter((x) => !predicate(x));
};
