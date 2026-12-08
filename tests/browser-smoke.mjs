import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
try {
  const page = await browser.newPage({
      viewport: { width: 1440, height: 1000 },
    }),
    errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const appUrl = process.env.APP_URL || "http://127.0.0.1:5188";
  const projects = await (await fetch(appUrl + "/api/projects")).json();
  const populated = projects.find((p) =>
    p.schemes.some((s) => s.shapes.length > 0),
  );
  const query = populated
    ? `?project=${populated.id}&scheme=${populated.schemes.find((s) => s.shapes.length > 0).id}`
    : "";
  await page.goto(appUrl + query);
  await page.locator("canvas").first().waitFor({ state: "visible" });
  await page.waitForFunction(
    () => document.querySelector("#startup-status")?.hidden === true,
  );
  await page.locator("#theme-toggle").click();
  assert.equal(
    await page.locator("#theme-toggle").getAttribute("aria-pressed"),
    "true",
  );
  await page.locator("#theme-toggle").click();
  assert.equal(
    await page.locator("#theme-toggle").getAttribute("aria-pressed"),
    "false",
  );
  assert.ok(
    (await page.locator('canvas[aria-label="停车方案设计画布"]').count()) > 0,
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(
    await page.evaluate(
      () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    ),
    true,
  );
  const file = path.resolve("src/experience.css");
  const before = await page.evaluate(() => {
    window.__hmrSentinel = "preserved";
    return window.__hmrSentinel;
  });
  const original = fs.readFileSync(file, "utf8");
  if (!process.env.PRODUCTION_TEST)
    try {
      fs.writeFileSync(file, original + "\n:root { --hmr-audit: passed; }\n");
      await page.waitForFunction(
        () =>
          getComputedStyle(document.documentElement)
            .getPropertyValue("--hmr-audit")
            .trim() === "passed",
      );
      assert.equal(await page.evaluate(() => window.__hmrSentinel), before);
      console.log("Vite CSS hot update passed without page reload");
    } finally {
      fs.writeFileSync(file, original);
    }
  fs.mkdirSync("test-results", { recursive: true });
  await page.screenshot({ path: "test-results/workspace.png" });
  if (populated) {
    assert.equal(
      await page
        .locator(".canvas-title .view-tab")
        .filter({ hasText: "成果图" })
        .count(),
      0,
    );
    await page
      .locator("canvas")
      .first()
      .evaluate((canvas) => {
        canvas.dataset.previewSession = "preserved";
      });
    await page.locator(".file-menu").click();
    await page.locator(".file-preview").click();
    const preview = page.getByRole("dialog", { name: "成果图预览" });
    await preview.locator(".sheet-paper svg").waitFor({ state: "visible" });
    assert.equal(await page.locator("#file-dropdown").isVisible(), false);
    for (let index = 0; index < 8; index++) {
      await page.keyboard.press("Tab");
      assert.equal(
        await preview.evaluate((dialog) =>
          dialog.contains(document.activeElement),
        ),
        true,
      );
    }
    await preview.locator(".file-export-options summary").click();
    await preview
      .getByRole("button", { name: "导出矢量 SVG", exact: true })
      .waitFor({ state: "visible" });
    for (const name of ["导出矢量 SVG", "导出图纸 PNG"]) {
      const downloadPromise = page.waitForEvent("download");
      await preview.getByRole("button", { name, exact: true }).click();
      const download = await downloadPromise;
      assert.equal(await download.failure(), null);
      await download.saveAs(
        path.join("test-results", download.suggestedFilename()),
      );
    }
    await page.evaluate(() => {
      window.print = () => {
        window.__previewPrint = !!document.querySelector(
          ".garage-print-surface svg",
        );
      };
    });
    await preview
      .getByRole("button", { name: "打印 / PDF", exact: true })
      .click();
    await page.waitForFunction(() => window.__previewPrint === true);
    await page.emulateMedia({ media: "print" });
    assert.equal(
      await page
        .locator(".sheet-preview-dialog")
        .evaluate((dialog) => getComputedStyle(dialog).display),
      "none",
    );
    assert.equal(await page.locator(".garage-print-surface").isVisible(), true);
    await page.emulateMedia({ media: "screen" });
    await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
    await page.screenshot({ path: "test-results/drawing.png" });
    await page.keyboard.press("Escape");
    await preview.waitFor({ state: "detached" });
    assert.equal(
      await page.locator("canvas").first().getAttribute("data-preview-session"),
      "preserved",
    );
    await page.locator(".file-menu").waitFor({ state: "visible" });
    assert.equal(
      await page
        .locator(".file-menu")
        .evaluate((button) => button === document.activeElement),
      true,
    );
    await page.locator(".file-menu").click();
    await page.locator(".file-preview").click();
    await preview.getByRole("button", { name: "关闭成果图预览" }).click();
    await preview.waitFor({ state: "detached" });
    await page.setViewportSize({ width: 480, height: 800 });
    await page.locator(".file-menu").click();
    await page.locator(".file-preview").click();
    await preview.waitFor({ state: "visible" });
    const bounds = await preview.boundingBox();
    assert.ok(
      bounds.x >= 0 &&
        bounds.y >= 0 &&
        bounds.x + bounds.width <= 480 &&
        bounds.y + bounds.height <= 800,
    );
    await page.mouse.click(2, 2);
    await preview.waitFor({ state: "detached" });
    console.log(
      "Preview dialog: focus, Escape, close, backdrop, responsive layout, SVG/PNG export and print passed",
    );
  }
  assert.deepEqual(errors, []);
  console.log(
    "Browser: workspace, theme, canvas accessibility and reduced motion passed",
  );
} finally {
  await browser.close();
}
