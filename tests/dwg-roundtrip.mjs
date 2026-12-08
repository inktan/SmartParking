// Real converter integration: intentionally separate from portable unit tests.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import express from "express";
import { createApi, errorHandler } from "../server/api.js";
import { scheme, shape } from "../server/model.js";

const root = path.resolve(import.meta.dirname, "..");
const dataRoot = fs.mkdtempSync(path.join(os.tmpdir(), "dwg-roundtrip-"));
const context = createApi({ root, dataRoot });
const app = express();
app.use("/api", context.api);
app.use(errorHandler);
const server = app.listen(0, "127.0.0.1");
await new Promise((resolve) => server.once("listening", resolve));
const base = `http://127.0.0.1:${server.address().port}/api`;
async function json(url, body) {
  const response = await fetch(base + url, {
    method: body === undefined ? "GET" : "POST",
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const result = await response.json();
  assert.equal(response.status, 200, JSON.stringify(result));
  return result;
}
async function write(value, format = "dwg") {
  const response = await fetch(base + "/export/" + format, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(value),
  });
  assert.equal(response.status, 200, await response.clone().text());
  const buffer = Buffer.from(await response.arrayBuffer());
  if (format === "dwg")
    assert.equal(buffer.subarray(0, 6).toString(), "AC1032");
  else assert.ok(buffer.toString().includes("SECTION"));
  return buffer;
}
async function read(buffer, format = "dwg") {
  const data = new FormData();
  data.append("file", new Blob([buffer]), "中文往返验收." + format);
  const response = await fetch(base + "/sources", {
    method: "POST",
    body: data,
  });
  assert.equal(response.status, 200);
  const source = await response.json();
  return { source, ...(await json(`/sources/${source.id}/read`, {})) };
}
try {
  assert.equal(
    (await json("/dwg/status")).configured,
    true,
    "Python/ezdxf and a standalone DWG converter are required.",
  );
  const original = scheme({
    shapes: [
      shape({
        kind: "parking",
        layer: "中文车位",
        label: "A01",
        points: [
          { x: 0, y: 0 },
          { x: 2500, y: 0 },
          { x: 2500, y: 6000 },
          { x: 0, y: 6000 },
        ],
      }),
      shape({
        kind: "cad",
        layer: "圆弧",
        closed: false,
        points: [
          { x: 11000, y: 10000 },
          { x: 10000, y: 11000 },
        ],
        arcCenter: { x: 10000, y: 10000 },
        arcRadius: 1000,
        arcStart: 0,
        arcSweep: Math.PI / 2,
      }),
    ],
  });
  const firstBytes = await write(original);
  const dxfBytes = await write(original, "dxf");
  const dxfRead = await read(dxfBytes, "dxf");
  assert.equal(dxfRead.source.format, "dxf");
  assert.equal(dxfRead.shapes.length, 3);
  const dxfToDwg = await read(
    await write(scheme({ sources: [dxfRead.source], shapes: dxfRead.shapes })),
  );
  assert.equal(dxfToDwg.shapes.length, 3);
  const first = await read(firstBytes);
  assert.equal(first.shapes.length, 3);
  assert.ok(
    first.shapes.some((s) => s.layer === "中文车位" && s.label === "A01"),
  );
  assert.ok(first.shapes.some((s) => s.arcRadius === 1000));
  const unchanged = await read(
    await write(scheme({ sources: [first.source], shapes: first.shapes })),
  );
  assert.equal(
    unchanged.shapes.length,
    3,
    "Native imports must not be duplicated",
  );
  assert.ok(unchanged.shapes.some((s) => s.entityType === "AcDbArc"));
  const edited = first.shapes
    .filter((s) => s.layer === "中文车位")
    .map((s) => ({
      ...s,
      points: s.points.map((p) => ({ x: p.x + 500, y: p.y })),
    }));
  const editedBytes = await write(
    scheme({ sources: [first.source], shapes: edited }),
  );
  const editedResult = await read(editedBytes);
  assert.equal(
    editedResult.shapes.length,
    2,
    "Deleted arc must not return in exported drawing",
  );
  assert.equal(editedResult.shapes.find((s) => s.closed).points[0].x, 500);
  assert.equal(
    editedResult.shapes.find((s) => s.label === "A01").points[0].x,
    1750,
  );
  const status = await json("/dwg/status");
  assert.equal(status.verified, true);
  assert.equal(status.code, "DWG_READY");
  const filled = scheme({
    shapes: [
      shape({
        kind: "region",
        layer: "带孔填充",
        closed: true,
        points: [
          { x: 0, y: 0 },
          { x: 10000, y: 0 },
          { x: 10000, y: 10000 },
          { x: 0, y: 10000 },
        ],
        holes: [
          [
            { x: 2000, y: 2000 },
            { x: 4000, y: 2000 },
            { x: 4000, y: 4000 },
            { x: 2000, y: 4000 },
          ],
        ],
        appearance: {
          fillType: "solid",
          fillColor: "#88bbdd",
          fillOpacity: 0.5,
        },
      }),
    ],
  });
  const filledRead = await read(await write(filled));
  const hatch = filledRead.shapes.find((s) => s.entityType === "HATCH");
  assert.ok(hatch, "DWG conversion must preserve a real HATCH entity");
  assert.equal(hatch.closed, true);
  assert.equal(hatch.holes.length, 1);
  assert.equal(hatch.appearance.fillType, "solid");
  const hatchRoundtrip = await read(
    await write(
      scheme({ sources: [filledRead.source], shapes: filledRead.shapes }),
    ),
  );
  assert.equal(
    hatchRoundtrip.shapes.filter((s) => s.entityType === "HATCH").length,
    1,
  );
  assert.equal(
    hatchRoundtrip.shapes.find((s) => s.entityType === "HATCH").holes.length,
    1,
  );
  fs.mkdirSync(path.join(root, "test-results"), { recursive: true });
  fs.writeFileSync(
    path.join(root, "test-results", "dwg-roundtrip.dwg"),
    editedBytes,
  );
  console.log(
    "ezdxf + standalone converter API roundtrip passed: DXF/DWG, native arcs, Chinese layers/text, edits/deletions, AC1032.",
  );
} finally {
  await context.jobs.close();
  server.closeAllConnections();
  await new Promise((resolve) => server.close(resolve));
  fs.rmSync(dataRoot, { recursive: true, force: true });
}
