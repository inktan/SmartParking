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
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("http://127.0.0.1:5188");
  await page.locator("canvas").first().waitFor({ state: "visible" });
  assert.equal(await page.locator("#dock-fold, .toolbar-dock").count(), 0);
  for (const name of ["属性", "参数", "指标"]) {
    assert.equal(
      await page
        .locator(".app-menu")
        .getByRole("button", { name, exact: true })
        .count(),
      0,
    );
  }
  const tabs = page.locator(".toolbar-actions > .inspector-tabs");
  const toggle = tabs.getByRole("button", { name: "对象属性", exact: true });
  assert.equal(await tabs.locator("button").count(), 3);
  assert.equal(await tabs.locator("button svg").count(), 3);
  assert.equal(await toggle.getAttribute("aria-expanded"), "false");
  const panel = page.locator(".canvas-area > #canvas-inspector");
  assert.equal(await panel.count(), 0);
  await toggle.click();
  await panel.waitFor({ state: "visible" });
  assert.equal(await toggle.getAttribute("aria-expanded"), "true");
  assert.equal(await panel.locator(".inspector-tabs").count(), 0);
  for (const label of ["参数设置", "指标计算", "对象属性"]) {
    const tab = tabs.getByRole("button", { name: label, exact: true });
    await tab.click();
    assert.match(await tab.getAttribute("class"), /active/);
    assert.ok(
      (await panel.locator(".inspector-content").innerText()).trim().length > 0,
    );
  }
  await toggle.click();
  await panel.waitFor({ state: "detached" });
  await toggle.click();
  assert.match(
    await tabs
      .getByRole("button", { name: "对象属性", exact: true })
      .getAttribute("class"),
    /active/,
  );
  for (const width of [1440, 1100]) {
    await page.setViewportSize({ width, height: 1000 });
    const bounds = await panel.boundingBox();
    const toolbar = await page.locator(".canvas-toolbar").boundingBox();
    assert.ok(
      bounds.x >= 0 && bounds.x + bounds.width <= width,
      `panel fits ${width}px viewport`,
    );
    assert.ok(
      bounds.y >= toolbar.y + toolbar.height,
      "panel stays below toolbar",
    );
    const buttonBounds = await tabs.boundingBox();
    assert.ok(
      buttonBounds.x + buttonBounds.width <= width,
      `toggle fits ${width}px viewport`,
    );
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.locator("#theme-toggle").click();
  await panel.waitFor({ state: "visible" });
  assert.deepEqual(errors, []);
  console.log(
    "Toolbar entry, all three panels, toggle persistence, responsive layout and dark theme passed.",
  );
} finally {
  await browser.close();
}
