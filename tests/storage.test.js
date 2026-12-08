import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { gunzipSync } from "node:zlib";
import { Store, readJson, writeJson } from "../server/store.js";
import { STORAGE_FORMAT, decodeStorage, hashBytes } from "../server/storage.js";
import { optimizeStorage } from "../server/storage-maintenance.js";
import { packJobResults, unpackJobResults } from "../src/job-result-codec.js";
import { shape } from "../server/model.js";
import { Jobs } from "../server/jobs.js";

test("managed JSON uses verified lossless storage while CAD protocol JSON and originals stay ordinary", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "parking-storage-"));
  try {
    new Store(root);
    const value = {
      text: "柱网/车位".repeat(2000),
      data: [0.1, -12345.6789012345, null, false],
      unknown: { custom: "保留" },
    };
    const file = path.join(root, "sources", "test", "preview.json");
    writeJson(file, value);
    assert.equal(
      JSON.parse(fs.readFileSync(file)).storageFormat,
      STORAGE_FORMAT,
    );
    assert.deepEqual(readJson(file), value);
    assert.ok(
      fs.statSync(file).size < Buffer.byteLength(JSON.stringify(value)) / 3,
    );
    const request = path.join(root, "dwg-work", "test", "request.json");
    writeJson(request, value);
    assert.deepEqual(JSON.parse(fs.readFileSync(request)), value);
    const container = JSON.parse(fs.readFileSync(file));
    container.sha256 = "0".repeat(64);
    assert.throws(
      () => decodeStorage(Buffer.from(JSON.stringify(container))),
      /校验失败/,
    );
    fs.writeFileSync(file, "\uFEFF" + JSON.stringify(value));
    assert.deepEqual(readJson(file), value);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("migration backs up originals, keeps history/trash/pending layouts and prunes only applied results with saved revisions", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "parking-migration-"));
  const backupRoot = fs.mkdtempSync(
    path.join(os.tmpdir(), "parking-migration-backup-"),
  );
  try {
    const store = new Store(root),
      project = store.create("迁移测试"),
      original = project.schemes[0];
    const objects = Array.from({ length: 200 }, (_, i) =>
      shape({
        kind: "parking",
        generated: true,
        points: [
          { x: i * 3000, y: 0 },
          { x: i * 3000 + 2500, y: 0 },
          { x: i * 3000 + 2500, y: 6000 },
          { x: i * 3000, y: 6000 },
        ],
      }),
    );
    const saved = store.save(project.id, original.id, {
      ...original,
      shapes: objects,
    });
    const projectFile = store.pathFor(project.id);
    const beforeProject = store.get(project.id);
    // Deliberately seed legacy plain files to exercise in-place conversion.
    writeJson(projectFile, beforeProject, { storage: false });
    const history = path.join(
      root,
      "projects",
      project.id + "-history",
      original.id,
      "0.json",
    );
    const beforeHistory = readJson(history);
    const rawApplied = {
      id: "a".repeat(32),
      status: "applied",
      projectId: project.id,
      schemeId: original.id,
      baseRevision: 0,
      result: saved,
      previewScheme: saved,
      alternatives: [
        { id: "rank-1", count: 200, result: saved, previewScheme: saved },
      ],
      selectedAlternativeIds: ["rank-1"],
      metrics: { physicalCount: 200 },
    };
    const applied = path.join(root, "jobs", rawApplied.id + ".json");
    writeJson(applied, packJobResults(rawApplied), { storage: false });
    const pendingJob = {
      ...rawApplied,
      id: "b".repeat(32),
      status: "completed",
    };
    const pending = path.join(root, "jobs", pendingJob.id + ".json");
    writeJson(pending, packJobResults(pendingJob), { storage: false });
    const orphanJob = {
      ...rawApplied,
      id: "c".repeat(32),
      projectId: "f".repeat(32),
    };
    const orphan = path.join(root, "jobs", orphanJob.id + ".json");
    writeJson(orphan, packJobResults(orphanJob), { storage: false });
    const cad = path.join(root, "sources", "original.dwg");
    fs.mkdirSync(path.dirname(cad), { recursive: true });
    fs.writeFileSync(cad, Buffer.from("AC1032-original-bytes"));
    const originalBytes = fs.readFileSync(projectFile);
    const report = optimizeStorage(root, { backupRoot });
    assert.equal(report.status, "completed");
    assert.equal(report.appliedJobsPruned, 1);
    assert.ok(report.savedBytes > 0);
    assert.equal(report.protectedJobs.length, 1);
    assert.deepEqual(store.get(project.id), beforeProject);
    assert.deepEqual(readJson(history), beforeHistory);
    assert.deepEqual(unpackJobResults(readJson(pending)), pendingJob);
    assert.deepEqual(unpackJobResults(readJson(orphan)), orphanJob);
    const archived = readJson(applied);
    assert.equal(archived.result, null);
    assert.equal(archived.alternatives[0].count, 200);
    assert.deepEqual(archived.appliedResult, {
      projectId: project.id,
      schemeId: original.id,
      revision: 1,
    });
    assert.deepEqual(
      gunzipSync(
        fs.readFileSync(
          path.join(
            report.backupDirectory,
            "projects",
            project.id + ".json.gz",
          ),
        ),
      ),
      originalBytes,
    );
    assert.equal(
      hashBytes(fs.readFileSync(cad)),
      hashBytes(Buffer.from("AC1032-original-bytes")),
    );
    const second = optimizeStorage(root, { backupRoot });
    assert.equal(second.changedFiles, 0);
    assert.equal(second.appliedJobsPruned, 0);
    // Saving afterwards must retain the new format and old revision contents.
    const next = store.save(project.id, saved.id, { ...saved, name: "新版本" });
    assert.equal(next.revision, 2);
    assert.equal(
      JSON.parse(fs.readFileSync(projectFile)).storageFormat,
      STORAGE_FORMAT,
    );
    assert.deepEqual(
      readJson(
        path.join(
          root,
          "projects",
          project.id + "-history",
          saved.id,
          "1.json",
        ),
      ),
      saved,
    );
    store.deleteScheme(project.id, saved.id);
    const trash = store.listSchemeTrash(project.id)[0];
    assert.ok(trash);
    const restored = store.restoreScheme(project.id, trash.id);
    assert.deepEqual(
      restored.schemes.find((x) => x.id === saved.id).shapes,
      saved.shapes,
    );
    assert.equal(new Jobs(store).summary(pendingJob.id).status, "completed");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
    fs.rmSync(backupRoot, { recursive: true, force: true });
  }
});
