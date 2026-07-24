export function createExportArtifact(workspace, format) {
  if (!workspace) return null;

  const slug = slugName(workspace.project.title);
  const formats = {
    markdown: {
      fileName: `${slug}.md`,
      contentType: "text/markdown; charset=utf-8",
      content: makeMarkdown(workspace)
    },
    html: {
      fileName: `${slug}.html`,
      contentType: "text/html; charset=utf-8",
      content: makeHtml(workspace)
    },
    json: {
      fileName: `${slug}.json`,
      contentType: "application/json; charset=utf-8",
      content: `${JSON.stringify(workspace, null, 2)}\n`
    }
  };

  return formats[format] || null;
}

function makeMarkdown(workspace) {
  const { project, chapters, sources } = workspace;
  const references = sources
    .filter((source) => source.status === "approved")
    .map((source, index) =>
      `${index + 1}. [S${index + 1}] ${source.author}. (${source.year}). ${source.title}.`
    )
    .join("\n");

  return `# ${project.title}

> ${project.subtitle || ""}

- 주제: ${project.subject}
- 목표 독자: ${project.audience}
- 난이도: ${project.level || ""}
- 목표 분량: ${project.pageTarget}페이지

## 목차

${chapters.map((chapter) => `${chapter.number}. ${chapter.title} (${chapter.pageGoal}p)`).join("\n")}

---

${chapters.map((chapter) => `# ${chapter.number}장. ${chapter.title}

${chapter.summary}

${chapter.draft || "_아직 원고가 작성되지 않았습니다._"}`).join("\n\n---\n\n")}

# 참고문헌

${references}
`;
}

function makeHtml(workspace) {
  const body = escapeHtml(makeMarkdown(workspace))
    .replace(/^# (.+)$/gm, "<h1>$1</h1>")
    .replace(/^## (.+)$/gm, "<h2>$1</h2>")
    .replace(/^### (.+)$/gm, "<h3>$1</h3>")
    .replace(/^&gt; (.+)$/gm, "<blockquote>$1</blockquote>")
    .replace(/^\- (.+)$/gm, "<li>$1</li>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\n\n/g, "</p><p>")
    .replace(/\n/g, "<br>");

  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><title>${escapeHtml(workspace.project.title)}</title>
<style>
@page{size:A4;margin:22mm 20mm}body{max-width:760px;margin:0 auto;color:#20241f;font-family:Georgia,"Noto Serif KR",serif;line-height:1.85}h1{page-break-before:always;margin-top:2em;color:#173f35;font-size:30px}h1:first-child{page-break-before:auto;font-size:42px}h2{margin-top:2em;color:#173f35}h3{margin-top:1.6em}blockquote{margin:1.5em 0;padding:1em 1.2em;border-left:4px solid #db6e3b;background:#f8f1e9}li{margin:.3em 0}p{margin:0 0 1em}@media print{body{max-width:none}}
</style></head><body><p>${body}</p></body></html>`;
}

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function slugName(title) {
  return String(title || "")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "") || "textbook";
}
