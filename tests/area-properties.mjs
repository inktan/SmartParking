import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { id, scheme } from "../server/model.js";
import { statistics } from "../server/statistics.js";

const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
try {
  const original = scheme();
  const project = { id: id(), name: "区域用途测试", schemes: [original] };
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  page.setDefaultTimeout(10000);
  const errors = [];
  let saved;
  page.on("pageerror", (error) => errors.push(error.stack));
  await page.route("**/api/projects**", async (route) => {
    const pathname = new URL(route.request().url()).pathname;
    let json;
    if (route.request().method() === "PUT") {
      saved = route.request().postDataJSON();
      json = { ...saved, revision: saved.revision + 1 };
    } else if (pathname.endsWith("/metrics"))
      json = { metrics: statistics(original), issues: [] };
    else if (pathname.endsWith("/lease")) json = { ok: true };
    else if (pathname === "/api/projects") json = [project];
    else json = project;
    await route.fulfill({ json });
  });
  await page.goto(
    `http://127.0.0.1:5188?project=${project.id}&scheme=${original.id}`,
  );
  const canvas = page.locator("canvas").first();
  await canvas.waitFor({ state: "visible" });
  assert.equal(await page.locator(".app-menu").getByRole("button", { name: "条件输入", exact: true }).count(), 0);
  const ribbon = page.locator(".app-ribbon");
  assert.equal(await ribbon.locator("#area-kind").count(), 0);
  for (const name of [
    "塔楼结构轮廓",
    "塔楼开间",
    "障碍物区域",
    "核心筒",
    "设备用房",
    "绘制选定区域",
    "局部区域",
    "提取底图",
    "绘制范围",
    "绘制车道",
    "储藏走道",
  ]) {
    assert.equal(
      await ribbon.getByRole("button", { name, exact: true }).count(),
      0,
    );
  }
  await page
    .getByLabel("CAD 编辑工具", { exact: true })
    .getByRole("button", { name: "边界", exact: true })
    .click();
  const rect = await canvas.boundingBox();
  for (const [x, y] of [
    [0.3, 0.3],
    [0.65, 0.3],
    [0.6, 0.65],
    [0.35, 0.6],
  ]) {
    await page.mouse.click(rect.x + rect.width * x, rect.y + rect.height * y);
  }
  await page.keyboard.press("Enter");
  await page
    .locator(".toolbar-actions")
    .getByRole("button", { name: "对象属性", exact: true })
    .click();
  const usage = page
    .locator(".inspector")
    .getByLabel("区域用途", { exact: true });
  await usage.waitFor({ state: "visible" }).catch(async (error) => {
    console.log({ errors, text: await page.locator("body").innerText() });
    throw error;
  });
  assert.equal(await usage.inputValue(), "boundary");
  const save = async () => {
    await page.locator(".inspector .panel-heading").click();
    await Promise.all([
      page.waitForResponse(
        (response) =>
          response.request().method() === "PUT" &&
          response.url().includes("/api/projects/"),
      ),
      page.keyboard.press("Control+s"),
    ]);
  };
  await save();
  assert.equal(saved.shapes.length, 1);
  const drawn = structuredClone(saved.shapes[0]);
  assert.equal(drawn.points.length, 4);
  // A completed range must also be selectable again by clicking its outline.
  await page
    .locator(".toolbar-actions")
    .getByRole("button", { name: "对象属性", exact: true })
    .click();
  await page
    .locator(".canvas-toolbar")
    .getByTitle("适合窗口", { exact: true })
    .click();
  await page.keyboard.press("Escape");
  await usage.waitFor({ state: "detached" });
  const bounds = await canvas.boundingBox();
  const xs = drawn.points.map((point) => point.x);
  const ys = drawn.points.map((point) => point.y);
  const width = Math.max(...xs) - Math.min(...xs);
  const height = Math.max(...ys) - Math.min(...ys);
  const scale = Math.min(
    (bounds.width - 140) / Math.max(10000, width),
    (bounds.height - 150) / Math.max(10000, height),
  );
  const middle = {
    x: (drawn.points[0].x + drawn.points[1].x) / 2,
    y: (drawn.points[0].y + drawn.points[1].y) / 2,
  };
  await page.mouse.click(
    bounds.x +
      bounds.width / 2 +
      (middle.x - (Math.max(...xs) + Math.min(...xs)) / 2) * scale,
    bounds.y +
      bounds.height / 2 -
      (middle.y - (Math.max(...ys) + Math.min(...ys)) / 2) * scale,
  );
  await page
    .locator(".toolbar-actions")
    .getByRole("button", { name: "对象属性", exact: true })
    .click();
  await usage.waitFor({ state: "visible" });
  for (const kind of [
    "tower",
    "opening",
    "obstacle",
    "core",
    "equipment",
    "mainnonparking",
    "nonmotor",
    "nonmotor-mezzanine",
    "toolroom",
    "substation",
    "room",
    "foyer",
    "lightwell",
    "courtyard",
    "airdefense",
    "region",
    "boundary",
  ]) {
    await usage.selectOption(kind);
    await save();
    const changed = saved.shapes[0];
    assert.equal(changed.id, drawn.id);
    assert.equal(changed.kind, kind);
    assert.equal(changed.closed, true);
    assert.deepEqual(changed.points, drawn.points);
    assert.deepEqual(changed.holes, drawn.holes);
    assert.equal(await page.locator(".layer-list .layer").count(), 1);
    assert.equal(
      await page.locator(".layer-name").textContent(),
      changed.layer + "1",
    );
  }
  await page.locator(".selection-actions button").first().click();
  assert.equal(await usage.isDisabled(), true);
  assert.deepEqual(errors, []);
  console.log(
    "Draw range, 17 area uses, layer updates, shape preservation and locked-area protection passed.",
  );
} finally {
  await browser.close();
}
