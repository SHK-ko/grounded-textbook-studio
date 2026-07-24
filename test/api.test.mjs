import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRequestHandler } from "../src/api.mjs";
import { JsonRepository } from "../src/repository.mjs";

test("HTTP API creates a workspace and enforces source approval ownership", async () => {
  const dataDir = await mkdtemp(join(tmpdir(), "grounded-api-"));
  const repository = new JsonRepository({ dataDir });
  await repository.init();

  const server = createServer(createRequestHandler({
    repository,
    staticHandler(_request, response) {
      response.writeHead(404);
      response.end("Not found");
    }
  }));

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });

  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/api`;

  try {
    const workspaceResult = await requestJson(`${baseUrl}/workspace`, {
      method: "PUT",
      body: {
        project: {
          title: "API 통합 테스트 교재",
          subject: "AI",
          audience: "회사 임직원",
          pageTarget: 240
        },
        sources: [],
        chapters: []
      }
    });
    const projectId = workspaceResult.workspace.project.id;

    const sourceResult = await requestJson(`${baseUrl}/sources/manual`, {
      method: "POST",
      body: {
        projectId,
        title: "승인할 원문",
        author: "사내 교육팀",
        year: "2026",
        type: "NOTE",
        trust: "공식 자료",
        text: "이 문장은 지정된 근거 소스에 포함된 내용입니다."
      }
    });

    assert.equal(sourceResult.source.status, "needs_review");

    const wrongProjectResponse = await fetch(
      `${baseUrl}/sources/${sourceResult.source.id}/status`,
      {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ projectId: "project_other", status: "approved" })
      }
    );
    assert.equal(wrongProjectResponse.status, 404);

    const approvalResult = await requestJson(
      `${baseUrl}/sources/${sourceResult.source.id}/status`,
      {
        method: "PATCH",
        body: { projectId, status: "approved" }
      }
    );
    assert.equal(approvalResult.source.status, "approved");

    const exportResponse = await fetch(`${baseUrl}/exports/html`);
    assert.equal(exportResponse.status, 200);
    assert.equal(exportResponse.headers.get("content-type"), "application/octet-stream");
    assert.match(exportResponse.headers.get("content-disposition"), /^attachment;/);
    assert.match(await exportResponse.text(), /API 통합 테스트 교재/);

    const previewResponse = await fetch(`${baseUrl}/exports/html?preview=1`);
    assert.equal(previewResponse.status, 200);
    assert.match(previewResponse.headers.get("content-type"), /^text\/html/);
    assert.equal(previewResponse.headers.get("content-disposition"), null);
    assert.match(await previewResponse.text(), /<!doctype html>/);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await rm(dataDir, { recursive: true, force: true });
  }
});

async function requestJson(url, { method, body }) {
  const response = await fetch(url, {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body)
  });
  const payload = await response.json();
  assert.equal(response.ok, true, payload.error?.message);
  return payload;
}
