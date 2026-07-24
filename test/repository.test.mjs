import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { JsonRepository } from "../src/repository.mjs";

async function withRepository(run) {
  const dataDir = await mkdtemp(join(tmpdir(), "grounded-studio-"));
  const repository = new JsonRepository({ dataDir });
  await repository.init();
  try {
    await run(repository, dataDir);
  } finally {
    await rm(dataDir, { recursive: true, force: true });
  }
}

test("workspace persists a validated project", async () => {
  await withRepository(async (repository) => {
    const workspace = await repository.saveWorkspace({
      project: {
        title: "현장 실무자를 위한 생성형 AI",
        subject: "생성형 AI",
        audience: "회사 임직원",
        pageTarget: 240
      },
      sources: [],
      chapters: []
    });

    assert.ok(workspace.project.id.startsWith("project_"));
    assert.equal((await repository.getWorkspace()).project.title, workspace.project.title);
  });
});

test("file registration stores bytes and rejects duplicate content", async () => {
  await withRepository(async (repository, dataDir) => {
    const workspace = await repository.saveWorkspace({
      project: {
        title: "AI 교재",
        subject: "AI",
        audience: "회사 임직원",
        pageTarget: 240
      },
      sources: [],
      chapters: []
    });
    const content = Buffer.from("근거로 사용할 텍스트입니다.", "utf8").toString("base64");
    const source = await repository.registerFile({
      projectId: workspace.project.id,
      fileName: "evidence.txt",
      mimeType: "text/plain",
      contentBase64: content
    });

    assert.equal(source.extractionStatus, "completed");
    assert.equal(source.status, "needs_review");
    assert.match(source.text, /근거로 사용할/);
    assert.equal(
      (await readFile(join(dataDir, "uploads", source.objectKey))).toString("utf8"),
      "근거로 사용할 텍스트입니다."
    );

    await assert.rejects(
      repository.registerFile({
        projectId: workspace.project.id,
        fileName: "same-content.txt",
        mimeType: "text/plain",
        contentBase64: content
      }),
      (error) => error.code === "duplicate_source"
    );
  });
});

test("manual source follows review and approval workflow", async () => {
  await withRepository(async (repository) => {
    const workspace = await repository.saveWorkspace({
      project: {
        title: "정책 교재",
        subject: "정책",
        audience: "회사 임직원",
        pageTarget: 220
      },
      sources: [],
      chapters: []
    });
    const source = await repository.registerManual({
      projectId: workspace.project.id,
      title: "정책 발췌",
      author: "정책 담당자",
      type: "TXT",
      trust: "공식 자료",
      text: "검토가 필요한 정책 원문입니다."
    });

    assert.equal(source.status, "needs_review");
    const approved = await repository.setSourceStatus(source.id, "approved", workspace.project.id);
    assert.equal(approved.status, "approved");
  });
});

test("workspace saves cannot bypass server-owned source approval fields", async () => {
  await withRepository(async (repository) => {
    const workspace = await repository.saveWorkspace({
      project: {
        title: "승인 경계 테스트",
        subject: "AI",
        audience: "회사 임직원",
        pageTarget: 240
      },
      sources: [],
      chapters: []
    });
    const registered = await repository.registerManual({
      projectId: workspace.project.id,
      title: "검토 전 자료",
      author: "작성자",
      year: "2026",
      type: "NOTE",
      trust: "참고 자료",
      text: "승인 전에는 집필 근거로 사용할 수 없는 본문입니다."
    });

    const saved = await repository.saveWorkspace({
      ...workspace,
      sources: [{
        ...registered,
        status: "approved",
        approvalStatus: "approved",
        sha256: "client-overwrite"
      }]
    });
    const source = saved.sources.find((item) => item.id === registered.id);

    assert.equal(source.status, "needs_review");
    assert.equal(source.approvalStatus, "needs_review");
    assert.equal(source.sha256, registered.sha256);
  });
});
