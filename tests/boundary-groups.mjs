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
  path.join(os.tmpdir(), "parking-groups-browser-"),
);
const app = express(),
  api = createApi({ root, dataRoot });
app.use("/api", api.api);
app.use(express.static(path.join(root, "dist")));
app.use(errorHandler);
const project = api.store.create("边界分组测试"),
  scheme = project.schemes[0];
const boundaries = [0, 90000, 180000].map((x) =>
  shape({
    kind: "boundary",
    layer: "地库边界",
    points: G.rect(x, 0, 60000, 40000),
  }),
);
scheme.shapes = boundaries;
api.store.write(project);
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
  page.setDefaultTimeout(30000);
  const errors = [];
  const requests = [];
  page.on("request", (request) => {
    if (request.method() === "POST" && new URL(request.url()).pathname.endsWith("/jobs"))
      requests.push(request.postDataJSON());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(
    `http://127.0.0.1:${server.address().port}/?project=${project.id}&scheme=${scheme.id}`,
  );
  const canvas = page.locator("canvas").first();
  await canvas.waitFor({ state: "visible" });
  await page.waitForFunction(
    () =>
      document.querySelector("canvas")?.dataset.cadView &&
      JSON.parse(document.querySelector("canvas").dataset.cadView).s !== 0.0075,
  );
  const saved = () => api.store.scheme(project.id, scheme.id);
  const save = async () => {
    const revision = saved().revision;
    const [response] = await Promise.all([
      page.waitForResponse(
        (response) =>
          response.request().method() === "PUT" &&
          response.url().includes("/api/projects/"),
      ),
      page.keyboard.press("Control+s"),
    ]);
    await response.finished();
    await expect.poll(() => saved().revision).toBeGreaterThan(revision);
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        ),
    );
  };
  const menu = page.getByRole("dialog", { name: "图元快捷操作" });
  const openBoundary = async (boundary) => {
    const view = JSON.parse(await canvas.getAttribute("data-cad-view"));
    const a = boundary.points[0],
      b = boundary.points[3];
    await canvas.click({
      button: "right",
      position: {
        x: view.x + ((a.x + b.x) / 2) * view.s,
        y: view.y - ((a.y + b.y) / 2) * view.s,
      },
    });
    await menu.waitFor({ state: "visible" });
  };
  const setGroup = async (boundary, group) => {
    await openBoundary(boundary);
    await menu
      .getByRole("combobox", { name: "地库边界组", exact: true })
      .selectOption(String(group));
    await save();
  };
  await openBoundary(boundaries[1]);
  await expect(
    menu.getByRole("combobox", { name: "地库边界组", exact: true }),
  ).toHaveValue("1");
  await menu
    .getByRole("combobox", { name: "地库边界组", exact: true })
    .selectOption("2");
  await save();
  assert.equal(saved().shapes[1].boundaryGroup, 2);
  await page.keyboard.press("Control+z");
  await save();
  assert.equal(saved().shapes[1].boundaryGroup, 1);
  await page.keyboard.press("Control+y");
  await save();
  assert.equal(saved().shapes[1].boundaryGroup, 2);
  await setGroup(boundaries[2], 2);

  const run = page.getByRole("button", { name: "全局寻路", exact: true });
  const dialog = page.getByRole("dialog", {
    name: "寻路设置",
    exact: true,
  });
  await run.click();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("radio", { name: "保留既有道路网", exact: true })).toBeChecked();
  await expect(
    dialog.getByRole("combobox", { name: "计算组" }).locator("option"),
  ).toHaveCount(2);
  await dialog.getByRole("button", { name: "取消", exact: true }).click();
  assert.equal(api.jobs.jobs.size, 0);
  await run.click();
  await dialog.getByRole("radio", { name: "重建计算范围内的道路网", exact: true }).check();
  await dialog.getByRole("spinbutton", { name: "沿边车道内缩距离" }).fill("10000");
  await dialog.getByRole("combobox", { name: "计算组" }).selectOption("2");
  await dialog.getByRole("button", { name: "开始寻路", exact: true }).click();
  await expect.poll(() => requests.length).toBe(1);
  assert.equal(requests[0].preserveRoads, false);
  assert.equal(requests[0].perimeterRoadOffset, 10000);
  const card = page.locator(".canvas-area > .canvas-job-card");
  await expect(
    card.getByRole("img", { name: "计算方案布局图预览" }),
  ).toBeVisible();
  const job = [...api.jobs.jobs.values()].at(-1);
  assert.equal(job.status, "completed", job.message);
  assert.equal(job.boundaryGroup, 2);
  assert.equal(
    job.previewScheme.shapes.filter((x) => x.kind === "boundary").length,
    2,
  );
  assert.ok(!saved().shapes.some((x) => x.kind === "parking"));
  await card.getByRole("button", { name: "应用计算结果", exact: true }).click();
  await expect
    .poll(() => saved().shapes.filter((x) => x.kind === "parking").length)
    .toBeGreaterThan(0);
  assert.deepEqual(
    saved().shapes.find((x) => x.id === boundaries[0].id),
    boundaries[0],
  );
  assert.ok(
    saved()
      .shapes.filter((x) => x.kind === "parking")
      .every((x) => !G.geometry(boundaries[0]).intersects(G.geometry(x))),
  );
  await setGroup(boundaries[2], 3);
  await run.click();
  await expect(
    dialog.getByRole("combobox", { name: "计算组" }).locator("option"),
  ).toHaveCount(3);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await page.reload();
  await canvas.waitFor({ state: "visible" });
  await openBoundary(boundaries[2]);
  await expect(
    menu.getByRole("combobox", { name: "地库边界组", exact: true }),
  ).toHaveValue("3");
  assert.deepEqual(errors, []);
  console.log(
    "Boundary groups: context menu, create/join, undo/redo, two/three-group picker, cancel, scoped preview/apply and reload passed.",
  );
} finally {
  await browser?.close();
  await api.jobs.close();
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
  assert.equal(path.dirname(dataRoot), path.resolve(os.tmpdir()));
  assert.ok(path.basename(dataRoot).startsWith("parking-groups-browser-"));
  fs.rmSync(dataRoot, { recursive: true, force: true });
}
