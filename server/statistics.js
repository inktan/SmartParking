import * as G from "./geometry.js";
import { insertion } from "./model.js";

const names = {
  standard: "普通车位",
  parallel: "平行车位",
  large: "大型车位",
  mini: "微型车位",
  accessible: "无障碍车位",
  tandem: "子母车位",
  mechanical: "机械车位",
  fast: "快充车位",
  slow: "慢充车位",
  public: "公共车位",
  end: "回车空间",
};
const regionKinds = new Set([
  "tower",
  "opening",
  "obstacle",
  "core",
  "equipment",
  "ramp",
  "column",
  "room",
  "nonmotor",
  "nonmotor-mezzanine",
  "lightwell",
  "courtyard",
  "foyer",
  "airdefense",
  "mainnonparking",
  "toolroom",
  "substation",
]);
const ratio = (a, b) => (b > 0 ? a / b : null);
const round = (n) => (n == null ? null : Math.round(n * 100) / 100);
export function statistics(s) {
  const p = s.parameters,
    bound = s.shapes.some((x) => x.kind === "boundary") ? G.boundary(s) : null,
    inside = bound ? G.prepared(G.buffer(bound, -p.wallThickness)) : null;
  const cars = s.shapes.filter(
    (x) =>
      x.kind === "parking" && (!inside || inside.covers(G.at(insertion(x)))),
  );
  const geometry = {},
    areas = {};
  for (const k of regionKinds) {
    const gs = s.shapes.filter((x) => x.closed && x.kind === k).map(G.geometry);
    if (gs.length) {
      const g = G.union(gs);
      geometry[k] = bound ? g.intersection(bound) : g;
      areas[k] = geometry[k].getArea() / 1e6;
    }
  }
  const region = (...ks) =>
    G.union(ks.filter((k) => geometry[k]).map((k) => geometry[k]));
  const excludedKinds = [
    ...(p.deductLightwell !== false ? ["lightwell"] : []),
    ...(p.deductCourtyard !== false ? ["courtyard"] : []),
  ];
  const excluded = region(...excludedKinds),
    effectiveBoundary = bound ? bound.difference(excluded) : null,
    area = effectiveBoundary ? effectiveBoundary.getArea() / 1e6 : 0;
  const remaining = (...ks) =>
    bound ? bound.difference(region(...ks).union(excluded)).getArea() / 1e6 : 0;
  const parkingArea = remaining(
    "mainnonparking",
    "foyer",
    "core",
    "equipment",
    "nonmotor",
    "toolroom",
  );
  const perimeter = effectiveBoundary
    ? effectiveBoundary.getLength() / 1000
    : 0;
  const deductionNames = excludedKinds.map((k) =>
    k === "lightwell" ? "采光井" : "下沉庭院",
  );
  const areaFormula = deductionNames.length
    ? `不含夹层面积，扣除${deductionNames.join("、")}（边界内并集）`
    : "不含夹层面积，不额外扣除采光井及下沉庭院";
  Object.assign(areas, {
    L: perimeter,
    S: area,
    S0: areas.tower ?? 0,
    S1: parkingArea,
    S2: region("mainnonparking", "foyer", "core").getArea() / 1e6,
  });
  const mapping = {
    S3: "equipment",
    S4: "nonmotor",
    S5: "nonmotor-mezzanine",
    S6: "toolroom",
    S7: "substation",
    S8: "room",
    S9: "airdefense",
    S10: "core",
    S11: "lightwell",
    S12: "courtyard",
    S13: "foyer",
  };
  for (const [code, k] of Object.entries(mapping)) areas[code] = areas[k] ?? 0;
  const weight = (x) =>
    x.parkingType === "mini"
      ? p.miniWeight
      : x.parkingType === "tandem"
        ? p.tandemWeight
        : x.parkingType === "mechanical"
          ? x.capacity
          : x.parkingType === "end"
            ? 0
            : 1;
  const count = cars.reduce((a, x) => a + weight(x), 0),
    mechanicalCapacity = cars
      .filter((x) => x.parkingType === "mechanical")
      .reduce((a, x) => a + x.capacity, 0);
  const ar = (a, b) => (bound ? ratio(a, b) : null),
    indicators = [];
  const add = (code, name, value, unit, formula, decimals = 2) =>
    indicators.push({ code, name, value, unit, formula, decimals });
  add(
    "L",
    "地下室外墙周长之和",
    bound ? perimeter : null,
    "m",
    deductionNames.length
      ? `扣除${deductionNames.join("、")}后的外墙及内圈周长`
      : "地库边界外墙及内圈周长",
  );
  add("S", "地下室建筑面积", bound ? area : null, "㎡", areaFormula);
  add("K2", "地下室周长系数", ratio(perimeter, area), "m/㎡", "L/S", 4);
  add(
    "S0",
    "塔楼投影面积之和",
    bound ? areas.S0 : null,
    "㎡",
    "地库范围内塔楼投影",
  );
  add(
    "S1",
    "机动车库面积",
    bound ? parkingArea : null,
    "㎡",
    "S扣除主楼非停车区、大型设备房、非机动车库及工具间；重叠只扣一次",
  );
  const areaNames = [
    "主楼非停车区建筑面积",
    "大型设备用房面积",
    "非机动车库面积（不含夹层）",
    "非机动车库面积（夹层）",
    "工具间",
    "住宅公共变电所",
    "储藏间",
    "人防分区",
    "核心筒",
    "采光井",
    "下沉庭院",
    "单元门厅",
  ];
  areaNames.forEach((name, i) =>
    add(
      "S" + (i + 2),
      name,
      bound ? areas["S" + (i + 2)] : null,
      "㎡",
      i === 0 ? "主楼非停车区、门厅、核心筒并集" : "按指定用途区域统计",
    ),
  );
  add("Pe", "设备用房面积占比", ratio(areas.S3 * 100, area), "%", "S3/S×100%");
  add(
    "N",
    "平层停车数量（含机械）",
    count,
    "辆",
    "普通1、微型/子母按设定系数、机械按容量；回车不计",
  );
  add("MeN", "机械车位数量", mechanicalCapacity, "辆", "机械组容量之和", 0);
  for (const [code, name, a, formula] of [
    ["P", "毛车地比", area, "S/N"],
    ["P1", "含设备及主楼车地比", remaining("nonmotor"), "(S-S4)/N"],
    [
      "P2",
      "含设备车地比",
      remaining("mainnonparking", "foyer", "core", "nonmotor"),
      "(S-S2-S4)/N",
    ],
    ["P3", "仅含主楼车地比", remaining("equipment", "nonmotor"), "(S-S3-S4)/N"],
    ["P4", "净车地比", parkingArea, "S1/N"],
  ])
    add(code, name, ar(a, count), "㎡/车", formula);
  add(
    "PAllocated",
    "应配毛车地比",
    ar(area, p.required),
    "㎡/车",
    "S/应配车位",
  );
  add(
    "P4Allocated",
    "应配净车地比",
    ar(parkingArea, p.required),
    "㎡/车",
    "S1/应配车位",
  );
  const byType = {},
    breakdown = [];
  for (const x of cars)
    byType[x.parkingType] = (byType[x.parkingType] ?? 0) + 1;
  for (const k of Object.keys(byType).sort(
    (a, b) => Object.keys(names).indexOf(a) - Object.keys(names).indexOf(b),
  )) {
    const xs = cars.filter((x) => x.parkingType === k),
      capacity =
        k === "mechanical" ? xs.reduce((a, x) => a + x.capacity, 0) : xs.length;
    breakdown.push({
      key: k,
      name: names[k] ?? k,
      instances: xs.length,
      capacity,
      weighted: xs.reduce((a, x) => a + weight(x), 0),
      share: ratio(capacity * 100, count),
    });
  }
  const requiredUpper =
    p.required > 0 ? p.required * (1 + p.lossPercent / 100) : null;
  const inScope = new Set(cars);
  return {
    physicalCount: cars.filter((x) => x.parkingType !== "end").length,
    weightedCount: round(count),
    mechanicalCapacity,
    endCount: cars.filter((x) => x.parkingType === "end").length,
    area: round(area),
    parkingArea: round(parkingArea),
    grossEfficiency: round(ar(area, count)),
    netEfficiency: round(ar(parkingArea, count)),
    afterLoss: Math.floor(count * (1 - p.lossPercent / 100)),
    required: p.required,
    byType,
    areas,
    indicators,
    breakdown,
    requirementStatus:
      p.required <= 0
        ? "unset"
        : count < p.required
          ? "short"
          : count > requiredUpper
            ? "excess"
            : "within",
    requiredUpper,
    outOfScopeParking: s.shapes
      .filter((x) => x.kind === "parking" && !inScope.has(x))
      .map((x) => x.id),
    hasBoundary: !!bound,
    excludedArea: excluded.getArea() / 1e6,
    areaFormula,
  };
}
export function csv(s) {
  const m = statistics(s),
    rows = [["指标", "数值", "代号", "单位", "说明"]];
  const add = (...r) => rows.push(r);
  add(
    "实物车位",
    m.physicalCount,
    "Instances",
    "个/组",
    "不含回车空间；机械按组数",
  );
  add(
    "折算车位",
    m.weightedCount,
    "Weighted",
    "辆",
    "微型/子母按设定系数；机械按容量",
  );
  add("机械容量", m.mechanicalCapacity, "MeN", "辆", "");
  add("地库面积_m2", m.area, "S", "㎡", "");
  add("可停车区域_m2", m.parkingArea, "S1", "㎡", "");
  add("折损后车位", m.afterLoss, "AfterLoss", "辆", "");
  add(
    "应配数量",
    m.required > 0 ? m.required : "",
    "Required",
    "辆",
    m.required > 0 ? "用户指定" : "未设定",
  );
  for (const i of m.indicators) add(i.name, i.value, i.code, i.unit, i.formula);
  for (const b of m.breakdown) {
    add("类型_" + b.key, b.instances, "TypeInstances", "个/组", b.name);
    add(
      b.name + "容量",
      b.capacity,
      "TypeCapacity",
      "辆",
      b.key === "mechanical" ? "机械组容量" : "该类实例数",
    );
    add(b.name + "折算", b.weighted, "TypeWeighted", "辆", "");
    add(
      b.name + "数量/N占比",
      b.share,
      "TypeShare",
      "%",
      "原公式：该类数量/N；机械数量用容量",
    );
  }
  const cell = (v) => {
    let t =
      v == null
        ? ""
        : typeof v === "number"
          ? String(Number(v.toFixed(10)))
          : String(v);
    if (/^[=+@\-\t\r]/.test(t)) t = "'" + t;
    return /[,"\r\n]/.test(t) ? '"' + t.replaceAll('"', '""') + '"' : t;
  };
  return "\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\r\n");
}
