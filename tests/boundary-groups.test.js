import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { scheme, shape, point } from "../server/model.js";
import * as G from "../server/geometry.js";
import { run, check } from "../server/engine.js";
import { groupScheme } from "../server/boundary-groups.js";
import { boundaryGroups, boundaryGroupOf } from "../src/boundary-groups.js";
import { assertRoadNetwork } from "../server/routing.js";
import { Store } from "../server/store.js";
import { Jobs } from "../server/jobs.js";

const rect = (kind, x, y, w, h, extra = {}) =>
  shape({ kind, points: G.rect(x, y, w, h), ...extra });
const boundary = (x, group = 1) =>
  rect("boundary", x, 0, 60000, 40000, { boundaryGroup: group });
const road = (x) =>
  shape({
    kind: "road",
    closed: false,
    width: 6000,
    points: [point(x - 20000, 0), point(x + 20000, 0)],
  });

test("legacy boundaries default to group 1 and invalid group IDs are rejected", () => {
  const b = boundary(0);
  delete b.boundaryGroup;
  assert.equal(boundaryGroupOf(b), 1);
  const s = scheme({ shapes: [b, boundary(100000, 2), boundary(200000, 2)] });
  assert.deepEqual(boundaryGroups(s.shapes), [
    { id: 1, count: 1 },
    { id: 2, count: 2 },
  ]);
  G.validate(s);
  assert.equal(s.shapes[0].boundaryGroup, 1);
  for (const value of [0, -1, 1.5, "2", 10000, null]) {
    const bad = scheme({ shapes: [boundary(0)] });
    bad.shapes[0].boundaryGroup = value;
    assert.throws(() => G.validate(bad), { code: "INVALID_BOUNDARY_GROUP" });
  }
});

test("two or more groups require an explicit routing choice and unknown choices cannot calculate", () => {
  for (const shapes of [
    [boundary(0), boundary(100000, 2)],
    [boundary(0), boundary(100000, 2), boundary(200000, 3)],
  ]) {
    const s = scheme({ shapes });
    assert.throws(() => run(s, { operation: "routes" }), {
      code: "BOUNDARY_GROUP_REQUIRED",
    });
    assert.throws(() => run(s, { operation: "routes", boundaryGroup: 9 }), {
      code: "INVALID_BOUNDARY_GROUP",
    });
  }
});

test("one selected group computes its two independent garages while preserving all other group objects", () => {
  const left = [
    boundary(0),
    road(0),
    rect("parking", 0, 15000, 2500, 6000, { generated: true }),
    rect("column", 12000, 15000, 500, 500, { generated: true }),
  ];
  const right = [boundary(100000, 2), boundary(200000, 2)];
  const s = scheme({ shapes: [...left, ...right] }),
    before = JSON.stringify(s),
    candidates = [], alternatives = [];
  const result = run(
    s,
    { operation: "routes", boundaryGroup: 2 },
    () => {},
    candidates,
    alternatives,
  );
  assert.equal(JSON.stringify(s), before);
  for (const original of [...left, ...right])
    assert.deepEqual(
      result.shapes.find((x) => x.id === original.id),
      original,
    );
  assert.equal(candidates.length, 12);
  assert.equal(alternatives.length, 5);
  const scores = [1, 2].map((garage) => candidates.filter((x) => x.valid && x.garage === garage).map((x) => x.weightedCount));
  const expectedScores = scores[0].flatMap((a) => scores[1].map((b) => a + b)).sort((a, b) => b - a).slice(0, 5);
  assert.deepEqual(alternatives.map((x) => x.weightedCount), expectedScores);
  for (const choice of alternatives) {
    assertRoadNetwork(groupScheme(choice.result, 2));
    for (const object of left) assert.deepEqual(choice.result.shapes.find((x) => x.id === object.id), object);
  }
  const selected = groupScheme(result, 2);
  assertRoadNetwork(selected);
  assert.ok(!check(result).some((x) => x.code === "DISCONNECTED"));
  for (const b of right) {
    assert.ok(
      result.shapes.some(
        (x) => x.kind === "parking" && G.geometry(b).covers(G.geometry(x)),
      ),
    );
    assert.ok(
      result.shapes.some(
        (x) => x.kind === "road" && G.geometry(b).covers(G.geometry(x)),
      ),
    );
  }
  assert.ok(selected.shapes.every((x) => !left.some((y) => x.id === y.id)));
});

test("disjoint garages in the default group calculate independently without being falsely disconnected", () => {
  const result = run(scheme({ shapes: [boundary(0), boundary(100000)] }), {
    operation: "routes",
  });
  assertRoadNetwork(result);
  assert.ok(!check(result).some((x) => x.code === "DISCONNECTED"));
});

test("different groups cannot claim overlapping physical areas", () => {
  assert.throws(
    () =>
      run(scheme({ shapes: [boundary(0), boundary(20000, 2)] }), {
        operation: "routes",
        boundaryGroup: 2,
      }),
    { code: "BOUNDARY_GROUP_OVERLAP" },
  );
});

test("offsets and holes preserve boundary group membership", () => {
  const b = boundary(0, 3),
    hole = rect("region", 0, 0, 3000, 3000);
  const s = scheme({ shapes: [b, boundary(100000, 2), hole] });
  const offset = run(s, { operation: "offset", targetId: b.id, value: -100 });
  assert.deepEqual(
    boundaryGroups(offset.shapes).map((x) => x.id),
    [2, 3],
  );
  const cut = run(s, { operation: "hole", targetId: hole.id });
  assert.deepEqual(
    boundaryGroups(cut.shapes).map((x) => x.id),
    [2, 3],
  );
  assert.equal(cut.shapes.find((x) => x.boundaryGroup === 3).holes.length, 1);
});

test("worker scope, apply, persistence and copying keep groups and untouched garages intact", async () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "parking-groups-"));
  const store = new Store(temp),
    jobs = new Jobs(store);
  try {
    const project = store.create("分组测试"),
      original = project.schemes[0];
    const ignored = rect("parking", 0, 0, 2500, 6000, { locked: true });
    const saved = store.save(
      project.id,
      original.id,
      { ...original, shapes: [boundary(0), ignored, boundary(100000, 2)] },
      "groups-test-editor",
    );
    const job = jobs.start(
      project.id,
      original.id,
      { operation: "routes", revision: saved.revision, boundaryGroup: 2 },
      "groups-test-editor",
    );
    const deadline = Date.now() + 30000;
    while (jobs.get(job.id).status === "running" && Date.now() < deadline)
      await new Promise((resolve) => setTimeout(resolve, 20));
    const completed = jobs.get(job.id);
    assert.equal(completed.status, "completed", completed.message);
    assert.equal(completed.boundaryGroup, 2);
    assert.equal(
      completed.previewScheme.shapes.filter((x) => x.kind === "boundary")
        .length,
      1,
    );
    assert.equal(
      completed.metrics.physicalCount,
      completed.scopeMetrics.physicalCount + 1,
    );
    assert.ok(!completed.issues.some((x) => x.shapeIds.includes(ignored.id)));
    const applied = jobs.apply(job.id, "groups-test-editor");
    assert.deepEqual(
      applied.shapes.find((x) => x.id === ignored.id),
      ignored,
    );
    const restarted = new Store(temp);
    assert.deepEqual(
      boundaryGroups(restarted.scheme(project.id, original.id).shapes).map(
        (x) => x.id,
      ),
      [1, 2],
    );
    const copied = restarted.addScheme(project.id, "分组副本", original.id);
    assert.deepEqual(
      boundaryGroups(copied.shapes),
      boundaryGroups(applied.shapes),
    );
  } finally {
    await jobs.close();
    assert.equal(path.dirname(temp), path.resolve(os.tmpdir()));
    assert.ok(path.basename(temp).startsWith("parking-groups-"));
    fs.rmSync(temp, { recursive: true, force: true });
  }
});
