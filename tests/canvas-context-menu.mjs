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
  for (const scenario of [
    "actions",
    "types",
    "area",
    "boundary",
    "multi",
    "dismiss",
    "convert",
    "join",
  ]) {
    const object = shape({
      kind: ["convert", "join"].includes(scenario)
        ? "cad"
        : scenario === "boundary"
          ? "boundary"
          : scenario === "area"
            ? "region"
            : "parking",
      layer: "菜单测试",
      closed: !["convert", "join"].includes(scenario),
      sourceHandle: "original-handle",
      points: [
        { x: 0, y: 0 },
        { x: 6000, y: 0 },
        { x: 6000, y: 2500 },
        { x: 0, y: 2500 },
      ],
    });
    const other = shape({
      kind: "parking",
      layer: "菜单测试",
      locked: true,
      points: object.points.map((point) => ({
        x: point.x + 10000,
        y: point.y,
      })),
    });
    const edges = object.points.map((point, index) =>
      shape({
        kind: "cad",
        closed: false,
        points: [point, object.points[(index + 1) % object.points.length]],
      }),
    );
    const original = scheme({
      shapes: scenario === "join" ? [...edges, other] : [object, other],
    });
    const project = { id: id(), name: "菜单测试", schemes: [original] };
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
    const canvas = page.locator("canvas").first();
    await canvas.waitFor({ state: "visible" });
    await page.waitForFunction(
      () =>
        JSON.parse(document.querySelector("canvas").dataset.cadView).s !==
        0.0075,
    );
    const clickShape = async (target, options = { button: "right" }) => {
      const view = JSON.parse(await canvas.getAttribute("data-cad-view"));
      const center = target.points.reduce(
        (p, point) => ({
          x: p.x + point.x / target.points.length,
          y: p.y + point.y / target.points.length,
        }),
        { x: 0, y: 0 },
      );
      if (!target.closed) {
        center.x = (target.points[0].x + target.points[1].x) / 2;
        center.y = (target.points[0].y + target.points[1].y) / 2;
      } else if (target.kind === "boundary") {
        center.x = (target.points[0].x + target.points.at(-1).x) / 2;
        center.y = (target.points[0].y + target.points.at(-1).y) / 2;
      }
      await canvas.click({
        position: {
          x: view.x + center.x * view.s,
          y: view.y - center.y * view.s,
        },
        ...options,
      });
    };
    const menu = page.getByRole("dialog", { name: "图元快捷操作" });
    const action = (name) =>
      menu.getByRole("button", { name, exact: true }).click();
    const save = async () => {
      await Promise.all([
        page.waitForResponse(
          (response) =>
            response.request().method() === "PUT" &&
            response.url().includes("/api/projects/"),
        ),
        page.keyboard.press("Control+s"),
      ]);
      return saved.shapes;
    };
    if (["area", "boundary"].includes(scenario)) {
      await clickShape(object, { button: "left" });
      assert.equal(await page.locator(".boundary-measure-popup").count(), 0);
    }
    if (scenario === "join") {
      for (let index = 0; index < edges.length; index++)
        await clickShape(edges[index], {
          button: "left",
          modifiers: index ? ["Shift"] : [],
        });
    }
    await clickShape(scenario === "join" ? edges[0] : object);
    await menu.waitFor({ state: "visible" });
    assert.equal(
      await menu.locator("button").count(),
      ["convert", "join"].includes(scenario) ? 5 : 4,
    );
    if (["convert", "join"].includes(scenario)) {
      await action(scenario === "convert" ? "转为区域" : "合并线段为区域");
      const shapes = await save();
      assert.equal(shapes.length, 2);
      const region = shapes.find((shape) => shape.kind === "region");
      assert.equal(region.closed, true);
      assert.equal(region.points.length, 4);
      assert.equal(region.appearance.fillType, "solid");
      await clickShape(region);
      await menu
        .getByRole("combobox", { name: "区域用途", exact: true })
        .selectOption("boundary");
      assert.equal(
        (await save()).find((s) => s.id === region.id).kind,
        "boundary",
      );
    } else if (scenario === "actions") {
      await action("锁定 / 解锁");
      assert.equal((await save())[0].locked, true);
      await clickShape(object);
      assert.equal(await menu.getByRole("combobox").first().isDisabled(), true);
      assert.equal(
        await menu
          .getByRole("button", { name: "旋转 90°", exact: true })
          .isDisabled(),
        true,
      );
      assert.equal(
        await menu
          .getByRole("button", { name: "删除未锁定", exact: true })
          .isDisabled(),
        true,
      );
      await action("锁定 / 解锁");
      await clickShape(object);
      await action("旋转 90°");
      let shapes = await save();
      assert.equal(shapes[0].locked, false);
      assert.ok(Math.abs(shapes[0].points[0].x - 4250) < 1e-6);
      await clickShape(shapes[0]);
      await action("复制");
      shapes = await save();
      assert.equal(shapes.length, 3);
      assert.equal(shapes[2].points[0].x, shapes[0].points[0].x + 1000);
      await page.keyboard.press("Control+z");
      assert.equal((await save()).length, 2);
      await clickShape(shapes[0]);
      await action("删除未锁定");
      assert.deepEqual(
        (await save()).map((item) => item.id),
        [other.id],
      );
    } else if (scenario === "types") {
      const select = menu.getByRole("combobox", {
        name: "类型属性",
        exact: true,
      });
      const typeId = await select
        .locator("option:not([disabled])")
        .first()
        .getAttribute("value");
      await select.selectOption(typeId);
      const shapes = await save();
      assert.equal(shapes[0].symbolId, typeId);
      assert.equal(shapes[1].symbolId, other.symbolId);
      assert.equal(shapes[0].id, object.id);
    } else if (["area", "boundary"].includes(scenario)) {
      assert.match(await menu.getByLabel("边界尺寸").innerText(), /15\.00 m²/);
      assert.equal(await page.locator(".boundary-measure-popup").count(), 0);
      await menu
        .getByRole("combobox", { name: "区域用途", exact: true })
        .selectOption("equipment");
      assert.equal((await save())[0].kind, "equipment");
    } else if (scenario === "multi") {
      await page.keyboard.press("Escape");
      await clickShape(object, { button: "left" });
      await clickShape(other, { button: "left", modifiers: ["Shift"] });
      await clickShape(object);
      assert.match(await menu.innerText(), /已选 2 个图元/);
      await action("删除未锁定");
      assert.deepEqual(
        (await save()).map((item) => item.id),
        [other.id],
      );
    } else {
      await page.keyboard.press("Escape");
      await menu.waitFor({ state: "detached" });
      await clickShape(object);
      await page.locator(".app-titlebar").click();
      await menu.waitFor({ state: "detached" });
      await clickShape(object);
      await page.mouse.wheel(0, -120);
      await menu.waitFor({ state: "detached" });
      await page.locator("#theme-toggle").click();
      await clickShape(other);
      const bounds = await menu.boundingBox();
      assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= 1440);
      assert.ok(bounds.y >= 0 && bounds.y + bounds.height <= 1000);
    }
    assert.deepEqual(errors, []);
    console.log(`${scenario}: passed`);
    await context.close();
  }
} finally {
  await browser.close();
}
