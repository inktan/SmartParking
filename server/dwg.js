import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { id, point, fail } from "./model.js";
import { readJson, writeJson, checkId } from "./store.js";
import { validate } from "./geometry.js";
import { dwgBackend } from "./dwg-backend.js";
import { roadCenterlinePoints } from "../src/road-centerline.js";

export class Dwg {
  constructor(store, options) {
    this.store = store;
    this.backend = dwgBackend(options);
    this.executable = this.backend?.executable;
    this.completed = new Set();
    this.queue = Promise.resolve();
  }
  get configured() {
    return (
      !!this.executable &&
      path.isAbsolute(this.executable) &&
      fs.existsSync(this.executable) &&
      fs.statSync(this.executable).isFile()
    );
  }
  status() {
    return {
      configured: this.configured,
      verified: this.completed.has("read") && this.completed.has("write"),
      dxfVerified:
        this.completed.has("read:dxf") && this.completed.has("write:dxf"),
      backend: this.backend?.name ?? null,
      converter: this.backend?.converter ?? null,
      dxf: this.configured && this.backend?.name === "ezdxf",
      dwgRead:
        this.configured &&
        (this.backend?.dwgRead ?? this.backend?.name === "external"),
      dwgWrite:
        this.configured &&
        (this.backend?.dwgWrite ?? this.backend?.name === "external"),
      code:
        this.completed.has("read") && this.completed.has("write")
          ? "DWG_READY"
          : this.configured
            ? "WORKER_CONFIGURED_NOT_VERIFIED"
            : "CAD_ENGINE_NOT_CONFIGURED",
      message: this.configured
        ? this.backend.name === "ezdxf"
          ? this.backend.dwgRead && this.backend.dwgWrite
            ? "已接入 Python/ezdxf，DWG 由独立转换工具处理"
            : "已接入 Python/ezdxf；DWG 双向读写还需配置 LibreDWG 或 ODAFileConverter"
          : "已配置 DWG 工作进程"
        : "未找到 Python CAD 运行环境，请安装 requirements-cad.txt 中的依赖并设置 GARAGE_PYTHON。",
    };
  }
  folder(id) {
    return path.join(this.store.root, "sources", checkId(id));
  }
  upload(file) {
    if (
      !file ||
      file.size < 6 ||
      file.size > 104857600 ||
      ![".dwg", ".dxf"].includes(path.extname(file.originalname).toLowerCase())
    )
      fail(400, "INVALID_DWG", "请选择 100 MB 以内的 DWG 或 DXF 文件");
    const format = path.extname(file.originalname).slice(1).toLowerCase();
    if (
      format === "dwg" &&
      !file.buffer.toString("ascii", 0, 6).startsWith("AC10")
    )
      fail(400, "INVALID_DWG_SIGNATURE", "文件不是受支持的 DWG，原图未导入");
    const source = {
      id: id(),
      name: path.basename(file.originalname.replaceAll("\\", "/")),
      sha256: createHash("sha256")
        .update(file.buffer)
        .digest("hex")
        .toUpperCase(),
      origin: point(0, 0),
      rotation: 0,
      scale: 1,
      format,
    };
    const dir = this.folder(source.id);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "original." + format), file.buffer);
    writeJson(path.join(dir, "source.json"), source);
    return source;
  }
  source(id) {
    const f = path.join(this.folder(id), "source.json");
    if (!fs.existsSync(f)) fail(404, "NO_SOURCE", "原图不存在");
    return readJson(f);
  }
  async execute(operation, payload) {
    // Bound converter concurrency; each operation has a separate directory.
    const pending = this.queue.then(() => this.runWorker(operation, payload));
    this.queue = pending.catch(() => {});
    return pending;
  }
  async runWorker(operation, payload) {
    if (!this.configured)
      fail(
        501,
        "CAD_ENGINE_NOT_CONFIGURED",
        "未找到 Python/ezdxf 运行环境。请安装 requirements-cad.txt 并配置 GARAGE_PYTHON。原图已保留。",
      );
    const dir = path.join(this.store.root, "dwg-work", id()),
      req = path.join(dir, "request.json"),
      res = path.join(dir, "response.json");
    writeJson(req, {
      protocolVersion: 1,
      operation,
      outputDirectory: dir,
      payload,
    });
    await new Promise((resolve, reject) => {
      const worker = spawn(
        this.executable,
        [...this.backend.args, "--request", req, "--response", res],
        {
          cwd: this.backend.directory ?? path.dirname(this.executable),
          windowsHide: true,
          detached: process.platform !== "win32",
          stdio: "ignore",
          env: { ...process.env, ...this.backend.env },
        },
      );
      const timer = setTimeout(() => {
        if (worker.pid && process.platform === "win32") {
          const killer = spawn(
            "taskkill.exe",
            ["/PID", String(worker.pid), "/T", "/F"],
            {
              windowsHide: true,
              stdio: "ignore",
            },
          );
          killer.on("error", () => worker.kill());
        } else if (worker.pid) {
          try {
            process.kill(-worker.pid, "SIGKILL");
          } catch {
            worker.kill();
          }
        }
        reject(
          Object.assign(new Error("DWG 工作进程超时；原图已保留"), {
            status: 504,
            code: "DWG_TIMEOUT",
          }),
        );
      }, 120000);
      worker.on("error", (error) => {
        clearTimeout(timer);
        reject(
          Object.assign(new Error("DWG 工作进程无法启动：" + error.message), {
            status: 502,
            code: "DWG_WORKER_FAILED",
          }),
        );
      });
      worker.on("exit", (code) => {
        clearTimeout(timer);
        if (code !== 0)
          reject(
            Object.assign(new Error("DWG 工作进程未成功返回结果"), {
              status: 502,
              code: "DWG_WORKER_FAILED",
            }),
          );
        else resolve();
      });
    });
    if (!fs.existsSync(res) || fs.statSync(res).size > 52428800)
      fail(502, "DWG_WORKER_FAILED", "DWG 工作进程未成功返回结果");
    const result = readJson(res);
    if (!result.success)
      fail(
        502,
        result.code ?? "DWG_WORKER_FAILED",
        result.message ?? "CAD 文件处理失败",
      );
    return result;
  }
  async read(id, { inputUnits = "mm" } = {}) {
    if (!["auto", "mm", "cm", "m", "inch"].includes(inputUnits))
      fail(400, "CAD_INVALID_UNITS", "请选择有效的 CAD 导入单位");
    const result = await this.execute("read", {
      inputPath: path.join(
        this.folder(id),
        "original." + (this.source(id).format ?? "dwg"),
      ),
      source: this.source(id),
      inputUnits,
    });
    if (!Array.isArray(result.shapes))
      fail(502, "INVALID_WORKER_OUTPUT", "DWG 工作进程未返回有效图元");
    if (this.backend.name === "ezdxf") {
      const source = { ...this.source(id), scale: result.unitScale,
        inputUnits: result.inputUnits, declaredUnits: result.declaredUnits };
      writeJson(path.join(this.folder(id), "source.json"), source);
      result.source = source;
      writeJson(path.join(this.folder(id), "preview.json"), result.shapes);
    }
    this.completed.add(
      (this.source(id).format ?? "dwg") === "dwg" ? "read" : "read:dxf",
    );
    return result;
  }
  async write(s, outputFormat = "dwg") {
    if (!["dwg", "dxf"].includes(outputFormat))
      fail(400, "INVALID_CAD_FORMAT", "仅支持导出 DWG 或 DXF");
    validate(s);
    const preserved = new Set();
    const coordinates = (points) => points.map((p) => [p.x, p.y]);
    const signature = (x) =>
      JSON.stringify([
        coordinates(x.points),
        (x.holes ?? []).map(coordinates),
        x.closed,
        x.layer,
        x.label ?? "",
        x.color ?? "",
        x.width ?? 0,
        x.arcCenter ? [x.arcCenter.x, x.arcCenter.y] : null,
        x.arcRadius ?? 0,
        x.arcStart ?? 0,
        x.arcSweep ?? 0,
        x.textHeight ?? 0,
        x.rotation ?? 0,
        x.fill ?? "",
        x.appearance ?? null,
      ]);
    const bySource = Map.groupBy(s.shapes, (v) => v.sourceId);
    const sources = s.sources.map((x) => {
      this.source(x.id);
      const snapshot = path.join(this.folder(x.id), "preview.json");
      const replacedHandles = [];
      if (this.backend?.name === "ezdxf" && fs.existsSync(snapshot)) {
        if (!fs.existsSync(path.join(this.folder(x.id), "normalized.dxf")))
          fail(
            409,
            "CAD_SOURCE_REIMPORT_REQUIRED",
            "此来源由旧 CAD 后端导入，请重新导入原图后再导出，避免转换器句柄变化导致内容丢失。",
          );
        const groups = Map.groupBy(readJson(snapshot), (v) => v.sourceHandle);
        const currentGroups = Map.groupBy(
          bySource.get(x.id) ?? [],
          (v) => v.sourceHandle,
        );
        for (const [handle, original] of groups) {
          const current = currentGroups.get(handle) ?? [];
          if (
            JSON.stringify(original.map(signature).sort()) ===
            JSON.stringify(current.map(signature).sort())
          ) {
            current.forEach((v) => preserved.add(v.id));
          } else {
            if (current.length && original.some((v) => v.nativePartial))
              fail(
                422,
                "DWG_UNSUPPORTED_BLOCK_EDIT",
                "已编辑的原图块含有网页不支持的图元。请先在 CAD 中分解该块再重新导入，避免导出时丢失内容。",
              );
            replacedHandles.push(handle);
          }
        }
      }
      return {
        source: x,
        inputPath: path.join(
          this.folder(x.id),
          "original." + (this.source(x.id).format ?? "dwg"),
        ),
        normalizedPath: path.join(this.folder(x.id), "normalized.dxf"),
        replacedHandles,
      };
    });
    const exportScheme = { ...s, shapes: s.shapes.map((x) => x.kind === "road"
      ? { ...x, points: roadCenterlinePoints(x) } : x) };
    const result = await this.execute("write", {
        scheme:
          this.backend?.name === "ezdxf"
            ? { ...exportScheme, shapes: exportScheme.shapes.filter((x) => !preserved.has(x.id)) }
            : exportScheme,
        sources,
        targetVersion: "AC1032",
        units: "mm",
        outputFormat,
      }),
      file = path.resolve(result.outputPath ?? ""),
      root = path.resolve(this.store.root, "dwg-work") + path.sep;
    if (
      !file.toLowerCase().startsWith(root.toLowerCase()) ||
      !fs.existsSync(file)
    )
      fail(502, "INVALID_WORKER_OUTPUT", "DWG 工作进程返回了无效输出位置");
    const bytes = fs.readFileSync(file);
    if (
      outputFormat === "dwg" &&
      (bytes.length < 6 || bytes.toString("ascii", 0, 6) !== "AC1032")
    )
      fail(502, "INVALID_WORKER_OUTPUT", "输出未通过 DWG 2018 文件头检查");
    if (
      outputFormat === "dxf" &&
      !bytes.toString("ascii", 0, 22).startsWith("AutoCAD Binary DXF") &&
      !/^\s*0\s*\r?\n\s*SECTION\b/.test(
        bytes.toString("utf8", 0, 4096).replace(/^\uFEFF/, ""),
      )
    )
      fail(502, "INVALID_WORKER_OUTPUT", "输出未通过 DXF 文件结构检查");
    this.completed.add(outputFormat === "dwg" ? "write" : "write:dxf");
    return bytes;
  }
}
