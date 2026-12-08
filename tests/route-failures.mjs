import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";
import express from "express";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createApi, errorHandler } from "../server/api.js";
import { shape } from "../server/model.js";
import * as G from "../server/geometry.js";

const root = path.resolve(import.meta.dirname, "..");
const dataRoot = fs.mkdtempSync(
  path.join(os.tmpdir(), "parking-route-failure-"),
);
const app = express(),
  api = createApi({ root, dataRoot });
app.use("/api", api.api);
app.use(express.static(path.join(root, "dist")));
app.use(errorHandler);
const project = api.store.create("寻路诊断测试"),
  scheme = project.schemes[0];
scheme.shapes = [
  shape({ kind: "boundary", points: G.rect(0, 0, 60000, 40000) }),
  shape({
    kind: "parking",
    locked: true,
    points: G.rect(0, -16000, 2500, 6000),
  }),
];
api.store.write(project);
const original = structuredClone(scheme.shapes);
const server = app.listen(0, "127.0.0.1");
await new Promise((resolve) => server.once("listening", resolve));
let browser;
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
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(
    `http://127.0.0.1:${server.address().port}/?project=${project.id}&scheme=${scheme.id}`,
  );
  await page.locator("canvas").first().waitFor({ state: "visible" });
  await page.getByRole("button", { name: "全局寻路", exact: true }).click();
  await page.getByRole("dialog", { name: "寻路设置" })
    .getByRole("button", { name: "开始寻路", exact: true }).click();
  const card = page.getByRole("region", { name: "计算任务", exact: true });
  await expect(card.getByText("计算失败", { exact: true })).toBeVisible({
    timeout: 30000,
  });
  await expect(card.getByText("已结束", { exact: true })).toBeVisible();
  await expect(card.getByRole("progressbar")).toHaveCount(0);
  await card.getByText("查看失败原因（6 个候选）", { exact: true }).click();
  await expect(card.locator(".route-failure-details li")).toHaveCount(6);
  const job = [...api.jobs.jobs.values()].at(-1);
  assert.equal(job.status, "failed");
  assert.equal(job.code, "NO_FEASIBLE_ROUTES");
  assert.equal(job.candidates.length, 6);
  assert.ok(
    job.candidates.every((candidate) => candidate.reason.includes("进出侧")),
  );
  assert.deepEqual(api.store.scheme(project.id, scheme.id).shapes, original);
  await expect(card.getByRole("button", { name: "应用计算结果" })).toHaveCount(
    0,
  );
  assert.deepEqual(errors, []);
  console.log(
    "Failed route jobs retain candidate reasons, show an ended failure state instead of a stalled progress bar, and preserve the saved scheme.",
  );
} finally {
  await browser?.close();
  await api.jobs.close();
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
  assert.equal(path.dirname(dataRoot), path.resolve(os.tmpdir()));
  assert.ok(path.basename(dataRoot).startsWith("parking-route-failure-"));
  fs.rmSync(dataRoot, { recursive: true, force: true });
}
