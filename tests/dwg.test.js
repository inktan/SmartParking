import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Dwg } from "../server/dwg.js";
import { dwgBackend } from "../server/dwg-backend.js";
import { Store, writeJson } from "../server/store.js";
import { scheme, shape } from "../server/model.js";

test("CAD export projects terminal centreline datums without changing usable road geometry", async (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "dwg-terminal-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const dwg = new Dwg(new Store(root), { backend: "none" });
  const work = path.join(root, "dwg-work");
  fs.mkdirSync(work, { recursive: true });
  const output = path.join(work, "terminal.dwg");
  fs.writeFileSync(output, "AC1032-terminal-test");
  const aisle = shape({ kind: "road", closed: false, generated: true, width: 6000,
    points: [{ x: 0, y: 0 }, { x: 9600, y: 0 }],
    boundaryTerminals: { end: { from: { x: 9600, y: 0 }, to: { x: 10000, y: 0 } } } });
  const s = scheme({ shapes: [aisle] });
  const before = structuredClone(s);
  dwg.execute = async (_operation, payload) => {
    assert.deepEqual(payload.scheme.shapes[0].points.at(-1), { x: 10000, y: 0 });
    return { outputPath: output };
  };
  await dwg.write(s);
  assert.deepEqual(s, before);
});

test("DWG backend respects explicit workers and disabled configuration", () => {
  assert.equal(dwgBackend({ backend: "none", worker: process.execPath }), null);
  assert.equal(dwgBackend({ worker: process.execPath }).name, "external");
  assert.equal(
    dwgBackend({
      platform: "linux",
      worker: "",
      python: "/nonexistent/python",
      converter: "none",
    }).executable,
    null,
  );
});

test("missing DWG engine reports an actionable error and keeps the original", async (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "dwg-test-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const dwg = new Dwg(new Store(root), { backend: "none" });
  const buffer = Buffer.from("AC1032-original");
  const source = dwg.upload({
    originalname: "原图.dwg",
    buffer,
    size: buffer.length,
  });
  await assert.rejects(dwg.read(source.id), {
    status: 501,
    code: "CAD_ENGINE_NOT_CONFIGURED",
  });
  await assert.rejects(dwg.write(scheme()), { status: 501 });
  assert.deepEqual(
    fs.readFileSync(path.join(dwg.folder(source.id), "original.dwg")),
    buffer,
  );
  assert.equal(dwg.status().verified, false);
});

test("native DWG handles survive unchanged imports; edits and deletions replace only their originals", async (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "dwg-test-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const dwg = new Dwg(new Store(root), { backend: "none" });
  dwg.backend = { name: "ezdxf" };
  const buffer = Buffer.from("AC1032-original");
  const source = dwg.upload({
    originalname: "原图.dwg",
    buffer,
    size: buffer.length,
  });
  const originals = ["A", "B", "C"].map((sourceHandle) =>
    shape({
      kind: "cad",
      sourceHandle,
      sourceId: source.id,
      closed: false,
      points: [
        { x: 0, y: 0 },
        { x: 1000, y: 2000 },
      ],
    }),
  );
  writeJson(path.join(dwg.folder(source.id), "preview.json"), originals);
  fs.writeFileSync(
    path.join(dwg.folder(source.id), "normalized.dxf"),
    "test snapshot",
  );
  const output = path.join(root, "dwg-work", "test", "output.dwg");
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, Buffer.from("AC1032-test-output"));
  let payload;
  dwg.execute = async (_operation, value) => {
    payload = value;
    return { success: true, outputPath: output };
  };
  const unchanged = {
    ...originals[0],
    kind: "boundary",
    points: originals[0].points.map(({ x, y }) => ({ y, x })),
  };
  const changed = {
    ...originals[1],
    points: [
      { x: 0, y: 0 },
      { x: 3000, y: 4000 },
    ],
  };
  await dwg.write(scheme({ sources: [source], shapes: [unchanged, changed] }));
  assert.deepEqual(payload.sources[0].replacedHandles, ["B", "C"]);
  assert.deepEqual(
    payload.scheme.shapes.map((s) => s.sourceHandle),
    ["B"],
  );
  assert.equal(dwg.status().verified, false);
  dwg.execute = async () => ({
    success: true,
    outputPath: path.join(root, "sources", "wrong.dwg"),
  });
  await assert.rejects(dwg.write(scheme()), { code: "INVALID_WORKER_OUTPUT" });
  await assert.rejects(dwg.write(scheme(), "dxf"), {
    code: "INVALID_WORKER_OUTPUT",
  });
  fs.writeFileSync(output, Buffer.from("not a DWG"));
  dwg.execute = async () => ({ success: true, outputPath: output });
  await assert.rejects(dwg.write(scheme()), { code: "INVALID_WORKER_OUTPUT" });
  writeJson(
    path.join(dwg.folder(source.id), "preview.json"),
    originals.map((x) =>
      x.sourceHandle === "B" ? { ...x, nativePartial: true } : x,
    ),
  );
  await assert.rejects(
    dwg.write(scheme({ sources: [source], shapes: [changed] })),
    {
      code: "DWG_UNSUPPORTED_BLOCK_EDIT",
      status: 422,
    },
  );
  fs.unlinkSync(path.join(dwg.folder(source.id), "normalized.dxf"));
  await assert.rejects(dwg.write(scheme({ sources: [source], shapes: [changed] })), {
    code: "CAD_SOURCE_REIMPORT_REQUIRED", status: 409,
  });
});
