import { test } from "node:test";
import assert from "node:assert/strict";
import { shape, scheme } from "../server/model.js";
import {
  packJobResults,
  unpackJobResults,
  SHAPE_DEFAULTS,
} from "../src/job-result-codec.js";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Store } from "../server/store.js";
import { Jobs } from "../server/jobs.js";

test("compact result storage preserves all fields while sharing identical object references", () => {
  const object = shape({
    kind: "parking",
    generated: true,
    points: [
      { x: 0, y: 0 },
      { x: 2500, y: 0 },
      { x: 2500, y: 6000 },
      { x: 0, y: 6000 },
    ],
    appearance: { stroke: "#f00" },
    customField: "保留",
  });
  const result = scheme({ shapes: [object], roadSnapshot: [object] });
  const input = {
    targetId: "target",
    result,
    previewScheme: { ...result },
    alternatives: [{ id: "rank-1", result, previewScheme: result }],
  };
  const packet = packJobResults(input);
  assert.equal(packet.shapeTable.length, 1);
  assert.ok(!Object.hasOwn(packet.shapeTable[0], "locked"));
  const decoded = unpackJobResults(JSON.parse(JSON.stringify(packet)));
  assert.deepEqual(decoded, input);
  assert.equal(
    decoded.result.shapes[0],
    decoded.alternatives[0].previewScheme.shapes[0],
  );
  for (const [key, value] of Object.entries(SHAPE_DEFAULTS))
    assert.equal(shape()[key], value);
});

test("local clipping with the same shape ID never overwrites the full geometry", () => {
  const full = shape({
    kind: "road",
    closed: false,
    points: [
      { x: 0, y: 0 },
      { x: 60000, y: 0 },
    ],
  });
  const clipped = {
    ...full,
    points: [
      { x: 20000, y: 0 },
      { x: 40000, y: 0 },
    ],
  };
  const input = {
    result: scheme({ shapes: [full] }),
    previewScheme: scheme({ shapes: [clipped] }),
    alternatives: [],
  };
  const packet = packJobResults(input);
  assert.equal(packet.shapeTable.length, 2);
  assert.deepEqual(unpackJobResults(packet), input);
});

test("persisted results recover after a server restart and archive errors cannot crash delivery", (t) => {
  const directory = fs.mkdtempSync(
    path.join(os.tmpdir(), "parking-result-storage-"),
  );
  try {
    const store = new Store(directory),
      jobs = new Jobs(store);
    const project = store.create("结果存档测试"),
      result = project.schemes[0];
    const id = "a".repeat(32);
    const job = {
      id,
      status: "completed",
      result,
      previewScheme: result,
      alternatives: [],
      projectId: project.id,
      schemeId: result.id,
      progress: 100,
    };
    jobs.jobs.set(id, job);
    jobs.persist(job);
    const restarted = new Jobs(store);
    assert.equal(restarted.summary(id).hasResult, true);
    assert.equal(restarted.summary(id).result, null);
    assert.deepEqual(
      unpackJobResults(restarted.preview(id)).previewScheme,
      result,
    );
    assert.deepEqual(restarted.get(id).result, result);
    const badId = "b".repeat(32),
      broken = { ...job, id: badId };
    fs.mkdirSync(path.join(directory, "jobs", `${badId}.json`));
    t.mock.method(console, "error", () => {});
    assert.doesNotThrow(() => jobs.persist(broken));
    assert.equal(broken.status, "failed");
    assert.match(broken.message, /结果存档失败/);
    assert.equal(jobs.summary(id).status, "completed");
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
