import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";
import express from "express";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createApi, errorHandler } from "../server/api.js";
import { shape } from "../server/model.js";

const root = path.resolve(import.meta.dirname, "..");
const dataRoot = fs.mkdtempSync(path.join(os.tmpdir(), "parking-grips-"));
const app = express(), api = createApi({ root, dataRoot });
app.use("/api", api.api);
app.use(express.static(path.join(root, "dist")));
app.use(errorHandler);
const project = api.store.create("停车位角点验证"), sid = project.schemes[0].id;
const parking = shape({ kind: "parking", points: [
  { x: 0, y: 0 }, { x: 2500, y: 0 }, { x: 2500, y: 6000 }, { x: 0, y: 6000 },
] });
project.schemes[0].shapes = [parking];
api.store.write(project);
const server = app.listen(0, "127.0.0.1");
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
  const page = await browser.newPage({ viewport: { width: 1600, height: 1100 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/?project=${project.id}&scheme=${sid}`);
  const canvas = page.locator("canvas[data-cad-view]");
  await canvas.waitFor();
  await expect.poll(async () => JSON.parse(await canvas.getAttribute("data-cad-view")).s).not.toBe(0.0075);
  const world = async (x, y) => {
    const box = await canvas.boundingBox(), view = JSON.parse(await canvas.getAttribute("data-cad-view"));
    return { x: box.x + view.x + x * view.s, y: box.y + view.y - y * view.s };
  };
  const drag = async (x, y, dx, dy) => {
    const from = await world(x, y), to = await world(x + dx, y + dy);
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: 8 });
    await page.mouse.up();
  };
  const undo = page.getByRole("button", { name: "撤销 Ctrl+Z", exact: true });
  // Corner drags select without moving or reshaping, before and after selection.
  await drag(0, 0, 700, 700);
  await expect(undo).toBeDisabled();
  await drag(2500, 6000, 700, 700);
  await expect(undo).toBeDisabled();
  const ui = page.getByLabel("CAD 编辑工具", { exact: true });
  await ui.getByRole("button", { name: "夹点", exact: true }).click();
  await drag(2500, 0, 700, 700);
  await expect(undo).toBeDisabled();
  await ui.getByRole("button", { name: "倒角", exact: true }).click();
  const corner = await world(0, 0);
  await page.mouse.click(corner.x, corner.y);
  await expect(ui.getByRole("alert")).toContainText("停车位角点仅用于选中");
  await expect(undo).toBeDisabled();
  // Dragging the body still translates the entire parking rectangle.
  await ui.getByRole("button", { name: "选择", exact: true }).click();
  await drag(1250, 3000, 1000, 1000);
  await expect(undo).toBeEnabled();
  await page.keyboard.press("Control+s");
  await expect.poll(() => api.store.scheme(project.id, sid).revision).toBe(1);
  const moved = api.store.scheme(project.id, sid).shapes[0];
  assert.equal(moved.points.length, 4);
  const delta = { x: moved.points[0].x, y: moved.points[0].y };
  for (let index = 0; index < 4; index++) {
    assert.ok(Math.abs(moved.points[index].x - parking.points[index].x - delta.x) < 0.01);
    assert.ok(Math.abs(moved.points[index].y - parking.points[index].y - delta.y) < 0.01);
  }
  assert.deepEqual(errors, []);
  console.log("Parking corners select without editing, vertex/chamfer protection and whole-object movement passed.");
} finally {
  await browser?.close();
  await api.jobs.close();
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
  fs.rmSync(dataRoot, { recursive: true, force: true });
}
