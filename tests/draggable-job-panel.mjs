import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";
import express from "express";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createApi, errorHandler } from "../server/api.js";
import { shape } from "../server/model.js";

const root = path.resolve(import.meta.dirname, "..");
const dataRoot = fs.mkdtempSync(path.join(os.tmpdir(), "parking-panel-drag-"));
const app = express(), api = createApi({ root, dataRoot });
app.use("/api", api.api);
app.use(express.static(path.join(root, "dist")));
app.use(errorHandler);
const project = api.store.create("结果面板拖动测试");
const points = [{ x: 0, y: 0 }, { x: 60000, y: 0 }, { x: 60000, y: 40000 }, { x: 0, y: 40000 }];
project.schemes[0].shapes = [shape({ kind: "boundary", points }), shape({ kind: "obstacle", points })];
api.store.write(project);
const server = app.listen(0, "127.0.0.1");
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/?project=${project.id}&scheme=${project.schemes[0].id}`);
  await page.locator("canvas").first().waitFor({ state: "visible" });
  const run = async () => {
    await page.locator("#ribbon-panel").getByRole("button", { name: "全局寻路", exact: true }).click();
    await page.getByRole("dialog", { name: "寻路设置" }).getByRole("button", { name: "开始寻路", exact: true }).click();
  };
  const card = page.locator(".canvas-job-card"), heading = card.locator(".canvas-job-heading");
  await run();
  await expect(heading).toContainText("计算失败");
  const before = await card.boundingBox();
  const drag = async (dx, dy) => {
    const box = await heading.boundingBox();
    await page.mouse.move(box.x + 40, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + 40 + dx, box.y + box.height / 2 + dy, { steps: 8 });
    await page.mouse.up();
  };
  await drag(80, -100);
  const after = await card.boundingBox();
  assert.ok(Math.abs(after.x - before.x - 80) < 1, JSON.stringify({ before, after, style: await card.getAttribute("style") }));
  assert.ok(Math.abs(after.y - before.y + 100) < 1);
  await page.mouse.move(30, 30);
  assert.deepEqual(await card.boundingBox(), after);
  await drag(-2000, -2000);
  const area = await card.evaluate(element => {
    const rect = getComputedStyle(element).position === "fixed" ? { left: 0, top: 0 } : element.parentElement.getBoundingClientRect();
    return { x: rect.left, y: rect.top };
  });
  const clamped = await card.boundingBox();
  assert.ok(Math.abs(clamped.x - area.x - 8) < 1);
  assert.ok(Math.abs(clamped.y - area.y - 8) < 1);
  await drag(700, 0);
  await page.setViewportSize({ width: 800, height: 800 });
  await expect.poll(async () => {
    return card.evaluate(element => {
      const box = element.getBoundingClientRect();
      const right = getComputedStyle(element).position === "fixed" ? document.documentElement.clientWidth : element.parentElement.getBoundingClientRect().right;
      return box.right <= right;
    });
  }).toBe(true);
  await card.getByRole("button", { name: "关闭提示", exact: true }).click();
  await expect(card).toHaveCount(0);
  await run();
  await expect(heading).toContainText("计算失败");
  assert.equal(await card.evaluate(element => element.style.left), "");
  assert.deepEqual(errors, []);
  console.log("Result header drag, release, canvas bounds, resize clamping, close button and new-job reset passed.");
} finally {
  await browser?.close();
  await api.jobs.close();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
  fs.rmSync(dataRoot, { recursive: true, force: true });
}
