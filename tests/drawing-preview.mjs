import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { id, scheme, shape } from "../server/model.js";
import { statistics } from "../server/statistics.js";

const original = scheme({
  shapes: [
    shape({
      kind: "boundary",
      points: [
        { x: 0, y: 0 },
        { x: 30000, y: 0 },
        { x: 30000, y: 20000 },
        { x: 0, y: 20000 },
      ],
    }),
  ],
});
const project = { id: id(), name: "成果图测试", schemes: [original] };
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
  let saved;
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/api/projects**", (route) => {
    const path = new URL(route.request().url()).pathname;
    let json;
    if (route.request().method() === "PUT") {
      saved = route.request().postDataJSON();
      json = { ...saved, revision: saved.revision + 1 };
    } else
      json = path.endsWith("/metrics")
        ? { metrics: statistics(original), issues: [] }
        : path.endsWith("/lease")
          ? { ok: true }
          : path === "/api/projects"
            ? [project]
            : project;
    return route.fulfill({ json });
  });
  await page.goto(
    `http://127.0.0.1:5188?project=${project.id}&scheme=${original.id}`,
  );
  await page.locator("canvas").first().waitFor({ state: "visible" });
  await page.locator(".file-menu").click();
  await page.locator(".file-preview").click();
  const dialog = page.locator(".sheet-preview-dialog");
  const paper = dialog.getByLabel("地库成果图", { exact: true });
  await paper.waitFor({ state: "visible" });
  const originalSize = Number(
    await paper.locator("text").first().getAttribute("font-size"),
  );
  await dialog.getByLabel("成果图字体", { exact: true }).selectOption("Arial");
  await dialog.getByLabel("成果图字号", { exact: true }).fill("26");
  await dialog.getByLabel("成果图字号", { exact: true }).press("Tab");
  await dialog
    .getByLabel("成果图字体粗细", { exact: true })
    .selectOption("700");
  await expect(paper.locator("text").first()).toHaveAttribute(
    "font-family",
    "Arial",
  );
  await expect(paper.locator("text").first()).toHaveAttribute(
    "font-size",
    String(originalSize * 2),
  );
  await expect(paper.locator("text").first()).toHaveAttribute(
    "font-weight",
    "700",
  );
  await dialog.locator(".file-export-options summary").click();
  const downloaded = page.waitForEvent("download");
  await dialog
    .getByRole("button", { name: "导出矢量 SVG", exact: true })
    .click();
  const download = await downloaded;
  const svg = fs.readFileSync(await download.path(), "utf8");
  assert.match(svg, /font-family="Arial"/);
  assert.match(svg, /font-weight="700"/);
  const bounds = await dialog.locator(".preview-viewport").boundingBox();
  await page.mouse.move(
    bounds.x + bounds.width / 2,
    bounds.y + bounds.height / 2,
  );
  await page.mouse.wheel(0, -300);
  await expect
    .poll(() =>
      paper.evaluate((element) => getComputedStyle(element).transform),
    )
    .not.toBe("matrix(1, 0, 0, 1, 0, 0)");
  const before = await paper.getAttribute("style");
  await page.mouse.down({ button: "middle" });
  await page.mouse.move(
    bounds.x + bounds.width / 2 + 80,
    bounds.y + bounds.height / 2 + 60,
    { steps: 5 },
  );
  await page.mouse.up({ button: "middle" });
  assert.notEqual(await paper.getAttribute("style"), before);
  await dialog.getByRole("button", { name: "重置视图", exact: true }).click();
  await expect
    .poll(() =>
      paper.evaluate((element) => getComputedStyle(element).transform),
    )
    .toBe("matrix(1, 0, 0, 1, 0, 0)");
  await dialog.getByRole("button", { name: "关闭成果图预览" }).click();
  await page.evaluate(() => document.activeElement?.blur());
  await Promise.all([
    page.waitForResponse((response) => response.request().method() === "PUT"),
    page.keyboard.press("Control+s"),
  ]);
  assert.equal(saved.parameters.drawingFontFamily, "Arial");
  assert.equal(saved.parameters.drawingFontSize, 26);
  assert.equal(saved.parameters.drawingFontWeight, "700");
  assert.deepEqual(errors, []);
  console.log(
    "Preview font family/size/weight, saved settings, wheel zoom, middle-button pan and reset passed.",
  );
} finally {
  await browser.close();
}
