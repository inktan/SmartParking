import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Store } from "../server/store.js";
import { Jobs } from "../server/jobs.js";
import { shape } from "../server/model.js";
import * as G from "../server/geometry.js";
import { selectLayouts } from "../server/layout-alternatives.js";
import { assertRoadNetwork } from "../server/routing.js";

test("top five local layouts support single choice and independent copies below all existing geometry", async () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "parking-top-five-"));
  const store = new Store(directory),
    jobs = new Jobs(store);
  const editor = "layout-alternatives-test";
  try {
    const project = store.create("多方案测试"),
      scheme = project.schemes[0];
    const region = shape({
      kind: "region",
      points: G.rect(0, 0, 60000, 40000),
    });
    const outside = shape({
      kind: "obstacle",
      points: G.rect(100000, -80000, 5000, 5000),
    });
    const obstacle = shape({
      kind: "obstacle",
      points: G.rect(1000, 0, 3000, 3000),
      locked: true,
    });
    const saved = store.save(
      project.id,
      scheme.id,
      { ...scheme, shapes: [region, outside, obstacle] },
      editor,
    );
    const started = jobs.start(
      project.id,
      scheme.id,
      {
        operation: "local-routes",
        targetId: region.id,
        revision: saved.revision,
      },
      editor,
    );
    const deadline = Date.now() + 30000;
    while (
      jobs.jobs.get(started.id).status === "running" &&
      Date.now() < deadline
    )
      await new Promise((resolve) => setTimeout(resolve, 20));
    const job = jobs.jobs.get(started.id);
    assert.equal(job.status, "completed", job.message);
    assert.equal(job.alternatives.length, 5);
    for (let i = 1; i < 5; i++)
      assert.ok(job.alternatives[i - 1].count >= job.alternatives[i].count);
    assert.deepEqual(
      selectLayouts(job, ["rank-3"]).result,
      job.alternatives[2].result,
    );
    assert.throws(() => selectLayouts(job, []), {
      code: "INVALID_LAYOUT_SELECTION",
    });
    assert.throws(() => selectLayouts(job, ["rank-99"]), {
      code: "INVALID_LAYOUT_SELECTION",
    });
    assert.throws(() => selectLayouts(job, ["rank-1", "rank-1"]), {
      code: "INVALID_LAYOUT_SELECTION",
    });
    const untouched = JSON.stringify(job);
    const { result } = selectLayouts(job, ["rank-5", "rank-2", "rank-4"]);
    const baseIds = new Set(job.alternatives[1].result.shapes.map((x) => x.id));
    const copies = result.shapes.filter((x) => !baseIds.has(x.id));
    assert.ok(copies.length);
    assert.equal(
      new Set(result.shapes.map((x) => x.id)).size,
      result.shapes.length,
    );
    const originalBottom = Math.min(
      ...saved.shapes.flatMap((x) => x.points.map((p) => p.y)),
    );
    assert.ok(copies.every((x) => x.points.every((p) => p.y < originalBottom)));
    const boundaries = copies.filter((x) => x.kind === "boundary");
    assert.equal(boundaries.length, 2);
    assert.notEqual(boundaries[0].boundaryGroup, boundaries[1].boundaryGroup);
    assert.ok(
      G.geometry(boundaries[0]).distance(G.geometry(boundaries[1])) >= 10000,
    );
    assert.equal(copies.filter((x) => x.kind === "obstacle").length, 2);
    assert.deepEqual(
      result.shapes.find((x) => x.id === outside.id),
      outside,
    );
    for (const boundary of boundaries) {
      const region = G.geometry(boundary);
      assertRoadNetwork({
        ...result,
        shapes: copies.filter(
          (x) =>
            x.id === boundary.id ||
            (x.kind !== "boundary" && region.covers(G.geometry(x))),
        ),
      });
    }
    assert.equal(
      JSON.stringify(job),
      untouched,
      "selection must not mutate stored results",
    );
    const expectedShapes = structuredClone(job.alternatives[2].result.shapes);
    const applied = jobs.apply(job.id, editor, ["rank-3"]);
    assert.deepEqual(applied.shapes, expectedShapes);
    assert.equal(job.result, null);
    assert.ok(
      job.alternatives.every(
        (choice) => !choice.result && !choice.previewScheme,
      ),
    );
    assert.equal(job.appliedResult.revision, applied.revision);
    assert.equal(job.status, "applied");
    assert.deepEqual(job.selectedAlternativeIds, ["rank-3"]);
  } finally {
    await jobs.close();
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
