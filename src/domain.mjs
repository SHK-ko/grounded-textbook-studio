import { createHash, randomUUID } from "node:crypto";
import { extname } from "node:path";

export const PROJECT_STATUSES = [
  "draft",
  "sourcing",
  "outlining",
  "writing",
  "reviewing",
  "approved",
  "published",
  "archived"
];

export const SOURCE_STATUSES = [
  "processing",
  "needs_review",
  "approved",
  "excluded",
  "failed"
];

export const EXTRACTION_STATUSES = [
  "pending",
  "completed",
  "awaiting_ocr_policy",
  "parser_unavailable",
  "failed",
  "not_applicable"
];

export const SUPPORTED_SOURCE_FORMATS = {
  ".pdf": { type: "PDF", extraction: "parser_unavailable" },
  ".doc": { type: "DOC", extraction: "parser_unavailable" },
  ".docx": { type: "DOCX", extraction: "parser_unavailable" },
  ".ppt": { type: "PPT", extraction: "parser_unavailable" },
  ".pptx": { type: "PPTX", extraction: "parser_unavailable" },
  ".xls": { type: "XLS", extraction: "parser_unavailable" },
  ".xlsx": { type: "XLSX", extraction: "parser_unavailable" },
  ".csv": { type: "CSV", extraction: "completed" },
  ".txt": { type: "TXT", extraction: "completed" },
  ".jpg": { type: "JPG", extraction: "awaiting_ocr_policy" },
  ".jpeg": { type: "JPG", extraction: "awaiting_ocr_policy" },
  ".png": { type: "PNG", extraction: "awaiting_ocr_policy" }
};

const ALLOWED_SOURCE_TRANSITIONS = {
  processing: new Set(["needs_review", "failed", "excluded"]),
  needs_review: new Set(["approved", "failed", "excluded"]),
  approved: new Set(["needs_review", "excluded"]),
  excluded: new Set(["needs_review"]),
  failed: new Set(["processing", "excluded"])
};

export class DomainError extends Error {
  constructor(code, message, status = 400, details = undefined) {
    super(message);
    this.name = "DomainError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export function nowIso() {
  return new Date().toISOString();
}

export function createId(prefix) {
  return `${prefix}_${randomUUID()}`;
}

export function validateProject(project) {
  const errors = [];
  const requiredText = ["title", "subject", "audience"];

  for (const field of requiredText) {
    if (!String(project?.[field] || "").trim()) {
      errors.push({ field, message: "필수 항목입니다." });
    }
  }

  const pageTarget = Number(project?.pageTarget);
  if (!Number.isInteger(pageTarget) || pageTarget < 200 || pageTarget > 300) {
    errors.push({
      field: "pageTarget",
      message: "목표 페이지는 200~300 사이의 정수여야 합니다."
    });
  }

  if (errors.length) {
    throw new DomainError("invalid_project", "프로젝트 설정을 확인해 주세요.", 422, errors);
  }
}

export function normalizeProject(project = {}) {
  const normalized = {
    id: project.id || createId("project"),
    tenantId: project.tenantId || "local-enterprise",
    title: String(project.title || "").trim(),
    subtitle: String(project.subtitle || "").trim(),
    subject: String(project.subject || "").trim(),
    audience: String(project.audience || "").trim(),
    prerequisites: String(project.prerequisites || "").trim(),
    level: String(project.level || "입문-중급"),
    tone: String(project.tone || "설명형 + 실습 중심"),
    language: String(project.language || "ko"),
    citationStyle: String(project.citationStyle || "numeric"),
    pageTarget: Number(project.pageTarget || 240),
    wordsPerPage: Number(project.wordsPerPage || 520),
    status: PROJECT_STATUSES.includes(project.status) ? project.status : "draft",
    createdAt: project.createdAt || nowIso(),
    updatedAt: nowIso()
  };

  validateProject(normalized);
  return normalized;
}

export function sourceFormatFor(fileName) {
  const extension = extname(String(fileName || "")).toLowerCase();
  const format = SUPPORTED_SOURCE_FORMATS[extension];

  if (!format) {
    throw new DomainError(
      "unsupported_source_format",
      `지원하지 않는 파일 형식입니다: ${extension || "확장자 없음"}`,
      415,
      { supportedExtensions: Object.keys(SUPPORTED_SOURCE_FORMATS) }
    );
  }

  return { extension, ...format };
}

export function sha256(buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}

export function createFileSource({
  projectId,
  fileName,
  mimeType,
  byteSize,
  hash,
  text = "",
  format,
  objectKey
}) {
  const extractedText = String(text || "").trim();
  const status = "needs_review";

  return {
    id: createId("source"),
    projectId,
    title: String(fileName || "").replace(/\.[^.]+$/, ""),
    originalFileName: fileName,
    type: format.type,
    mimeType: mimeType || "application/octet-stream",
    author: "업로드 파일",
    year: String(new Date().getFullYear()),
    pages: extractedText ? Math.max(1, Math.ceil(extractedText.split(/\s+/).length / 520)) : 0,
    status,
    approvalStatus: status,
    extractionStatus: format.extraction,
    trust: "참고 자료",
    text: extractedText || extractionMessage(format.extraction, format.type),
    sha256: hash,
    byteSize,
    objectKey,
    versionNumber: 1,
    createdAt: nowIso(),
    updatedAt: nowIso()
  };
}

export function createManualSource({ projectId, title, author, year, type, trust, text }) {
  if (!String(title || "").trim() || !String(text || "").trim()) {
    throw new DomainError("invalid_manual_source", "자료명과 근거 본문은 필수입니다.", 422);
  }

  const normalizedText = String(text).trim();
  return {
    id: createId("source"),
    projectId,
    title: String(title).trim(),
    originalFileName: null,
    type: String(type || "TXT").toUpperCase(),
    mimeType: "text/plain",
    author: String(author || "직접 입력").trim(),
    year: String(year || new Date().getFullYear()),
    pages: Math.max(1, Math.ceil(normalizedText.split(/\s+/).length / 520)),
    status: "needs_review",
    approvalStatus: "needs_review",
    extractionStatus: "completed",
    trust: String(trust || "참고 자료"),
    text: normalizedText,
    sha256: sha256(Buffer.from(normalizedText, "utf8")),
    byteSize: Buffer.byteLength(normalizedText, "utf8"),
    objectKey: null,
    versionNumber: 1,
    createdAt: nowIso(),
    updatedAt: nowIso()
  };
}

export function createUrlSource({ projectId, url, title = "" }) {
  let parsed;
  try {
    parsed = new URL(String(url || ""));
  } catch {
    throw new DomainError("invalid_url", "올바른 웹사이트 URL을 입력해 주세요.", 422);
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new DomainError("invalid_url_protocol", "HTTP 또는 HTTPS URL만 등록할 수 있습니다.", 422);
  }

  if (isLocalHostname(parsed.hostname)) {
    throw new DomainError("blocked_url", "내부 또는 로컬 주소는 등록할 수 없습니다.", 422);
  }

  return {
    id: createId("source"),
    projectId,
    title: String(title || parsed.hostname).trim(),
    originalFileName: null,
    type: "WEB",
    mimeType: "text/html",
    author: parsed.hostname,
    year: String(new Date().getFullYear()),
    pages: 0,
    status: "needs_review",
    approvalStatus: "needs_review",
    extractionStatus: "pending",
    trust: "참고 자료",
    text: "URL이 등록되었습니다. 단일 페이지 스냅샷 수집 작업이 필요합니다.",
    sourceUrl: parsed.href,
    sha256: sha256(Buffer.from(parsed.href, "utf8")),
    byteSize: 0,
    objectKey: null,
    versionNumber: 1,
    createdAt: nowIso(),
    updatedAt: nowIso()
  };
}

export function transitionSource(source, nextStatus) {
  if (!SOURCE_STATUSES.includes(nextStatus)) {
    throw new DomainError("invalid_source_status", "알 수 없는 소스 상태입니다.", 422);
  }

  const current = normalizeLegacyStatus(source.status);
  if (current === nextStatus) return { ...source, status: current, approvalStatus: current };

  if (!ALLOWED_SOURCE_TRANSITIONS[current]?.has(nextStatus)) {
    throw new DomainError(
      "invalid_source_transition",
      `${current} 상태에서 ${nextStatus} 상태로 변경할 수 없습니다.`,
      409
    );
  }

  if (nextStatus === "approved" && source.extractionStatus !== "completed") {
    throw new DomainError(
      "source_not_ready_for_approval",
      "텍스트 추출이 완료된 자료만 근거 사용을 승인할 수 있습니다.",
      409
    );
  }

  return {
    ...source,
    status: nextStatus,
    approvalStatus: nextStatus,
    updatedAt: nowIso()
  };
}

export function normalizeSource(source = {}, projectId) {
  const status = normalizeLegacyStatus(source.status || source.approvalStatus);
  const extractionStatus = EXTRACTION_STATUSES.includes(source.extractionStatus)
    ? source.extractionStatus
    : source.text
      ? "completed"
      : "parser_unavailable";

  return {
    ...source,
    id: source.id || createId("source"),
    projectId: source.projectId || projectId,
    status,
    approvalStatus: status,
    extractionStatus,
    createdAt: source.createdAt || source.addedAt || nowIso(),
    updatedAt: source.updatedAt || nowIso()
  };
}

export function isSourceApproved(source) {
  return normalizeLegacyStatus(source?.status || source?.approvalStatus) === "approved";
}

export function sanitizeFileName(fileName) {
  const base = String(fileName || "upload")
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "_")
    .replace(/\.+$/g, "")
    .trim();
  return base.slice(0, 180) || "upload";
}

function normalizeLegacyStatus(status) {
  if (status === "ready") return "approved";
  if (status === "review") return "needs_review";
  return SOURCE_STATUSES.includes(status) ? status : "needs_review";
}

function extractionMessage(status, type) {
  if (status === "awaiting_ocr_policy") {
    return `${type} 자료가 등록되었습니다. 수요기업 OCR 정책 확정 전에는 근거로 사용할 수 없습니다.`;
  }
  if (status === "parser_unavailable") {
    return `${type} 자료가 등록되었습니다. 해당 형식의 서버 파서가 아직 연결되지 않았습니다.`;
  }
  return `${type} 자료가 등록되었습니다. 검토 후 근거 사용을 승인하세요.`;
}

function isLocalHostname(hostname) {
  const value = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  return value === "localhost"
    || value === "::1"
    || value.endsWith(".local")
    || /^127\./.test(value)
    || /^10\./.test(value)
    || /^192\.168\./.test(value)
    || /^169\.254\./.test(value)
    || /^172\.(1[6-9]|2\d|3[01])\./.test(value);
}
