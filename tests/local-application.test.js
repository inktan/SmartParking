import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as G from "../server/geometry.js";
import { shape, point } from "../server/model.js";
import { Store, readJson } from "../server/store.js";
import { Jobs } from "../server/jobs.js";

async function withLocalJob(check) {
  const directory = fs.mkdtempSync(
    path.join(os.tmpdir(), "parking-local-apply-"),
  );
  const store = new Store(directory),
    jobs = new Jobs(store),
    editor = "local-apply-test";
  try {
    const project = store.create("局部结果应用"),
      original = project.schemes[0];
    const region = shape({
      kind: "region",
      points: G.rect(0, 0, 60000, 40000),
    });
    const outside = shape({
      kind: "parking",
      locked: true,
      points: G.rect(100000, 0, 2500, 6000),
    });
    const saved = store.save(
      project.id,
      original.id,
      { ...original, shapes: [region, outside] },
      editor,
    );
    const started = jobs.start(
      project.id,
      original.id,
      {
        operation: "local-routes",
        targetId: region.id,
        revision: saved.revision,
      },
      editor,
    );
    const deadline = Date.now() + 30000;
    while (jobs.get(started.id).status === "running" && Date.now() < deadline)
      await new Promise((resolve) => setTimeout(resolve, 20));
    const job = jobs.jobs.get(started.id);
    assert.equal(job.status, "completed", job.message);
    await check({
      store,
      jobs,
      job,
      project,
      saved,
      region,
      outside,
      editor,
      directory,
    });
  } finally {
    await jobs.close();
    assert.equal(path.dirname(directory), path.resolve(os.tmpdir()));
    assert.ok(path.basename(directory).startsWith("parking-local-apply-"));
    fs.rmSync(directory, { recursive: true, force: true });
  }
}

test("local jobs retain their target and apply within the temporary boundary without a garage boundary", async () => {
  await withLocalJob(
    ({
      store,
      jobs,
      job,
      project,
      saved,
      region,
      outside,
      editor,
      directory,
    }) => {
      assert.equal(job.targetId, region.id);
      assert.equal(
        readJson(path.join(directory, "jobs", job.id + ".json")).targetId,
        region.id,
      );
      assert.equal(
        job.result.shapes.some((x) => x.kind === "boundary"),
        false,
      );
      const applied = jobs.apply(job.id, editor);
      assert.equal(applied.revision, saved.revision + 1);
      assert.equal(
        applied.shapes.some((x) => x.kind === "boundary"),
        false,
      );
      assert.ok(
        applied.shapes.some((x) => x.kind === "parking" && x.generated),
      );
      assert.deepEqual(
        applied.shapes.find((x) => x.id === region.id),
        region,
      );
      assert.deepEqual(
        applied.shapes.find((x) => x.id === outside.id),
        outside,
      );
      assert.deepEqual(store.scheme(project.id, saved.id), applied);
      assert.deepEqual(
        new Store(directory).scheme(project.id, saved.id),
        applied,
      );
      assert.throws(() => jobs.apply(job.id, editor), {
        code: "JOB_NOT_READY",
      });
    },
  );
});

test("older completed local jobs can recover the exact application scope from their own preview", async () => {
  await withLocalJob(({ jobs, job, region, editor }) => {
    delete job.targetId;
    const applied = jobs.apply(job.id, editor);
    assert.equal(job.status, "applied");
    assert.deepEqual(
      applied.shapes.find((x) => x.id === region.id),
      region,
    );
    assert.equal(
      applied.shapes.some((x) => x.kind === "boundary"),
      false,
    );
  });
});

test("temporary-boundary validation still rejects an invalid result and never guesses a missing scope", async () => {
  await withLocalJob(({ store, jobs, job, project, saved, editor }) => {
    const valid = structuredClone(job.result);
    const road = job.result.shapes.find(
      (x) => x.kind === "road" && x.generated,
    );
    road.points[0] = point(45000, 19000);
    assert.throws(() => jobs.apply(job.id, editor), {
      code: "INVALID_ROAD_NETWORK",
    });
    assert.equal(store.scheme(project.id, saved.id).revision, saved.revision);
    assert.equal(job.status, "completed");
    job.result = valid;
    delete job.targetId;
    delete job.previewScheme;
    assert.throws(() => jobs.apply(job.id, editor), { code: "NO_REGION" });
    assert.equal(store.scheme(project.id, saved.id).revision, saved.revision);
  });
});
