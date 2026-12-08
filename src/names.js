export function uniqueName(value, items) {
  const base = String(value ?? "").trim().slice(0, 100) || "未命名";
  const used = new Set(items.map((item) => item.name));
  if (!used.has(base)) return base;
  for (let number = 2; ; number++) {
    const suffix = ` (${number})`;
    const name = base.slice(0, 100 - suffix.length) + suffix;
    if (!used.has(name)) return name;
  }
}
