import fs from "node:fs";
import path from "node:path";
import { randomUUID, createHash } from "node:crypto";
import { gzipSync, gunzipSync } from "node:zlib";

export const STORAGE_FORMAT = "smart-parking-json-v2";
export const MANAGED_FOLDERS = new Set([
  "projects",
  "jobs",
  "trash",
  "backups",
  "sources",
  "diagnostics",
]);
const roots = new Set();
export const hashBytes = (bytes) =>
  createHash("sha256").update(bytes).digest("hex");

export function registerStorageRoot(root) {
  roots.add(path.resolve(root));
}
export function isManagedFile(file) {
  const target = path.resolve(file);
  if (!target.endsWith(".json")) return false;
  for (const root of roots) {
    const relative = path.relative(root, target);
    if (
      relative &&
      !relative.startsWith("..") &&
      !path.isAbsolute(relative) &&
      MANAGED_FOLDERS.has(relative.split(path.sep)[0])
    )
      return true;
  }
  return false;
}

export function decodeStorage(bytes) {
  const container = JSON.parse(bytes.toString("utf8").replace(/^\uFEFF/, ""));
  if (container?.storageFormat !== STORAGE_FORMAT) return container;
  if (
    container.encoding !== "gzip+base64" ||
    !Number.isSafeInteger(container.rawBytes) ||
    container.rawBytes < 0 ||
    container.rawBytes > 536870888
  )
    throw new Error("存储文件格式或长度无效");
  const raw = gunzipSync(Buffer.from(container.payload, "base64"), {
    maxOutputLength: Math.max(1, container.rawBytes),
  });
  if (raw.length !== container.rawBytes || hashBytes(raw) !== container.sha256)
    throw new Error("存储文件校验失败，文件未被覆盖，请从备份恢复");
  return JSON.parse(raw.toString("utf8"));
}

export function encodeStorage(value) {
  const raw = Buffer.from(JSON.stringify(value));
  if (raw.length > 536870888) throw new Error("存储内容超过单文件解码上限，原文件未被覆盖");
  if (raw.length < 4096) return raw;
  const compressed = gzipSync(raw, { level: 6 });
  const encoded = Buffer.from(
    JSON.stringify({
      storageFormat: STORAGE_FORMAT,
      encoding: "gzip+base64",
      rawBytes: raw.length,
      sha256: hashBytes(raw),
      payload: compressed.toString("base64"),
    }),
  );
  return encoded.length < raw.length * 0.9 ? encoded : raw;
}

export const readJson = (file) => decodeStorage(fs.readFileSync(file));
export function writeJson(
  file,
  value,
  { pretty = true, storage = isManagedFile(file), verify = false } = {},
) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const bytes = storage
    ? encodeStorage(value)
    : Buffer.from(JSON.stringify(value, null, pretty ? 2 : undefined));
  const temp = file + "." + randomUUID() + ".tmp";
  try {
    fs.writeFileSync(temp, bytes, { flag: "wx" });
    if (
      verify &&
      hashBytes(Buffer.from(JSON.stringify(readJson(temp)))) !==
        hashBytes(Buffer.from(JSON.stringify(value)))
    )
      throw new Error("存储迁移验证失败，原文件未改变");
    fs.renameSync(temp, file);
  } finally {
    if (fs.existsSync(temp)) fs.unlinkSync(temp);
  }
  return bytes.length;
}
