import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";
import express from "express";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createApi, errorHandler } from "../server/api.js";
import { shape } from "../server/model.js";
import { readJson } from "../server/store.js";

const root = path.resolve(import.meta.dirname, "..");
const dataRoot = fs.mkdtempSync(
  path.join(os.tmpdir(), "parking-large-delivery-"),
);
const api = createApi({ root, dataRoot }),
  app = express();
app.use("/api", api.api);
app.use(express.static(path.join(root, "dist")));
app.use(errorHandler);
const project = api.store.create("一公里区域端到端验证"),
  original = project.schemes[0];
original.shapes = [
  shape({
    kind: "boundary",
    points: [
      { x: 0, y: 0 },
      { x: 1000000, y: 0 },
      { x: 1000000, y: 1000000 },
      { x: 0, y: 1000000 },
    ],
  }),
];
api.store.write(project);
const server = app.listen(0, "127.0.0.1");
let browser;
const startedAt = Date.now(),
  summaries = [],
  previews = [],
  errors = [];
try {
  browser = await chromium.launch({
    executablePath:
      process.env.CHROME_PATH ||
      "C:/Program Files/Google/Chrome/Application/chrome.exe",
    headless: true,
  });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  page.setDefaultTimeout(120000);
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    const url = new URL(response.url());
    if (/\/api\/jobs\/[^/]+$/.test(url.pathname))
      summaries.push(Number(response.headers()["content-length"] ?? 0));
    if (url.pathname.endsWith("/preview"))
      previews.push(Number(response.headers()["content-length"] ?? 0));
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  await page.goto(`${base}/?project=${project.id}&scheme=${original.id}`);
  await page.getByRole("button", { name: "全局寻路", exact: true }).click();
  await page.getByRole("dialog", { name: "寻路设置" }).getByRole("button", { name: "开始寻路", exact: true }).click();
  const card = page.locator(".canvas-area > .canvas-job-card");
  await expect(
    card.getByRole("img", { name: "路网骨架预览", exact: true }),
  ).toBeVisible({ timeout: 30000 });
  await expect(card).toContainText("计算完成 · 待应用", { timeout: 120000 });
  await expect(
    card.getByRole("img", { name: "计算方案布局图预览", exact: true }),
  ).toBeVisible({ timeout: 120000 });
  const completedMs = Date.now() - startedAt;
  await expect(card.getByRole("checkbox")).toHaveCount(5);
  const job = [...api.jobs.jobs.values()].at(-1);
  assert.equal(job.status, "completed", job.message);
  assert.ok(job.metrics.physicalCount >= 40000);
  assert.ok(
    Math.max(...summaries) < 200000,
    "poll responses must never contain bulk layout geometry",
  );
  const storedFile = path.join(dataRoot, "jobs", `${job.id}.json`);
  const stored = readJson(storedFile);
  assert.equal(stored.resultFormat, "shared-shapes-v1");
  const fileBytes = fs.statSync(storedFile).size;
  console.log(
    JSON.stringify({
      stage: "completed",
      completedMs,
      fileBytes,
      maxSummaryBytes: Math.max(...summaries),
      previews,
    }),
  );
  assert.ok(fileBytes < 150 * 1024 * 1024);
  await card.getByRole("button", { name: /^方案 2/ }).click();
  await expect(card.locator(".layout-choice-metrics")).toContainText("方案 2");
  await expect(
    card.getByRole("img", { name: "计算方案布局图预览", exact: true }),
  ).toBeVisible();
  await card.getByRole("checkbox", { name: "勾选方案2", exact: true }).check();
  await card
    .getByRole("checkbox", { name: "勾选方案1", exact: true })
    .uncheck();
  const appliedResponse = page.waitForResponse((response) =>
    response.url().endsWith(`/jobs/${job.id}/apply`),
  );
  await card.getByRole("button", { name: "应用计算结果", exact: true }).click();
  assert.equal((await appliedResponse).status(), 200);
  await expect(card).toHaveCount(0, { timeout: 120000 });
  const appliedArchive = readJson(storedFile);
  assert.equal(appliedArchive.result, null);
  assert.equal(appliedArchive.geometryRetention, "saved-scheme-reference");
  assert.ok(fs.statSync(storedFile).size < fileBytes / 10);
  assert.equal(
    api.store
      .scheme(project.id, original.id)
      .shapes.filter((x) => x.kind === "parking").length,
    job.alternatives[1].count,
  );
  assert.equal((await page.request.get(`${base}/api/health`)).status(), 200);
  assert.deepEqual(errors, []);
  console.log(
    JSON.stringify(
      {
        completedMs,
        appliedMs: Date.now() - startedAt,
        count: job.metrics.physicalCount,
        fileBytes,
        maxSummaryBytes: Math.max(...summaries),
        previewBytes: previews,
        serviceAlive: true,
      },
      null,
      2,
    ),
  );
} finally {
  await browser?.close();
  await api.jobs.close();
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
  fs.rmSync(dataRoot, { recursive: true, force: true });
}
