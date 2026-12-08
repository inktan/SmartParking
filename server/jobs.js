import { Worker } from "node:worker_threads";
import { assertRoadNetwork } from "./routing.js";
import {
  resolveBoundaryGroup,
  groupScheme,
  localJobScheme,
} from "./boundary-groups.js";
import path from "node:path";
import fs from "node:fs";
import { id, fail } from "./model.js";
import { checkId, writeJson, readJson } from "./store.js";
import { selectLayouts } from "./layout-alternatives.js";
import { packJobResults, unpackJobResults } from "../src/job-result-codec.js";
import { retainJob } from "./job-retention.js";

export class Jobs {
  constructor(
    store,
    {
      monitor = process.env.GARAGE_CALC_MONITOR !== "0" &&
        !process.argv.includes("--production"),
    } = {},
  ) {
    this.store = store;
    this.monitor = monitor;
    this.jobs = new Map();
    this.workers = new Map();
  }
  get(id) {
    const j = this.record(id);
    return structuredClone(j);
  }
  record(id) {
    checkId(id);
    let job = this.jobs.get(id);
    if (!job) {
      const file = path.join(this.store.root, "jobs", id + ".json");
      if (fs.existsSync(file)) {
        job = unpackJobResults(readJson(file));
        if (["running", "queued"].includes(job.status))
          Object.assign(job, {
            status: "failed",
            message: "服务已重启，未完成任务需要重新计算",
          });
        this.jobs.set(id, job);
      }
    }
    if (!job) fail(404, "NO_JOB", "计算任务不存在或服务已重启，请重新计算");
    return job;
  }
  summary(id) {
    checkId(id);
    const job = this.record(id);
    const { result, previewScheme, alternatives, ...metadata } = job;
    return structuredClone({
      ...metadata,
      result: null,
      hasResult: Boolean(result),
      alternatives: (alternatives ?? []).map(
        ({ result, previewScheme, ...choice }) => choice,
      ),
    });
  }
  preview(id, choiceId) {
    checkId(id);
    const job = this.record(id);
    if (job.status === "applied" && !job.result)
      fail(
        410,
        "RESULT_ALREADY_APPLIED",
        "结果已保存到项目，任务仅保留摘要，请在项目中查看",
      );
    if (!job || !["completed", "applied"].includes(job.status))
      fail(409, "JOB_NOT_READY", "计算结果尚未就绪，请稍后重试");
    const choice = choiceId
      ? job.alternatives?.find((x) => x.id === choiceId)
      : null;
    if (choiceId && !choice) fail(404, "NO_LAYOUT", "所选候选方案不存在");
    return packJobResults({
      previewScheme: choice?.previewScheme ?? job.previewScheme ?? job.result,
    });
  }
  persist(job) {
    const started = performance.now();
    try {
      if (job.diagnostics) job.diagnostics.phase = "保存计算结果";
      writeJson(
        path.join(this.store.root, "jobs", job.id + ".json"),
        packJobResults(job),
        { pretty: false },
      );
      if (job.diagnostics) {
        const elapsed = performance.now() - started;
        const timing = job.diagnostics.timings.find(
          (x) => x.name === "结果存档",
        );
        if (timing) {
          timing.calls++;
          timing.selfMs += elapsed;
          timing.totalMs += elapsed;
        } else
          job.diagnostics.timings.push({
            name: "结果存档",
            calls: 1,
            selfMs: elapsed,
            totalMs: elapsed,
          });
        job.diagnostics.timings.sort((a, b) => b.selfMs - a.selfMs);
        job.diagnostics.storageBytes = fs.statSync(
          path.join(this.store.root, "jobs", job.id + ".json"),
        ).size;
        job.diagnostics.elapsedMs = Date.now() - job.diagnostics.startedAt;
        job.diagnostics.phase =
          job.status === "completed"
            ? "结果已存档，等待预览加载或应用"
            : job.message;
        job.diagnostics.status = job.status;
        writeJson(
          path.join(this.store.root, "diagnostics", job.id + ".json"),
          job.diagnostics,
        );
      }
    } catch (error) {
      // Serialization/disk failures must not take down the whole HTTP server.
      console.error("计算结果存档失败：", error.message);
      job.persistenceError = error.message;
      if (job.status === "completed") {
        Object.assign(job, {
          status: "failed",
          message: "计算已结束，但结果存档失败：" + error.message,
          result: null,
          previewScheme: null,
          alternatives: [],
        });
      }
      if (job.diagnostics) job.diagnostics.status = job.status;
    }
  }
  start(pid, sid, request, editor) {
    if (request.perimeterRoadOffset != null && (!Number.isFinite(request.perimeterRoadOffset) || request.perimeterRoadOffset < 0 || request.perimeterRoadOffset > 50000))
      fail(400, "INVALID_PERIMETER_OFFSET", "沿边车道内缩距离必须在 0 至 50000 mm 之间");
    if (request.preserveRoads != null && typeof request.preserveRoads !== "boolean")
      fail(400, "INVALID_ROAD_POLICY", "既有道路保留选项必须为布尔值");
    const snapshot = this.store.scheme(pid, sid);
    if (request.operation === "routes")
      request = {
        ...request,
        boundaryGroup: resolveBoundaryGroup(snapshot, request.boundaryGroup),
      };
    if (snapshot.revision !== request.revision)
      fail(409, "STALE_REVISION", "计算前请重新载入当前版本");
    const job = {
      id: id(),
      projectId: pid,
      schemeId: sid,
      baseRevision: snapshot.revision,
      operation: request.operation,
      boundaryGroup: request.boundaryGroup,
      targetId: request.targetId,
      status: "queued",
      progress: 0,
      message: "等待计算",
      result: null,
      metrics: null,
      issues: [],
      candidates: [],
    };
    this.jobs.set(job.id, job);
    const worker = new Worker(new URL("./job-worker.js", import.meta.url), {
      workerData: { snapshot, request, monitor: this.monitor },
      execArgv: [],
    });
    this.workers.set(job.id, worker);
    job.status = "running";
    job.message = "正在计算";
    const timeout = setTimeout(() => this.cancel(job.id), 300000);
    timeout.unref();
    const startedAt = Date.now();
    let lastUtilization,
      sampleCount = 0,
      monitoringFinished = false;
    const samples = [];
    const sample = () => {
      if (!this.monitor) return;
      const utilization =
        worker.performance.eventLoopUtilization(lastUtilization);
      lastUtilization = worker.performance.eventLoopUtilization();
      const processRSSMB = process.memoryUsage().rss / 1048576;
      job.diagnostics = {
        ...job.diagnostics,
        startedAt,
        elapsedMs: Date.now() - startedAt,
        phase: job.diagnostics?.phase ?? "工作线程启动",
        counters: job.diagnostics?.counters ?? {},
        gauges: job.diagnostics?.gauges ?? {},
        timings: job.diagnostics?.timings ?? [],
        workerBusyPercent: Math.min(
          100,
          Math.max(0, utilization.utilization * 100),
        ),
        processRSSMB,
        peakProcessRSSMB: Math.max(
          processRSSMB,
          job.diagnostics?.peakProcessRSSMB ?? 0,
        ),
        samples,
      };
      samples.push({
        elapsedMs: job.diagnostics.elapsedMs,
        phase: job.diagnostics.phase,
        processRSSMB,
        workerBusyPercent: job.diagnostics.workerBusyPercent,
      });
      if (samples.length > 120) samples.shift();
      if (++sampleCount % 5 === 0)
        writeJson(
          path.join(this.store.root, "diagnostics", job.id + ".json"),
          job.diagnostics,
        );
    };
    sample();
    const sampler = this.monitor ? setInterval(sample, 1000) : null;
    sampler?.unref();
    const finishMonitoring = () => {
      if (monitoringFinished) return;
      if (sampler) clearInterval(sampler);
      sample();
      monitoringFinished = true;
    };
    worker.on("message", (incoming) => {
      if (job.status !== "running") return;
      if (incoming.networkPreview) {
        job.networkPreview = incoming.networkPreview;
        return;
      }
      let message;
      try {
        message = incoming.resultPacket
          ? unpackJobResults(incoming.resultPacket)
          : incoming;
      } catch (error) {
        Object.assign(job, {
          status: "failed",
          message: "接收计算结果失败：" + error.message,
        });
        clearTimeout(timeout);
        finishMonitoring();
        this.persist(job);
        return;
      }
      if (message.diagnostics)
        job.diagnostics = {
          ...job.diagnostics,
          ...message.diagnostics,
          samples,
        };
      if (!message.result && !message.error && message.diagnostics) return;
      if (message.error) {
        job.status = "failed";
        job.message = message.error;
        job.code = message.code;
        job.candidates = message.candidates ?? [];
        job.result = null;
      } else if (message.result) {
        Object.assign(job, message, {
          diagnostics: job.diagnostics,
          status: "completed",
          progress: 100,
          message: "计算完成，等待应用",
          networkPreview: null,
        });
      } else {
        if (message.progress !== undefined) job.progress = message.progress;
        return;
      }
      clearTimeout(timeout);
      finishMonitoring();
      this.persist(job);
    });
    worker.on("error", (error) => {
      finishMonitoring();
      if (job.status === "running") {
        Object.assign(job, {
          status: "failed",
          message: error.message,
          result: null,
        });
        this.persist(job);
      }
    });
    worker.on("exit", (code) => {
      finishMonitoring();
      clearTimeout(timeout);
      this.workers.delete(job.id);
      if (job.status === "cancelled") this.persist(job);
      if (job.status === "running") {
        Object.assign(job, {
          status: "failed",
          message: "计算进程异常退出：" + code,
          result: null,
        });
        this.persist(job);
      }
    });
    return structuredClone(job);
  }
  cancel(id) {
    checkId(id);
    const job = this.record(id);
    if (job.status === "completed")
      fail(409, "JOB_FINISHED", "任务已完成，可以丢弃结果");
    if (!["queued", "running"].includes(job.status)) return;
    Object.assign(job, {
      status: "cancelled",
      result: null,
      message: "计算已取消或超时，原方案未改变",
    });
    this.workers.get(id)?.terminate();
    this.persist(job);
  }
  apply(id, editor, selectedIds) {
    checkId(id);
    const j = this.record(id);
    if (j.status !== "completed" || !j.result)
      fail(409, "JOB_NOT_READY", "当前任务没有可应用的结果");
    if (
      ["routes", "local-routes", "layout", "adjust-start", "document"].includes(
        j.operation,
      )
    )
      assertRoadNetwork(
        j.operation === "routes"
          ? groupScheme(
              j.result,
              resolveBoundaryGroup(j.result, j.boundaryGroup),
              this.store
                .scheme(j.projectId, j.schemeId)
                .shapes.filter((x) => x.kind === "road"),
            )
          : j.operation === "local-routes"
            ? localJobScheme(j, this.store.scheme(j.projectId, j.schemeId))
            : j.result,
      );
    const { result, selected } = selectLayouts(j, selectedIds);
    for (const choice of selected) assertRoadNetwork(choice.previewScheme);
    const s = this.store.save(j.projectId, j.schemeId, result, editor);
    j.selectedAlternativeIds = selected.map((x) => x.id);
    j.status = "applied";
    j.message = "结果已应用";
    const reference = {
      projectId: j.projectId,
      schemeId: j.schemeId,
      revision: s.revision,
    };
    Object.assign(
      j,
      retainJob(j, this.store.root, { trustedReference: reference }).value,
    );
    this.persist(j);
    return s;
  }
  async close() {
    await Promise.all([...this.workers.values()].map((w) => w.terminate()));
  }
}
