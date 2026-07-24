import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequestHandler } from "./src/api.mjs";
import { JsonRepository } from "./src/repository.mjs";

const root = fileURLToPath(new URL(".", import.meta.url));
const port = Number(process.env.PORT || 4173);
const dataDir = process.env.APP_DATA_DIR || join(root, ".runtime");

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon"
};

function safePath(urlPath) {
  const pathname = decodeURIComponent(urlPath.split("?")[0]);
  const requested = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
  const resolved = normalize(join(root, requested));
  return resolved.startsWith(root) ? resolved : null;
}

async function serveStatic(request, response) {
  const path = safePath(request.url || "/");
  if (!path) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  try {
    const info = await stat(path);
    const filePath = info.isDirectory() ? join(path, "index.html") : path;
    const body = await readFile(filePath);
    response.writeHead(200, {
      "content-type": mimeTypes[extname(filePath)] || "application/octet-stream",
      "cache-control": "no-cache"
    });
    response.end(body);
  } catch {
    response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    response.end("Not found");
  }
}

const repository = new JsonRepository({ dataDir });
await repository.init();

const server = createServer(createRequestHandler({
  repository,
  staticHandler: serveStatic
}));

server.listen(port, "127.0.0.1", () => {
  console.log(`Grounded Textbook Studio: http://127.0.0.1:${port}`);
  console.log(`Development data: ${dataDir}`);
});
