import { chromium, expect } from "@playwright/test";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";

const root = path.resolve(import.meta.dirname, "..");
const dataRoot = fs.mkdtempSync(path.join(os.tmpdir(), "dwg-browser-"));
const base = "http://127.0.0.1:15189";
const service = spawn(process.execPath, ["server/index.js", "--production"], {
  cwd: root,
  windowsHide: true,
  stdio: "pipe",
  env: {
    ...process.env,
    PORT: "15189",
    HOST: "127.0.0.1",
    GARAGE_DATA: dataRoot,
  },
});
let logs = "";
service.stdout.on("data", (s) => (logs += s));
service.stderr.on("data", (s) => (logs += s));
let browser;
try {
  await expect
    .poll(async () => {
      if (service.exitCode !== null) throw Error(logs);
      return fetch(base + "/api/health")
        .then((r) => r.ok)
        .catch(() => false);
    })
    .toBe(true);
  const project = await (
    await fetch(base + "/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "DWG 网页验收" }),
    })
  ).json();
  browser = await chromium.launch({
    executablePath:
      process.env.CHROME_PATH ||
      "C:/Program Files/Google/Chrome/Application/chrome.exe",
    headless: true,
  });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  const errors = [];
  page.on("response", async (response) => {
    if (response.url().endsWith("/api/export/dwg") && !response.ok())
      console.error(
        "DWG export failed:",
        response.status(),
        await response.text(),
      );
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(
    `${base}/?project=${project.id}&scheme=${project.schemes[0].id}`,
  );
  await page.locator('canvas[aria-label="停车方案设计画布"]').waitFor();
  await page
    .locator('input[type="file"][accept=".dwg,.dxf"]')
    .setInputFiles(path.join(root, "test-results", "dwg-roundtrip.dwg"));
  await expect(
    page.getByRole("heading", { name: "CAD 导入设置" }),
  ).toBeVisible({ timeout: 30000 });
  // Before confirmation, imported source must not enter the saved scheme.
  assert.equal(
    (await (await fetch(base + `/api/projects/${project.id}`)).json())
      .schemes[0].sources.length,
    0,
  );
  await page.getByRole("button", { name: "确认导入", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "CAD 导入设置" }),
  ).toHaveCount(0);
  await page.keyboard.press("Control+s");
  await expect
    .poll(
      async () =>
        (await (await fetch(base + `/api/projects/${project.id}`)).json())
          .schemes[0].sources.length,
    )
    .toBe(1);
  await page.getByRole("button", { name: "文件 ▾", exact: true }).click();
  await page
    .locator("#file-dropdown summary")
    .filter({ hasText: /^导出$/ })
    .click();
  const downloadPromise = page.waitForEvent("download", { timeout: 30000 });
  downloadPromise.catch(() => {});
  await page
    .getByRole("button", { name: "导出 DWG", exact: true })
    .last()
    .click();
  const download = await downloadPromise;
  const output = path.join(root, "test-results", "dwg-browser-export.dwg");
  await download.saveAs(output);
  assert.equal(fs.readFileSync(output).subarray(0, 6).toString(), "AC1032");
  assert.deepEqual(errors, []);
  await page.screenshot({
    path: path.join(root, "test-results", "dwg-browser.png"),
  });
  console.log(
    "DWG browser import, confirmation, save and real DWG download passed.",
  );
} finally {
  await browser?.close();
  service.kill();
  await new Promise((resolve) =>
    service.exitCode !== null ? resolve() : service.once("exit", resolve),
  );
  fs.rmSync(dataRoot, { recursive: true, force: true });
}
