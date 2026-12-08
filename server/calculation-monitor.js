import { performance } from "node:perf_hooks";

let monitor = null;
let networkPublisher = null;
export function setNetworkPublisher(publish) {
  networkPublisher = publish;
}
export function publishRoadNetwork(s, candidate) {
  if (!s.shapes.some((x) => x.kind === "road" && x.points.length >= 2)) return;
  networkPublisher?.(s, candidate);
}
export function startMonitor(send, input = {}) {
  monitor = {
    send,
    input,
    started: performance.now(),
    startedAt: Date.now(),
    last: -Infinity,
    stack: [],
    timings: new Map(),
    counters: {},
    gauges: {},
    peakHeapMB: 0,
  };
  pulse(true);
}
export function counter(name, amount = 1) {
  if (monitor) monitor.counters[name] = (monitor.counters[name] ?? 0) + amount;
}
export function gauge(name, value) {
  if (monitor) monitor.gauges[name] = value;
}
export function monitorSnapshot() {
  if (!monitor) return null;
  const m = monitor,
    now = performance.now();
  const timings = new Map(
    [...m.timings].map(([name, value]) => [name, { name, ...value }]),
  );
  for (let i = 0; i < m.stack.length; i++) {
    const frame = m.stack[i],
      elapsed = now - frame.started;
    const activeChild = m.stack[i + 1] ? now - m.stack[i + 1].started : 0;
    const row = timings.get(frame.name) ?? {
      name: frame.name,
      calls: 0,
      selfMs: 0,
      totalMs: 0,
    };
    row.selfMs += Math.max(0, elapsed - frame.children - activeChild);
    row.totalMs += elapsed;
    timings.set(frame.name, row);
  }
  const heapMB = process.memoryUsage().heapUsed / 1048576;
  m.peakHeapMB = Math.max(m.peakHeapMB, heapMB);
  return {
    startedAt: m.startedAt,
    elapsedMs: now - m.started,
    lastWorkerReportAt: Date.now(),
    input: m.input,
    phase: m.stack.map((x) => x.name).join(" → ") || "等待结果传输",
    phaseStartedAt: m.stack.at(-1)?.startedAt ?? Date.now(),
    counters: { ...m.counters },
    gauges: { ...m.gauges },
    heapMB,
    peakHeapMB: m.peakHeapMB,
    timings: [...timings.values()].sort((a, b) => b.selfMs - a.selfMs),
  };
}
export function pulse(force = false) {
  if (!monitor) return;
  const now = performance.now();
  if (!force && now - monitor.last < 750) return;
  monitor.last = now;
  monitor.send(monitorSnapshot());
}
export function phase(name, work) {
  if (!monitor) return work();
  const m = monitor;
  const frame = {
    name,
    started: performance.now(),
    startedAt: Date.now(),
    children: 0,
  };
  m.stack.push(frame);
  const important = name !== "几何合并" && name !== "几何缓冲";
  pulse(important);
  try {
    return work();
  } finally {
    const elapsed = performance.now() - frame.started;
    m.stack.pop();
    if (m.stack.length) m.stack.at(-1).children += elapsed;
    const row = m.timings.get(name) ?? { calls: 0, selfMs: 0, totalMs: 0 };
    row.calls++;
    row.selfMs += Math.max(0, elapsed - frame.children);
    row.totalMs += elapsed;
    m.timings.set(name, row);
    pulse(important);
  }
}
