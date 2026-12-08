import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import express from "express";
import path from "node:path";
import fs from "node:fs";
import { id, scheme, shape } from "../server/model.js";
import { statistics } from "../server/statistics.js";

const app = express();
app.use(express.static(path.resolve(import.meta.dirname, "../dist")));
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
  for (const deviceScaleFactor of [1]) {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 1000 },
      deviceScaleFactor,
    });
    page.on("pageerror", (error) => console.error(error));
    const original = scheme({
      shapes: [
        shape({
          kind: "boundary",
          points: [
            { x: 0, y: 0 },
            { x: 100000000, y: 0 },
            { x: 100000000, y: 100000000 },
            { x: 0, y: 100000000 },
          ],
        }),
      ],
    });
    const project = { id: id(), name: "Zoom regression", schemes: [original] };
    await page.route("**/api/**", async (route) => {
      const pathname = new URL(route.request().url()).pathname;
      await route.fulfill({
        json:
          pathname === "/api/references/template"
            ? JSON.parse(
                fs.readFileSync(
                  path.resolve(
                    import.meta.dirname,
                    "../resources/template/template-scene.json",
                  ),
                  "utf8",
                ),
              )
            : pathname === "/api/health"
              ? { dwg: {}, references: { ningboAvailable: false } }
              : pathname === "/api/analyze"
                ? statistics(original)
                : pathname.endsWith("/metrics")
                  ? { metrics: statistics(original), issues: [] }
                  : pathname.endsWith("/lease")
                    ? { ok: true }
                    : pathname === "/api/projects"
                      ? [project]
                      : project,
      });
    });

    const reads = [];
    let saved;
    await page.route("**/api/sources**", async (route) => {
      if (route.request().url().endsWith("/read")) {
        const units = route.request().postDataJSON().inputUnits;
        reads.push(units);
        const factor = units === "m" ? 1000 : 1;
        await route.fulfill({
          json: {
            source: { id: "cad-source", name: "test.dxf", declaredUnits: 1 },
            shapes: [
              shape({
                kind: "cad",
                layer: "A-ROOF",
                closed: true,
                points: [
                  { x: 0, y: 0 },
                  { x: 10 * factor, y: 0 },
                  { x: 10 * factor, y: 10 * factor },
                  { x: 0, y: 10 * factor },
                ],
              }),
            ],
          },
        });
      } else
        await route.fulfill({ json: { id: "cad-source", name: "test.dxf" } });
    });
    await page.route("**/api/projects/**/schemes/*", async (route) => {
      if (route.request().method() !== "PUT") return route.fallback();
      saved = route.request().postDataJSON();
      await route.fulfill({ json: { ...saved, revision: saved.revision + 1 } });
    });
    await page.goto(
      `http://127.0.0.1:${server.address().port}/?project=${project.id}&scheme=${original.id}`,
    );

    await page.locator("canvas[data-cad-view]").waitFor();
    const upload = () =>
      page
        .locator('input[type="file"][accept=".dwg,.dxf"]')
        .setInputFiles({
          name: "test.dxf",
          mimeType: "application/dxf",
          buffer: Buffer.from("fixture"),
        });
    await upload();
    const dialog = page.locator("#cad-import-settings");
    await dialog.waitFor();
    assert.ok(await dialog.getAttribute("aria-labelledby"));
    assert.equal(await page.locator('[role="dialog"]').count(), 1);
    assert.equal(await dialog.locator("select").count(), 2);
    const units = dialog.locator("select").first();
    const layer = dialog.locator("select").nth(1);
    assert.equal(await units.inputValue(), "mm");
    await layer.selectOption("boundary");
    await units.selectOption("m");
    await page.waitForFunction(
      () =>
        document.querySelector("#cad-import-settings select")?.value === "m",
    );
    assert.equal(await layer.inputValue(), "boundary");
    assert.deepEqual(reads, ["mm", "m"]);
    await dialog.locator("button.primary").click();
    await dialog.waitFor({ state: "detached" });
    await page.keyboard.press("Control+s");
    await page.waitForResponse((r) => r.request().method() === "PUT");
    const imported = saved.shapes.find((item) => item.layer === "A-ROOF");
    assert.equal(imported.kind, "boundary");
    assert.equal(imported.points[1].x, 10000);
    await upload();
    await dialog.waitFor();
    assert.equal(await dialog.locator("select").first().inputValue(), "mm");
    await dialog.locator("button.modal-close").click();
    await dialog.waitFor({ state: "detached" });
    await page.close();
    console.log(
      "Single CAD import settings: units, layer mapping, confirm, cancel passed",
    );
  }
} finally {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
}
