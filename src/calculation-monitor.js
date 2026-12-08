import { SCHEME_OBJECT_LIMIT, SCHEME_OBJECT_LIMIT_LABEL } from "./limits.js";

export function CalculationMonitor({ React, job }) {
  const d = job.diagnostics;
  if (!d) return null;
  const h = React.createElement,
    g = d.gauges ?? {},
    c = d.counters ?? {};
  const number = (value, digits = 0) =>
    Number(value ?? 0).toLocaleString("zh-CN", {
      maximumFractionDigits: digits,
    });
  const seconds = (ms) => `${number(ms / 1000, 1)} 秒`;
  const running = ["queued", "running"].includes(job.status);
  const age = d.lastWorkerReportAt
    ? Math.max(0, Date.now() - d.lastWorkerReportAt)
    : 0;
  const download = () => {
    const url = URL.createObjectURL(
      new Blob(
        [JSON.stringify({ jobId: job.id, status: job.status, ...d }, null, 2)],
        { type: "application/json" },
      ),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `计算监控-${job.id}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return h(
    "details",
    { className: "calculation-monitor" },
    h("summary", null, `开发监控 · 已用 ${seconds(d.elapsedMs)}`),
    h(
      "div",
      { className: "calculation-monitor-phase" },
      running ? `当前：${d.phase}` : `最后上报步骤：${d.phase}`,
    ),
    running &&
      age > 3000 &&
      h(
        "p",
        null,
        `该步骤 ${seconds(age)} 未回报新采样；工作线程仍被单次运算占用时也会出现此情况。`,
      ),
    h(
      "div",
      { className: "calculation-monitor-grid" },
      h(
        "span",
        null,
        `候选 ${g.candidate ?? "—"} / ${g.candidateTotal ?? "—"}`,
      ),
      h(
        "span",
        null,
        `排布策略 ${g.layoutStrategyIndex ?? "—"} / ${g.layoutStrategyTotal ?? "—"}`,
      ),
      h("span", null, `停车带 ${g.strip ?? "—"} / ${g.stripsTotal ?? "—"}`),
      h("span", null, `累计试放 ${number(c.parkingAttempts)} 次`),
      h(
        "span",
        null,
        `当前图形 ${number(g.currentShapes ?? d.input?.shapes)} 个`,
      ),
      h("span", null, `线程忙碌 ${number(d.workerBusyPercent)}%`),
      h("span", null, `线程堆 ${number(d.heapMB, 1)} MB`),
      h("span", null, `进程内存 ${number(d.processRSSMB, 1)} MB`),
      h("span", null, `采样峰值 ${number(d.peakProcessRSSMB, 1)} MB`),
    ),
    g.currentShapes > SCHEME_OBJECT_LIMIT &&
      h(
        "p",
        { className: "calculation-monitor-warning" },
        `当前中间结果已超过单方案 ${SCHEME_OBJECT_LIMIT_LABEL} 个对象的校验上限；若最终结果仍超限，任务将失败。`,
      ),
    d.input?.widthMM != null &&
      h(
        "p",
        null,
        `计算范围包围尺寸：${number(d.input.widthMM)} × ${number(d.input.heightMM)} mm`,
      ),
    h(
      "table",
      null,
      h(
        "thead",
        null,
        h(
          "tr",
          null,
          h("th", null, "耗时步骤"),
          h("th", null, "独立耗时"),
          h("th", null, "次数"),
        ),
      ),
      h(
        "tbody",
        null,
        ...(d.timings ?? [])
          .slice(0, 6)
          .map((row) =>
            h(
              "tr",
              { key: row.name },
              h("td", null, row.name),
              h("td", null, seconds(row.selfMs)),
              h("td", null, number(row.calls)),
            ),
          ),
      ),
    ),
    h(
      "small",
      null,
      "耗时扣除了已监控的子步骤；运行中数据截至最近一次线程回报。内存为整个服务进程（含工作线程），忙碌度不等于整机 CPU。",
    ),
    h("button", { type: "button", onClick: download }, "下载监控报告"),
  );
}
