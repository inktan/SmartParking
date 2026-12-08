import { test } from "node:test";
import assert from "node:assert/strict";
import * as G from "../server/geometry.js";
import { scheme, shape } from "../server/model.js";
import { run } from "../server/engine.js";
import { setNetworkPublisher } from "../server/calculation-monitor.js";
import { assertRoadNetwork } from "../server/routing.js";

test("undersized designs explain dimensions without publishing an empty road network", () => {
  let previews = 0;
  setNetworkPublisher(() => previews++);
  try {
    for (const width of [6400, 8000]) {
      const s = scheme({
        shapes: [
          shape({ kind: "boundary", points: G.rect(0, 0, width, 8300) }),
          shape({ kind: "tower", points: G.rect(0, 0, 600, 360) }),
        ],
      });
      const before = JSON.stringify(s),
        candidates = [];
      assert.throws(
        () => run(s, { operation: "routes" }, () => {}, candidates),
        (error) =>
          error.code === "NO_FEASIBLE_ROUTES" &&
          error.message.includes("6000 mm") &&
          error.message.includes("实际尺寸") &&
          !error.message.includes("请先绘制车道"),
      );
      assert.equal(JSON.stringify(s), before);
      assert.equal(previews, 0);
      assert.ok(candidates.length >= 6);
      assert.ok(
        candidates.every((x) => !x.valid && x.code === "NO_FEASIBLE_ROUTES"),
      );
    }
  } finally {
    setNetworkPublisher(null);
  }
});

test("adequate real dimensions produce a nonempty connected network before preview", () => {
  let previews = 0;
  setNetworkPublisher((s) => {
    assert.ok(s.shapes.some((x) => x.kind === "road"));
    assertRoadNetwork(s);
    previews++;
  });
  try {
    const s = scheme({
      shapes: [
        shape({ kind: "boundary", points: G.rect(0, 0, 128000, 166000) }),
        shape({ kind: "tower", points: G.rect(0, 0, 12000, 7200) }),
      ],
    });
    const result = run(s, { operation: "routes" });
    assert.ok(previews > 0);
    assertRoadNetwork(result);
    assert.ok(result.shapes.some((x) => x.kind === "parking"));
  } finally {
    setNetworkPublisher(null);
  }
});
