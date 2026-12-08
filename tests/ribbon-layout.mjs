import { chromium } from "@playwright/test";
import assert from "node:assert/strict";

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
  await page.route("**/lease", (route) =>
    route.fulfill({ json: { ok: true } }),
  );
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("http://127.0.0.1:5188");
  const canvas = page.locator("canvas").first();
  await canvas.waitFor({ state: "visible" });
  const ribbon = page.locator("#ribbon-panel");
  const toggle = page.locator(".ribbon-toggle");
  assert.equal(await ribbon.isVisible(), false);
  assert.equal(await toggle.getAttribute("aria-expanded"), "false");
  const collapsedCanvas = await canvas.boundingBox();
  await toggle.click();
  assert.equal(await ribbon.isVisible(), true);
  assert.equal(await toggle.getAttribute("aria-expanded"), "true");
  assert.ok((await canvas.boundingBox()).y > collapsedCanvas.y);
  await page
    .locator(".app-menu")
    .getByRole("button", { name: "出图工具", exact: true })
    .click();
  assert.equal(await ribbon.isVisible(), true);
  assert.equal(
    await ribbon
      .getByRole("button", { name: "尺寸标注", exact: true })
      .isVisible(),
    true,
  );
  await toggle.click();
  await page
    .locator(".app-menu")
    .getByRole("button", { name: "强排工具", exact: true })
    .click();
  assert.equal(await ribbon.isVisible(), false);
  const info = page.locator(".drawing-canvas > .canvas-view-info");
  const scale = info.locator(".ribbon-scale-note");
  assert.equal(await info.locator(".north").count(), 1);
  assert.equal(await ribbon.locator(".ribbon-scale-note").count(), 0);
  await scale.waitFor({ state: "visible" });
  const bounds = await info.boundingBox();
  const area = await page.locator(".drawing-canvas").boundingBox();
  assert.ok(Math.abs(area.x + area.width - bounds.x - bounds.width - 12) < 1);
  assert.ok(Math.abs(bounds.y - area.y - 12) < 1);
  const before = await scale.innerText();
  await canvas.hover({ position: { x: 400, y: 400 } });
  await page.mouse.wheel(0, -200);
  await page.waitForFunction(
    (old) =>
      document.querySelector(".canvas-view-info .ribbon-scale-note")
        ?.innerText !== old,
    before,
  );
  await page.locator("#theme-toggle").click();
  assert.equal(await info.isVisible(), true);
  await page.screenshot({ path: "test-results/ribbon-layout.png" });
  assert.deepEqual(errors, []);
  console.log(
    "Ribbon toggle, category switching, canvas space, compass placement and live scale updates passed.",
  );
} finally {
  await browser.close();
}
