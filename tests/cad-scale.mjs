import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";
import express from "express";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createApi, errorHandler } from "../server/api.js";
import { shape } from "../server/model.js";
import * as G from "../server/geometry.js";

const root = path.resolve(import.meta.dirname, ".."),
  dataRoot = fs.mkdtempSync(path.join(os.tmpdir(), "parking-scale-"));
const context = createApi({ root, dataRoot }),
  app = express();
app.use("/api", context.api);
app.use(express.static(path.join(root, "dist")));
app.use(errorHandler);
const project = context.store.create("缩放验证"),
  sid = project.schemes[0].id;
const originals = [
  shape({ kind: "boundary", points: G.rect(0, 0, 10000, 10000) }),
  shape({ kind: "tower", points: G.rect(2500, 2000, 1000, 2000) }),
];
project.schemes[0].shapes = structuredClone(originals);
context.store.write(project);
const current = () => context.store.scheme(project.id, sid);
const params = structuredClone(current().parameters);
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
    viewport: { width: 1600, height: 1100 },
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(
    `http://127.0.0.1:${server.address().port}/?project=${project.id}&scheme=${sid}`,
  );
  const canvas = page.locator("canvas[data-cad-view]");
  await canvas.waitFor();
  await page.getByRole("button", { name: "绘图工具", exact: true }).click();
  const ui = page.getByLabel("CAD 编辑工具", { exact: true });
  const world = async (x, y) => {
    const box = await canvas.boundingBox(),
      v = JSON.parse(await canvas.getAttribute("data-cad-view"));
    return { x: box.x + v.x + x * v.s, y: box.y + v.y - y * v.s };
  };
  const save = async () => {
    await page.evaluate(() => document.activeElement?.blur());
    const response = page.waitForResponse(
      (r) =>
        r.url().endsWith(`/schemes/${sid}`) && r.request().method() === "PUT",
    );
    await page.keyboard.press("Control+s");
    await (await response).finished();
    await page.evaluate(
      () =>
        new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(r)),
        ),
    );
  };
  const a = await world(-5500, 5500),
    b = await world(5500, -5500);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(b.x, b.y, { steps: 8 });
  await page.mouse.up();
  await ui.getByRole("button", { name: "缩放", exact: true }).click();
  await expect(ui.getByRole("status")).toContainText("第 1 步");
  const factor = ui.getByRole("spinbutton", { name: "缩放系数", exact: true });
  await expect(factor).toHaveCount(0);
  await expect(
    ui.getByRole("spinbutton", { name: "精确坐标 X", exact: true }),
  ).toHaveCount(0);
  const firstBase = await world(1000, 2000);
  await page.mouse.click(firstBase.x, firstBase.y);
  await expect(ui.getByRole("status")).toContainText("第 2 步");
  await expect(factor).toBeFocused();
  await expect(
    ui.getByRole("button", { name: "应用缩放", exact: true }),
  ).toHaveCount(0);
  await page.keyboard.type("2");
  await page.keyboard.press("Enter");
  await save();
  for (const original of originals) {
    const result = current().shapes.find((x) => x.id === original.id);
    const expected = original.points.map((p) => ({
      x: 1000 + (p.x - 1000) * 2,
      y: 2000 + (p.y - 2000) * 2,
    }));
    for (let i = 0; i < expected.length; i++)
      assert.ok(
        Math.hypot(
          result.points[i].x - expected[i].x,
          result.points[i].y - expected[i].y,
        ) < 0.01,
      );
  }
  assert.deepEqual(current().parameters, params);
  await page.keyboard.press("Control+z");
  await save();
  for (const original of originals)
    assert.deepEqual(
      current().shapes.find((x) => x.id === original.id).points,
      original.points,
    );
  await page.keyboard.press("Control+y");
  await save();
  const enlarged = structuredClone(current().shapes);
  await ui.getByRole("button", { name: "缩放", exact: true }).click();
  const base = await world(1000, 2000);
  await page.mouse.click(base.x, base.y);
  await expect(factor).toBeFocused();
  await page.keyboard.type("0");
  await page.keyboard.press("Enter");
  await expect(ui.locator(".cad-error")).toContainText("缩放系数必须");
  assert.deepEqual(current().shapes, enlarged);
  await ui
    .getByRole("spinbutton", { name: "缩放系数", exact: true })
    .fill("0.5");
  await page.keyboard.press("Enter");
  await save();
  for (const original of originals) {
    const points = current().shapes.find((x) => x.id === original.id).points;
    for (let index = 0; index < points.length; index++)
      assert.ok(
        Math.hypot(
          points[index].x - original.points[index].x,
          points[index].y - original.points[index].y,
        ) < 0.01,
      );
  }
  const beforeCancel = structuredClone(current().shapes);
  await ui.getByRole("button", { name: "缩放", exact: true }).click();
  const cancelBase = await world(1000, 2000);
  await page.mouse.click(cancelBase.x, cancelBase.y);
  await expect(factor).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(factor).toHaveCount(0);
  assert.deepEqual(current().shapes, beforeCancel);
  await page.reload();
  await canvas.waitFor();
  assert.deepEqual(current().parameters, params);
  assert.deepEqual(errors, []);
  console.log(
    "Two-step scale, autofocus and Enter, Escape cancellation, invalid factors, undo/redo, save and reload passed.",
  );
} finally {
  await browser?.close();
  await context.jobs.close();
  server.closeAllConnections();
  await new Promise((r) => server.close(r));
  fs.rmSync(dataRoot, { recursive: true, force: true });
}
