import { test } from "node:test";
import assert from "node:assert/strict";
import * as G from "../server/geometry.js";
import { scheme, shape } from "../server/model.js";
import { run } from "../server/engine.js";
import { localRegionScheme } from "../server/boundary-groups.js";
import {
  assertRoutingBudget,
  assertObjectBudget,
} from "../server/calculation-budget.js";
import { SCHEME_OBJECT_LIMIT } from "../src/limits.js";
import { setNetworkPublisher } from "../server/calculation-monitor.js";

test("kilometre-scale designs stop before generating candidates or road previews", () => {
  const s = scheme({
    shapes: [
      shape({ kind: "boundary", points: G.rect(0, 0, 6428409, 8292404) }),
    ],
  });
  const before = JSON.stringify(s),
    candidates = [];
  let previews = 0;
  setNetworkPublisher(() => previews++);
  try {
    assert.throws(
      () => run(s, { operation: "routes" }, () => {}, candidates),
      (error) =>
        error.code === "CALCULATION_SCALE_LIMIT" &&
        error.message.includes("6428.4") &&
        error.message.includes("100,000") &&
        error.message.includes("缩放系数"),
    );
    assert.equal(previews, 0);
    assert.equal(candidates.length, 0);
    assert.equal(JSON.stringify(s), before);
  } finally {
    setNetworkPublisher(null);
  }
});

test("local and long narrow design areas are budgeted by usable area instead of overall extent", () => {
  const region = shape({ kind: "region", points: G.rect(0, 0, 60000, 40000) });
  const s = scheme({
    shapes: [
      shape({ kind: "boundary", points: G.rect(0, 0, 6000000, 8000000) }),
      region,
    ],
  });
  assert.doesNotThrow(() =>
    assertRoutingBudget(localRegionScheme(s, region.id)),
  );
  assert.doesNotThrow(() =>
    assertRoutingBudget(
      scheme({
        shapes: [
          shape({
            kind: "boundary",
            points: G.rect(0, 0, 3000000, 20000),
          }),
        ],
      }),
    ),
  );
});

test("the object budget rejects an addition before allocation and still permits the exact limit", () => {
  const s = { shapes: new Array(SCHEME_OBJECT_LIMIT - 1).fill(null) };
  assert.doesNotThrow(() => assertObjectBudget(s));
  assert.throws(() => assertObjectBudget(s, 2), {
    code: "CALCULATION_OBJECT_LIMIT",
  });
  s.shapes.push(null);
  assert.doesNotThrow(() => assertObjectBudget(s, 0));
  assert.throws(() => assertObjectBudget(s), {
    code: "CALCULATION_OBJECT_LIMIT",
  });
  assert.equal(s.shapes.length, SCHEME_OBJECT_LIMIT);
});
