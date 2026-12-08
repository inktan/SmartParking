import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";
import express from "express";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createApi, errorHandler } from "../server/api.js";
import { shape } from "../server/model.js";

const root = path.resolve(import.meta.dirname, "..");
const dataRoot = fs.mkdtempSync(
  path.join(os.tmpdir(), "parking-local-routes-"),
);
const app = express(),
  api = createApi({ root, dataRoot });
app.use("/api", api.api);
app.use(express.static(path.join(root, "dist")));
app.use(errorHandler);
const project = api.store.create("局部寻路测试"),
  scheme = project.schemes[0];
const rect = (kind, x, y, w, h) =>
  shape({
    kind,
    points: [
      { x, y },
      { x: x + w, y },
      { x: x + w, y: y + h },
      { x, y: y + h },
    ],
  });
const region = rect("region", 5000, 5000, 40000, 30000);
const unrelated = rect("parking", 80000, 5000, 2500, 6000);
scheme.shapes = [region, unrelated];
api.store.write(project);
const original = structuredClone(scheme.shapes);
const server = app.listen(0, "127.0.0.1");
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
  page.setDefaultTimeout(30000);
  const errors = [],
    requests = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => {
    if (
      request.method() === "POST" &&
      new URL(request.url()).pathname.endsWith("/jobs")
    )
      requests.push(request.postDataJSON());
  });
  await page.goto(
    `http://127.0.0.1:${server.address().port}/?project=${project.id}&scheme=${scheme.id}`,
  );
  const canvas = page.locator(".drawing-canvas > canvas");
  await canvas.waitFor({ state: "visible" });
  await page.waitForFunction(
    () =>
      JSON.parse(
        document.querySelector(".drawing-canvas > canvas").dataset.cadView,
      ).s !== 0.0075,
  );
  const clickWorld = async (x, y) => {
    const view = JSON.parse(await canvas.getAttribute("data-cad-view"));
    await canvas.click({
      position: { x: view.x + x * view.s, y: view.y - y * view.s },
    });
  };
  const local = page
    .locator("#ribbon-panel")
    .getByRole("button", { name: "局部寻路", exact: true });
  assert.equal(
    await local.evaluate((button) => button.previousElementSibling.textContent),
    "全局寻路",
  );
  const card = page.locator(".canvas-job-card");
  const complete = async (discard = true) => {
    await page.getByRole("dialog", { name: "寻路设置" })
      .getByRole("button", { name: "开始寻路", exact: true }).click();
    await expect(
      card.getByRole("img", { name: "计算方案布局图预览" }),
    ).toBeVisible({ timeout: 30000 });
    assert.equal(requests.at(-1).operation, "local-routes");
    assert.equal(requests.at(-1).targetId, region.id);
    assert.equal(requests.at(-1).preserveRoads, true);
    assert.equal(requests.at(-1).perimeterRoadOffset, 0);
    const job = [...api.jobs.jobs.values()].at(-1);
    assert.equal(job.scopeMetrics.area, 1200);
    assert.equal(
      job.result.shapes.some((object) => object.kind === "boundary"),
      false,
    );
    assert.deepEqual(api.store.scheme(project.id, scheme.id).shapes, original);
    if (discard)
      await card
        .getByRole("button", { name: "丢弃结果，保留当前方案" })
        .click();
    return job;
  };
  // Select the region first, then calculate.
  await clickWorld(25000, 20000);
  await local.click();
  await complete();
  // Clear selection, start the command first, and ignore clicks outside the region.
  await clickWorld(47000, 35000);
  await local.click();
  await expect(page.locator(".drawing-canvas")).toHaveClass(
    /tool-local-route-select/,
  );
  const count = requests.length;
  await clickWorld(47000, 35000);
  assert.equal(requests.length, count);
  await clickWorld(25000, 20000);
  await complete();
  // Escape cancels selection without starting another job.
  await clickWorld(47000, 35000);
  await local.click();
  await page.keyboard.press("Escape");
  await expect(page.locator(".drawing-canvas")).toHaveClass(/tool-select/);
  assert.equal(requests.length, 2);
  // Applying local results must use the temporary region even with no garage boundary.
  await clickWorld(25000, 20000);
  await local.click();
  const completed = await complete(false);
  assert.equal(completed.targetId, region.id);
  await card.getByRole("button", { name: "应用计算结果", exact: true }).click();
  await expect(card).toHaveCount(0);
  const applied = api.store.scheme(project.id, scheme.id);
  assert.equal(
    applied.shapes.some((object) => object.kind === "boundary"),
    false,
  );
  assert.ok(
    applied.shapes.some(
      (object) => object.kind === "parking" && object.generated,
    ),
  );
  assert.deepEqual(
    applied.shapes.find((object) => object.id === unrelated.id),
    unrelated,
  );
  assert.deepEqual(
    applied.shapes.find((object) => object.id === region.id),
    region,
  );
  await page.reload();
  await canvas.waitFor({ state: "visible" });
  await expect(page.locator(".error-toast")).toHaveCount(0);
  assert.deepEqual(errors, []);
  console.log(
    "Local routing supports region selection, preview, discard, cancellation, applying without a garage boundary, scope preservation and reload.",
  );
} finally {
  await browser?.close();
  await api.jobs.close();
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
  fs.rmSync(dataRoot, { recursive: true, force: true });
}
