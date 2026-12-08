import express from "express";
import multer from "multer";
import { randomUUID, timingSafeEqual } from "node:crypto";
import { Store } from "./store.js";
import { Jobs } from "./jobs.js";
import { Dwg } from "./dwg.js";
import { References } from "./references.js";
import { validate } from "./geometry.js";
import { check } from "./engine.js";
import { returnQuery } from "./roads.js";
import { statistics, csv } from "./statistics.js";
import { fail } from "./model.js";
import { optimizeStorage } from "./storage-maintenance.js";

export function createApi({ root, dataRoot, dwgOptions }) {
  const api = express.Router(),
    store = new Store(dataRoot),
    jobs = new Jobs(store),
    dwg = new Dwg(store, dwgOptions),
    references = new References(store, dwg, root);
  const instanceId = process.env.GARAGE_INSTANCE_ID || randomUUID(),
    editor = (req) => req.get("X-Editor-Id") ?? "";
  api.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    const configured = process.env.GARAGE_ACCESS_KEY,
      remote = req.socket.remoteAddress;
    if (configured) {
      const a = Buffer.from(configured),
        b = Buffer.from(req.get("X-Garage-Key") ?? "");
      if (a.length !== b.length || !timingSafeEqual(a, b))
        return next(
          Object.assign(new Error("内网访问需要管理员配置的访问密钥"), {
            status: 401,
            code: "INTRANET_KEY_REQUIRED",
          }),
        );
    } else if (!["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(remote))
      return next(
        Object.assign(new Error("内网访问需要管理员配置的访问密钥"), {
          status: 401,
          code: "INTRANET_KEY_REQUIRED",
        }),
      );
    next();
  });
  api.use(express.json({ limit: "110mb" }));
  api.post("/storage/optimize", (_req, res) => {
    if (jobs.workers.size)
      fail(409, "CALCULATION_RUNNING", "请等待当前计算结束后再优化存储");
    const report = optimizeStorage(store.root);
    jobs.jobs.clear();
    res.json(report);
  });
  api.get("/health", (_req, res) =>
    res.json({
      status: "ok",
      application: "Garage Web",
      version: "0.7.0",
      runtime: "node",
      instanceId,
      buildId: process.env.GARAGE_BUILD_ID ?? "node-vite",
      storage: "internal",
      editingMode: "single-user",
      dwg: dwg.status(),
      references: references.status(),
    }),
  );
  api.get("/references/status", (_req, res) => res.json(references.status()));
  api.get("/references/template", (_req, res) =>
    res.json(references.template()),
  );
  api.get("/references/template/image", (_req, res) =>
    res.sendFile(references.templateFile("template-view.png")),
  );
  api.get("/references/ningbo", (_req, res) => res.json(references.drawing()));
  api.post("/references/ningbo/import", (req, res) =>
    res.json(references.importDrawing(req.body, editor(req))),
  );
  api.post("/references/ningbo/trial-dwg", (_req, res) =>
    res.download(references.reviewedDrawing()),
  );
  api.post("/references/ningbo/trial-d-dwg", (req, res) =>
    res.download(references.reviewedDrawing(req.body)),
  );
  api.get("/projects", (_req, res) => res.json(store.list()));
  api.get("/trash/projects", (_req, res) => res.json(store.listProjectTrash()));
  api.post("/trash/projects/:entryId/restore", (req, res) =>
    res.json(store.restoreProject(req.params.entryId)),
  );
  api.get("/projects/:pid/trash", (req, res) =>
    res.json(store.listSchemeTrash(req.params.pid)),
  );
  api.post("/projects/:pid/trash/:entryId/restore", (req, res) =>
    res.json(store.restoreScheme(req.params.pid, req.params.entryId)),
  );
  api.post("/projects", (req, res) => res.json(store.create(req.body.name)));
  api.get("/projects/:pid", (req, res) => res.json(store.get(req.params.pid)));
  api.delete("/projects/:pid", (req, res) => {
    store.deleteProject(req.params.pid, editor(req));
    res.sendStatus(204);
  });
  api.post("/projects/:pid/schemes", (req, res) =>
    res.json(store.addScheme(req.params.pid, req.body.name, req.body.copyId)),
  );
  const scope = "/projects/:pid/schemes/:sid";
  api.delete(scope, (req, res) =>
    res.json(store.deleteScheme(req.params.pid, req.params.sid, editor(req))),
  );
  api.post(scope + "/lease", (req, res) => {
    // Compatibility for pages opened before single-user editing was enabled.
    store.scheme(req.params.pid, req.params.sid);
    res.json({ editingMode: "single-user" });
  });
  api.post(scope + "/lease/release", (req, res) => {
    res.json({ ok: true });
  });
  api.put(scope, (req, res) =>
    res.json(store.save(req.params.pid, req.params.sid, req.body, editor(req))),
  );
  api.get(scope + "/metrics", (req, res) => {
    const s = validate(store.scheme(req.params.pid, req.params.sid));
    res.json({ metrics: statistics(s), issues: check(s) });
  });
  api.post(scope + "/jobs", (req, res) =>
    res.json(jobs.start(req.params.pid, req.params.sid, req.body, editor(req))),
  );
  api.get("/jobs/:id", (req, res) => res.json(jobs.summary(req.params.id)));
  api.get("/jobs/:id/preview", (req, res) =>
    res.json(jobs.preview(req.params.id, req.query.choice)),
  );
  api.post("/jobs/:id/cancel", (req, res) => {
    jobs.cancel(req.params.id);
    res.sendStatus(200);
  });
  api.post("/jobs/:id/apply", (req, res) =>
    res.json(
      jobs.apply(req.params.id, editor(req), req.body?.selectedAlternativeIds),
    ),
  );
  api.get("/dwg/status", (_req, res) => res.json(dwg.status()));
  api.post("/analyze/return", (req, res) =>
    res.json({ issues: returnQuery(validate(req.body)) }),
  );
  api.post("/analyze", (req, res) => res.json(statistics(validate(req.body))));
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 104857600, files: 1 },
  });
  api.post("/sources", upload.single("file"), (req, res) =>
    res.json(dwg.upload(req.file)),
  );
  api.post("/sources/:id/read", async (req, res) =>
    res.json(await dwg.read(req.params.id, req.body ?? {})),
  );
  api.post("/export/dwg", async (req, res) => {
    const data = await dwg.write(req.body);
    res
      .set({
        "Content-Type": "application/acad",
        "Content-Disposition": 'attachment; filename="garage-result.dwg"',
      })
      .send(data);
  });
  api.post("/export/csv", (req, res) => {
    res
      .set({
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="garage-metrics.csv"',
      })
      .send(csv(validate(req.body)));
  });
  api.post("/export/dxf", async (req, res) => {
    const data = await dwg.write(req.body, "dxf");
    res
      .set({
        "Content-Type": "application/dxf",
        "Content-Disposition": 'attachment; filename="garage-result.dxf"',
      })
      .send(data);
  });
  api.use(() => fail(404, "NOT_FOUND", "接口不存在"));
  return { api, store, jobs };
}
export function errorHandler(error, req, res, _next) {
  let status = error.status ?? 500,
    code = error.code ?? "INTERNAL_ERROR",
    message = error.message;
  if (error.type === "entity.parse.failed") {
    status = 400;
    code = "INVALID_JSON";
    message = "项目数据格式无效";
  }
  if (error.code === "LIMIT_FILE_SIZE") {
    status = 413;
    message = "请选择 100 MB 以内的 DWG 或 DXF 文件";
  }
  if (status >= 500 && code === "INTERNAL_ERROR") {
    console.error(error);
    message = "操作未完成；请查看内部服务日志，原方案已保留";
  }
  res.status(status).json({ code, message });
}
