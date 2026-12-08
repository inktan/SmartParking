import fs from "node:fs";
import path from "node:path";
import { readJson } from "./store.js";
import { fail, id, scheme, point } from "./model.js";
import { validate } from "./geometry.js";

export class References {
  constructor(store, dwg, root) {
    this.store = store;
    this.dwg = dwg;
    this.configured = process.env.GARAGE_TEMPLATE_DIR;
    this.templateRoot = path.resolve(
      this.configured || path.join(root, "resources", "template"),
    );
    this.legacyRoot = path.join(process.env.LOCALAPPDATA || root, "GarageWeb");
    this.enabled = process.env.GARAGE_LOCAL_REFERENCES === "1";
  }
  templateFile(name) {
    return path.join(this.templateRoot, name);
  }
  get drawingPath() {
    return path.join(
      this.legacyRoot,
      "dwg-reference",
      "ningbo",
      "drawing.json",
    );
  }
  status() {
    return {
      templateExtracted: fs.existsSync(
        this.templateFile("template-scene.json"),
      ),
      templateImageAvailable: fs.existsSync(
        this.templateFile("template-view.png"),
      ),
      templateSource: this.configured ? "configured" : "bundled",
      ningboAvailable: this.enabled && fs.existsSync(this.drawingPath),
      template: "地库强排模板_.rte",
      drawing: this.enabled ? "宁波江北.dwg" : null,
    };
  }
  template() {
    const f = this.templateFile("template-scene.json");
    if (!fs.existsSync(f))
      fail(404, "TEMPLATE_PENDING", "真实模板提取尚未完成");
    const scene = readJson(f),
      styles = this.templateFile("template-native-styles.json"),
      details = this.templateFile("template-annotation-details.json");
    if (fs.existsSync(styles)) {
      scene.nativeStyles = readJson(styles);
      if (fs.existsSync(details)) {
        const d = readJson(details);
        if (d.sourceSha256 !== scene.nativeStyles.sourceSha256)
          fail(
            409,
            "TEMPLATE_STYLE_MISMATCH",
            "附加标注资源与当前模板来源不一致",
          );
        scene.nativeStyles.details = d;
      }
    }
    return scene;
  }
  drawing() {
    if (!this.enabled)
      fail(404, "LOCAL_REFERENCE_DISABLED", "分享版不提供个人样例项目");
    if (!fs.existsSync(this.drawingPath))
      fail(404, "DRAWING_PENDING", "宁波江北 DWG 尚未读取");
    return readJson(this.drawingPath);
  }
  importDrawing(body, editor) {
    const scale = body.millimetersPerUnit;
    if (!body.confirmed || !Number.isFinite(scale) || scale <= 0 || scale > 1e6)
      fail(400, "CONFIRM_UNITS", "请明确确认每个绘图单位代表多少毫米");
    const drawing = this.drawing(),
      origin = point(drawing.extents.minX, drawing.extents.minY),
      convert = (p) =>
        point((p.x - origin.x) * scale, (p.y - origin.y) * scale);
    const shapes = drawing.shapes.map((x) => ({
      ...x,
      id: id(),
      kind: "cad",
      locked: true,
      points: x.points.map(convert),
      holes: (x.holes ?? []).map((h) => h.map(convert)),
      textHeight: x.textHeight * scale,
    }));
    const s = validate(scheme({ name: "原始条件 · 宁波江北", shapes })),
      file = path.join(path.dirname(this.drawingPath), "original.dwg");
    const bytes = fs.readFileSync(file),
      source = this.dwg.upload({
        originalname: "宁波江北.dwg",
        size: bytes.length,
        buffer: bytes,
      });
    Object.assign(source, { origin, scale });
    s.sources = [source];
    const project = this.store.create("宁波江北 · DWG 实测");
    s.id = project.schemes[0].id;
    project.schemes[0] = this.store.save(project.id, s.id, s, editor);
    return project;
  }
  reviewedDrawing(s = null) {
    if (!this.enabled)
      fail(404, "LOCAL_REFERENCE_DISABLED", "分享版不提供个人样例项目");
    const dir = path.join(this.legacyRoot, s ? "qa-v05" : "qa-v02"),
      file = path.join(
        dir,
        s
          ? "宁波江北-原兜圈与出图-试排D-r6-完整统计.dwg"
          : "宁波江北-网页版试排A-待确认.dwg",
      );
    if (!fs.existsSync(file))
      fail(404, "REVIEWED_DWG_MISSING", "本次CAD校核稿尚未生成");
    if (s) {
      const report = path.join(dir, "cad-document-reopen-report.json"),
        result = path.join(dir, "drawing-result.json");
      if (!fs.existsSync(report) || !fs.existsSync(result))
        fail(404, "REVIEWED_DWG_MISSING", "本次CAD校核稿尚未生成");
      if (!readJson(report).passed)
        fail(409, "REVIEWED_DWG_FAILED", "本次CAD校核未通过");
      const canonical = (x) =>
        JSON.stringify(x, (_k, v) =>
          v && typeof v === "object" && !Array.isArray(v)
            ? Object.fromEntries(
                Object.entries(v).sort(([a], [b]) => a.localeCompare(b)),
              )
            : v,
        );
      if (canonical(s) !== canonical(readJson(result)))
        fail(
          409,
          "REVIEWED_SNAPSHOT_CHANGED",
          "当前方案已变化，请导出当前SVG/PNG。通用DWG接口待接入。",
        );
    }
    return file;
  }
}
