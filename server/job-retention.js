import fs from "node:fs";
import path from "node:path";
import { readJson } from "./storage.js";

const validId = (value) => /^[a-f\d]{32}$/i.test(value ?? "");
const describe = (project) =>
  [
    ...(project.schemes ?? []),
    ...(project.schemeTrash ?? []).map((x) => x.scheme),
  ].map((s) => ({ id: s.id, revision: s.revision }));

export function findAppliedRevision(job, root, cache = new Map()) {
  const projectId = job.projectId,
    schemeId = job.schemeId;
  const revision =
    job.appliedResult?.revision ??
    (Number.isInteger(job.baseRevision) ? job.baseRevision + 1 : null);
  if (!validId(projectId) || !validId(schemeId) || !Number.isInteger(revision))
    return null;
  const history = path.join(
    root,
    "projects",
    `${projectId}-history`,
    schemeId,
    `${revision}.json`,
  );
  if (fs.existsSync(history)) {
    const saved = readJson(history);
    if (saved.id === schemeId && saved.revision === revision)
      return { projectId, schemeId, revision };
  }
  if (!cache.has(projectId)) {
    const current = path.join(root, "projects", `${projectId}.json`);
    let descriptions = [];
    if (fs.existsSync(current)) descriptions = describe(readJson(current));
    else {
      const trash = path.join(root, "trash", "projects");
      if (fs.existsSync(trash))
        for (const name of fs
          .readdirSync(trash)
          .filter((x) => x.endsWith(".json"))) {
          const archived = readJson(path.join(trash, name)).project;
          if (archived?.id === projectId) {
            descriptions = describe(archived);
            break;
          }
        }
    }
    cache.set(projectId, descriptions);
  }
  return cache
    .get(projectId)
    .some((s) => s.id === schemeId && s.revision === revision)
    ? { projectId, schemeId, revision }
    : null;
}

export function retainJob(job, root, { trustedReference, cache } = {}) {
  if (job.status !== "applied") return { value: job, pruned: false };
  const reference = trustedReference ?? findAppliedRevision(job, root, cache);
  if (!reference)
    return {
      value: job,
      pruned: false,
      reason: "未找到对应的已保存版本，完整结果已保留",
    };
  const { shapeTable, resultFormat, ...metadata } = job;
  const value = {
    ...metadata,
    result: null,
    previewScheme: null,
    networkPreview: null,
    alternatives: (job.alternatives ?? []).map(
      ({ result, previewScheme, ...choice }) => choice,
    ),
    appliedResult: reference,
    storagePolicyVersion: 2,
    geometryRetention: "saved-scheme-reference",
  };
  return {
    value,
    pruned: Boolean(
      job.result ||
      job.previewScheme ||
      shapeTable?.length ||
      job.alternatives?.some((x) => x.result || x.previewScheme),
    ),
  };
}
