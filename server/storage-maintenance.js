import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { gzipSync, gunzipSync } from "node:zlib";
import {
  MANAGED_FOLDERS,
  registerStorageRoot,
  decodeStorage,
  encodeStorage,
  hashBytes,
  writeJson,
} from "./storage.js";
import { retainJob } from "./job-retention.js";

function filesUnder(root) {
  const files = [];
  const visit = (directory) => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      if (entry.isSymbolicLink()) continue;
      const file = path.join(directory, entry.name);
      if (entry.isDirectory()) visit(file);
      else if (entry.isFile()) files.push(file);
    }
  };
  visit(root);
  return files;
}
const totalBytes = (root) =>
  filesUnder(root).reduce((sum, file) => sum + fs.statSync(file).size, 0);
const semanticHash = (value) => hashBytes(Buffer.from(JSON.stringify(value)));

export function optimizeStorage(root, { backupRoot } = {}) {
  root = path.resolve(root);
  registerStorageRoot(root);
  const backupDirectory = path.resolve(
    backupRoot ??
      path.join(
        process.env.LOCALAPPDATA ?? path.join(os.homedir(), ".local", "share"),
        "SmartParking",
        "storage-backups",
      ),
    `storage-${new Date().toISOString().replace(/[:.]/g, "-")}-${randomUUID().slice(0, 8)}`,
  );
  const relativeBackup = path.relative(root, backupDirectory);
  if (!relativeBackup.startsWith("..") && !path.isAbsolute(relativeBackup))
    throw new Error("备份目录必须位于项目数据目录外");
  const lock = path.join(root, ".storage-migration.lock");
  let descriptor;
  try {
    descriptor = fs.openSync(lock, "wx");
  } catch (error) {
    if (error.code === "EEXIST")
      throw Object.assign(new Error("已有存储迁移锁，请确认上次迁移是否结束"), {
        status: 409,
      });
    throw error;
  }
  fs.writeFileSync(
    descriptor,
    JSON.stringify({ pid: process.pid, startedAt: new Date().toISOString() }),
  );
  fs.closeSync(descriptor);
  const lockBytes = fs.statSync(lock).size;
  const beforeBytes = totalBytes(root) - lockBytes;
  const reportFile = path.join(root, "storage-optimization-report.json");
  const report = {
    version: 2,
    status: "preparing",
    startedAt: new Date().toISOString(),
    root,
    backupDirectory,
    beforeBytes,
    afterBytes: null,
    changedFiles: 0,
    appliedJobsPruned: 0,
    protectedJobs: [],
    files: [],
  };
  const referenceCache = new Map();
  const transform = (file, value) =>
    path.dirname(file) === path.join(root, "jobs")
      ? retainJob(value, root, { cache: referenceCache })
      : { value, pruned: false };
  try {
    const managed = filesUnder(root).filter(
      (file) =>
        file.endsWith(".json") &&
        MANAGED_FOLDERS.has(path.relative(root, file).split(path.sep)[0]),
    );
    const plans = [];
    // Finish all backups and round-trip checks before changing any original.
    for (const file of managed) {
      const original = fs.readFileSync(file),
        value = decodeStorage(original);
      const next = transform(file, value),
        bytes = encodeStorage(next.value);
      const relative = path.relative(root, file);
      if (next.reason)
        report.protectedJobs.push({ file: relative, reason: next.reason });
      if (hashBytes(bytes) === hashBytes(original)) continue;
      if (semanticHash(decodeStorage(bytes)) !== semanticHash(next.value))
        throw new Error(`文件无损验证失败：${relative}`);
      const backupFile = path.resolve(backupDirectory, relative + ".gz");
      const backupRelative = path.relative(backupDirectory, backupFile);
      if (backupRelative.startsWith("..") || path.isAbsolute(backupRelative))
        throw new Error("备份路径越界");
      fs.mkdirSync(path.dirname(backupFile), { recursive: true });
      const compressed = gzipSync(original, { level: 6 });
      fs.writeFileSync(backupFile, compressed, { flag: "wx" });
      const writtenBackup = fs.readFileSync(backupFile);
      if (
        hashBytes(writtenBackup) !== hashBytes(compressed) ||
        hashBytes(gunzipSync(writtenBackup)) !== hashBytes(original)
      )
        throw new Error(`备份校验失败，原文件未改变：${relative}`);
      const stat = fs.statSync(file);
      plans.push({
        file,
        relative,
        originalSHA256: hashBytes(original),
        backupSHA256: hashBytes(compressed),
        expectedSHA256: semanticHash(next.value),
        beforeBytes: original.length,
        plannedBytes: bytes.length,
        pruned: next.pruned,
        atimeMs: stat.atimeMs,
        mtimeMs: stat.mtimeMs,
      });
    }
    if (plans.length)
      writeJson(
        path.join(backupDirectory, "manifest.json"),
        {
          version: 1,
          root,
          createdAt: report.startedAt,
          files: plans.map(({ file, ...entry }) => entry),
        },
        { storage: false },
      );
    else {
      report.backupDirectory = null;
      report.backupBytes = 0;
      report.status = "completed";
      report.completedAt = new Date().toISOString();
      report.afterBytes = beforeBytes;
      report.savedBytes = 0;
      return report;
    }
    report.status = "migrating";
    writeJson(reportFile, report, { storage: false });
    for (const plan of plans) {
      const original = fs.readFileSync(plan.file);
      if (hashBytes(original) !== plan.originalSHA256)
        throw new Error(`文件在迁移期间发生变化，未覆盖：${plan.relative}`);
      const next = transform(plan.file, decodeStorage(original));
      if (semanticHash(next.value) !== plan.expectedSHA256)
        throw new Error(`迁移内容发生变化，未覆盖：${plan.relative}`);
      writeJson(plan.file, next.value, { storage: true, verify: true });
      fs.utimesSync(plan.file, plan.atimeMs / 1000, plan.mtimeMs / 1000);
      report.files.push({
        file: plan.relative,
        beforeBytes: plan.beforeBytes,
        afterBytes: fs.statSync(plan.file).size,
        appliedGeometryPruned: plan.pruned,
      });
      report.changedFiles++;
      if (plan.pruned) report.appliedJobsPruned++;
    }
    report.status = "completed";
    report.completedAt = new Date().toISOString();
    report.backupBytes = plans.length ? totalBytes(backupDirectory) : 0;
    writeJson(
      path.join(root, "storage-policy.json"),
      {
        version: 2,
        format: "smart-parking-json-v2",
        appliedJobGeometry: "saved-revision-reference-when-verifiable",
        completedCandidates: "preserve",
        projectHistoryAndTrash: "lossless-preserve",
        updatedAt: report.completedAt,
      },
      { storage: false },
    );
    for (let pass = 0; pass < 3; pass++) {
      writeJson(reportFile, report, { storage: false });
      report.afterBytes = totalBytes(root) - lockBytes;
      report.savedBytes = beforeBytes - report.afterBytes;
    }
    writeJson(reportFile, report, { storage: false });
    return report;
  } catch (error) {
    report.status = "failed";
    report.error = error.message;
    try {
      writeJson(reportFile, report, { storage: false });
    } catch {}
    throw error;
  } finally {
    fs.unlinkSync(lock);
  }
}
