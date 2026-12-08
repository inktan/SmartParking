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
  path.join(os.tmpdir(), "parking-batch-properties-"),
);
const api = createApi({ root, dataRoot }),
  app = express();
app.use("/api", api.api);
app.use(express.static(path.join(root, "dist")));
app.use(errorHandler);
const areaA = shape({
  kind: "region",
  points: G.rect(20000, 50000, 8000, 8000),
  holes: [G.rect(22000, 52000, 1000, 1000)],
  label: "A",
  layer: "区域 A",
  sourceHandle: "source-A",
  appearance: {
    line: "dash",
    lineWidth: 1,
    lineColor: "#ff0000",
    fillType: "solid",
    fillColor: "#ffaa33",
    customStyle: "keep",
  },
});
const areaB = shape({
  kind: "region",
  points: G.rect(45000, 50000, 8000, 8000),
  label: "B",
  layer: "区域 B",
  appearance: {
    line: "dot",
    lineWidth: 3,
    lineColor: "#0000ff",
    fillType: "none",
    fillColor: "#33aaff",
  },
});
const locked = shape({
  kind: "region",
  points: G.rect(70000, 50000, 8000, 8000),
  locked: true,
  label: "锁定区域",
  appearance: { lineWidth: 5, lineColor: "#00ff00" },
});
const lineA = shape({
  kind: "cad-line",
  closed: false,
  points: [
    { x: 15000, y: 25000 },
    { x: 30000, y: 25000 },
  ],
  layer: "线 A",
  appearance: { line: "solid", lineColor: "#ff0000" },
});
const lineB = shape({
  kind: "cad-line",
  closed: false,
  points: [
    { x: 45000, y: 25000 },
    { x: 60000, y: 25000 },
  ],
  layer: "线 B",
  appearance: { line: "dash", lineColor: "#0000ff" },
});
const columns = [20000, 45000].map((x) =>
  shape({ kind: "column", points: G.rect(x, 70000, 3000, 3000) }),
);
const originals = [
  shape({ kind: "boundary", points: G.rect(50000, 40000, 100000, 80000) }),
  areaA,
  areaB,
  locked,
  lineA,
  lineB,
  ...columns,
];
const project = api.store.create("批量属性验证"),
  sid = project.schemes[0].id;
project.schemes[0].shapes = structuredClone(originals);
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
  page.on("pageerror", (error) => errors.push(error.message));
  const url = `http://127.0.0.1:${server.address().port}/?project=${project.id}&scheme=${sid}`;
  await page.goto(url);
  const canvas = page.locator("canvas[data-cad-view]");
  await canvas.waitFor();
  await page
    .locator(".toolbar-actions")
    .getByRole("button", { name: "对象属性", exact: true })
    .click();
  const click = async (x, y, shift = false) => {
    const view = JSON.parse(await canvas.getAttribute("data-cad-view"));
    await canvas.click({
      position: { x: view.x + x * view.s, y: view.y - y * view.s },
      modifiers: shift ? ["Shift"] : [],
    });
  };
  const select = async (positions) => {
    await click(85000, 10000);
    for (let i = 0; i < positions.length; i++)
      await click(...positions[i], i > 0);
    await expect(page.locator(".inspector .panel-heading")).toContainText(
      `已选 ${positions.length} 个对象`,
    );
  };
  const save = async () => {
    const revision = api.store.scheme(project.id, sid).revision;
    await page.evaluate(() => document.activeElement?.blur());
    await page.keyboard.press("Control+s");
    await expect
      .poll(() => api.store.scheme(project.id, sid).revision)
      .toBe(revision + 1);
    return new Map(
      api.store
        .scheme(project.id, sid)
        .shapes.map((object) => [object.id, object]),
    );
  };
  const panel = page.locator(".shape-format-panel"),
    properties = page.locator(".selection-properties");
  await select([
    [18000, 48000],
    [45000, 50000],
    [70000, 50000],
  ]);
  await expect(properties).toContainText("1 个已锁定");
  await expect(panel.getByLabel("线条样式", { exact: true })).toHaveValue(
    "__mixed__",
  );
  await expect(panel.getByLabel("线宽（pt）", { exact: true })).toHaveAttribute(
    "placeholder",
    "多个值",
  );
  await panel.getByLabel("线宽（pt）", { exact: true }).fill("2");
  let saved = await save();
  for (const original of [areaA, areaB])
    assert.deepEqual(saved.get(original.id), {
      ...original,
      appearance: { ...original.appearance, lineWidth: 2 },
    });
  assert.deepEqual(saved.get(locked.id), locked);
  await page.keyboard.press("Control+z");
  saved = await save();
  assert.equal(saved.get(areaA.id).appearance.lineWidth, 1);
  assert.equal(saved.get(areaB.id).appearance.lineWidth, 3);
  await page.keyboard.press("Control+Shift+z");
  saved = await save();
  assert.equal(saved.get(areaA.id).appearance.lineWidth, 2);
  assert.equal(saved.get(areaB.id).appearance.lineWidth, 2);
  await properties.getByLabel("图层", { exact: true }).fill("统一图层");
  saved = await save();
  assert.equal(saved.get(areaA.id).layer, "统一图层");
  assert.equal(saved.get(areaB.id).layer, "统一图层");
  assert.equal(saved.get(locked.id).layer, locked.layer);
  await select([
    [22000, 25000],
    [52000, 25000],
  ]);
  await expect(panel.getByLabel("填充样式", { exact: true })).toHaveCount(0);
  await properties.getByLabel("功能类型", { exact: true }).selectOption("road");
  await properties.getByLabel("车道宽度 mm", { exact: true }).fill("7000");
  await panel.getByLabel("线条样式", { exact: true }).selectOption("dashdot");
  saved = await save();
  for (const line of [lineA, lineB]) {
    assert.equal(saved.get(line.id).kind, "road");
    assert.equal(saved.get(line.id).width, 7000);
    assert.equal(saved.get(line.id).appearance.line, "dashdot");
    assert.equal(
      saved.get(line.id).appearance.lineColor,
      line.appearance.lineColor,
    );
  }
  await page
    .locator(".selection-actions")
    .getByRole("button", { name: "锁定 / 解锁", exact: true })
    .click();
  await expect(panel.getByLabel("线条样式", { exact: true })).toBeDisabled();
  await select([
    [18000, 48000],
    [22000, 25000],
  ]);
  await expect(panel).toHaveCount(0);
  await expect(page.locator(".inspector")).toContainText(
    "所选对象包含不同类型",
  );
  await select([
    [20000, 70000],
    [45000, 70000],
  ]);
  await panel.getByLabel("填充样式", { exact: true }).selectOption("solid");
  await panel.getByLabel("填充颜色", { exact: true }).fill("#112233");
  await panel.getByLabel("填充透明度", { exact: true }).fill("50");
  saved = await save();
  for (const column of columns) {
    assert.equal(saved.get(column.id).appearance.fillColor, "#112233");
    assert.equal(saved.get(column.id).appearance.fillOpacity, 0.5);
  }
  for (const original of originals) {
    assert.deepEqual(saved.get(original.id).points, original.points);
    assert.deepEqual(saved.get(original.id).holes, original.holes);
    assert.equal(saved.get(original.id).sourceHandle, original.sourceHandle);
  }
  await page.reload();
  await canvas.waitFor();
  await page
    .locator(".toolbar-actions")
    .getByRole("button", { name: "对象属性", exact: true })
    .click();
  await select([
    [20000, 70000],
    [45000, 70000],
  ]);
  await expect(panel.getByLabel("填充颜色", { exact: true })).toHaveValue(
    "#112233",
  );
  assert.deepEqual(errors, []);
  console.log(
    "Batch area/line/column properties, mixed values, untouched styles, locks, undo/redo, source geometry and save/reload passed.",
  );
} finally {
  await browser?.close();
  await api.jobs.close();
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
  fs.rmSync(dataRoot, { recursive: true, force: true });
}
