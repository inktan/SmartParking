import * as G from "./geometry.js";
import { fail } from "./model.js";
import {
  SCHEME_OBJECT_LIMIT,
  SCHEME_OBJECT_LIMIT_LABEL,
} from "../src/limits.js";

export function assertObjectBudget(s, extra = 1) {
  if (s.shapes.length + extra > SCHEME_OBJECT_LIMIT)
    fail(
      422,
      "CALCULATION_OBJECT_LIMIT",
      `排布达到单方案 ${SCHEME_OBJECT_LIMIT_LABEL} 个对象上限，已停止继续生成；请核对缩放系数，或缩小局部计算区`,
    );
}

export function assertRoutingBudget(s) {
  const p = s.parameters,
    boundary = G.boundary(s);
  const obstacles = G.obstacles({
    ...s,
    shapes: s.shapes.filter(
      (x) => !(x.kind === "column" && x.generated && !x.locked),
    ),
  });
  const free = obstacles.length
    ? boundary.difference(G.union(obstacles.map((x) => x.g)))
    : boundary;
  const width = p.allowMini ? Math.min(p.bayWidth, p.miniWidth) : p.bayWidth;
  const length = p.allowMini
    ? Math.min(p.bayLength, p.miniLength)
    : p.bayLength;
  const estimated = Math.floor(
    free.getArea() / (width * (length + p.roadWidth / 2)),
  );
  if (estimated > SCHEME_OBJECT_LIMIT) {
    const box = boundary.getEnvelopeInternal();
    fail(
      422,
      "CALCULATION_SCALE_LIMIT",
      `计算范围约 ${(box.getWidth() / 1000).toFixed(1)} × ${(box.getHeight() / 1000).toFixed(1)} 米，按当前车位和车道尺寸估算约 ${estimated.toLocaleString("en-US")} 个车位，超出单方案 ${SCHEME_OBJECT_LIMIT_LABEL} 个对象的处理规模；请核对图形缩放系数，或选择较小的局部区域分批计算`,
    );
  }
}
