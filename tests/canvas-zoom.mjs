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
  for (const deviceScaleFactor of [1, 2]) {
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
    await page.goto(
      `http://127.0.0.1:${server.address().port}/?project=${project.id}&scheme=${original.id}`,
    );
    const canvas = page.locator("canvas[data-cad-view]");
    await canvas.waitFor({ timeout: 10000 }).catch(async (error) => {
      console.error(await page.locator("body").innerText());
      throw error;
    });
    await page.waitForFunction(() => {
      const view = document.querySelector("canvas[data-cad-view]")?.dataset
        .cadView;
      return view && JSON.parse(view).s !== 0.0075;
    });
    const box = await canvas.boundingBox();
    const read = async () =>
      JSON.parse(await canvas.getAttribute("data-cad-view"));
    const fittedScale = (await read()).s;
    assert.ok(fittedScale < 1e-4, "fixture must fit below the old zoom limit");
    const frame = () =>
      page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          ),
      );
    for (const point of [
      { x: 130, y: 170 },
      { x: box.width * 0.73, y: box.height * 0.62 },
    ]) {
      point.x = Math.round(box.x + point.x) - box.x;
      point.y = Math.round(box.y + point.y) - box.y;
      await page.mouse.move(box.x + point.x, box.y + point.y);
      for (const delta of [120, -120]) {
        let unchanged = 0;
        for (let n = 0; n < 220; n++) {
          const before = await read();
          await page.mouse.wheel(0, delta);
          await frame();
          const after = await read();
          const ratio = after.s / before.s;
          assert.ok(
            Math.abs(after.x - (point.x + (before.x - point.x) * ratio)) < 1e-7,
            "cursor x anchor drifted",
          );
          assert.ok(
            Math.abs(after.y - (point.y + (before.y - point.y) * ratio)) < 1e-7,
            "cursor y anchor drifted",
          );
          unchanged = after.s === before.s ? unchanged + 1 : 0;
          if (unchanged === 3) break;
        }
        assert.equal(unchanged, 3, "zoom limit must settle without drift");
        if (delta > 0) {
          assert.ok(
            (await read()).s <= fittedScale / 99,
            "large drawing must shrink beyond its fitted view",
          );
        } else assert.equal((await read()).s, 0.2);
      }
    }
    await page.close();
    console.log(
      `Cursor zoom and both limits passed at device scale ${deviceScaleFactor}`,
    );
  }
} finally {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
}
