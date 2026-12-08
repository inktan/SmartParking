import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { id, scheme, shape } from "../server/model.js";
import { statistics } from "../server/statistics.js";

const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
try {
  for (const kind of [
    "parking",
    "column",
    "ramp",
    "symbol",
    "empty",
    "locked",
  ]) {
    const object = shape({
      kind: kind === "locked" ? "parking" : kind,
      layer: "测试图层",
      locked: kind === "locked",
      points: [
        { x: 10000, y: 20000 },
        { x: 10000, y: 22500 },
        { x: 4000, y: 22500 },
        { x: 4000, y: 20000 },
      ],
    });
    const original = scheme({ shapes: kind === "empty" ? [] : [object] });
    const project = { id: id(), name: "类型切换测试", schemes: [original] };
    const context = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
    });
    const page = await context.newPage();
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
    await page
      .locator("canvas")
      .first()
      .waitFor({ state: "visible" })
      .catch(async (error) => {
        console.log({ errors, text: await page.locator("body").innerText() });
        throw error;
      });
    assert.equal(await page.locator(".sidebar .template-palette").count(), 0);
    assert.equal(await page.locator(".side-tabs").count(), 0);
    assert.equal(
      await page.locator('input[type="file"][accept=".dwg,.dxf"]').count(),
      1,
    );
    if (kind === "empty") {
      assert.equal(await page.locator(".sidebar").count(), 0);
    } else {
      await page.locator(".layer-name").click();
      await page
        .locator(".toolbar-actions")
        .getByRole("button", { name: "对象属性", exact: true })
        .click();
      const palette = page.locator(".inspector .template-palette");
      await palette.waitFor({ state: "visible" });
      const types = palette.locator(".symbol-list button");
      assert.ok((await types.count()) > 0, `${kind} types available`);
      if (kind === "locked") {
        assert.equal(await types.first().isDisabled(), true);
      } else {
        await types.first().click();
        await Promise.all([
          page.waitForResponse(
            (response) =>
              response.request().method() === "PUT" &&
              response.url().includes("/api/projects/"),
          ),
          page.keyboard.press("Control+s"),
        ]);
        assert.ok(saved, `${kind} saved`);
        const changed = saved.shapes[0];
        assert.equal(changed.id, object.id);
        assert.equal(changed.kind, object.kind);
        assert.equal(changed.layer, object.layer);
        assert.ok(changed.symbolId);
        assert.equal(await palette.locator('[aria-pressed="true"]').count(), 1);
        // The original local X axis points north; changing type preserves it.
        assert.ok(Math.abs(changed.points[1].x - changed.points[0].x) < 1e-6);
        assert.ok(changed.points[1].y > changed.points[0].y);
        const anchor = changed.placementPoint;
        assert.ok(
          Math.abs(anchor.x - (kind === "parking" ? 10000 : 7000)) < 1e-6,
        );
        assert.ok(Math.abs(anchor.y - 21250) < 1e-6);
        await types.nth(Math.min(1, (await types.count()) - 1)).click();
        await Promise.all([
          page.waitForResponse(
            (response) =>
              response.request().method() === "PUT" &&
              response.url().includes("/api/projects/"),
          ),
          page.keyboard.press("Control+s"),
        ]);
        assert.deepEqual(saved.shapes[0].placementPoint, anchor);
      }
    }
    assert.deepEqual(errors, []);
    console.log(`${kind}: passed`);
    await context.close();
  }
} finally {
  await browser.close();
}
