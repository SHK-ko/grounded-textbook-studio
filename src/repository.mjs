import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import {
  DomainError,
  createFileSource,
  createManualSource,
  createUrlSource,
  normalizeProject,
  normalizeSource,
  sanitizeFileName,
  sha256,
  sourceFormatFor,
  transitionSource
} from "./domain.mjs";

const EMPTY_DATABASE = {
  schemaVersion: 1,
  workspace: null,
  documentVersions: []
};

export class JsonRepository {
  constructor({ dataDir }) {
    this.dataDir = dataDir;
    this.databasePath = join(dataDir, "database.json");
    this.uploadDir = join(dataDir, "uploads");
    this.mutationQueue = Promise.resolve();
  }

  async init() {
    await mkdir(this.uploadDir, { recursive: true });
    try {
      await readFile(this.databasePath, "utf8");
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
      await this.writeDatabase(structuredClone(EMPTY_DATABASE));
    }
  }

  async getWorkspace() {
    const database = await this.readDatabase();
    return database.workspace;
  }

  async saveWorkspace(input) {
    return this.mutate(async (database) => {
      const current = database.workspace;
      const project = normalizeProject({
        ...(current?.project || {}),
        ...(input?.project || {})
      });
      const incomingSources = new Map(
        (Array.isArray(input?.sources) ? input.sources : []).map((source) => [source.id, source])
      );
      const sources = current
        ? current.sources.map((existingSource) => {
          const incomingSource = incomingSources.get(existingSource.id);
          if (!incomingSource) return existingSource;

          return normalizeSource({
            ...incomingSource,
            id: existingSource.id,
            projectId: existingSource.projectId,
            type: existingSource.type,
            status: existingSource.status,
            approvalStatus: existingSource.approvalStatus,
            extractionStatus: existingSource.extractionStatus,
            sha256: existingSource.sha256,
            objectKey: existingSource.objectKey,
            createdAt: existingSource.createdAt,
            updatedAt: existingSource.updatedAt
          }, project.id);
        })
        : [...incomingSources.values()].map((source) => normalizeSource(source, project.id));

      database.workspace = {
        activeView: input?.activeView || current?.activeView || "dashboard",
        selectedChapterId: input?.selectedChapterId || current?.selectedChapterId || "",
        project,
        sources,
        chapters: Array.isArray(input?.chapters) ? input.chapters : current?.chapters || [],
        validation: input?.validation || current?.validation || { ranAt: null },
        savedAt: new Date().toISOString()
      };

      return database.workspace;
    });
  }

  async registerFile({ projectId, fileName, mimeType, contentBase64 }) {
    const buffer = decodeBase64(contentBase64);
    const format = sourceFormatFor(fileName);
    const hash = sha256(buffer);

    return this.mutate(async (database) => {
      const workspace = requireWorkspace(database, projectId);
      const duplicate = (database.documentVersions || []).find(
        (version) => version.projectId === projectId && version.sha256 === hash
      );
      if (duplicate) {
        throw new DomainError(
          "duplicate_source",
          "같은 내용의 파일이 이미 등록되어 있습니다.",
          409,
          { sourceId: duplicate.sourceId }
        );
      }

      const sourceIdPlaceholder = `pending_${Date.now()}`;
      const safeFileName = sanitizeFileName(fileName);
      const relativeObjectKey = join(projectId, sourceIdPlaceholder, "v1", safeFileName);
      const absoluteObjectPath = join(this.uploadDir, relativeObjectKey);
      await mkdir(dirname(absoluteObjectPath), { recursive: true });
      await writeFile(absoluteObjectPath, buffer);

      const extractedText = [".txt", ".csv"].includes(format.extension)
        ? decodeText(buffer)
        : "";
      const source = createFileSource({
        projectId,
        fileName: safeFileName,
        mimeType,
        byteSize: buffer.byteLength,
        hash,
        text: extractedText,
        format,
        objectKey: relativeObjectKey
      });

      const finalRelativeObjectKey = join(projectId, source.id, "v1", safeFileName);
      const finalAbsoluteObjectPath = join(this.uploadDir, finalRelativeObjectKey);
      await mkdir(dirname(finalAbsoluteObjectPath), { recursive: true });
      await rename(absoluteObjectPath, finalAbsoluteObjectPath);
      source.objectKey = finalRelativeObjectKey;

      workspace.sources.push(source);
      database.documentVersions.push({
        id: `document_version_${source.id}`,
        projectId,
        sourceId: source.id,
        versionNumber: 1,
        objectKey: finalRelativeObjectKey,
        originalFileName: safeFileName,
        mimeType: source.mimeType,
        byteSize: buffer.byteLength,
        sha256: hash,
        parserVersion: source.extractionStatus === "completed" ? "builtin-text-v1" : null,
        ocrUsed: false,
        extractionStatus: source.extractionStatus,
        createdAt: source.createdAt
      });

      return source;
    });
  }

  async registerManual(input) {
    return this.mutate(async (database) => {
      const workspace = requireWorkspace(database, input.projectId);
      const source = createManualSource(input);
      assertNoDuplicate(workspace.sources, source.sha256);
      workspace.sources.push(source);
      return source;
    });
  }

  async registerUrl(input) {
    return this.mutate(async (database) => {
      const workspace = requireWorkspace(database, input.projectId);
      const source = createUrlSource(input);
      assertNoDuplicate(workspace.sources, source.sha256);
      workspace.sources.push(source);
      return source;
    });
  }

  async setSourceStatus(sourceId, nextStatus, projectId) {
    return this.mutate(async (database) => {
      const workspace = requireWorkspace(database, projectId);
      const index = workspace.sources.findIndex((source) => source.id === sourceId);
      if (index < 0) {
        throw new DomainError("source_not_found", "소스를 찾을 수 없습니다.", 404);
      }
      const updated = transitionSource(workspace.sources[index], nextStatus);
      workspace.sources[index] = updated;
      return updated;
    });
  }

  async readDatabase() {
    const content = await readFile(this.databasePath, "utf8");
    return JSON.parse(content);
  }

  async mutate(operation) {
    const task = this.mutationQueue.then(async () => {
      const database = await this.readDatabase();
      const result = await operation(database);
      await this.writeDatabase(database);
      return result;
    });
    this.mutationQueue = task.catch(() => {});
    return task;
  }

  async writeDatabase(database) {
    await mkdir(this.dataDir, { recursive: true });
    const temporaryPath = `${this.databasePath}.tmp`;
    await writeFile(temporaryPath, `${JSON.stringify(database, null, 2)}\n`, "utf8");
    await rename(temporaryPath, this.databasePath);
  }
}

function requireWorkspace(database, projectId) {
  if (!database.workspace) {
    throw new DomainError("workspace_not_found", "프로젝트가 아직 생성되지 않았습니다.", 404);
  }
  if (database.workspace.project.id !== projectId) {
    throw new DomainError("project_not_found", "프로젝트를 찾을 수 없습니다.", 404);
  }
  return database.workspace;
}

function decodeBase64(value) {
  if (!value || typeof value !== "string") {
    throw new DomainError("missing_file_content", "파일 내용이 필요합니다.", 422);
  }
  const buffer = Buffer.from(value, "base64");
  if (!buffer.length) {
    throw new DomainError("empty_file", "빈 파일은 등록할 수 없습니다.", 422);
  }
  if (buffer.byteLength > 10 * 1024 * 1024) {
    throw new DomainError("file_too_large", "현재 개발 버전은 파일당 10MB까지 지원합니다.", 413);
  }
  return buffer;
}

function decodeText(buffer) {
  const text = buffer.toString("utf8").replace(/^\uFEFF/, "");
  return text.slice(0, 200_000);
}

function assertNoDuplicate(sources, hash) {
  const duplicate = sources.find((source) => source.sha256 === hash && source.status !== "excluded");
  if (duplicate) {
    throw new DomainError(
      "duplicate_source",
      "같은 내용의 소스가 이미 등록되어 있습니다.",
      409,
      { sourceId: duplicate.id }
    );
  }
}
