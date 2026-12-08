import fs from "node:fs";
import path from "node:path";
import { id, now, scheme, fail } from "./model.js";
import { validate } from "./geometry.js";
import { uniqueName } from "../src/names.js";
import { registerStorageRoot } from "./storage.js";
import { readJson, writeJson } from "./storage.js";
export { readJson, writeJson } from "./storage.js";

export function checkId(value) {
  if (!/^[a-f\d]{32}$/i.test(value ?? ""))
    fail(400, "INVALID_ID", "项目或方案编号无效");
  return value;
}
export class Store {
  constructor(root) {
    this.root = path.resolve(root);
    registerStorageRoot(this.root);
    for (const d of ["projects", "sources", "jobs"])
      fs.mkdirSync(path.join(this.root, d), { recursive: true });
    this.migrateTrash();
  }
  projectTrashPath(entryId) {
    return path.join(
      this.root,
      "trash",
      "projects",
      checkId(entryId) + ".json",
    );
  }
  migrateTrash() {
    const directory = path.join(this.root, "trash");
    if (!fs.existsSync(directory)) return;
    const legacy = fs
      .readdirSync(directory)
      .filter((file) => /^[a-f\d]{32}(?:-[a-f\d]{32}){1,2}\.json$/i.test(file));
    const entries = legacy.map((file) => {
      const source = path.join(directory, file),
        parts = file.slice(0, -5).split("-");
      return {
        source,
        parts,
        value: readJson(source),
        deletedAt: fs.statSync(source).mtime.toISOString(),
      };
    });
    const projects = entries.filter((entry) => entry.parts.length === 2);
    for (const entry of entries.filter((entry) => entry.parts.length === 3)) {
      const [pid, , entryId] = entry.parts;
      const archived = projects.find((item) => item.parts[0] === pid);
      const activePath = this.pathFor(pid);
      const project =
        archived?.value ??
        (fs.existsSync(activePath) ? readJson(activePath) : null);
      if (!project) continue;
      project.schemeTrash ??= [];
      if (!project.schemeTrash.some((item) => item.id === entryId))
        project.schemeTrash.push({
          id: entryId,
          deletedAt: entry.deletedAt,
          scheme: entry.value,
        });
      if (!archived) writeJson(activePath, project);
    }
    for (const entry of projects) {
      const entryId = entry.parts[1];
      writeJson(this.projectTrashPath(entryId), {
        id: entryId,
        deletedAt: entry.deletedAt,
        project: entry.value,
      });
    }
    for (const entry of entries) {
      const pid = entry.parts[0];
      if (
        entry.parts.length === 2 ||
        projects.some((item) => item.parts[0] === pid) ||
        fs.existsSync(this.pathFor(pid))
      )
        fs.unlinkSync(entry.source);
    }
  }
  listProjectTrash() {
    const directory = path.join(this.root, "trash", "projects");
    if (!fs.existsSync(directory)) return [];
    return fs
      .readdirSync(directory)
      .filter((file) => /^[a-f\d]{32}\.json$/i.test(file))
      .map((file) => readJson(path.join(directory, file)))
      .map(({ id, deletedAt, project }) => ({
        id,
        deletedAt,
        name: project.name,
        schemeCount: project.schemes.length,
        trashCount: project.schemeTrash?.length ?? 0,
      }))
      .sort((a, b) => b.deletedAt.localeCompare(a.deletedAt));
  }
  listSchemeTrash(pid) {
    return (this.get(pid).schemeTrash ?? [])
      .map(({ id, deletedAt, scheme }) => ({
        id,
        deletedAt,
        name: scheme.name,
      }))
      .sort((a, b) => b.deletedAt.localeCompare(a.deletedAt));
  }
  restoreProject(entryId) {
    const file = this.projectTrashPath(entryId);
    if (!fs.existsSync(file))
      fail(404, "NOT_FOUND", "回收站项目不存在或已恢复");
    const { project } = readJson(file);
    if (fs.existsSync(this.pathFor(project.id)))
      fail(409, "ALREADY_RESTORED", "此项目已存在，请刷新列表");
    project.name = uniqueName(project.name, this.list());
    for (const s of project.schemes) s.revision++;
    this.write(project);
    fs.unlinkSync(file);
    return project;
  }
  restoreScheme(pid, entryId) {
    checkId(entryId);
    const p = this.get(pid),
      entry = p.schemeTrash?.find((item) => item.id === entryId);
    if (!entry) fail(404, "NOT_FOUND", "回收站方案不存在或已恢复");
    if (p.schemes.some((item) => item.id === entry.scheme.id))
      fail(409, "ALREADY_RESTORED", "此方案已存在，请刷新列表");
    entry.scheme.name = uniqueName(entry.scheme.name, p.schemes);
    entry.scheme.revision++;
    p.schemes.push(entry.scheme);
    p.schemeTrash = p.schemeTrash.filter((item) => item.id !== entryId);
    this.write(p);
    return p;
  }
  pathFor(pid) {
    return path.join(this.root, "projects", checkId(pid) + ".json");
  }
  list() {
    return fs
      .readdirSync(path.join(this.root, "projects"))
      .filter((x) => x.endsWith(".json"))
      .map((x) => readJson(path.join(this.root, "projects", x)))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }
  get(pid) {
    const f = this.pathFor(pid);
    if (!fs.existsSync(f)) fail(404, "NOT_FOUND", "项目不存在");
    return readJson(f);
  }
  scheme(pid, sid) {
    checkId(sid);
    const s = this.get(pid).schemes.find((x) => x.id === sid);
    if (!s) fail(404, "NOT_FOUND", "方案不存在");
    return s;
  }
  write(p) {
    p.updatedAt = now();
    writeJson(this.pathFor(p.id), p);
  }
  create(name) {
    const p = {
      id: id(),
      name: uniqueName(name, this.list()),
      updatedAt: now(),
      schemes: [scheme()],
    };
    this.write(p);
    return p;
  }
  addScheme(pid, name, copyId) {
    const p = this.get(pid),
      s = copyId ? structuredClone(this.scheme(pid, copyId)) : scheme();
    Object.assign(s, {
      id: id(),
      revision: 0,
      name: uniqueName(name, p.schemes),
    });
    p.schemes.push(s);
    this.write(p);
    return s;
  }
  deleteProject(pid, editor) {
    const p = this.get(pid);
    const entryId = id();
    writeJson(this.projectTrashPath(entryId), {
      id: entryId,
      deletedAt: now(),
      project: p,
    });
    fs.unlinkSync(this.pathFor(pid));
  }
  deleteScheme(pid, sid, editor) {
    const p = this.get(pid),
      s = this.scheme(pid, sid);
    p.schemeTrash ??= [];
    p.schemeTrash.push({ id: id(), deletedAt: now(), scheme: s });
    p.schemes = p.schemes.filter((item) => item.id !== sid);
    if (!p.schemes.length) p.schemes.push(scheme());
    this.write(p);
    return p;
  }
  save(pid, sid, input, editor) {
    const p = this.get(pid),
      i = p.schemes.findIndex((x) => x.id === sid);
    checkId(sid);
    if (i < 0) fail(404, "NOT_FOUND", "方案不存在");
    if (input.revision !== p.schemes[i].revision)
      fail(
        409,
        "STALE_REVISION",
        "服务器已有新版本，请重新载入方案；当前编辑未被覆盖",
      );
    if (input.id !== sid) fail(400, "ID_MISMATCH", "方案编号不一致");
    const s = validate(structuredClone(input));
    s.name = uniqueName(
      s.name,
      p.schemes.filter((item) => item.id !== sid),
    );
    s.revision++;
    s.updatedAt = now();
    writeJson(
      path.join(
        this.root,
        "projects",
        pid + "-history",
        sid,
        p.schemes[i].revision + ".json",
      ),
      p.schemes[i],
    );
    p.schemes[i] = s;
    this.write(p);
    return s;
  }
}
