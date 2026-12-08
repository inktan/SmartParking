import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";
import { id, scheme, shape } from "../server/model.js";
import { statistics } from "../server/statistics.js";

const object = shape({
  kind: "cad-line",
  closed: false,
  points: [
    { x: 0, y: 0 },
    { x: 10000, y: 0 },
  ],
});
const original = scheme({ shapes: [object] });
const project = { id: id(), name: "问题分组测试", schemes: [original] };
const issues = [
  "OUTSIDE",
  "OUTSIDE",
  "OUTSIDE",
  "ROAD_COLLISION",
  "ROAD_COLLISION",
].map((code) => ({
  code,
  message: code === "OUTSIDE" ? "车位超出地库边界" : "车位侵入车道",
  shapeIds: [object.id],
  location: { x: 5000, y: 0 },
}));
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/api/projects**", (route) => {
    const pathname = new URL(route.request().url()).pathname;
    return route.fulfill({
      json: pathname.endsWith("/metrics")
        ? { metrics: statistics(original), issues }
        : pathname.endsWith("/lease")
          ? { ok: true }
          : pathname === "/api/projects"
            ? [project]
            : project,
    });
  });
  await page.goto(
    `http://127.0.0.1:5188?project=${project.id}&scheme=${original.id}`,
  );
  await page.locator("canvas").first().waitFor({ state: "visible" });
  const canvas = page.locator(".drawing-canvas > canvas");
  const hoverMarker = async () => {
    const box = await canvas.boundingBox();
    const view = JSON.parse(await canvas.getAttribute("data-cad-view"));
    await page.mouse.move(box.x + view.x + 12, box.y + view.y - 12);
  };
  // Several problems on one object must all be readable from its painted marker.
  await expect.poll(async () => {
    await hoverMarker();
    return page.getByRole("tooltip").count();
  }).toBe(1);
  await expect(page.getByRole("tooltip")).toContainText("车位超出地库边界");
  await expect(page.getByRole("tooltip")).toContainText("车位侵入车道");
  const box = await canvas.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page.getByRole("tooltip")).toHaveCount(0);
  const previousView = await canvas.getAttribute("data-cad-view");
  await page.mouse.wheel(0, -100);
  await expect(canvas).not.toHaveAttribute("data-cad-view", previousView);
  await expect.poll(async () => {
    await hoverMarker();
    return page.getByRole("tooltip").count();
  }).toBe(1);
  await page.mouse.move(0, 0);
  await expect(page.getByRole("tooltip")).toHaveCount(0);
  await page
    .locator(".inspector-tabs")
    .getByRole("button", { name: "指标计算", exact: true })
    .click();
  const groups = page.locator(".issue-group");
  await groups.first().waitFor({ state: "visible" });
  assert.equal(await groups.count(), 2);
  assert.equal(
    await groups.first().locator(".issue-count").innerText(),
    "3 项",
  );
  assert.equal(await groups.nth(1).locator(".issue-count").innerText(), "2 项");
  assert.equal(await page.locator(".issue-detail:visible").count(), 0);
  await groups.first().locator("summary .issue-arrow").click();
  assert.equal(await page.locator(".issue-detail:visible").count(), 3);
  await groups.first().locator(".issue-detail").first().click();
  await page
    .locator(".inspector-tabs")
    .getByRole("button", { name: "对象属性", exact: true })
    .click();
  assert.match(
    await page.locator(".inspector .panel-heading").innerText(),
    /已选 1/,
  );
  await page
    .locator(".inspector-tabs")
    .getByRole("button", { name: "指标计算", exact: true })
    .click();
  await groups.first().locator("summary").focus();
  if ((await groups.first().getAttribute("open")) !== null)
    await groups.first().locator("summary").click();
  await page.keyboard.press("Enter");
  assert.equal(await page.locator(".issue-detail:visible").count(), 3);
  await page.keyboard.press("Enter");
  assert.equal(await page.locator(".issue-detail:visible").count(), 0);
  assert.deepEqual(errors, []);
  console.log(
    "Repeated issue grouping, counts, arrow/keyboard expansion and object location passed.",
  );
} finally {
  await browser.close();
}
