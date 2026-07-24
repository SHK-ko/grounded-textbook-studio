import test from "node:test";
import assert from "node:assert/strict";
import {
  DomainError,
  createFileSource,
  createManualSource,
  createUrlSource,
  normalizeProject,
  sourceFormatFor,
  transitionSource
} from "../src/domain.mjs";

test("project target pages must stay between 200 and 300", () => {
  const valid = normalizeProject({
    title: "기업 AI 교재",
    subject: "AI",
    audience: "임직원",
    pageTarget: 240
  });
  assert.equal(valid.pageTarget, 240);

  assert.throws(
    () => normalizeProject({
      title: "기업 AI 교재",
      subject: "AI",
      audience: "임직원",
      pageTarget: 180
    }),
    (error) => error instanceof DomainError && error.code === "invalid_project"
  );
});

test("supported formats distinguish text, parser, and OCR processing", () => {
  assert.deepEqual(sourceFormatFor("guide.txt"), {
    extension: ".txt",
    type: "TXT",
    extraction: "completed"
  });
  assert.equal(sourceFormatFor("slides.pptx").extraction, "parser_unavailable");
  assert.equal(sourceFormatFor("scan.png").extraction, "awaiting_ocr_policy");
  assert.throws(
    () => sourceFormatFor("archive.zip"),
    (error) => error.code === "unsupported_source_format"
  );
});

test("only extracted sources can be approved for grounding", () => {
  const source = createFileSource({
    projectId: "project-1",
    fileName: "scan.png",
    mimeType: "image/png",
    byteSize: 10,
    hash: "hash",
    format: sourceFormatFor("scan.png"),
    objectKey: "scan.png"
  });

  assert.equal(source.status, "needs_review");
  assert.equal(source.extractionStatus, "awaiting_ocr_policy");
  assert.throws(
    () => transitionSource(source, "approved"),
    (error) => error.code === "source_not_ready_for_approval"
  );

  const manual = createManualSource({
    projectId: "project-1",
    title: "검증된 발췌",
    text: "승인할 수 있는 원문 발췌입니다."
  });
  assert.equal(transitionSource(manual, "approved").status, "approved");
});

test("URL registration blocks local and private destinations", () => {
  assert.equal(
    createUrlSource({ projectId: "project-1", url: "https://example.com/guide" }).sourceUrl,
    "https://example.com/guide"
  );

  for (const url of [
    "http://localhost:3000",
    "http://127.0.0.1/admin",
    "http://10.0.0.1",
    "file:///etc/passwd"
  ]) {
    assert.throws(
      () => createUrlSource({ projectId: "project-1", url }),
      (error) => ["blocked_url", "invalid_url_protocol"].includes(error.code)
    );
  }
});
