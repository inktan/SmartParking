import * as G from "./geometry.js";
import { phase, gauge, counter, pulse } from "./calculation-monitor.js";
import { shape, point, distance, fail } from "./model.js";
import { lockedParkingAccess } from "./parking-access.js";

export function parkingRows(s) {
  const groups = [];
  for (const car of s.shapes.filter(
    (x) =>
      x.kind === "parking" &&
      !["parallel", "end"].includes(x.parkingType) &&
      x.points.length === 4,
  )) {
    const [a, b, c, d] = car.points,
      w = distance(a, b),
      h = distance(a, d);
    if (
      w < 1 ||
      h < 1 ||
      Math.abs((b.x - a.x) * (d.x - a.x) + (b.y - a.y) * (d.y - a.y)) >
        w * h * 1e-6 ||
      Math.hypot(c.x - b.x - d.x + a.x, c.y - b.y - d.y + a.y) > 1
    )
      continue;
    let ux = (b.x - a.x) / w,
      uy = (b.y - a.y) / w;
    if (ux < -1e-6 || (Math.abs(ux) < 1e-6 && uy < 0)) {
      ux = -ux;
      uy = -uy;
    }
    const u = point(ux, uy),
      v = point(-uy, ux),
      project = (p) => p.x * u.x + p.y * u.y;
    const front = a.x * v.x + a.y * v.y,
      rear = d.x * v.x + d.y * v.y;
    const slot = {
      car,
      low: Math.min(project(a), project(b)),
      high: Math.max(project(a), project(b)),
    };
    let group = groups.find(
      (x) =>
        Math.abs(x.u.x - u.x) + Math.abs(x.u.y - u.y) < 1e-5 &&
        Math.abs(x.front - front) < 2 &&
        Math.abs(x.rear - rear) < 2,
    );
    if (!group) {
      group = { u, v, front, rear, h, slots: [] };
      groups.push(group);
    }
    group.slots.push(slot);
  }
  const rows = [];
  for (const group of groups) {
    let row;
    for (const slot of group.slots.sort((a, b) => a.low - b.low)) {
      if (
        !row ||
        slot.low - row.high >
          Math.max(1000, 2 * (s.parameters.columnSize + s.parameters.clearance))
      ) {
        row = { ...group, slots: [], low: slot.low, high: slot.high };
        rows.push(row);
      }
      row.slots.push(slot);
      row.high = Math.max(row.high, slot.high);
    }
  }
  return rows;
}

// A longer occupied row supplies actual bay divisions (including column gaps),
// rather than giving the opposite row another independent scan origin.
export function alignBackToBack(s, modifiableIds, target = null) {
  const rows = phase("识别停车排", () => parkingRows(s)),
    pairs = [];
  const fixed = (row) =>
    row.slots.some(({ car }) => !modifiableIds.has(car.id));
  for (let i = 0; i < rows.length; i++)
    for (let j = i + 1; j < rows.length; j++) {
      const a = rows[i],
        b = rows[j];
      if (
        Math.abs(a.u.x - b.u.x) + Math.abs(a.u.y - b.u.y) > 1e-5 ||
        (a.rear - a.front) * (b.rear - b.front) >= 0 ||
        Math.abs(a.rear - b.rear) >
          Math.max(10, Math.min(100, s.parameters.clearance)) ||
        Math.min(a.high, b.high) - Math.max(a.low, b.low) < 1000
      )
        continue;
      const [reference, opposite] =
        fixed(a) !== fixed(b)
          ? fixed(a)
            ? [a, b]
            : [b, a]
          : a.high - a.low >= b.high - b.low
            ? [a, b]
            : [b, a];
      pairs.push({
        reference,
        opposite,
        priority: (fixed(reference) ? 1e9 : 0) + reference.high - reference.low,
      });
    }
  const frozen = new Set(),
    changed = new Set();
  const bound = G.buffer(G.boundary(s), -s.parameters.wallThickness);
  const roads = new G.SpatialIndex();
  roads.add(G.roadSpace(s));
  for (const road of s.shapes.filter((x) => x.kind === "road"))
    roads.add(G.footprint(road, s.parameters));
  const obstacles = new G.SpatialIndex();
  for (const o of G.obstacles(s)) obstacles.add(o.g);
  for (const access of lockedParkingAccess(s)) obstacles.add(access.forecourt);
  const occupied = new G.SpatialIndex(),
    parkingGeometries = new Map();
  phase("建立对齐占用索引", () => {
    for (const car of s.shapes.filter((x) => x.kind === "parking")) {
      const g = G.geometry(car);
      parkingGeometries.set(car.id, g);
      occupied.add(g);
    }
  });
  for (const { reference, opposite } of pairs.sort(
    (a, b) => b.priority - a.priority,
  )) {
    counter("alignmentPairsVisited");
    gauge("alignmentPairs", pairs.length);
    pulse();
    if (frozen.has(opposite) || changed.has(reference) || changed.has(opposite))
      continue;
    const close = (a, b) =>
      Math.abs(a.low - b.low) <= 1 && Math.abs(a.high - b.high) <= 1;
    const sharesBack = (slot) =>
      slot.high > reference.low + 1 && slot.low < reference.high - 1;
    for (const slot of opposite.slots.filter(
      (slot) => !modifiableIds.has(slot.car.id) && sharesBack(slot),
    ))
      if (!reference.slots.some((other) => close(slot, other)))
        fail(
          422,
          "LOCKED_ROW_ALIGNMENT",
          "背靠背的固定车位分隔线不一致，请先调整固定车位或解锁其中一排",
        );
    const editable = opposite.slots.filter(
      (slot) => modifiableIds.has(slot.car.id) && sharesBack(slot),
    );
    if (!editable.length) {
      frozen.add(reference);
      frozen.add(opposite);
      continue;
    }
    const removed = new Set(editable.map(({ car }) => car.id));
    for (const id of removed) {
      occupied.remove(parkingGeometries.get(id));
      parkingGeometries.delete(id);
    }
    const { u, v } = reference;
    const reflect = (p) => {
      const x = p.x * u.x + p.y * u.y;
      const y =
        opposite.rear -
        ((p.x * v.x + p.y * v.y - reference.rear) * opposite.h) / reference.h;
      return point(x * u.x + y * v.x, x * u.y + y * v.y);
    };
    const replacements = [];
    for (const slot of reference.slots) {
      if (
        slot.low < opposite.low - 1 ||
        slot.high > opposite.high + 1 ||
        opposite.slots.some((x) => !removed.has(x.car.id) && close(x, slot))
      )
        continue;
      const template =
        opposite.slots.find(
          (candidate) =>
            Math.abs(candidate.high - candidate.low - (slot.high - slot.low)) <=
            1,
        )?.car ?? (Math.abs(reference.h - opposite.h) <= 2 ? slot.car : null);
      if (!template)
        fail(
          422,
          "ROW_TYPE_ALIGNMENT",
          "背靠背两排车位尺寸无法对应，请统一车位宽度后重新排布",
        );
      const points = slot.car.points.map(reflect),
        g = G.polygon(points);
      if (
        !bound.covers(g) ||
        (target && !target.covers(g)) ||
        roads.query(g).some((o) => G.collides(g, o)) ||
        obstacles.query(g).some((o) => G.collides(g, o)) ||
        occupied.query(g).some((o) => G.collides(g, o))
      )
        continue;
      const car = shape({
        kind: "parking",
        points,
        generated: true,
        role: "original-circle",
        layer: template.layer,
        parkingType: template.parkingType,
        symbolId: template.symbolId,
        capacity: template.capacity,
      });
      replacements.push(car);
      occupied.add(g);
      parkingGeometries.set(car.id, g);
    }
    s.shapes = s.shapes.filter((x) => !removed.has(x.id));
    s.shapes.push(...replacements);
    for (const car of replacements) modifiableIds.add(car.id);
    frozen.add(reference);
    changed.add(opposite);
  }
}
