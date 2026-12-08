import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { dwgBackend } from "../server/dwg-backend.js";
import { Dwg } from "../server/dwg.js";
import { Store } from "../server/store.js";
import { scheme, shape } from "../server/model.js";

const backend = dwgBackend({ worker: "", converter: "none" });
const available =
  backend?.executable &&
  spawnSync(backend.executable, ["-c", "import ezdxf"], { windowsHide: true })
    .status === 0;

test(
  "Python backend reads/writes real DXF without a converter and explicitly rejects DWG",
  {
    skip: available
      ? false
      : "Run tools/setup-cad.ps1 or install requirements-cad.txt first",
  },
  async (t) => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "cad-python-"));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const dwg = new Dwg(new Store(root), { worker: "", converter: "none" });
    const value = scheme({
      shapes: [
        shape({
          kind: "parking",
          layer: "车位",
          label: "A01",
          points: [
            { x: 0, y: 0 },
            { x: 2500, y: 0 },
            { x: 2500, y: 6000 },
            { x: 0, y: 6000 },
          ],
        }),
      ],
    });
    const buffer = await dwg.write(value, "dxf");
    const source = dwg.upload({
      originalname: "原图.dxf",
      buffer,
      size: buffer.length,
    });
    const result = await dwg.read(source.id);
    assert.equal(result.shapes.length, 2);
    assert.ok(result.shapes.some((s) => s.label === "A01"));
    assert.equal(dwg.status().dwgRead, false);
    assert.equal(dwg.status().dwgWrite, false);
    assert.equal(dwg.status().verified, false);
    assert.equal(dwg.status().dxfVerified, true);
    await assert.rejects(dwg.write(value), { code: "CAD_CONVERTER_MISSING" });
    assert.deepEqual(
      fs.readFileSync(path.join(dwg.folder(source.id), "original.dxf")),
      buffer,
    );
  },
);
