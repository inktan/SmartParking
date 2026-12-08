import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as G from "../server/geometry.js";
import { shape, scheme, point } from "../server/model.js";
import { run, check } from "../server/engine.js";
import { assertRoadNetwork } from "../server/routing.js";
import { groupScheme } from "../server/boundary-groups.js";
import { Store } from "../server/store.js";
import { Jobs } from "../server/jobs.js";

const boundary = (x = 0) =>
  shape({ kind: "boundary", points: G.rect(x, 0, 40000, 40000) });
const crossing = (extra = {}) =>
  shape({
    kind: "road",
    closed: false,
    width: 6000,
    points: [point(-45000, -7000), point(45000, 7000)],
    ...extra,
  });

test("global worker computes, previews and applies a crossing design road without trimming its source", async () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "parking-crossing-"));
  const store = new Store(directory),
    jobs = new Jobs(store),
    editor = "crossing-test";
  try {
    const project = store.create("跨界设计车道"),
      s = project.schemes[0],
      road = crossing();
    const saved = store.save(
      project.id,
      s.id,
      { ...s, shapes: [boundary(), road] },
      editor,
    );
    const started = jobs.start(
      project.id,
      s.id,
      { operation: "routes", revision: saved.revision },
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
    assertRoadNetwork(job.previewScheme);
    assert.ok(job.previewScheme.shapes.some((x) => x.kind === "parking"));
    assert.deepEqual(
      job.result.shapes.find((x) => x.id === road.id),
      road,
    );
    assert.ok(
      !job.result.shapes.some((x) => x.id.startsWith(`${road.id}-scope-`)),
    );
    assert.ok(
      !check(job.result).some(
        (x) => x.code === "ROAD_OUTSIDE" && x.shapeIds.includes(road.id),
      ),
    );
    const added = job.result.shapes.find(
      (x) => x.kind === "road" && x.id !== road.id,
    );
    const points = added.points;
    added.points = structuredClone(points);
    added.points[0] = point(90000, 90000);
    assert.throws(() => jobs.apply(job.id, editor), {
      code: "INVALID_ROAD_NETWORK",
    });
    added.points = points;
    const applied = jobs.apply(job.id, editor, ["rank-1"]);
    assert.deepEqual(
      applied.shapes.find((x) => x.id === road.id),
      road,
    );
    assert.deepEqual(
      store.scheme(project.id, s.id).shapes.find((x) => x.id === road.id),
      road,
    );
  } finally {
    await jobs.close();
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("one source road can cross two separate garages without fragments leaking into the saved scheme", () => {
  const road = crossing({ generated: true });
  road.points = [point(-90000, 0), point(90000, 0)];
  const s = scheme({ shapes: [boundary(-35000), boundary(35000), road] });
  const result = run(s, { operation: "routes" });
  assert.deepEqual(
    result.shapes.find((x) => x.id === road.id),
    road,
  );
  assert.ok(!result.shapes.some((x) => x.id.startsWith(`${road.id}-scope-`)));
  assertRoadNetwork(groupScheme(result, 1));
});

test("cropping design roads does not hide a real obstacle inside the design area", () => {
  const road = crossing();
  const obstacle = shape({
    kind: "obstacle",
    points: G.rect(0, 0, 6000, 6000),
  });
  const s = scheme({ shapes: [boundary(), road, obstacle] });
  const before = JSON.stringify(s);
  assert.throws(() => run(s, { operation: "routes" }), {
    code: "NO_FEASIBLE_ROUTES",
  });
  assert.equal(JSON.stringify(s), before);
});
