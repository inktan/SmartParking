import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";
import express from "express";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createApi, errorHandler } from "../server/api.js";
import { shape } from "../server/model.js";

const root = path.resolve(import.meta.dirname, "..");
const dataRoot = fs.mkdtempSync(path.join(os.tmpdir(), "parking-cad-editor-"));
const app = express(),
  context = createApi({ root, dataRoot });
app.use("/api", context.api);
app.use(express.static(path.join(root, "dist")));
app.use(errorHandler);
const p = (x, y) => ({ x, y });
const rectangle = (x, y, w, h) => [
  p(x, y),
  p(x + w, y),
  p(x + w, y + h),
  p(x, y + h),
];
const boundary = shape({
  kind: "boundary",
  points: rectangle(0, 0, 60000, 40000),
});
const region = shape({
  kind: "region",
  points: rectangle(10000, 5000, 10000, 10000),
});
const targetLine = shape({
  kind: "cad-line",
  closed: false,
  points: [p(30000, 5000), p(45000, 5000)],
});
const cutter = shape({
  kind: "cad-line",
  closed: false,
  points: [p(40000, 0), p(40000, 20000)],
});
const extension = shape({
  kind: "cad-line",
  closed: false,
  points: [p(50000, 0), p(50000, 20000)],
});
const locked = shape({
  kind: "region",
  locked: true,
  points: rectangle(52000, 5000, 4000, 4000),
});
const project = context.store.create("CAD 画布验证"),
  sid = project.schemes[0].id;
project.schemes[0].shapes = [
  boundary,
  region,
  targetLine,
  cutter,
  extension,
  locked,
];
context.store.write(project);
const current = () => context.store.scheme(project.id, sid);
const byId = (id) => current().shapes.find((shape) => shape.id === id);
const near = (a, b) =>
  assert.ok(
    Math.hypot(a.x - b.x, a.y - b.y) < 0.01,
    `${JSON.stringify(a)} != ${JSON.stringify(b)}`,
  );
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
  await page.addInitScript(() => {
    window.__canvasText = [];
    const fillText = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (text, ...args) {
      window.__canvasText.push(String(text));
      return fillText.call(this, text, ...args);
    };
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(
    `http://127.0.0.1:${server.address().port}/?project=${project.id}&scheme=${sid}`,
  );
  const canvas = page.locator("canvas[data-cad-view]");
  await canvas.waitFor();
  const ui = page.getByLabel("CAD 编辑工具", { exact: true });
  const world = async (x, y) => {
    const box = await canvas.boundingBox(),
      view = JSON.parse(await canvas.getAttribute("data-cad-view"));
    return { x: box.x + view.x + x * view.s, y: box.y + view.y - y * view.s };
  };
  const click = async (x, y) => {
    const at = await world(x, y);
    await page.mouse.click(at.x, at.y);
  };
  const drag = async (a, b) => {
    const start = await world(a.x, a.y),
      end = await world(b.x, b.y);
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(end.x, end.y, { steps: 8 });
    await page.mouse.up();
  };
  const choose = async (name) => {
    const expand = ui.getByTitle("展开编辑工具");
    if (await expand.count()) await expand.click();
    await ui.getByRole("button", { name, exact: true }).click();
  };
  const point = async (x, y) => {
    await ui
      .getByRole("spinbutton", { name: "精确坐标 X", exact: true })
      .fill(String(x));
    await ui
      .getByRole("spinbutton", { name: "精确坐标 Y", exact: true })
      .fill(String(y));
    await ui.getByRole("button", { name: "输入点", exact: true }).click();
  };
  const number = async (name, value) =>
    ui.getByRole("spinbutton", { name, exact: true }).fill(String(value));
  const apply = async () =>
    ui.getByRole("button", { name: "按数值应用", exact: true }).click();
  const unloadProtected = () => page.evaluate(() => {
    const event = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(event);
    return event.defaultPrevented;
  });
  const save = async () => {
    const revision = current().revision;
    await page.evaluate(() => document.activeElement?.blur());
    await page.keyboard.press("Control+s");
    await expect.poll(() => current().revision).toBe(revision + 1);
    await expect(page.locator(".app-document")).not.toContainText("*");
    assert.equal(await unloadProtected(), false, "saved changes do not prompt on reload");
    assert.equal(await page.locator(".error-toast").count(), 0);
  };
  await expect
    .poll(async () => JSON.parse(await canvas.getAttribute("data-cad-view")).s)
    .not.toBe(0.0075);
  await page.keyboard.press("Delete");
  assert.equal(await unloadProtected(), false, "deleting an empty selection does not mark changes");
  await page.getByRole("button", { name: "绘图工具", exact: true }).click();
  const toolbar = ui.getByRole("toolbar", {
    name: "常用绘图与修改",
    exact: true,
  });
  await expect(
    toolbar.getByRole("group", { name: "绘图工具", exact: true }),
  ).toBeVisible();
  await expect(
    toolbar.getByRole("group", { name: "修改工具", exact: true }),
  ).toBeVisible();
  assert.equal(await toolbar.locator(".cad-tool-button svg").count(), 19);
  await toolbar.getByRole("button", { name: "直线", exact: true }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(
    toolbar.getByRole("button", { name: "多段线", exact: true }),
  ).toBeFocused();
  await choose("直线");
  const fixedPanel = ui.locator(".cad-command-panel");
  assert.equal(await fixedPanel.locator(":scope > *").count(), 1);
  await expect(fixedPanel.locator(".cad-snap-options")).toBeVisible();
  const floating = ui.getByLabel("浮动绘图输入", { exact: true });
  const coordX = floating.getByRole("spinbutton", {
    name: "精确坐标 X",
    exact: true,
  });
  const coordY = floating.getByRole("spinbutton", {
    name: "精确坐标 Y",
    exact: true,
  });
  let pointer = await world(28000, 24000);
  await page.mouse.move(pointer.x, pointer.y);
  const firstPosition = await floating.boundingBox();
  pointer = await world(24000, 21000);
  await page.mouse.move(pointer.x, pointer.y);
  await expect
    .poll(async () => (await floating.boundingBox()).x)
    .not.toBe(firstPosition.x);
  await page.keyboard.press("Tab");
  await expect(coordX).toBeFocused();
  await coordX.fill("30000");
  await page.keyboard.press("Tab");
  await expect(coordY).toBeFocused();
  await coordY.fill("25000");
  const frozenPosition = await floating.boundingBox();
  pointer = await world(36000, 18000);
  await page.mouse.move(pointer.x, pointer.y);
  assert.equal((await floating.boundingBox()).x, frozenPosition.x);
  await expect(coordX).toHaveValue("30000");
  await page.keyboard.press("Enter");
  await expect(
    toolbar.getByRole("button", { name: "直线", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await click(33000, 27000);
  assert.equal(await unloadProtected(), true, "unsaved geometry keeps reload protection");
  await expect(
    toolbar.getByRole("button", { name: "选择", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await save();
  near(current().shapes.at(-1).points[0], p(30000, 25000));
  near(current().shapes.at(-1).points[1], p(33000, 27000));
  assert.equal(current().shapes.at(-1).closed, false);
  assert.equal(current().shapes.at(-1).kind, "road");
  assert.equal(current().shapes.at(-1).layer, "车道中心线");
  assert.equal(current().shapes.at(-1).width, current().parameters.roadWidth);
  await page.keyboard.press("Control+z");
  await save();
  // Numeric length follows the pointer direction without rounding to snap points.
  await choose("直线");
  await click(25000, 20000);
  let directionPoint = await world(34000, 32000);
  await page.mouse.move(directionPoint.x, directionPoint.y);
  await page.keyboard.type("3000");
  await expect(
    ui.getByRole("spinbutton", { name: "精确长度 mm", exact: true }),
  ).toHaveValue("3000");
  await page.keyboard.press("Enter");
  await save();
  let exactLine = current().shapes.at(-1);
  near(exactLine.points[0], p(25000, 20000));
  near(exactLine.points[1], p(26800, 22400));
  await page.keyboard.press("Control+z");
  await save();

  await choose("直线");
  await click(25000, 20000);
  await page.keyboard.press("F8");
  directionPoint = await world(28000, 21000);
  await page.mouse.move(directionPoint.x, directionPoint.y);
  const exactLength = ui.getByRole("spinbutton", {
    name: "精确长度 mm",
    exact: true,
  });
  await exactLength.fill("0");
  await exactLength.press("Enter");
  await expect(ui.getByRole("alert")).toContainText("大于 0");
  await exactLength.fill("3000.5");
  await exactLength.press("Enter");
  await save();
  exactLine = current().shapes.at(-1);
  near(exactLine.points[1], p(28000.5, 20000));
  await page.keyboard.press("Control+z");
  await save();
  await page.keyboard.press("F8");

  await choose("多段线");
  await click(25000, 20000);
  directionPoint = await world(28000, 20000);
  await page.mouse.move(directionPoint.x, directionPoint.y);
  await page.keyboard.type("3000");
  await page.keyboard.press("Enter");
  await expect(exactLength).toHaveValue("");
  directionPoint = await world(28000, 32000);
  await page.mouse.move(directionPoint.x, directionPoint.y);
  await expect(ui.getByLabel("当前线段长度", { exact: true })).toHaveText(
    "12,000 mm",
  );
  await page.keyboard.type("1500.25");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  await save();
  exactLine = current().shapes.at(-1);
  assert.equal(exactLine.points.length, 3);
  near(exactLine.points[1], p(28000, 20000));
  near(exactLine.points[2], p(28000, 21500.25));
  await page.keyboard.press("Control+z");
  await save();

  const ortho = ui.getByRole("checkbox", { name: "正交 F8", exact: true });
  await ortho.focus();
  await page.keyboard.press("F8");
  await expect(ortho).toBeChecked();
  await page.keyboard.press("F8");
  await expect(ortho).not.toBeChecked();
  await choose("多段线");
  await point(25000, 25000);
  await ui.getByRole("spinbutton", { name: "精确坐标 X", exact: true }).focus();
  await page.keyboard.press("F8");
  await expect(ortho).toBeChecked();
  await click(28000, 26000);
  await page.evaluate(() => document.activeElement?.blur());
  await page.keyboard.press("Enter");
  await save();
  near(current().shapes.at(-1).points[1], p(28000, 25000));
  await ortho.focus();
  await page.evaluate(() => {
    window.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "F8",
        code: "F8",
        repeat: true,
        bubbles: true,
        cancelable: true,
      }),
    );
  });
  await expect(ortho).toBeChecked();
  await page.keyboard.press("F8");
  await expect(ortho).not.toBeChecked();
  await page.keyboard.press("Control+F8");
  await expect(ortho).not.toBeChecked();
  await page.evaluate(() => document.activeElement?.blur());
  await page.keyboard.press("Control+z");
  await save();
  assert.equal(current().shapes.length, project.schemes[0].shapes.length);
  // Space finishes drawing, including when a toolbar button retains focus.
  await choose("多段线");
  await point(30000, 25000);
  const measurement = page.getByLabel("当前线段长度", { exact: true });
  let lengthPointer = await world(34000, 28000);
  await page.mouse.move(lengthPointer.x, lengthPointer.y);
  await expect(measurement).toHaveText("5,000 mm");
  await page.keyboard.press("F8");
  await page.mouse.move(lengthPointer.x, lengthPointer.y);
  await expect(measurement).toHaveText("4,000 mm");
  await page.keyboard.press("F8");
  await page.mouse.move(lengthPointer.x, lengthPointer.y);
  await expect(measurement).toHaveText("5,000 mm");
  await point(32000, 26000);
  await ui.getByRole("spinbutton", { name: "精确坐标 X", exact: true }).focus();
  await page.keyboard.press("Space");
  await expect(
    ui.getByRole("button", { name: "多段线", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await ui.getByRole("button", { name: "多段线", exact: true }).focus();
  await page.keyboard.press("Space");
  await save();
  await expect(measurement).toHaveCount(0);
  assert.deepEqual(current().shapes.at(-1).points, [
    p(30000, 25000),
    p(32000, 26000),
  ]);
  // An idle Space starts the last command afresh without duplicating geometry.
  const afterPolyline = current().shapes.length;
  await page.keyboard.press("Space");
  await expect(
    ui.getByRole("button", { name: "多段线", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(measurement).toHaveCount(0);
  assert.equal(current().shapes.length, afterPolyline);
  await page.keyboard.press("Escape");
  await page.keyboard.press("Space");
  await expect(
    ui.getByRole("button", { name: "多段线", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await page.keyboard.press("Control+z");
  await save();
  // Holding Space and dragging pans without finishing the pending polyline.
  await choose("多段线");
  await point(30000, 25000);
  await point(32000, 26000);
  await page.evaluate(() => document.activeElement?.blur());
  const beforePan = JSON.parse(await canvas.getAttribute("data-cad-view"));
  await page.keyboard.down("Space");
  await drag(p(33000, 18000), p(34000, 19000));
  await page.evaluate(() =>
    document.querySelector("canvas[data-cad-view]").dispatchEvent(
      new KeyboardEvent("keydown", {
        key: " ",
        code: "Space",
        repeat: true,
        bubbles: true,
        cancelable: true,
      }),
    ),
  );
  await page.keyboard.up("Space");
  await expect(
    ui.getByRole("button", { name: "多段线", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  assert.notEqual(
    JSON.parse(await canvas.getAttribute("data-cad-view")).x,
    beforePan.x,
  );
  await page.keyboard.press("Space");
  await save();
  assert.deepEqual(current().shapes.at(-1).points, [
    p(30000, 25000),
    p(32000, 26000),
  ]);
  await page.keyboard.press("Control+z");
  await save();
  // Geometry-specific properties do not offer area types for an open line.
  await click(32000, 5000);
  await expect
    .poll(() => page.evaluate(() => window.__canvasText.includes("15,000 mm")))
    .toBe(true);
  const properties = page
    .locator(".toolbar-actions")
    .getByRole("button", { name: "对象属性", exact: true });
  await properties.click();
  const lineUsage = page
    .locator(".inspector")
    .getByLabel("功能类型", { exact: true });
  await expect(lineUsage).toHaveValue("cad-line");
  assert.equal(
    await lineUsage.locator('option[value="mainnonparking"]').count(),
    0,
  );
  await lineUsage.selectOption("road");
  await save();
  assert.equal(byId(targetLine.id).closed, false);
  assert.equal(byId(targetLine.id).width, current().parameters.roadWidth);
  assert.equal(byId(targetLine.id).layer, "车道中心线");
  await expect(
    page.locator(".inspector").getByLabel("车道宽度 mm", { exact: true }),
  ).toBeVisible();
  assert.equal(await lineUsage.locator('option[value="walkway"]').count(), 0);
  const contextPoint = await world(32000, 5000);
  await page.mouse.click(contextPoint.x, contextPoint.y, { button: "right" });
  const contextMenu = page.getByRole("dialog", { name: "图元快捷操作" });
  const contextType = contextMenu.getByLabel("功能类型", { exact: true });
  await expect(contextType).toHaveValue("road");
  assert.equal(await contextType.locator('option[value="walkway"]').count(), 0);
  await page.keyboard.press("Escape");
  await expect(contextMenu).toHaveCount(0);
  await lineUsage.selectOption("cad-line");
  await save();
  assert.equal(byId(targetLine.id).layer, "普通多段线");
  assert.deepEqual(byId(targetLine.id).points, targetLine.points);
  await properties.click();
  await click(10000, 10000);
  await choose("移动");
  await point(10000, 5000);
  await number("距离 mm", 1000);
  await number("角度 °", 0);
  await apply();
  await save();
  near(byId(region.id).points[0], p(11000, 5000));
  await page.keyboard.press("Control+z");
  await save();
  near(byId(region.id).points[0], p(10000, 5000));
  await page.keyboard.press("Control+y");
  await save();
  near(byId(region.id).points[0], p(11000, 5000));
  await choose("旋转");
  await point(11000, 5000);
  await number("角度 °", 90);
  await apply();
  await save();
  near(byId(region.id).points[1], p(11000, 15000));
  await choose("镜像");
  await ui.getByRole("checkbox", { name: "保留原对象" }).uncheck();
  await point(0, 0);
  await point(0, 1000);
  await save();
  near(byId(region.id).points[0], p(-11000, 5000));
  let count = current().shapes.length;
  await choose("复制");
  await point(0, 0);
  await number("距离 mm", 1000);
  await number("角度 °", 0);
  await apply();
  await save();
  assert.equal(current().shapes.length, count + 1);
  await choose("偏移");
  await ui.getByRole("checkbox", { name: "保留原对象" }).check();
  await number("距离 mm", 500);
  await apply();
  await save();
  assert.equal(current().shapes.length, count + 2);
  count = current().shapes.length;
  await choose("矩形阵列");
  await number("列数", 2);
  await number("行数", 2);
  await number("列间距 mm", 3000);
  await number("行间距 mm", 4000);
  await apply();
  await save();
  assert.equal(current().shapes.length, count + 3);
  count = current().shapes.length;
  await choose("环形阵列");
  await number("总数量", 3);
  await point(0, 0);
  await apply();
  await save();
  assert.equal(current().shapes.length, count + 6);

  await choose("选择");
  await click(30000, 0);
  await drag(p(60000, 0), p(62000, -1000));
  await save();
  near(byId(boundary.id).points[1], p(62000, -1000));
  await choose("夹点");
  await drag(p(31000, -500), p(31000, 2000));
  await save();
  assert.equal(byId(boundary.id).points.length, 5);
  near(byId(boundary.id).points[1], p(31000, 2000));
  await click(31000, 2000);
  await page.keyboard.press("Delete");
  await save();
  assert.equal(byId(boundary.id).points.length, 4);
  const beforeInvalid = structuredClone(byId(boundary.id).points);
  await drag(p(62000, -1000), p(-1000, 30000));
  await expect(ui.getByRole("alert")).toContainText("自交");
  await save();
  assert.deepEqual(byId(boundary.id).points, beforeInvalid);
  await choose("倒角");
  await number("倒角距离 mm", 500);
  await click(0, 0);
  await save();
  assert.equal(byId(boundary.id).points.length, 5);
  await choose("拉伸");
  await page.getByRole("button", { name: "收起功能区", exact: true }).click();
  await drag(p(58000, 39000), p(61000, 41000));
  await page.getByRole("button", { name: "展开功能区", exact: true }).click();
  await point(0, 0);
  await number("距离 mm", 1000);
  await number("角度 °", 0);
  await apply();
  await save();
  assert.ok(
    byId(boundary.id).points.some(
      (point) => Math.abs(point.x - 61000) < 0.01 && point.y === 40000,
    ),
  );

  await choose("修剪");
  await click(40000, 13000);
  await click(43000, 5000);
  await save();
  near(byId(targetLine.id).points.at(-1), p(40000, 5000));
  await choose("延伸");
  await click(50000, 13000);
  await click(39500, 5000);
  await save();
  near(byId(targetLine.id).points.at(-1), p(50000, 5000));
  count = current().shapes.length;
  await choose("定义功能边界");
  for (const [x, y] of [
    [20000, 20000],
    [25000, 20000],
    [25000, 25000],
    [20000, 25000],
  ])
    await point(x, y);
  await page.evaluate(() => document.activeElement?.blur());
  await page.keyboard.press("Enter");
  await save();
  assert.equal(current().shapes.length, count + 1);
  assert.equal(current().shapes.at(-1).closed, true);
  await choose("多段线");
  await point(10000, 25000);
  await point(18000, 25000);
  await page.evaluate(() => document.activeElement?.blur());
  await page.keyboard.press("Enter");
  await save();
  assert.equal(current().shapes.at(-1).closed, false);
  await choose("圆");
  await point(35000, 30000);
  await point(37000, 30000);
  await save();
  assert.equal(current().shapes.at(-1).arcRadius, 2000);
  await choose("圆弧");
  await point(45000, 30000);
  await point(47000, 30000);
  await point(45000, 32000);
  await save();
  assert.ok(Math.abs(current().shapes.at(-1).arcSweep - Math.PI / 2) < 1e-6);
  assert.equal(current().shapes.at(-1).kind, "road");
  assert.equal(current().shapes.at(-1).width, current().parameters.roadWidth);
  await choose("选择");
  await drag(p(52000, 7000), p(54000, 9000));
  await save();
  assert.deepEqual(byId(locked.id).points, locked.points);
  await page.reload();
  await canvas.waitFor();
  await page.getByRole("button", { name: "绘图工具", exact: true }).click();
  assert.deepEqual(errors, []);
  fs.mkdirSync(path.join(root, "test-results"), { recursive: true });
  await page.screenshot({
    path: path.join(root, "test-results", "cad-editor.png"),
  });
  await toolbar.screenshot({
    path: path.join(root, "test-results", "cad-toolbar.png"),
  });
  await page.setViewportSize({ width: 1000, height: 800 });
  await ui
    .getByRole("button", { name: "环形阵列", exact: true })
    .scrollIntoViewIfNeeded();
  await expect(
    ui.getByRole("button", { name: "环形阵列", exact: true }),
  ).toBeInViewport();
  await page.getByRole("button", { name: "收起功能区", exact: true }).click();
  await expect(
    ui.getByRole("group", { name: "绘图工具", exact: true }),
  ).not.toBeVisible();
  await page.getByRole("button", { name: "展开功能区", exact: true }).click();
  await expect(
    ui.getByRole("group", { name: "绘图工具", exact: true }),
  ).toBeVisible();
  console.log(
    "CAD browser editing, grips, validation, numeric input, arrays, undo/redo, save and reload passed.",
  );
} finally {
  await browser?.close();
  await context.jobs.close();
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
  fs.rmSync(dataRoot, { recursive: true, force: true });
}
