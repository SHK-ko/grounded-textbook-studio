import { DomainError, SUPPORTED_SOURCE_FORMATS } from "./domain.mjs";
import { createExportArtifact } from "./export.mjs";

const MAX_JSON_BYTES = 14 * 1024 * 1024;

export function createRequestHandler({ repository, staticHandler }) {
  return async function requestHandler(request, response) {
    try {
      const url = new URL(request.url || "/", "http://127.0.0.1");

      if (url.pathname === "/api/health" && request.method === "GET") {
        return sendJson(response, 200, {
          ok: true,
          service: "grounded-textbook-studio",
          storage: "json-development-adapter"
        });
      }

      if (url.pathname === "/api/meta/supported-formats" && request.method === "GET") {
        return sendJson(response, 200, {
          extensions: Object.keys(SUPPORTED_SOURCE_FORMATS),
          maxFileBytes: 10 * 1024 * 1024
        });
      }

      if (url.pathname === "/api/workspace" && request.method === "GET") {
        return sendJson(response, 200, { workspace: await repository.getWorkspace() });
      }

      if (url.pathname === "/api/workspace" && request.method === "PUT") {
        const body = await readJson(request);
        const workspace = await repository.saveWorkspace(body);
        return sendJson(response, 200, { workspace });
      }

      const exportMatch = url.pathname.match(/^\/api\/exports\/(markdown|html|json)$/);
      if (exportMatch && request.method === "GET") {
        const artifact = createExportArtifact(await repository.getWorkspace(), exportMatch[1]);
        if (!artifact) {
          throw new DomainError("workspace_not_found", "내보낼 프로젝트가 없습니다.", 404);
        }
        if (url.searchParams.get("preview") === "1") {
          return sendPreview(response, artifact);
        }
        return sendAttachment(response, artifact);
      }

      if (url.pathname === "/api/sources/file" && request.method === "POST") {
        const body = await readJson(request);
        const source = await repository.registerFile(body);
        return sendJson(response, 201, { source });
      }

      if (url.pathname === "/api/sources/manual" && request.method === "POST") {
        const body = await readJson(request);
        const source = await repository.registerManual(body);
        return sendJson(response, 201, { source });
      }

      if (url.pathname === "/api/sources/url" && request.method === "POST") {
        const body = await readJson(request);
        const source = await repository.registerUrl(body);
        return sendJson(response, 201, { source });
      }

      const statusMatch = url.pathname.match(/^\/api\/sources\/([^/]+)\/status$/);
      if (statusMatch && request.method === "PATCH") {
        const body = await readJson(request);
        const source = await repository.setSourceStatus(
          decodeURIComponent(statusMatch[1]),
          body.status,
          body.projectId
        );
        return sendJson(response, 200, { source });
      }

      if (url.pathname.startsWith("/api/")) {
        return sendJson(response, 404, {
          error: { code: "not_found", message: "API 경로를 찾을 수 없습니다." }
        });
      }

      return staticHandler(request, response);
    } catch (error) {
      const status = error instanceof DomainError ? error.status : 500;
      const code = error instanceof DomainError ? error.code : "internal_error";
      const message = error instanceof DomainError
        ? error.message
        : "요청을 처리하는 중 오류가 발생했습니다.";

      if (!(error instanceof DomainError)) {
        console.error(error);
      }

      return sendJson(response, status, {
        error: { code, message, details: error.details }
      });
    }
  };
}

async function readJson(request) {
  const chunks = [];
  let total = 0;

  for await (const chunk of request) {
    total += chunk.length;
    if (total > MAX_JSON_BYTES) {
      throw new DomainError("payload_too_large", "요청 본문이 너무 큽니다.", 413);
    }
    chunks.push(chunk);
  }

  if (!chunks.length) return {};

  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new DomainError("invalid_json", "JSON 요청 형식이 올바르지 않습니다.", 400);
  }
}

function sendJson(response, status, body) {
  response.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff"
  });
  response.end(JSON.stringify(body));
}

function sendAttachment(response, artifact) {
  const asciiName = artifact.fileName.replace(/[^\x20-\x7E]/g, "_");
  const encodedName = encodeURIComponent(artifact.fileName);
  const body = Buffer.from(artifact.content, "utf8");
  response.writeHead(200, {
    "content-type": "application/octet-stream",
    "content-disposition": `attachment; filename="${asciiName}"; filename*=UTF-8''${encodedName}`,
    "content-length": body.byteLength,
    "cache-control": "no-store",
    "x-content-type-options": "nosniff"
  });
  response.end(body);
}

function sendPreview(response, artifact) {
  const body = Buffer.from(artifact.content, "utf8");
  response.writeHead(200, {
    "content-type": artifact.contentType,
    "content-length": body.byteLength,
    "cache-control": "no-store",
    "x-content-type-options": "nosniff"
  });
  response.end(body);
}
