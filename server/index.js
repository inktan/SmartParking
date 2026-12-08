import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { fileURLToPath } from "node:url";
import express from "express";
import { createApi, errorHandler } from "./api.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const production = process.argv.includes("--production");
const port = Number(process.env.PORT || 5188),
  host = process.env.HOST || "127.0.0.1";
if (!Number.isInteger(port) || port < 1024 || port > 65535)
  throw new Error("端口应在 1024 至 65535 之间");
if (
  !["127.0.0.1", "localhost", "::1"].includes(host) &&
  !process.env.GARAGE_ACCESS_KEY
)
  throw new Error("内网启动前请设置 GARAGE_ACCESS_KEY");
const app = express(),
  server = http.createServer(app),
  { api, jobs } = createApi({
    root,
    dataRoot: process.env.GARAGE_DATA || path.join(root, "data"),
  });
app.disable("x-powered-by");
app.use((_req, res, next) => {
  res.set({ "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY" });
  next();
});
app.use("/api", api);
let vite;
if (production) {
  app.use((_req, res, next) => {
    res.set(
      "Content-Security-Policy",
      "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; frame-ancestors 'none'; object-src 'none'",
    );
    next();
  });
  const dist = path.join(root, "dist");
  if (!fs.existsSync(path.join(dist, "index.html")))
    throw new Error("请先运行 npm run build");
  app.use(express.static(dist, { index: false }));
  app.get("/{*path}", (_req, res) =>
    res
      .set("Cache-Control", "no-store")
      .sendFile(path.join(dist, "index.html")),
  );
} else {
  const { createServer } = await import("vite");
  vite = await createServer({
    root,
    server: {
      middlewareMode: true,
      hmr: { server },
      watch: {
        ignored: ["**/data/**", "**/logs/**", "**/tests/**", "**/docs/**"],
      },
    },
    appType: "spa",
  });
  app.use(vite.middlewares);
}
app.use(errorHandler);
server.on("error", async (error) => {
  console.error(
    error.code === "EADDRINUSE"
      ? `端口 ${port} 已占用，请设置 PORT 后重试。`
      : error,
  );
  await vite?.close();
  process.exit(1);
});
server.listen(port, host, () =>
  console.log(
    `地库智排 · Node.js + Vite${production ? "" : " 热更新"}\nhttp://${host}:${port}\n项目数据：${process.env.GARAGE_DATA || path.join(root, "data")}`,
  ),
);
let closing = false;
async function close() {
  if (closing) return;
  closing = true;
  await jobs.close();
  await vite?.close();
  server.close(() => process.exit(0));
  server.closeAllConnections();
}
process.on("SIGINT", close);
process.on("SIGTERM", close);
