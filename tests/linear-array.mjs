import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";
import express from "express";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createApi, errorHandler } from "../server/api.js";
import { shape } from "../server/model.js";

const root = path.resolve(import.meta.dirname, "..");
const dataRoot = fs.mkdtempSync(path.join(os.tmpdir(), "parking-linear-array-"));
const app = express(), api = createApi({ root, dataRoot });
app.use("/api", api.api);
app.use(express.static(path.join(root, "dist")));
app.use(errorHandler);
const server = app.listen(0, "127.0.0.1");
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
  for (const scenario of ["accessible", "mechanical"]) {
    const project = api.store.create("停车位类型阵列验证"), sid = project.schemes[0].id;
    project.schemes[0].shapes = [shape({ kind: "cad-line", layer: "阵列基线", closed: false, points: [{ x: 0, y: 0 }, { x: 40000, y: 0 }] })];
    api.store.write(project);
    const context = await browser.newContext({ viewport: { width: 1600, height: 1100 } });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/?project=${project.id}&scheme=${sid}`);
    const canvas = page.locator("canvas[data-cad-view]");
    await canvas.waitFor();
    await page.locator(".layer-name").click();
    await page.locator(".app-ribbon").getByRole("button", { name: "直线阵列", exact: true }).click();
    const dialog = page.locator(".modal");
    const select = dialog.getByLabel("阵列停车位类型", { exact: true });
    const options = await select.locator("option").evaluateAll((items) => items.map((item) => ({ id: item.value, text: item.textContent })));
    assert.ok(options.length > 2);
    const chosen = options.find((option) => scenario === "accessible" ? /无障碍/.test(option.text) : /机械/.test(option.text));
    assert.ok(chosen, `available ${scenario} template`);
    await select.selectOption(chosen.id);
    if (scenario === "accessible") {
      await dialog.getByRole("button", { name: "沿选中线的首段排布", exact: true }).click();
    } else {
      await dialog.getByRole("button", { name: "在平面点取两点", exact: true }).click();
      await expect(dialog).toHaveCount(0);
      const box = await canvas.boundingBox(), view = JSON.parse(await canvas.getAttribute("data-cad-view"));
      for (const x of [0, 40000]) await page.mouse.click(box.x + view.x + x * view.s, box.y + view.y);
      await page.keyboard.press("Enter");
    }
    await expect(page.locator(".error-toast")).toHaveCount(0);
    await page.evaluate(() => document.activeElement?.blur());
    await page.keyboard.press("Control+s");
    await expect.poll(() => api.store.scheme(project.id, sid).revision).toBe(1);
    const cars = api.store.scheme(project.id, sid).shapes.filter((item) => item.kind === "parking");
    assert.ok(cars.length > 0);
    assert.ok(cars.every((car) => car.symbolId === chosen.id && car.parkingType === scenario));
    if (scenario === "mechanical") assert.ok(cars.every((car) => car.capacity > 1));
    assert.deepEqual(errors, []);
    console.log(`${scenario}: chosen type used for ${cars.length} parking instances`);
    await context.close();
  }
} finally {
  await browser?.close();
  await api.jobs.close();
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
  fs.rmSync(dataRoot, { recursive: true, force: true });
}
