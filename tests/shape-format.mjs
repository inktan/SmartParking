import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";
import express from "express";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createApi, errorHandler } from "../server/api.js";
import { shape } from "../server/model.js";

const root = path.resolve(import.meta.dirname, "..");
const dataRoot = fs.mkdtempSync(path.join(os.tmpdir(), "parking-format-"));
const app = express(),
  api = createApi({ root, dataRoot });
app.use("/api", api.api);
app.use(express.static(path.join(root, "dist")));
app.use(errorHandler);
const boundary = shape({
  kind: "boundary",
  points: [
    { x: 0, y: 0 },
    { x: 10000, y: 0 },
    { x: 10000, y: 10000 },
    { x: 0, y: 10000 },
  ],
  holes: [
    [
      { x: 4000, y: 4000 },
      { x: 6000, y: 4000 },
      { x: 6000, y: 6000 },
      { x: 4000, y: 6000 },
    ],
  ],
});
const project = api.store.create("形状格式验证"),
  sid = project.schemes[0].id;
project.schemes[0].shapes = [boundary];
api.store.write(project);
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
    viewport: { width: 1600, height: 1100 },
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.stack));
  // Geometry warnings must not replace the object's configured line appearance.
  await page.route("**/metrics", async (route) => {
    const response = await route.fetch();
    const result = await response.json();
    await route.fulfill({ json: { ...result,
      issues: [{ code: "STYLE_WARNING_TEST", message: "Style warning fixture", shapeIds: [boundary.id] }],
    } });
  });
  const url = `http://127.0.0.1:${server.address().port}/?project=${project.id}&scheme=${sid}`;
  await page.goto(url);
  const canvas = page.locator("canvas[data-cad-view]");
  await canvas.waitFor();
  const select = async () => {
    const box = await canvas.boundingBox(),
      view = JSON.parse(await canvas.getAttribute("data-cad-view"));
    await canvas.click({ position: { x: view.x, y: view.y - 5000 * view.s } });
  };
  await expect
    .poll(async () => JSON.parse(await canvas.getAttribute("data-cad-view")).s)
    .not.toBe(0.0075);
  await select();
  await page
    .locator(".toolbar-actions")
    .getByRole("button", { name: "对象属性", exact: true })
    .click();
  const panel = page.locator(".shape-format-panel");
  await panel.waitFor({ state: "visible" });
  await panel.getByLabel("线型比例", { exact: true }).fill("3");
  const save = async () => {
    const revision = api.store.scheme(project.id, sid).revision;
    await page.evaluate(() => document.activeElement?.blur());
    await page.keyboard.press("Control+s");
    await expect
      .poll(() => api.store.scheme(project.id, sid).revision)
      .toBe(revision + 1);
    return api.store.scheme(project.id, sid).shapes[0];
  };
  const setColor = (label, value) =>
    panel.getByLabel(label, { exact: true }).fill(value);
  await panel.getByLabel("线条样式", { exact: true }).selectOption("dash");
  await setColor("线条颜色", "#ff0000");
  await panel.getByLabel("线宽（pt）", { exact: true }).fill("2");
  await panel.getByLabel("填充样式", { exact: true }).selectOption("solid");
  await setColor("填充颜色", "#00ff00");
  let saved = await save();
  assert.equal(saved.appearance.line, "dash");
  assert.equal(saved.appearance.lineWidth, 2);
  assert.equal(saved.appearance.fillColor, "#00ff00");
  const pixel = async (x, y) =>
    canvas.evaluate(
      (canvas, point) => {
        const view = JSON.parse(canvas.dataset.cadView),
          ratio = canvas.width / canvas.getBoundingClientRect().width;
        return Array.from(
          canvas
            .getContext("2d")
            .getImageData(
              Math.round((view.x + point.x * view.s) * ratio),
              Math.round((view.y - point.y * view.s) * ratio),
              1,
              1,
            ).data,
        );
      },
      { x, y },
    );
  assert.deepEqual(await pixel(2000, 2000), [0, 255, 0, 255]);
  assert.deepEqual(await pixel(5000, 5000), [255, 255, 255, 255]);
  const selectedStrokePixels = await Promise.all(
    Array.from({ length: 30 }, (_, index) => pixel(0, 1000 + index * 100)),
  );
  assert.ok(selectedStrokePixels.some(([r, g, b]) => r > 150 && g < 120 && b < 120),
    "selected objects retain the configured red dashed stroke between control points");
  assert.equal(selectedStrokePixels.some(([r, g, b]) => r < 130 && g > 140 && b > 180), false,
    "selection does not overlay a blue stroke");
  const view = JSON.parse(await canvas.getAttribute("data-cad-view"));
  await canvas.click({ position: { x: view.x + 5000 * view.s, y: view.y - 5000 * view.s } });
  await expect(panel).toHaveCount(0);
  const unselectedStrokePixels = await Promise.all(
    Array.from({ length: 30 }, (_, index) => pixel(0, 1000 + index * 100)),
  );
  assert.ok(unselectedStrokePixels.every((pixel, index) =>
    pixel.every((channel, channelIndex) => Math.abs(channel - selectedStrokePixels[index][channelIndex]) <= 2)),
    "warning-marked objects keep the same line appearance when selection changes (allowing raster rounding)");
  await select();
  await panel.waitFor({ state: "visible" });
  await panel.getByLabel("填充样式", { exact: true }).selectOption("gradient");
  await setColor("渐变结束颜色", "#0000ff");
  await panel.getByLabel("填充透明度", { exact: true }).fill("50");
  saved = await save();
  assert.equal(saved.appearance.lineScale, 3);
  await page.locator(".file-menu").click();
  await page.locator(".file-dropdown .file-export-options summary").click();
  const downloaded = page.waitForEvent("download");
  await page
    .locator(".file-dropdown")
    .getByRole("button", { name: "导出矢量 SVG", exact: true })
    .click();
  const file = await downloaded;
  const svg = fs.readFileSync(await file.path(), "utf8");
  assert.match(svg, /linearGradient/);
  assert.match(svg, /stroke="#ff0000"/);
  assert.match(svg, /fill-opacity="0.5"/);
  await page.locator(".app-titlebar").click();
  await panel.getByLabel("填充样式", { exact: true }).selectOption("hatch");
  await save();
  await page.reload();
  await canvas.waitFor();
  await select();
  if (!(await panel.isVisible()))
    await page
      .locator(".toolbar-actions")
      .getByRole("button", { name: "对象属性", exact: true })
      .click();
  await expect(panel.getByLabel("填充样式", { exact: true })).toHaveValue(
    "hatch",
  );
  await panel
    .getByRole("button", { name: "恢复默认样式", exact: true })
    .click();
  assert.equal((await save()).appearance, null);
  await page.keyboard.press("Control+z");
  saved = await save();
  assert.equal(saved.appearance.fillType, "hatch");
  await page
    .locator(".selection-actions")
    .getByRole("button", { name: "锁定 / 解锁", exact: true })
    .click();
  await expect(panel.getByLabel("线条样式", { exact: true })).toBeDisabled();
  await page.locator("#theme-toggle").click();
  await expect(panel).toBeVisible();
  assert.deepEqual(errors, []);
  console.log(
    "Shape formatting, canvas fill/holes, SVG export, save/reload, reset/undo, lock and dark theme passed.",
  );
} finally {
  await browser?.close();
  await api.jobs.close();
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
  // The test owns this fresh temporary directory.
  fs.rmSync(dataRoot, { recursive: true, force: true });
}
