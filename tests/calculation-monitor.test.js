import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Store, readJson } from "../server/store.js";
import { Jobs } from "../server/jobs.js";
import { shape } from "../server/model.js";

const waitFor = async (check, timeout = 30000) => {
  const deadline = Date.now() + timeout;
  while (!check()) {
    assert.ok(Date.now() < deadline, "等待监控任务超时");
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
};

test("monitor reports real phases and counters, persists summaries, and can be disabled without changing layouts", async () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "parking-monitor-"));
  const store = new Store(directory),
    jobs = new Jobs(store, { monitor: true });
  const plain = new Jobs(store, { monitor: false });
  try {
    const project = store.create("监控验证"),
      original = project.schemes[0];
    const input = store.save(project.id, original.id, {
      ...original,
      shapes: [
        shape({
          kind: "boundary",
          points: [
            { x: 0, y: 0 },
            { x: 60000, y: 0 },
            { x: 60000, y: 40000 },
            { x: 0, y: 40000 },
          ],
        }),
      ],
    });
    const monitored = jobs.start(project.id, input.id, {
      operation: "routes",
      revision: input.revision,
    });
    await waitFor(() => jobs.get(monitored.id).status !== "running");
    const result = jobs.get(monitored.id);
    assert.equal(result.status, "completed", result.message);
    assert.equal(result.diagnostics.input.widthMM, 60000);
    assert.equal(result.diagnostics.counters.candidatesCompleted, 6);
    assert.ok(
      result.diagnostics.counters.parkingAttempts >
        result.metrics.physicalCount,
    );
    assert.ok(
      result.diagnostics.timings.some(
        (x) => x.name === "逐位试排" && x.selfMs > 0,
      ),
    );
    assert.ok(result.diagnostics.timings.some((x) => x.name === "编译车道串"));
    assert.equal(result.diagnostics.gauges.layoutStrategyTotal, 1);
    assert.equal(result.diagnostics.counters.alignmentPairsVisited ?? 0, 0);
    assert.ok(result.diagnostics.samples.length <= 120);
    const saved = readJson(
      path.join(directory, "diagnostics", result.id + ".json"),
    );
    assert.equal(saved.status, "completed");
    const unmonitored = plain.start(project.id, input.id, {
      operation: "routes",
      revision: input.revision,
    });
    await waitFor(() => plain.get(unmonitored.id).status !== "running");
    const reference = plain.get(unmonitored.id);
    assert.equal(reference.status, "completed", reference.message);
    assert.ok(!reference.diagnostics);
    const geometry = (s) =>
      s.shapes.map((x) => JSON.stringify([x.kind, x.points, x.holes])).sort();
    assert.deepEqual(geometry(result.result), geometry(reference.result));

    const huge = store.save(project.id, input.id, {
      ...input,
      shapes: [
        shape({
          kind: "boundary",
          points: [
            { x: 0, y: 0 },
            { x: 1000000, y: 0 },
            { x: 1000000, y: 1000000 },
            { x: 0, y: 1000000 },
          ],
        }),
      ],
    });
    const cancelled = jobs.start(project.id, input.id, {
      operation: "routes",
      revision: huge.revision,
    });
    await waitFor(() => jobs.get(cancelled.id).diagnostics?.lastWorkerReportAt);
    jobs.cancel(cancelled.id);
    await waitFor(() => !jobs.workers.has(cancelled.id));
    const report = readJson(
      path.join(directory, "diagnostics", cancelled.id + ".json"),
    );
    assert.equal(report.status, "cancelled");
    assert.equal(jobs.get(cancelled.id).result, null);
    assert.deepEqual(store.scheme(project.id, input.id).shapes, huge.shapes);
  } finally {
    await jobs.close();
    await plain.close();
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
