import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";
import express from "express";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createApi, errorHandler } from "../server/api.js";
import { shape } from "../server/model.js";

const root = path.resolve(import.meta.dirname, "..");
const dataRoot = fs.mkdtempSync(path.join(os.tmpdir(), "parking-layout-preview-"));
const app = express(), api = createApi({ root, dataRoot });
app.use("/api", api.api);
app.use(express.static(path.join(root, "dist")));
app.use(errorHandler);
const project = api.store.create("布局预览测试");
const scheme = project.schemes[0];
scheme.shapes = [shape({
  kind: "boundary", layer: "地库边界",
  points: [{ x: 0, y: 0 }, { x: 60000, y: 0 }, { x: 60000, y: 40000 }, { x: 0, y: 40000 }],
})];
api.store.write(project);
const originalShapes = structuredClone(scheme.shapes);
const server = app.listen(0, "127.0.0.1");
let browser;
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    headless: true,
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  page.setDefaultTimeout(30000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/?project=${project.id}&scheme=${scheme.id}`);
  await page.locator("canvas").first().waitFor({ state: "visible" });
  const card = page.locator(".canvas-area > .canvas-job-card");
  const preview = card.getByRole("img", { name: "计算方案布局图预览" });
  const run = async () => {
    await page.getByRole("button", { name: "全局寻路", exact: true }).click();
    await page.getByRole("dialog", { name: "寻路设置" }).getByRole("button", { name: "开始寻路", exact: true }).click();
    await expect(preview).toBeVisible({ timeout: 30000 });
    await expect(card.locator(".candidate-row")).toHaveCount(0);
    assert.deepEqual(api.store.scheme(project.id, scheme.id).shapes, originalShapes);
  };
  await run();
  await expect(card.locator(".calculation-monitor")).toContainText("开发监控");
  await expect(card.locator(".calculation-monitor")).toContainText("逐位试排");
  await expect(card.locator(".calculation-monitor")).not.toHaveAttribute("open", "");
  await card.locator(".calculation-monitor > summary").click();
  const downloadEvent = page.waitForEvent("download");
  await card.getByRole("button", { name: "下载监控报告" }).click();
  const download = await downloadEvent;
  const report = JSON.parse(fs.readFileSync(await download.path(), "utf8"));
  assert.equal(report.status, "completed");
  assert.equal(report.counters.candidatesCompleted, 6);
  assert.ok(report.timings.some(row => row.name === "逐位试排"));
  await card.locator(".calculation-monitor > summary").click();
  await page.setViewportSize({ width: 1530, height: 915 });
  const boxLayout = await card.evaluate(element => ({
    width: element.getBoundingClientRect().width,
    top: element.getBoundingClientRect().top,
    bottom: element.getBoundingClientRect().bottom,
    scrollHeight: element.scrollHeight,
    clientHeight: element.clientHeight,
    overflow: getComputedStyle(element).overflowY,
  }));
  assert.ok(Math.abs(boxLayout.width - 682.5) < 1, "Result panel width should be 65% of its previous 1050px width");
  assert.ok(boxLayout.top >= 150 && boxLayout.top <= 190, "Result panel should keep its requested vertical offset");
  assert.ok(boxLayout.bottom < 915, "Both action buttons must fit in the viewport");
  assert.ok(boxLayout.scrollHeight <= boxLayout.clientHeight + 1);
  assert.equal(boxLayout.overflow, "visible");
  await expect(card.getByRole("checkbox")).toHaveCount(5);
  await expect(card.getByRole("checkbox", { name: "勾选方案1", exact: true })).toBeChecked();
  await card.getByRole("button", { name: /^方案 2/ }).click();
  await expect(card.locator(".layout-choice-metrics")).toContainText("方案 2");
  await expect(card.getByRole("checkbox", { name: "勾选方案2", exact: true })).not.toBeChecked();
  await expect(page.locator("#canvas-inspector")).toHaveCount(0);
  const before = await preview.evaluate(canvas => canvas.toDataURL());
  const ink = await preview.evaluate(canvas => {
    const { data } = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
    let count = 0;
    for (let i = 0; i < data.length; i += 4) if (Math.min(data[i], data[i + 1], data[i + 2]) < 140) count++;
    return count;
  });
  assert.ok(ink > 1000, "The computed geometry must actually be painted");
  await card.getByRole("button", { name: "放大布局预览" }).click();
  await expect.poll(() => preview.evaluate(canvas => canvas.toDataURL())).not.toBe(before);
  await card.getByRole("button", { name: "适合窗口" }).click();
  await expect.poll(() => preview.evaluate(canvas => {
    const context = canvas.getContext("2d");
    // Fitting must leave room around the complete drawing after zooming in.
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        if (x > 5 && x < canvas.width - 6 && y > 5 && y < canvas.height - 6) continue;
        const i = (y * canvas.width + x) * 4;
        if (Math.min(data[i], data[i + 1], data[i + 2]) < 140) return false;
      }
    }
    return true;
  })).toBe(true);
  await card.getByRole("button", { name: "丢弃结果，保留当前方案" }).click();
  await expect(card).toHaveCount(0);
  assert.deepEqual(api.store.scheme(project.id, scheme.id).shapes, originalShapes);
  await run();
  const completed = [...api.jobs.jobs.values()].filter(job => job.status === "completed").at(-1);
  assert.ok(completed.result.shapes.some(shape => shape.kind === "parking"));
  const expected = structuredClone(completed.result.shapes);
  await card.getByRole("checkbox", { name: "勾选方案2", exact: true }).check();
  await card.getByRole("checkbox", { name: "勾选方案3", exact: true }).check();
  if (process.env.LAYOUT_PREVIEW_SCREENSHOT)
    await card.screenshot({ path: process.env.LAYOUT_PREVIEW_SCREENSHOT });
  await card.getByRole("button", { name: "应用计算结果" }).click();
  await expect(card).toHaveCount(0);
  const applied = api.store.scheme(project.id, scheme.id);
  const originalIds = new Set(expected.map(shape => shape.id));
  assert.deepEqual(applied.shapes.filter(shape => originalIds.has(shape.id)), expected);
  const copies = applied.shapes.filter(shape => !originalIds.has(shape.id));
  assert.equal(copies.filter(shape => shape.kind === "boundary").length, 2);
  const bottom = Math.min(...expected.flatMap(shape => shape.points.map(p => p.y)));
  assert.ok(copies.every(shape => shape.points.every(p => p.y < bottom)));
  assert.deepEqual(errors, []);
  console.log("Computed layout is visible, zoom works, discard preserves original, and apply saves the previewed geometry.");
} finally {
  await browser?.close();
  await api.jobs.close();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
  fs.rmSync(dataRoot, { recursive: true, force: true });
}
