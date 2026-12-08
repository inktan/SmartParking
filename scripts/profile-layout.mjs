import fs from "node:fs";
import path from "node:path";
import { Worker } from "node:worker_threads";
import { scheme, shape } from "../server/model.js";

const argument = (name, fallback) =>
  Number(
    process.argv.find((x) => x.startsWith(`--${name}=`))?.split("=")[1] ??
      fallback,
  );
const size = argument("size", 1000000),
  seconds = argument("seconds", 60);
if (
  !Number.isFinite(size) ||
  size <= 0 ||
  !Number.isFinite(seconds) ||
  seconds <= 0
)
  throw new Error("size 和 seconds 必须为正数");
const root = path.resolve(import.meta.dirname, "..");
const output = path.join(
  root,
  "logs",
  "diagnostics",
  `layout-${size}-${Date.now()}.json`,
);
const input = scheme({
  shapes: [
    shape({
      kind: "boundary",
      points: [
        { x: 0, y: 0 },
        { x: size, y: 0 },
        { x: size, y: size },
        { x: 0, y: size },
      ],
    }),
  ],
});
const startedAt = Date.now();
const worker = new Worker(new URL("../server/job-worker.js", import.meta.url), {
  workerData: {
    snapshot: input,
    request: { operation: "routes" },
    monitor: true,
  },
});
let diagnostics = {},
  candidates = [],
  status = "running",
  message = "";
const samples = [];
const sample = () => {
  const processRSSMB = process.memoryUsage().rss / 1048576;
  const workerBusyPercent =
    worker.performance.eventLoopUtilization().utilization * 100;
  samples.push({
    elapsedMs: Date.now() - startedAt,
    processRSSMB,
    workerBusyPercent,
    phase: diagnostics.phase ?? "工作线程启动",
  });
  if (samples.length > 300) samples.shift();
};
const interval = setInterval(sample, 1000);
const timeout = setTimeout(() => {
  status = "sample-limit";
  message = `达到 ${seconds} 秒采样时限；仅终止独立测试，不影响项目数据`;
  worker.terminate();
}, seconds * 1000);
worker.on("message", (result) => {
  if (result.candidates) candidates = result.candidates;
  if (result.diagnostics) diagnostics = result.diagnostics;
  if (result.resultPacket) {
    status = "completed";
    const packet = result.resultPacket;
    diagnostics = packet.diagnostics ?? diagnostics;
    candidates = packet.candidates;
    message = `排出 ${packet.scopeMetrics?.physicalCount ?? packet.metrics.physicalCount} 个车位`;
  }
  if (result.error) {
    status = "failed";
    message = result.error;
  }
});
worker.on("error", (error) => {
  status = "failed";
  message = error.message;
});
await new Promise((resolve) => worker.on("exit", resolve));
clearInterval(interval);
clearTimeout(timeout);
sample();
const report = {
  candidates,
  ...diagnostics,
  status,
  message,
  elapsedMs: Date.now() - startedAt,
  lastWorkerReportAgeMs: diagnostics.lastWorkerReportAt
    ? Date.now() - diagnostics.lastWorkerReportAt
    : null,
  peakProcessRSSMB: Math.max(...samples.map((x) => x.processRSSMB)),
  samples,
};
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, JSON.stringify(report, null, 2));
console.log(
  JSON.stringify(
    {
      output,
      status,
      message,
      elapsedSeconds: report.elapsedMs / 1000,
      phase: report.phase,
      counters: report.counters,
      gauges: report.gauges,
      peakProcessRSSMB: report.peakProcessRSSMB,
      timings: report.timings?.slice(0, 8),
    },
    null,
    2,
  ),
);
