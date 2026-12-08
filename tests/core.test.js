import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import express from "express";
import { createApi, errorHandler } from "../server/api.js";
import { Store, writeJson } from "../server/store.js";
import { scheme, shape, point } from "../server/model.js";
import * as G from "../server/geometry.js";
import { statistics, csv } from "../server/statistics.js";
import { run, check } from "../server/engine.js";
import { returnQuery } from "../server/roads.js";

const temp = fs.mkdtempSync(path.join(os.tmpdir(), "smartparking-test-"));
const root = path.resolve(import.meta.dirname, ".."),
  app = express(),
  context = createApi({ root, dataRoot: temp, dwgOptions: { backend: "none" } });
app.use("/api", context.api);
app.use(errorHandler);
const server = app.listen(0, "127.0.0.1");
await new Promise((resolve) => server.once("listening", resolve));
const base = `http://127.0.0.1:${server.address().port}/api`,
  editor = "test-editor-session-123456";
async function request(url, method = "GET", body, who = editor) {
  const response = await fetch(base + url, {
    method,
    headers: { "Content-Type": "application/json", "X-Editor-Id": who },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return {
    status: response.status,
    body: response.headers.get("content-type")?.includes("application/json")
      ? await response.json()
      : await response.text(),
  };
}
const rectangle = (kind, x, y, w, h, extra = {}) =>
  shape({ kind, points: G.rect(x, y, w, h), ...extra });
function fixture() {
  return scheme({
    shapes: [
      rectangle("boundary", 0, 0, 60000, 40000),
      shape({
        kind: "road",
        closed: false,
        width: 6000,
        points: [point(-29000, 0), point(29000, 0)],
      }),
    ],
  });
}
after(async () => {
  await context.jobs.close();
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
  fs.rmSync(temp, { recursive: true, force: true });
});

test("geometry rejects self intersections and invalid parameters without changing data", () => {
  const s = fixture();
  s.shapes.push(
    shape({ points: [point(0, 0), point(1, 1), point(0, 1), point(1, 0)] }),
  );
  assert.throws(() => G.validate(s), { code: "INVALID_POLYGON" });
  const bad = fixture();
  bad.parameters.bayWidth = null;
  assert.throws(() => G.validate(bad), { code: "INVALID_PARAMETERS" });
});
test("statistics unions overlapping exclusions and separates instances, capacity, weighted counts", () => {
  const s = scheme({
    parameters: { wallThickness: 0, required: 10 },
    shapes: [
      rectangle("boundary", 0, 0, 20000, 20000),
      rectangle("core", 0, 0, 5000, 5000),
      rectangle("equipment", 0, 0, 5000, 5000),
      rectangle("parking", -7000, 5000, 2500, 5000),
      rectangle("parking", -3000, 5000, 2300, 4500, { parkingType: "mini" }),
      rectangle("parking", 3000, 5000, 2500, 5000, {
        parkingType: "mechanical",
        capacity: 3,
      }),
      rectangle("parking", 7000, 5000, 2500, 5000, { parkingType: "end" }),
      rectangle("parking", 40000, 0, 2500, 5000),
    ],
  });
  const m = statistics(s);
  assert.equal(m.area, 400);
  assert.equal(m.parkingArea, 375);
  assert.equal(m.physicalCount, 3);
  assert.equal(m.weightedCount, 4.7);
  assert.equal(m.mechanicalCapacity, 3);
  assert.equal(m.endCount, 1);
  assert.equal(m.outOfScopeParking.length, 1);
  assert.equal(m.requirementStatus, "short");
  assert.equal(m.indicators.find((x) => x.code === "K2").decimals, 4);
  assert.ok(csv(s).startsWith("\ufeff指标,数值"));
});
test("metric deductions can be switched independently, clip to boundary and union overlaps without changing geometry", () => {
  const s = scheme({
    parameters: { wallThickness: 0 },
    shapes: [
      rectangle("boundary", 0, 0, 20000, 20000),
      rectangle("lightwell", 0, 0, 10000, 10000),
      rectangle("courtyard", 5000, 0, 10000, 10000),
      rectangle("lightwell", 20000, 0, 10000, 10000),
      rectangle("core", 0, 0, 10000, 10000),
      rectangle("parking", -7500, -7500, 1000, 1000),
    ],
  });
  const original = structuredClone(s.shapes);
  const both = statistics(s);
  assert.equal(both.area, 250);
  assert.equal(both.parkingArea, 250);
  assert.equal(both.excludedArea, 150);
  assert.equal(both.areas.L, 110);
  assert.equal(both.indicators.find(i => i.code === "P").value, 250);
  s.parameters.deductCourtyard = false;
  assert.equal(statistics(s).area, 300);
  assert.equal(statistics(s).areas.L, 120);
  s.parameters.deductLightwell = false;
  const neither = statistics(s);
  assert.equal(neither.area, 400);
  assert.equal(neither.parkingArea, 300);
  assert.equal(neither.excludedArea, 0);
  assert.equal(neither.areas.L, 80);
  assert.ok(csv(s).includes("不额外扣除采光井及下沉庭院"));
  s.parameters.deductCourtyard = true;
  assert.equal(statistics(s).area, 300);
  assert.equal(statistics(s).parkingArea, 250);
  assert.equal(statistics(s).physicalCount, both.physicalCount);
  assert.deepEqual(s.shapes, original);
});

test("document generation creates parking, columns and labels without road boundaries or overwriting source", () => {
  const s = fixture();
  s.shapes.push(
    rectangle("roadedge", 0, 0, 6000, 40000, {
      layer: "A-PKNG-DRIV",
      generated: true,
    }),
  );
  const before = JSON.stringify(s),
    result = run(s, { operation: "document" });
  assert.equal(JSON.stringify(s), before);
  assert.ok(result.shapes.some((x) => x.kind === "parking"));
  assert.ok(result.shapes.some((x) => x.kind === "column"));
  assert.ok(result.shapes.some((x) => x.kind === "wallline"));
  assert.ok(!result.shapes.some((x) => x.kind === "roadedge"));
  assert.ok(!result.shapes.some((x) => x.layer === "A-PKNG-DRIV"));
  assert.ok(result.shapes.some((x) => x.kind === "road"));
  assert.ok(
    result.shapes.filter((x) => x.kind === "parking").every((x) => x.label),
  );
  assert.equal(
    check(result).filter((x) =>
      ["COLLISION", "OBSTACLE", "ROAD_COLLISION", "OUTSIDE"].includes(x.code),
    ).length,
    0,
  );
});
test("local routing uses its own temporary boundary and preserves unrelated objects and garage boundaries", () => {
  const region = rectangle("region", 0, 0, 40000, 30000);
  const boundary = rectangle("boundary", -100000, 0, 20000, 20000);
  const outside = rectangle("parking", -100000, 0, 2500, 5000, { generated: true });
  const s = scheme({ shapes: [region, boundary, outside] });
  const original = structuredClone(s);
  const candidates = [];
  const result = run(s, { operation: "local-routes", targetId: region.id }, () => {}, candidates);
  assert.deepEqual(s, original);
  assert.deepEqual(result.shapes.filter(x => x.kind === "boundary"), [boundary]);
  assert.deepEqual(result.shapes.find(x => x.id === outside.id), outside);
  assert.deepEqual(result.shapes.find(x => x.id === region.id), region);
  const generated = result.shapes.filter(x => x.generated && x.id !== outside.id);
  assert.ok(generated.some(x => x.kind === "parking"));
  assert.ok(generated.some(x => x.kind === "road"));
  assert.ok(generated.every(x => G.geometry(region).covers(G.geometry(x))));
  assert.equal(candidates.length, 6);
});

test("hole, offset and road chamfer preserve geometry and support restoration", () => {
  let s = fixture();
  const region = rectangle("region", 0, 10000, 10000, 10000);
  s.shapes.push(region);
  const cut = run(s, { operation: "hole", targetId: region.id });
  assert.equal(G.boundary(cut).getArea(), 2300000000);
  const offset = run(s, {
    operation: "offset",
    targetId: region.id,
    value: 100,
  });
  assert.ok(offset.shapes.find((x) => x.kind === "region").points.length >= 4);
  const drawn = run(s, { operation: "chamfer" });
  assert.ok(drawn.roadSnapshot);
  assert.ok(drawn.shapes.some((x) => x.kind === "roadmark"));
  const restored = run(drawn, { operation: "reset-chamfer" });
  assert.equal(restored.roadSnapshot, null);
  assert.deepEqual(
    restored.shapes.filter((x) => x.kind === "road"),
    s.shapes.filter((x) => x.kind === "road"),
  );
  assert.ok(returnQuery(s).length > 0);
});
test("columns can be annotated using a selected region and explicit anchor", () => {
  const s = fixture();
  s.shapes.push(
    rectangle("column", -10000, 10000, 500, 500),
    rectangle("column", 0, 10000, 500, 500),
    rectangle("column", 10000, 10000, 500, 500),
  );
  const regionPoints = G.rect(0, 10000, 25000, 5000),
    req = { regionPoints, location: point(0, 16000) };
  const grid = run(s, { operation: "grid", ...req }),
    dims = run(grid, { operation: "dimensions", ...req });
  assert.equal(grid.shapes.filter((x) => x.kind === "grid").length, 3);
  assert.equal(dims.shapes.filter((x) => x.kind === "dimension").length, 3);
});
test("all six route candidates produce usable parking", () => {
  const candidates = [],
    result = run(fixture(), { operation: "routes" }, () => {}, candidates);
  assert.equal(candidates.length, 6);
  assert.ok(candidates.every((x) => Number.isInteger(x.count)));
  assert.ok(result.shapes.some((x) => x.kind === "parking"));
});
test("single-user API ignores editor identities and still protects saved revisions", async () => {
  const { body: p } = await request("/projects", "POST", { name: "测试项目" }),
    s = p.schemes[0],
    url = `/projects/${p.id}/schemes/${s.id}`;
  assert.equal((await request(url + "/lease", "POST")).status, 200);
  assert.equal(
    (
      await request(
        url + "/lease",
        "POST",
        undefined,
        "another-editor-session-1234",
      )
    ).status,
    200,
  );
  const saved = await request(url, "PUT", { ...s, ...fixture(), id: s.id }, "another-editor-session-1234");
  assert.equal(saved.status, 200);
  assert.equal(saved.body.revision, 1);
  assert.ok(
    fs.existsSync(
      path.join(temp, "projects", p.id + "-history", s.id, "0.json"),
    ),
  );
  assert.equal((await request(url, "PUT", s)).body.code, "STALE_REVISION");
  const copied = await request(`/projects/${p.id}/schemes`, "POST", {
    name: "复制",
    copyId: s.id,
  });
  assert.equal(copied.body.revision, 0);
  assert.equal(copied.body.shapes.length, 2);
  assert.notEqual(copied.body.id, s.id);
  assert.equal((await request("/projects/invalid")).status, 400);
});
test("project and scheme names stay unique and deletion preserves other data", async () => {
  const { body: p } = await request("/projects", "POST", { name: "命名测试" });
  const { body: duplicate } = await request("/projects", "POST", { name: " 命名测试 " });
  assert.equal(duplicate.name, "命名测试 (2)");
  const scope = `/projects/${p.id}/schemes`;
  const original = p.schemes[0];
  const { body: copy } = await request(scope, "POST", { name: original.name, copyId: original.id });
  assert.equal(copy.name, original.name + " (2)");
  const { body: renamed } = await request(`${scope}/${copy.id}`, "PUT", { ...copy, name: original.name });
  assert.equal(renamed.name, copy.name);
  const { status: deletionStatus, body: remaining } = await request(`${scope}/${copy.id}`, "DELETE", undefined, "other-editor-session-1234");
  assert.equal(deletionStatus, 200);
  assert.deepEqual(remaining.schemes, [original]);
  assert.equal((await request(`${scope}/${copy.id}`, "PUT", renamed)).status, 404);
  const { body: replacement } = await request(`${scope}/${original.id}`, "DELETE");
  assert.equal(replacement.schemes.length, 1);
  assert.notEqual(replacement.schemes[0].id, original.id);
  assert.equal(replacement.schemes[0].shapes.length, 0);
  assert.equal((await request(`/projects/${p.id}`, "DELETE", undefined, "other-editor-session-1234")).status, 204);
  assert.equal((await request(`/projects/${p.id}`)).status, 404);
  assert.equal((await request(`/projects/${duplicate.id}`)).status, 200);
  assert.equal((await request("/projects/invalid", "DELETE")).status, 400);
  const archived = context.store.listProjectTrash().find((entry) => entry.name === p.name);
  assert.equal(archived.trashCount, 2);
});

test("nested recycle bins restore project membership, persist across restarts and avoid name conflicts", async () => {
  const { body: p } = await request("/projects", "POST", { name: "回收站测试" });
  const scope = `/projects/${p.id}`;
  const { body: s } = await request(`${scope}/schemes/${p.schemes[0].id}`, "PUT", { ...fixture(), id: p.schemes[0].id });
  await request(`${scope}/schemes/${s.id}`, "DELETE");
  const { body: trash } = await request(`${scope}/trash`);
  assert.equal(trash.length, 1);
  const { body: other } = await request("/projects", "POST", { name: p.name });
  assert.deepEqual((await request(`/projects/${other.id}/trash`)).body, []);
  assert.equal((await request(`/projects/${other.id}/trash/${trash[0].id}/restore`, "POST")).status, 404);
  await request(scope, "DELETE");
  assert.equal((await request(`${scope}/trash`)).status, 404);
  const { body: projects } = await request("/trash/projects");
  const archived = projects.find((entry) => entry.name === p.name);
  assert.equal(archived.trashCount, 1);
  const collision = await request("/projects", "POST", { name: p.name });
  assert.equal(collision.body.name, p.name);
  const restarted = new Store(temp);
  assert.ok(restarted.listProjectTrash().some((entry) => entry.id === archived.id));
  const { body: restored } = await request(`/trash/projects/${archived.id}/restore`, "POST");
  assert.equal(restored.id, p.id);
  assert.equal(restored.name, p.name + " (3)");
  assert.equal((await request(`${scope}/trash`)).body[0].id, trash[0].id);
  assert.equal((await request(`/trash/projects/${archived.id}/restore`, "POST")).status, 404);
  const result = await request(`${scope}/trash/${trash[0].id}/restore`, "POST");
  assert.equal(result.status, 200);
  const recovered = result.body.schemes.find((item) => item.id === s.id);
  assert.ok(recovered);
  assert.deepEqual(recovered.shapes, s.shapes);
  assert.notEqual(recovered.name, result.body.schemes.find((item) => item.id !== s.id).name);
  assert.equal(recovered.revision, s.revision + 1);
  assert.deepEqual((await request(`${scope}/trash`)).body, []);
  assert.equal((await request(`${scope}/trash/${trash[0].id}/restore`, "POST")).status, 404);
  assert.equal((await request(`${scope}/schemes/${s.id}`, "PUT", s)).body.code, "STALE_REVISION");
  await request(`${scope}/schemes/${s.id}`, "DELETE");
  await request(scope, "DELETE");
  const again = context.store.listProjectTrash().find((entry) => entry.name === restored.name);
  const recoveredAgain = context.store.restoreProject(again.id);
  assert.equal(recoveredAgain.schemeTrash.length, 1);
});

test("legacy deleted projects and schemes migrate into their owning recycle bins", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "parking-legacy-trash-"));
  try {
    const initial = new Store(directory), active = initial.create("活动项目"), deleted = initial.create("已删项目");
    const activeScheme = scheme({ name: "活动项目已删方案" });
    const deletedScheme = scheme({ name: "已删项目已删方案" });
    writeJson(path.join(directory, "trash", `${active.id}-${activeScheme.id}-${"a".repeat(32)}.json`), activeScheme);
    writeJson(path.join(directory, "trash", `${deleted.id}-${deletedScheme.id}-${"b".repeat(32)}.json`), deletedScheme);
    writeJson(path.join(directory, "trash", `${deleted.id}-${"c".repeat(32)}.json`), deleted);
    fs.unlinkSync(initial.pathFor(deleted.id));
    const migrated = new Store(directory);
    assert.equal(migrated.listSchemeTrash(active.id)[0].name, activeScheme.name);
    assert.equal(migrated.listProjectTrash()[0].trashCount, 1);
    const recovered = migrated.restoreProject("c".repeat(32));
    assert.equal(migrated.listSchemeTrash(recovered.id)[0].name, deletedScheme.name);
    const twice = new Store(directory);
    assert.equal(twice.listSchemeTrash(active.id).length, 1);
    assert.equal(twice.listSchemeTrash(recovered.id).length, 1);
  } finally { fs.rmSync(directory, { recursive: true, force: true }); }
});

test("API worker jobs complete, apply once, cancel, and preserve originals on errors", async () => {
  const { body: p } = await request("/projects", "POST", { name: "计算测试" }),
    s = p.schemes[0],
    url = `/projects/${p.id}/schemes/${s.id}`;
  const { body: saved } = await request(url, "PUT", { ...fixture(), id: s.id });
  const { body: job } = await request(url + "/jobs", "POST", {
    operation: "document",
    revision: saved.revision,
  });
  let completed;
  for (let i = 0; i < 300; i++) {
    completed = (await request("/jobs/" + job.id)).body;
    if (!["running", "queued"].includes(completed.status)) break;
    await new Promise((r) => setTimeout(r, 20));
  }
  assert.equal(completed.status, "completed", completed.message);
  assert.ok(completed.metrics.physicalCount > 0);
  const applied = await request("/jobs/" + job.id + "/apply", "POST");
  assert.equal(applied.body.revision, 2);
  assert.equal(
    (await request("/jobs/" + job.id + "/apply", "POST")).status,
    409,
  );
  const { body: cancelled } = await request(url + "/jobs", "POST", {
    operation: "routes",
    revision: 2,
  });
  assert.equal(
    (await request("/jobs/" + cancelled.id + "/cancel", "POST")).status,
    200,
  );
  assert.equal(
    (await request("/jobs/" + cancelled.id)).body.status,
    "cancelled",
  );
  assert.equal(context.store.scheme(p.id, s.id).revision, 2);
  const { body: invalid } = await request(url + "/jobs", "POST", {
    operation: "invalid-operation",
    revision: 2,
  });
  let failed;
  for (let i = 0; i < 100; i++) {
    failed = (await request("/jobs/" + invalid.id)).body;
    if (failed.status === "failed") break;
    await new Promise((r) => setTimeout(r, 20));
  }
  assert.equal(failed.status, "failed");
  assert.equal(failed.result, null);
  assert.equal(context.store.scheme(p.id, s.id).revision, 2);
});
test("templates, CSV and DWG upload/status keep original API contracts", async () => {
  assert.equal((await request("/health")).body.runtime, "node");
  const { body: template } = await request("/references/template");
  assert.ok(template.nativeStyles.details);
  const csvResult = await request("/export/csv", "POST", fixture());
  assert.equal(csvResult.status, 200);
  assert.ok(csvResult.body.includes("毛车地比"));
  assert.equal((await request("/export/dwg", "POST", fixture())).status, 501);
  const form = new FormData();
  form.append("file", new Blob(["AC1032fixture"]), "fixture.dwg");
  const response = await fetch(base + "/sources", {
    method: "POST",
    body: form,
  });
  assert.equal(response.status, 200);
  const source = await response.json();
  assert.equal(source.sha256.length, 64);
  assert.ok(
    fs.existsSync(path.join(temp, "sources", source.id, "original.dwg")),
  );
});
