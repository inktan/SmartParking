import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputRoot = path.join(root, "交付");
fs.mkdirSync(outputRoot, { recursive: true });
let name = "SmartParking-GitHub", number = 2;
while (fs.existsSync(path.join(outputRoot, name)) || fs.existsSync(path.join(outputRoot, `${name}.zip`)))
  name = `SmartParking-GitHub-${number++}`;
const target = path.join(outputRoot, name);
if (!target.startsWith(outputRoot + path.sep)) throw Error("Invalid package path");
fs.mkdirSync(target);

const selected = [
  ".gitignore", "index.html", "package.json", "package-lock.json",
  "requirements-cad.txt", "vite.config.js", "启动地库智排.cmd", "项目说明.md",
  "src", "server", "public", "resources/template", "docs", "licenses",
  "scripts", "tests", "tools/setup-cad.ps1", "tools/verify-legacy.mjs",
];
const excluded = new Set(["__pycache__", "node_modules", ".venv", ".git"]);
const files = [];
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
function copy(relative) {
  const input = path.join(root, relative), output = path.join(target, relative);
  const stat = fs.lstatSync(input);
  if (stat.isSymbolicLink()) throw Error(`Symbolic link is not packaged: ${relative}`);
  const base = path.basename(relative);
  if (excluded.has(base) || /^\.env(?:\.|$)/.test(base) || /\.py[co]$/i.test(base)) return;
  if (stat.isDirectory()) {
    fs.mkdirSync(output, { recursive: true });
    for (const name of fs.readdirSync(input).sort()) copy(path.join(relative, name));
  } else if (stat.isFile()) {
    const content = fs.readFileSync(input);
    fs.mkdirSync(path.dirname(output), { recursive: true });
    fs.writeFileSync(output, content);
    const sha256 = digest(content);
    if (digest(fs.readFileSync(output)) !== sha256) throw Error(`Copy verification failed: ${relative}`);
    files.push({ path: relative.replaceAll(path.sep, "/"), bytes: content.length, sha256 });
  }
}
for (const relative of selected) copy(relative);
fs.writeFileSync(path.join(target, "发布文件清单.json"), JSON.stringify({
  format: "smart-parking-source-v1", fileCount: files.length,
  totalBytes: files.reduce((sum, file) => sum + file.bytes, 0), files,
}, null, 2));
console.log(JSON.stringify({ directory: target, fileCount: files.length,
  totalBytes: files.reduce((sum, file) => sum + file.bytes, 0) }, null, 2));
