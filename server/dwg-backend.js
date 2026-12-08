import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
function executable(value, platform) {
  if (!value) return null;
  const suffixes = platform === "win32" ? ["", ".exe"] : [""];
  const directories = path.isAbsolute(value)
    ? [""]
    : (process.env.PATH ?? "").split(path.delimiter);
  for (const directory of directories)
    for (const suffix of suffixes) {
      const file = path.resolve(directory, value + suffix);
      if (/[/\\]WindowsApps[/\\]/i.test(file)) continue;
      if (fs.existsSync(file) && fs.statSync(file).isFile()) return file;
    }
  return null;
}
export function dwgBackend({
  backend = process.env.GARAGE_DWG_BACKEND,
  worker = process.env.GARAGE_DWG_WORKER,
  python = process.env.GARAGE_PYTHON,
  converter = process.env.GARAGE_DWG_CONVERTER,
  oda = process.env.GARAGE_ODA_CONVERTER,
  reader = process.env.GARAGE_DWG2DXF,
  writer = process.env.GARAGE_DXF2DWG,
  platform = process.platform,
} = {}) {
  if (backend === "none") return null;
  if (worker) return { name: "external", executable: worker, args: [] };
  const win = platform === "win32";
  const runtime =
    executable(
      python ||
        path.join(root, ".venv", win ? "Scripts/python.exe" : "bin/python"),
      platform,
    ) ?? (!python ? executable(win ? "python" : "python3", platform) : null);
  const local = path.join(root, "tools", "local", "libredwg-0.15");
  const dwg2dxf =
    executable(
      reader || path.join(local, win ? "dwg2dxf.exe" : "dwg2dxf"),
      platform,
    ) ?? (!reader ? executable("dwg2dxf", platform) : null);
  const dxf2dwg =
    executable(
      writer || path.join(local, win ? "dxf2dwg.exe" : "dxf2dwg"),
      platform,
    ) ?? (!writer ? executable("dxf2dwg", platform) : null);
  let odaPath = executable(oda || "ODAFileConverter", platform);
  const odaBase = path.join(
    process.env.ProgramFiles || "C:\\Program Files",
    "ODA",
  );
  if (!oda && !odaPath && win && fs.existsSync(odaBase)) {
    for (const folder of fs.readdirSync(odaBase).sort().reverse()) {
      odaPath = executable(
        path.join(odaBase, folder, "ODAFileConverter.exe"),
        platform,
      );
      if (odaPath) break;
    }
  }
  const kind =
    converter === "none"
      ? null
      : converter || (odaPath ? "oda" : dwg2dxf || dxf2dwg ? "libredwg" : null);
  return {
    name: "ezdxf",
    executable: runtime,
    args: [
      "-X",
      "utf8",
      path.join(import.meta.dirname, "workers", "ezdxf_worker.py"),
    ],
    converter: kind,
    dwgRead: kind === "oda" ? !!odaPath : kind === "libredwg" && !!dwg2dxf,
    dwgWrite:
      kind === "oda"
        ? !!odaPath
        : kind === "libredwg" && !!dxf2dwg && !!dwg2dxf,
    env: {
      GARAGE_DWG_CONVERTER: kind || "none",
      GARAGE_ODA_CONVERTER: odaPath || "",
      GARAGE_DWG2DXF: dwg2dxf || "",
      GARAGE_DXF2DWG: dxf2dwg || "",
    },
  };
}
