export const boundaryGroupOf = (boundary) => boundary.boundaryGroup ?? 1;

export function boundaryGroups(shapes) {
  const groups = new Map();
  for (const shape of shapes.filter((x) => x.kind === "boundary")) {
    const id = boundaryGroupOf(shape);
    if (!groups.has(id)) groups.set(id, { id, count: 0 });
    groups.get(id).count++;
  }
  return [...groups.values()].sort((a, b) => a.id - b.id);
}
