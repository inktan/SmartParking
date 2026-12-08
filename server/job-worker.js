import { parentPort, workerData } from "node:worker_threads";
import { run, check } from "./engine.js";
import { statistics } from "./statistics.js";
import { packJobResults } from "../src/job-result-codec.js";
import {
  startMonitor,
  phase,
  monitorSnapshot,
  setNetworkPublisher,
} from "./calculation-monitor.js";
import { isObstacle } from "./geometry.js";
import {
  resolveBoundaryGroup,
  groupScheme,
  localRegionScheme,
} from "./boundary-groups.js";

const candidates = [];
const alternatives = [];
let networkSent = false;
setNetworkPublisher((scheme, candidate) => {
  if (networkSent) return;
  networkSent = true;
  let shapes = scheme.shapes.filter(
    (x) => ["boundary", "road", "parking"].includes(x.kind) || isObstacle(x),
  );
  const simplified = shapes.length > 4000;
  if (simplified)
    shapes = shapes.filter((x) => ["boundary", "road"].includes(x.kind));
  const packet = packJobResults({
    previewScheme: { ...scheme, shapes, sources: [], roadSnapshot: null },
  });
  parentPort.postMessage({ networkPreview: { candidate, simplified, packet } });
});
const inputShapes = workerData.snapshot.shapes.filter((shape) =>
  workerData.request.targetId
    ? shape.id === workerData.request.targetId
    : shape.kind === "boundary" &&
      (workerData.request.boundaryGroup == null ||
        (shape.boundaryGroup ?? 1) === workerData.request.boundaryGroup),
);
const extent = inputShapes
  .flatMap((shape) => shape.points)
  .reduce(
    (box, point) => ({
      minX: Math.min(box.minX, point.x),
      maxX: Math.max(box.maxX, point.x),
      minY: Math.min(box.minY, point.y),
      maxY: Math.max(box.maxY, point.y),
    }),
    { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity },
  );
if (workerData.monitor)
  startMonitor((diagnostics) => parentPort.postMessage({ diagnostics }), {
    operation: workerData.request.operation,
    shapes: workerData.snapshot.shapes.length,
    widthMM: Number.isFinite(extent.minX) ? extent.maxX - extent.minX : null,
    heightMM: Number.isFinite(extent.minY) ? extent.maxY - extent.minY : null,
  });
try {
  const result = phase("方案计算", () =>
    run(
      workerData.snapshot,
      workerData.request,
      (progress) => parentPort.postMessage({ progress }),
      candidates,
      alternatives,
    ),
  );
  const boundaryGroup =
    workerData.request.operation === "routes"
      ? resolveBoundaryGroup(result, workerData.request.boundaryGroup)
      : null;
  const previewScheme = phase("构建结果预览", () =>
    workerData.request.operation === "local-routes"
      ? localRegionScheme(result, workerData.request.targetId)
      : boundaryGroup == null
        ? result
        : groupScheme(result, boundaryGroup),
  );
  const message = {
    result,
    candidates,
    alternatives: phase("前五名预览与统计", () =>
      alternatives.map((choice, index) => {
        const previewScheme =
          workerData.request.operation === "local-routes"
            ? localRegionScheme(choice.result, workerData.request.targetId)
            : groupScheme(choice.result, boundaryGroup);
        return {
          ...choice,
          id: `rank-${index + 1}`,
          previewScheme,
          metrics: statistics(previewScheme),
        };
      }),
    ),
    metrics: phase("完整方案统计", () => statistics(result)),
    scopeMetrics:
      boundaryGroup == null && workerData.request.operation !== "local-routes"
        ? null
        : phase("计算范围统计", () => statistics(previewScheme)),
    previewScheme,
    boundaryGroup,
    targetId: workerData.request.targetId,
    issues: phase("结果碰撞检查", () => check(previewScheme)),
  };
  const packet = phase("整理结果数据", () => packJobResults(message));
  packet.diagnostics = monitorSnapshot();
  parentPort.postMessage({ resultPacket: packet });
} catch (error) {
  parentPort.postMessage({
    error: error.message || "计算失败，请查看候选失败原因",
    code: error.code,
    candidates,
    diagnostics: monitorSnapshot(),
  });
}
