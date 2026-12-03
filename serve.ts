// STAIRWORD local server: static files from game/, nothing else.
// Usage: node serve.ts [--port 8080]
import { readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const gameDir = resolve(fileURLToPath(new URL("./game/", import.meta.url)));

let port = 8080;
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--port" && args[i + 1]) port = Number(args[++i]);
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
};

const server = createServer((req, res) => {
  let path = (req.url || "/").split("?")[0];
  try { path = decodeURIComponent(path); } catch {
    res.writeHead(400).end("bad path"); return;
  }
  if (path === "/") path = "/index.html";
  const file = resolve(join(gameDir, "." + path));
  if (file !== gameDir && !file.startsWith(gameDir + sep)) {
    res.writeHead(403).end("forbidden"); return;
  }
  let body;
  try {
    if (!statSync(file).isFile()) throw new Error("dir");
    body = readFileSync(file);
  } catch {
    res.writeHead(404).end("not found"); return;
  }
  res.writeHead(200, {
    "content-type": MIME[extname(file).toLowerCase()] || "application/octet-stream",
    "cache-control": "no-store",
  });
  res.end(body);
});
server.listen(port, () => {
  console.log("STAIRWORD served on port " + port);
});
