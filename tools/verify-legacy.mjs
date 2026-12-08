// Optional one-time differential audit. The application never invokes the legacy server.
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { run, check } from "../server/engine.js";
import { statistics } from "../server/statistics.js";
import { returnQuery } from "../server/roads.js";
import { scheme, shape, point } from "../server/model.js";
import * as G from "../server/geometry.js";

const legacy = "http://127.0.0.1:5190/api",
  headers = {
    "Content-Type": "application/json",
    "X-Editor-Id": "migration-parity-audit-editor",
  };
async function api(url, method = "GET", body) {
  const r = await fetch(legacy + url, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const v = await r.json();
  if (!r.ok) throw Error(JSON.stringify(v));
  return v;
}
function compare(a, b, where = "") {
  if (typeof a === "number" && typeof b === "number") {
    assert.ok(
      Math.abs(a - b) <= Math.max(1e-6, Math.abs(a) * 1e-9),
      `${where}: ${a} != ${b}`,
    );
    return;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    assert.equal(a.length, b.length, where);
    a.forEach((v, i) => compare(v, b[i], where + "." + i));
    return;
  }
  if (a && b && typeof a === "object" && typeof b === "object") {
    assert.deepEqual(Object.keys(a).sort(), Object.keys(b).sort(), where);
    for (const k of Object.keys(a)) compare(a[k], b[k], where + "." + k);
    return;
  }
  assert.equal(a, b, where);
}
const canonical = (s) =>
  s.shapes
    .map((x) => ({
      kind: x.kind,
      points: x.points.map((p) => [
        Number(p.x.toFixed(4)),
        Number(p.y.toFixed(4)),
      ]),
      holes: (x.holes ?? []).map((h) =>
        h.map((p) => [Number(p.x.toFixed(4)), Number(p.y.toFixed(4))]),
      ),
      label: x.label,
      parkingType: x.parkingType,
      closed: x.closed,
      width: x.width,
      arcRadius: x.arcRadius,
    }))
    .sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
const fixtures = [
  scheme({
    shapes: [
      shape({ kind: "boundary", points: G.rect(0, 0, 60000, 40000) }),
      shape({
        kind: "road",
        closed: false,
        width: 6000,
        points: [point(-29000, 0), point(29000, 0)],
      }),
    ],
  }),
];
for (const file of fs
  .readdirSync("data/projects")
  .filter((x) => x.endsWith(".json"))) {
  const p = JSON.parse(
    fs.readFileSync(path.join("data/projects", file), "utf8"),
  );
  fixtures.push(...p.schemes);
}
for (const [i, s] of fixtures.entries()) {
  G.validate(s);
  compare(await api("/analyze", "POST", s), statistics(s), `metrics[${i}]`);
  console.log("Metrics match:", i, s.name, s.shapes.length);
}
const s = fixtures[0],
  p = await api("/projects", "POST", {
    name: "Node migration differential audit",
  }),
  sid = p.schemes[0].id,
  scope = `/projects/${p.id}/schemes/${sid}`;
const operations = [
  "check",
  "document",
  "layout",
  "columns",
  "number",
  "outline",
  "chamfer",
  "break-roads",
  "routes",
];
for (const operation of operations) {
  const latest = (await api("/projects/" + p.id)).schemes[0],
    saved = await api(scope, "PUT", {
      ...s,
      id: sid,
      revision: latest.revision,
    });
  const j = await api(scope + "/jobs", "POST", {
    operation,
    revision: saved.revision,
  });
  let result;
  for (let i = 0; i < 1000; i++) {
    result = await api("/jobs/" + j.id);
    if (!["running", "queued"].includes(result.status)) break;
    await new Promise((r) => setTimeout(r, 20));
  }
  assert.equal(result.status, "completed", result.message);
  const candidates = [],
    node = run(saved, { operation }, () => {}, candidates);
  compare(result.metrics, statistics(node), operation + ".metrics");
  if (operation !== "routes")
    compare(canonical(result.result), canonical(node), operation + ".shapes");
  assert.deepEqual(
    result.issues.map((x) => x.code).sort(),
    check(node)
      .map((x) => x.code)
      .sort(),
    operation + ".issues",
  );
  compare(result.candidates, candidates, operation + ".candidates");
  console.log("Operation matches:", operation, node.shapes.length);
}
compare(
  (await api("/analyze/return", "POST", s)).issues,
  returnQuery(s),
  "returnQuery",
);
console.log("Differential audit passed");

// More demanding inputs: intersections, existing parking and obstacles, selected regions.
const busy = fixtures.find((x) => x.shapes.length > 100);
const selected = scheme({
  shapes: [
    ...structuredClone(s.shapes),
    shape({ kind: "region", points: G.rect(0, 10000, 10000, 10000) }),
    shape({ kind: "column", points: G.rect(-10000, 10000, 500, 500) }),
    shape({ kind: "column", points: G.rect(0, 10000, 500, 500) }),
    shape({ kind: "column", points: G.rect(10000, 10000, 500, 500) }),
    shape({
      kind: "road",
      closed: false,
      width: 6000,
      points: [point(0, -19000), point(0, 19000)],
    }),
  ],
});
const region = selected.shapes.find((x) => x.kind === "region");
const cases = [
  ...["document", "columns", "chamfer", "check"].map((operation) => [
    busy,
    { operation },
  ]),
  [selected, { operation: "chamfer" }],
  [selected, { operation: "break-roads" }],
  [
    selected,
    {
      operation: "grid",
      regionPoints: G.rect(0, 10000, 25000, 5000),
      location: point(0, 16000),
    },
  ],
  [
    selected,
    {
      operation: "dimensions",
      regionPoints: G.rect(0, 10000, 25000, 5000),
      location: point(0, 16000),
    },
  ],
  [selected, { operation: "rooms", targetId: region.id }],
  [selected, { operation: "hole", targetId: region.id }],
  [selected, { operation: "offset", targetId: region.id, value: 100 }],
].filter(([input]) => input);
for (const [input, request] of cases) {
  const latest = (await api("/projects/" + p.id)).schemes[0],
    saved = await api(scope, "PUT", {
      ...input,
      id: sid,
      revision: latest.revision,
    });
  const j = await api(scope + "/jobs", "POST", {
    ...request,
    revision: saved.revision,
  });
  let result;
  for (let i = 0; i < 1500; i++) {
    result = await api("/jobs/" + j.id);
    if (!["running", "queued"].includes(result.status)) break;
    await new Promise((r) => setTimeout(r, 20));
  }
  assert.equal(result.status, "completed", result.message);
  const node = run(saved, request);
  compare(
    result.metrics,
    statistics(node),
    request.operation + ".complex.metrics",
  );
  compare(
    canonical(result.result),
    canonical(node),
    request.operation + ".complex.shapes",
  );
  assert.deepEqual(
    result.issues.map((x) => x.code).sort(),
    check(node)
      .map((x) => x.code)
      .sort(),
    request.operation + ".complex.issues",
  );
  console.log(
    "Complex operation matches:",
    request.operation,
    input.shapes.length,
    node.shapes.length,
  );
}
