import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";
import express from "express";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createApi, errorHandler } from "../server/api.js";

const root = path.resolve(import.meta.dirname, "..");
const dataRoot = fs.mkdtempSync(path.join(os.tmpdir(), "parking-ribbon-"));
const app = express(), api = createApi({ root, dataRoot });
app.use("/api", api.api);
app.use(express.static(path.join(root, "dist")));
app.use(errorHandler);
const project = api.store.create("功能区展开验证");
const server = app.listen(0, "127.0.0.1");
let browser;
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    headless: true,
  });
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/?project=${project.id}&scheme=${project.schemes[0].id}`);
  await page.locator("canvas").first().waitFor({ state: "visible" });
  await page.clock.install();
  const ribbon = page.locator("#ribbon-panel");
  const tab = (name) => page.locator(".app-menu").getByRole("button", { name, exact: true });
  await expect(ribbon).toBeVisible();
  await expect(tab("强排工具")).toHaveCount(0);
  await expect(tab("出图工具")).toHaveCount(0);
  for (const name of ["全局寻路", "尺寸标注", "直线阵列"]) {
    await expect(ribbon.getByRole("button", { name, exact: true })).toBeVisible();
  }
  await tab("收起功能区").click();
  await expect(ribbon).toBeHidden();
  // Clicking the active tab also opens a hidden ribbon.
  await tab("智排工具").click();
  await expect(ribbon).toBeVisible();
  await page.clock.fastForward(29999);
  await expect(ribbon).toBeVisible();
  await page.clock.fastForward(1);
  await expect(ribbon).toBeVisible();
  // Tools remain available with or without button activation.
  await tab("智排工具").click();
  await page.clock.fastForward(20000);
  await ribbon.getByRole("button", { name: "调整起点", exact: true }).click();
  await page.clock.fastForward(20000);
  await expect(ribbon).toBeVisible();
  await page.clock.fastForward(10000);
  await expect(ribbon).toBeVisible();
  // Switching tabs presents the new tools and never schedules auto-hide.
  await tab("智排工具").click();
  await page.clock.fastForward(20000);
  await tab("智排工具").click();
  await expect(ribbon.getByRole("button", { name: "尺寸标注", exact: true })).toBeVisible();
  await page.clock.fastForward(20000);
  await expect(ribbon).toBeVisible();
  await page.clock.fastForward(10000);
  await expect(ribbon).toBeVisible();
  // A manually expanded ribbon remains open until explicitly collapsed.
  await tab("智排工具").click();
  await page.clock.fastForward(60000);
  await expect(ribbon).toBeVisible();
  await tab("收起功能区").click();
  await expect(ribbon).toBeHidden();
  // Tabs reveal collapsed tools, and page refresh restores the expanded default.
  await tab("智排工具").click();
  await page.clock.fastForward(15000);
  await tab("收起功能区").click();
  await tab("展开功能区").click();
  await page.clock.fastForward(30000);
  await expect(ribbon).toBeVisible();
  await tab("收起功能区").click();
  await page.reload();
  await page.locator("canvas").first().waitFor({ state: "visible" });
  await expect(ribbon).toBeVisible();
  assert.deepEqual(errors, []);
  console.log("Ribbon starts expanded, tabs reveal tools, no idle auto-hide, manual collapse and refresh defaults passed.");
} finally {
  await browser?.close();
  await api.jobs.close();
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
  fs.rmSync(dataRoot, { recursive: true, force: true });
}
