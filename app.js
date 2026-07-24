const STORAGE_KEY = "grounded-textbook-studio-v1";
const API_BASE = "/api";

const icons = {
  dashboard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>`,
  sources: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/></svg>`,
  outline: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/></svg>`,
  editor: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>`,
  validation: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 12l2 2 4-4"/><path d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z"/></svg>`,
  export: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>`,
  spark: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m12 3-1.4 4.1L6.5 8.5l4.1 1.4L12 14l1.4-4.1 4.1-1.4-4.1-1.4Z"/><path d="m5 15-.8 2.2L2 18l2.2.8L5 21l.8-2.2L8 18l-2.2-.8Z"/></svg>`,
  download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 11v6M14 11v6"/></svg>`,
  pages: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 4h12v16H4z"/><path d="M8 8h4M8 12h5M8 16h3"/><path d="M16 7h4v13h-4"/></svg>`,
  quote: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 11H5a4 4 0 0 1 4-4v8a2 2 0 0 1-2 2H5M19 11h-4a4 4 0 0 1 4-4v8a2 2 0 0 1-2 2h-2"/></svg>`,
  target: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m5 12 4 4L19 6"/></svg>`
};

const nowIso = () => new Date().toISOString();
const uid = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;

const seedState = {
  activeView: "dashboard",
  selectedChapterId: "ch-1",
  modal: null,
  project: {
    title: "현장 실무자를 위한 생성형 AI 활용",
    subtitle: "개념에서 업무 자동화까지, 근거 중심 실전 교재",
    subject: "생성형 AI의 원리와 실무 적용",
    audience: "AI를 처음 업무에 적용하는 현장 실무자",
    level: "입문-중급",
    tone: "설명형 + 실습 중심",
    pageTarget: 240,
    wordsPerPage: 520,
    updatedAt: nowIso()
  },
  sources: [
    {
      id: "src-1",
      title: "생성형 AI 활용 가이드",
      type: "PDF",
      author: "디지털전환연구원",
      year: "2025",
      pages: 84,
      status: "approved",
      extractionStatus: "completed",
      trust: "공식 자료",
      text: "생성형 AI 도입은 기술 선정 이전에 업무 목표와 검증 기준을 정의해야 한다. 작은 반복 업무에서 시작해 효과와 위험을 함께 측정하는 접근이 권장된다.",
      addedAt: nowIso()
    },
    {
      id: "src-2",
      title: "AI 리터러시 교육 설계 원칙",
      type: "DOCX",
      author: "교육혁신센터",
      year: "2024",
      pages: 36,
      status: "approved",
      extractionStatus: "completed",
      trust: "교육 자료",
      text: "성인 학습자를 위한 AI 교육은 개념 설명, 실제 사례, 따라 하기, 성찰 질문의 순환 구조로 구성할 때 전이가 높아진다.",
      addedAt: nowIso()
    },
    {
      id: "src-3",
      title: "책임 있는 AI 체크리스트",
      type: "WEB",
      author: "공공 AI 정책 포털",
      year: "2025",
      pages: 18,
      status: "approved",
      extractionStatus: "completed",
      trust: "정책 자료",
      text: "AI 결과물은 정확성, 개인정보, 저작권, 편향 가능성을 검토해야 하며 중요한 의사결정에서는 사람의 최종 검토가 필요하다.",
      addedAt: nowIso()
    },
    {
      id: "src-4",
      title: "사내 AI 도입 사례 인터뷰",
      type: "TXT",
      author: "프로젝트 인터뷰",
      year: "2026",
      pages: 22,
      status: "needs_review",
      extractionStatus: "completed",
      trust: "1차 자료",
      text: "초기 도입 팀은 회의록 정리와 보고서 초안부터 적용했다. 구성원이 결과를 수정하고 이유를 기록하는 절차가 품질 개선에 도움이 되었다.",
      addedAt: nowIso()
    }
  ],
  chapters: [
    {
      id: "ch-1",
      number: 1,
      title: "생성형 AI를 이해하는 첫걸음",
      summary: "생성형 AI가 무엇을 만들고 어떤 원리로 작동하는지 비전공자의 언어로 이해합니다.",
      pageGoal: 20,
      status: "draft",
      sourceIds: ["src-1", "src-2"],
      sections: ["생성형 AI의 정의", "예측과 생성의 원리", "업무에서 만나는 AI"],
      draft: `## 이 장에서 배울 내용

생성형 AI는 사용자의 요청을 바탕으로 새로운 텍스트, 이미지, 코드와 같은 결과물을 만드는 기술입니다. 중요한 점은 AI가 사람처럼 사실을 이해해서 답을 꺼내는 것이 아니라, 학습한 패턴을 바탕으로 다음에 올 가능성이 높은 내용을 생성한다는 사실입니다. [S1]

### 1. 생성형 AI의 정의

현장에서는 생성형 AI를 단순한 검색 도구가 아니라 초안 작성과 아이디어 확장을 돕는 협업 도구로 보는 편이 유용합니다. 교육 과정 역시 개념 설명 뒤에 실제 사례와 따라 하기 활동을 배치할 때 학습 전이가 높아집니다. [S2]

> 핵심 질문: 이 업무에서 AI가 대신 결정해도 되는 부분과 사람이 반드시 검토해야 하는 부분은 무엇일까요?

### 2. 업무 적용의 출발점

처음부터 전사 시스템을 바꾸기보다 반복적이고 결과를 검토하기 쉬운 업무를 선택해야 합니다. 업무 목표와 성공 기준을 먼저 정한 뒤 작은 범위에서 효과와 위험을 함께 측정합니다. [S1]`,
      updatedAt: nowIso()
    },
    {
      id: "ch-2",
      number: 2,
      title: "좋은 질문이 좋은 결과를 만든다",
      summary: "프롬프트의 구조를 익히고 업무 맥락을 정확히 전달하는 방법을 실습합니다.",
      pageGoal: 22,
      status: "outline",
      sourceIds: ["src-1", "src-4"],
      sections: ["목표와 맥락", "출력 형식 설계", "반복 개선"],
      draft: "",
      updatedAt: nowIso()
    },
    {
      id: "ch-3",
      number: 3,
      title: "문서 업무를 빠르게 바꾸는 법",
      summary: "요약, 보고서, 이메일, 회의록 업무를 안전하게 자동화하는 흐름을 설계합니다.",
      pageGoal: 26,
      status: "outline",
      sourceIds: ["src-1", "src-4"],
      sections: ["문서 업무 분석", "초안 생성", "검토 루프"],
      draft: "",
      updatedAt: nowIso()
    },
    {
      id: "ch-4",
      number: 4,
      title: "데이터와 표를 다루는 AI",
      summary: "데이터 해석과 표 작성에 AI를 활용할 때 필요한 검증 원칙을 익힙니다.",
      pageGoal: 24,
      status: "outline",
      sourceIds: ["src-1", "src-3"],
      sections: ["데이터 준비", "분석 요청", "수치 검증"],
      draft: "",
      updatedAt: nowIso()
    },
    {
      id: "ch-5",
      number: 5,
      title: "업무 자동화 워크플로 설계",
      summary: "단일 프롬프트를 넘어 반복 가능한 AI 업무 절차를 설계합니다.",
      pageGoal: 28,
      status: "outline",
      sourceIds: ["src-1", "src-4"],
      sections: ["업무 분해", "입출력 정의", "검토 지점"],
      draft: "",
      updatedAt: nowIso()
    },
    {
      id: "ch-6",
      number: 6,
      title: "사례로 배우는 부서별 적용",
      summary: "기획, 마케팅, 고객지원, 인사 업무의 적용 사례를 비교합니다.",
      pageGoal: 30,
      status: "outline",
      sourceIds: ["src-2", "src-4"],
      sections: ["기획", "마케팅", "고객지원", "인사"],
      draft: "",
      updatedAt: nowIso()
    },
    {
      id: "ch-7",
      number: 7,
      title: "정확성·보안·저작권 지키기",
      summary: "AI 결과물을 사용할 때 반드시 확인해야 할 책임 있는 사용 원칙을 정리합니다.",
      pageGoal: 26,
      status: "outline",
      sourceIds: ["src-3"],
      sections: ["환각과 정확성", "개인정보와 보안", "저작권", "편향"],
      draft: "",
      updatedAt: nowIso()
    },
    {
      id: "ch-8",
      number: 8,
      title: "우리 조직의 AI 도입 로드맵",
      summary: "작은 실험에서 조직 확산까지 단계별 실행 계획을 완성합니다.",
      pageGoal: 24,
      status: "outline",
      sourceIds: ["src-1", "src-3", "src-4"],
      sections: ["과제 선정", "파일럿", "성과 측정", "확산"],
      draft: "",
      updatedAt: nowIso()
    }
  ],
  validation: {
    ranAt: null
  }
};

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved ? { ...seedState, ...saved, modal: null } : structuredClone(seedState);
  } catch {
    return structuredClone(seedState);
  }
}

let state = loadState();
let toastTimer;
let remoteSyncTimer;

function persist() {
  state.project.updatedAt = nowIso();
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, modal: null }));
  clearTimeout(remoteSyncTimer);
  remoteSyncTimer = setTimeout(() => {
    syncWorkspace().catch((error) => {
      console.error(error);
      showToast("서버 저장이 지연되고 있습니다. 브라우저에는 안전하게 보관했습니다.");
    });
  }, 250);
}

async function syncWorkspace() {
  const result = await requestJson("/workspace", {
    method: "PUT",
    body: {
      activeView: state.activeView,
      selectedChapterId: state.selectedChapterId,
      project: state.project,
      sources: state.sources,
      chapters: state.chapters,
      validation: state.validation
    }
  });
  state.project = result.workspace.project;
  return result.workspace;
}

async function bootstrap() {
  try {
    const result = await requestJson("/workspace");
    if (result.workspace) {
      state = {
        ...structuredClone(seedState),
        ...result.workspace,
        modal: null
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } else {
      const workspace = await syncWorkspace();
      state = { ...state, ...workspace, modal: null };
    }
  } catch (error) {
    console.error(error);
    showToast("서버에 연결하지 못해 브라우저 저장 데이터로 시작했습니다.");
  }
  render();
}

async function requestJson(path, { method = "GET", body } = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: body ? { "content-type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.error?.message || "요청을 처리하지 못했습니다.");
    error.code = payload.error?.code;
    error.details = payload.error?.details;
    throw error;
  }
  return payload;
}

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function pageTotal() {
  return state.chapters.reduce((sum, chapter) => sum + Number(chapter.pageGoal || 0), 0);
}

function readySources() {
  return state.sources.filter(isSourceApproved).length;
}

function draftedChapters() {
  return state.chapters.filter((chapter) => chapter.draft.trim().length > 0).length;
}

function estimatedProgress() {
  if (!state.chapters.length) return 0;
  const sourceScore = state.sources.length ? readySources() / state.sources.length : 0;
  const outlineScore = state.chapters.length >= 6 ? 1 : state.chapters.length / 6;
  const draftScore = draftedChapters() / state.chapters.length;
  return Math.round((sourceScore * 0.2 + outlineScore * 0.25 + draftScore * 0.55) * 100);
}

function chapterCoverage(chapter) {
  if (!chapter.sourceIds.length) return 0;
  const valid = chapter.sourceIds.filter((id) => state.sources.some((source) => source.id === id && isSourceApproved(source))).length;
  return Math.round((valid / Math.max(2, chapter.sourceIds.length)) * 100);
}

function citationsIn(text) {
  return [...text.matchAll(/\[S(\d+)\]/g)].map((match) => Number(match[1]));
}

function sourceLabel(id) {
  const index = state.sources.findIndex((source) => source.id === id);
  return index >= 0 ? `S${index + 1}` : "S?";
}

function isSourceApproved(source) {
  return source?.status === "approved" || source?.status === "ready";
}

function sourceStatusMeta(source) {
  const status = source.status === "ready"
    ? "approved"
    : source.status === "review"
      ? "needs_review"
      : source.status;
  const values = {
    approved: { label: "근거 사용 승인", badge: "", detail: "검색과 집필에 사용할 수 있습니다." },
    needs_review: { label: "검토 필요", badge: "orange", detail: extractionStatusLabel(source.extractionStatus) },
    processing: { label: "처리 중", badge: "gray", detail: "문서 처리 작업을 기다리고 있습니다." },
    excluded: { label: "사용 제외", badge: "red", detail: "검색과 집필에서 제외되었습니다." },
    failed: { label: "처리 실패", badge: "red", detail: "오류를 확인하고 다시 처리해야 합니다." }
  };
  return values[status] || values.needs_review;
}

function extractionStatusLabel(status) {
  const labels = {
    completed: "추출 완료 · 승인 검토가 필요합니다.",
    awaiting_ocr_policy: "수요기업 OCR 정책 확정 대기",
    parser_unavailable: "서버 문서 파서 연결 대기",
    pending: "단일 페이지 스냅샷 수집 대기",
    failed: "텍스트 추출 실패",
    not_applicable: "추출 대상 아님"
  };
  return labels[status] || "처리 상태를 확인해 주세요.";
}

function getSelectedChapter() {
  return state.chapters.find((chapter) => chapter.id === state.selectedChapterId) || state.chapters[0];
}

function validationReport() {
  const totalChapters = state.chapters.length;
  const chaptersWithSources = state.chapters.filter((chapter) => chapter.sourceIds.length > 0).length;
  const chaptersWithDraft = state.chapters.filter((chapter) => chapter.draft.trim().length > 0).length;
  const citationCount = state.chapters.reduce((sum, chapter) => sum + citationsIn(chapter.draft).length, 0);
  const targetDelta = Math.abs(pageTotal() - state.project.pageTarget);
  const readyRatio = state.sources.length ? readySources() / state.sources.length : 0;

  const checks = [
    {
      label: "분량 설계",
      detail: `목표 ${state.project.pageTarget}p / 현재 배정 ${pageTotal()}p`,
      state: targetDelta <= 10 ? "pass" : targetDelta <= 35 ? "warn" : "fail"
    },
    {
      label: "장별 출처 연결",
      detail: `${chaptersWithSources}/${totalChapters}개 장에 근거 소스가 연결됨`,
      state: chaptersWithSources === totalChapters ? "pass" : chaptersWithSources >= totalChapters * 0.75 ? "warn" : "fail"
    },
    {
      label: "소스 준비 상태",
      detail: `${readySources()}/${state.sources.length}개 소스가 집필에 사용 가능`,
      state: readyRatio >= 0.8 ? "pass" : readyRatio >= 0.5 ? "warn" : "fail"
    },
    {
      label: "본문 인용",
      detail: `작성된 ${chaptersWithDraft}개 장에서 ${citationCount}개 인용 표식 확인`,
      state: chaptersWithDraft === 0 ? "fail" : citationCount >= chaptersWithDraft * 2 ? "pass" : "warn"
    },
    {
      label: "장 구성 완성도",
      detail: `${totalChapters}개 장, ${state.chapters.reduce((sum, chapter) => sum + chapter.sections.length, 0)}개 절 설계`,
      state: totalChapters >= 7 ? "pass" : totalChapters >= 5 ? "warn" : "fail"
    }
  ];

  const weights = { pass: 20, warn: 12, fail: 4 };
  const score = checks.reduce((sum, check) => sum + weights[check.state], 0);
  return { checks, score, citationCount, chaptersWithDraft };
}

function navItems() {
  return [
    ["dashboard", "프로젝트 홈", icons.dashboard, ""],
    ["sources", "소스 라이브러리", icons.sources, state.sources.length],
    ["outline", "목차 설계", icons.outline, state.chapters.length],
    ["editor", "원고 편집기", icons.editor, draftedChapters()],
    ["validation", "근거 검수", icons.validation, ""],
    ["export", "내보내기", icons.export, ""]
  ];
}

function shell(content) {
  const viewNames = {
    dashboard: "프로젝트 홈",
    sources: "소스 라이브러리",
    outline: "목차 설계",
    editor: "원고 편집기",
    validation: "근거 검수",
    export: "내보내기"
  };
  return `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="brand">
          <div class="brand-mark">
            <svg viewBox="0 0 32 32" fill="none">
              <path d="M7 7.5c4.2 0 7 1.4 9 4.2v14c-2-2.8-4.8-4.2-9-4.2v-14Z" fill="#173f35"/>
              <path d="M25 7.5c-4.2 0-7 1.4-9 4.2v14c2-2.8 4.8-4.2 9-4.2v-14Z" fill="#db6e3b"/>
              <path d="M16 11.7v14" stroke="#fffdf7" stroke-width="1.4"/>
            </svg>
          </div>
          <div><strong>Grounded</strong><span>Textbook Studio</span></div>
        </div>
        <div class="project-mini">
          <div class="eyebrow">현재 프로젝트</div>
          <strong>${escapeHtml(state.project.title)}</strong>
          <div class="mini-progress"><span style="width:${estimatedProgress()}%"></span></div>
          <small>전체 제작 진행률 ${estimatedProgress()}%</small>
        </div>
        <div class="nav-label">WORKSPACE</div>
        <nav class="nav-list">
          ${navItems().map(([id, label, icon, count]) => `
            <button class="nav-item ${state.activeView === id ? "active" : ""}" data-view="${id}">
              ${icon}<span>${label}</span>${count !== "" ? `<span class="count">${count}</span>` : ""}
            </button>`).join("")}
        </nav>
        <div class="sidebar-footer">
          <p>모든 프로젝트 데이터는 현재 브라우저에 저장됩니다. 실제 AI 연결 전에도 제작 흐름을 검증할 수 있습니다.</p>
        </div>
      </aside>
      <main class="main">
        <header class="topbar">
          <div class="breadcrumb"><span>교재 제작</span><span>/</span><strong>${viewNames[state.activeView]}</strong></div>
          <div class="top-actions">
            <span class="saved-state">브라우저에 저장됨</span>
            <button class="btn" data-action="open-settings">프로젝트 설정</button>
            <button class="btn primary" data-view="editor">${icons.editor} 집필 계속하기</button>
          </div>
        </header>
        <div class="content">${content}</div>
      </main>
    </div>
    ${renderModal()}
  `;
}

function pageHeading(kicker, title, description, action = "") {
  return `
    <div class="page-heading">
      <div>
        <div class="eyebrow">${kicker}</div>
        <h1>${title}</h1>
        <p>${description}</p>
      </div>
      ${action}
    </div>
  `;
}

function metricCard(label, value, unit, note, icon, accent = "") {
  return `
    <div class="card metric-card">
      <div class="metric-top">
        <span class="metric-label">${label}</span>
        <span class="metric-icon ${accent}">${icon}</span>
      </div>
      <div class="metric-value">${value}<small>${unit}</small></div>
      <div class="metric-note">${note}</div>
    </div>
  `;
}

function renderDashboard() {
  const report = validationReport();
  const pagePercent = Math.round((pageTotal() / state.project.pageTarget) * 100);
  return shell(`
    ${pageHeading(
      "PROJECT OVERVIEW",
      "한 권의 교재를,<br>근거에서부터 설계합니다.",
      `${escapeHtml(state.project.audience)}를 위한 ${state.project.pageTarget}페이지 교재 프로젝트입니다. 소스와 문장을 끝까지 연결해 신뢰할 수 있는 원고를 만드세요.`,
      `<button class="btn accent" data-action="generate-demo">${icons.spark} 데모 원고 생성</button>`
    )}
    <div class="grid metrics">
      ${metricCard("목표 분량", state.project.pageTarget, "pages", `현재 목차에 ${pageTotal()}p 배정`, icons.pages)}
      ${metricCard("근거 소스", state.sources.length, "files", `${readySources()}개 집필 준비 완료`, icons.sources)}
      ${metricCard("교재 구성", state.chapters.length, "chapters", `${state.chapters.reduce((sum, c) => sum + c.sections.length, 0)}개 절`, icons.outline, "orange")}
      ${metricCard("근거 건강도", report.score, "/ 100", `본문 인용 ${report.citationCount}개`, icons.validation)}
    </div>
    <div class="grid two">
      <section class="card">
        <div class="card-header">
          <div><h2>제작 진행 상황</h2><p>분량, 소스 준비, 원고 작성 상태를 함께 봅니다.</p></div>
          <span class="badge">${estimatedProgress()}% 진행</span>
        </div>
        <div class="card-body">
          <div class="progress-block">
            <div class="progress-line"><span>페이지 설계</span><span>${pageTotal()} / ${state.project.pageTarget}p</span></div>
            <div class="progress-track"><span style="width:${clamp(pagePercent, 0, 100)}%"></span></div>
          </div>
          <div class="progress-block">
            <div class="progress-line"><span>소스 준비</span><span>${readySources()} / ${state.sources.length}</span></div>
            <div class="progress-track orange"><span style="width:${state.sources.length ? readySources() / state.sources.length * 100 : 0}%"></span></div>
          </div>
          <div class="progress-block">
            <div class="progress-line"><span>원고 작성</span><span>${draftedChapters()} / ${state.chapters.length}장</span></div>
            <div class="progress-track"><span style="width:${state.chapters.length ? draftedChapters() / state.chapters.length * 100 : 0}%"></span></div>
          </div>
          <div class="section-title">
            <div><h2>최근 장</h2><p>바로 이어서 작업할 수 있습니다.</p></div>
            <button class="btn small" data-view="outline">전체 목차</button>
          </div>
          <div class="outline-list">
            ${state.chapters.slice(0, 3).map((chapter) => `
              <button class="chapter-row" data-open-chapter="${chapter.id}" style="border:1px solid var(--soft-line);width:100%;text-align:left">
                <span class="chapter-number">${String(chapter.number).padStart(2, "0")}</span>
                <span><strong>${escapeHtml(chapter.title)}</strong><small>${escapeHtml(chapter.summary)}</small></span>
                <span class="badge ${chapter.draft ? "" : "gray"}">${chapter.draft ? "집필 중" : "목차"}</span>
                <span class="coverage"><span>근거 ${chapterCoverage(chapter)}%</span><span class="progress-track"><span style="width:${chapterCoverage(chapter)}%"></span></span></span>
                <span>›</span>
              </button>`).join("")}
          </div>
        </div>
      </section>
      <section class="card">
        <div class="card-header">
          <div><h2>제작 마일스톤</h2><p>장문 교재 제작에 필요한 순서입니다.</p></div>
        </div>
        <div class="card-body milestones">
          ${[
            ["소스 수집과 분류", `${state.sources.length}개 자료 등록`, state.sources.length >= 3],
            ["교재 구조 설계", `${state.chapters.length}개 장 구성`, state.chapters.length >= 7],
            ["장별 근거 연결", "각 장의 핵심 소스 지정", state.chapters.every((c) => c.sourceIds.length)],
            ["초고 집필", `${draftedChapters()}개 장 작성`, draftedChapters() === state.chapters.length],
            ["인용·분량 검수", `현재 건강도 ${report.score}점`, report.score >= 85],
            ["최종 교재 출력", "Word / PDF (Phase 4)", false]
          ].map(([title, detail, done], index) => `
            <div class="milestone ${done ? "done" : ""}">
              <span class="milestone-index">${done ? "✓" : index + 1}</span>
              <div><strong>${title}</strong><p>${detail}</p></div>
              <span class="badge ${done ? "" : "gray"}">${done ? "완료" : "대기"}</span>
            </div>`).join("")}
        </div>
      </section>
    </div>
  `);
}

function renderSources() {
  const activeSources = state.sources.filter((source) => source.status !== "excluded");
  const reviewSources = activeSources.filter((source) => !isSourceApproved(source));
  return shell(`
    ${pageHeading(
      "SOURCE LIBRARY",
      "교재의 모든 문장은<br>여기에서 시작됩니다.",
      "기업 자료를 등록하고 추출 상태와 근거 사용 승인을 분리해 관리하세요. 승인된 소스만 교재 집필에 사용됩니다.",
      `<div class="top-actions"><button class="btn" data-action="open-url-modal">URL 등록</button><button class="btn primary" data-action="open-source-modal">${icons.plus} 직접 발췌</button></div>`
    )}
    <div class="grid equal">
      <div class="dropzone" id="dropzone">
        <div>
          <div class="dropzone-icon">${icons.download}</div>
          <h3>파일을 끌어 놓거나 선택하세요</h3>
          <p>TXT와 CSV는 즉시 추출합니다. PDF·Office는 파서 연결 대기, JPG·PNG는 수요기업 OCR 정책 대기 상태로 표시됩니다. 파일당 최대 10MB입니다.</p>
          <button class="btn" data-action="pick-files">파일 선택</button>
        </div>
      </div>
      <section class="card">
        <div class="card-header"><div><h2>소스 준비도</h2><p>집필에 사용할 수 있는 자료 상태</p></div></div>
        <div class="card-body">
          <div class="progress-block">
            <div class="progress-line"><span>근거 사용 승인</span><span>${readySources()} / ${activeSources.length}</span></div>
            <div class="progress-track"><span style="width:${activeSources.length ? readySources() / activeSources.length * 100 : 0}%"></span></div>
          </div>
          <div class="progress-block">
            <div class="progress-line"><span>검토 또는 처리 대기</span><span>${reviewSources.length}개</span></div>
            <div class="progress-track orange"><span style="width:${activeSources.length ? reviewSources.length / activeSources.length * 100 : 0}%"></span></div>
          </div>
          <p style="margin:22px 0 0;color:var(--muted);font-size:11px;line-height:1.7">좋은 교재는 소스의 수보다 역할 구분이 중요합니다. 공식 자료, 실무 사례, 정책·윤리 기준을 균형 있게 구성하세요.</p>
        </div>
      </section>
    </div>
    <div class="section-title">
      <div><h2>등록된 소스</h2><p>${state.sources.length}개 자료 · ${state.sources.reduce((sum, source) => sum + Number(source.pages || 0), 0)}페이지</p></div>
    </div>
    <div class="card table-wrap">
      ${state.sources.length ? `
      <table>
        <thead><tr><th>자료</th><th>저자 / 기관</th><th>연도</th><th>분량</th><th>신뢰도</th><th>상태</th><th></th></tr></thead>
        <tbody>
          ${state.sources.map((source, index) => {
            const meta = sourceStatusMeta(source);
            const canApprove = source.status === "needs_review" && source.extractionStatus === "completed";
            return `
            <tr>
              <td><div class="source-title"><span class="file-icon">${escapeHtml(source.type)}</span><div><strong>[S${index + 1}] ${escapeHtml(source.title)}</strong><small>${escapeHtml(meta.detail)}</small></div></div></td>
              <td>${escapeHtml(source.author)}</td>
              <td>${escapeHtml(source.year)}</td>
              <td>${source.pages || "-"}p</td>
              <td><span class="badge gray">${escapeHtml(source.trust)}</span></td>
              <td><span class="badge ${meta.badge}">${meta.label}</span></td>
              <td><div class="source-actions">
                ${canApprove ? `<button class="btn small primary" data-source-status="approved" data-source-id="${source.id}">승인</button>` : ""}
                ${source.status === "excluded"
                  ? `<button class="btn small" data-source-status="needs_review" data-source-id="${source.id}">복원</button>`
                  : `<button class="btn small danger" data-source-status="excluded" data-source-id="${source.id}">제외</button>`}
              </div></td>
            </tr>`;
          }).join("")}
        </tbody>
      </table>` : `<div class="empty-state"><strong>아직 등록된 소스가 없습니다.</strong>교재의 근거가 될 자료를 추가하세요.</div>`}
    </div>
  `);
}

function renderOutline() {
  const delta = pageTotal() - state.project.pageTarget;
  return shell(`
    ${pageHeading(
      "BOOK ARCHITECTURE",
      "목차가 곧<br>교재의 품질입니다.",
      "각 장의 학습 목표, 근거 소스, 예상 분량을 함께 설계하세요. 목표 페이지를 기준으로 전체 균형을 즉시 확인할 수 있습니다.",
      `<button class="btn accent" data-action="auto-balance">${icons.spark} 분량 자동 배분</button>`
    )}
    <div class="grid metrics">
      ${metricCard("전체 장", state.chapters.length, "chapters", "권장 7~12개 장", icons.outline)}
      ${metricCard("배정 분량", pageTotal(), "pages", `${delta === 0 ? "목표와 일치" : delta > 0 ? `목표보다 ${delta}p 많음` : `목표보다 ${Math.abs(delta)}p 부족`}`, icons.pages, "orange")}
      ${metricCard("절 구성", state.chapters.reduce((sum, chapter) => sum + chapter.sections.length, 0), "sections", "장당 평균 학습 단위", icons.target)}
      ${metricCard("소스 연결", state.chapters.reduce((sum, chapter) => sum + chapter.sourceIds.length, 0), "links", "장-소스 근거 연결", icons.quote)}
    </div>
    <section class="card">
      <div class="card-header">
        <div><h2>교재 목차</h2><p>제목과 예상 페이지를 바로 수정할 수 있습니다.</p></div>
        <button class="btn small" data-action="add-chapter">${icons.plus} 장 추가</button>
      </div>
      <div class="card-body">
        <div class="outline-list">
          ${state.chapters.map((chapter) => `
            <div class="chapter-row">
              <span class="chapter-number">${String(chapter.number).padStart(2, "0")}</span>
              <div>
                <input class="chapter-title-input" value="${escapeHtml(chapter.title)}" data-chapter-title="${chapter.id}" aria-label="${chapter.number}장 제목" />
                <small>${escapeHtml(chapter.sections.join(" · "))}</small>
              </div>
              <input class="page-input" type="number" min="4" max="80" value="${chapter.pageGoal}" data-chapter-pages="${chapter.id}" aria-label="${chapter.number}장 페이지" />
              <span class="coverage"><span>근거 커버리지 ${chapterCoverage(chapter)}%</span><span class="progress-track"><span style="width:${chapterCoverage(chapter)}%"></span></span></span>
              <button class="icon-btn" data-delete-chapter="${chapter.id}" aria-label="장 삭제">${icons.trash}</button>
            </div>`).join("")}
        </div>
      </div>
    </section>
  `);
}

function renderEditor() {
  const chapter = getSelectedChapter();
  if (!chapter) {
    return shell(`${pageHeading("WRITING STUDIO", "원고 편집기", "먼저 목차에서 장을 추가하세요.")}`);
  }
  const chapterSources = chapter.sourceIds
    .map((id) => state.sources.find((source) => source.id === id))
    .filter((source) => source && isSourceApproved(source));
  const words = chapter.draft.trim() ? chapter.draft.trim().split(/\s+/).length : 0;

  return shell(`
    ${pageHeading(
      "WRITING STUDIO",
      "근거를 옆에 두고<br>한 장씩 집필하세요.",
      "장별로 지정된 소스만 보며 원고를 작성합니다. 인용 삽입 버튼은 소스 번호를 본문에 남겨 검수와 참고문헌 생성을 돕습니다.",
      `<button class="btn accent" data-action="generate-selected">${icons.spark} 이 장 초안 생성</button>`
    )}
    <section class="card editor-layout">
      <aside class="editor-chapters">
        <div class="editor-pane-title">CHAPTERS</div>
        <div class="editor-chapter-list">
          ${state.chapters.map((item) => `
            <button class="editor-chapter-button ${item.id === chapter.id ? "active" : ""}" data-select-chapter="${item.id}">
              <span>CHAPTER ${String(item.number).padStart(2, "0")}</span>${escapeHtml(item.title)}
            </button>`).join("")}
        </div>
      </aside>
      <div class="writing-surface">
        <div class="writing-toolbar">
          <div class="toolbar-group">
            <button class="tool-button" data-insert="## " title="소제목">H2</button>
            <button class="tool-button" data-insert="**굵은 글씨**" title="굵게">B</button>
            <button class="tool-button" data-insert="> " title="인용">“</button>
            <button class="tool-button" data-insert="- " title="목록">•</button>
          </div>
          <span class="badge gray">${words.toLocaleString()}단어 · 약 ${Math.max(1, Math.ceil(words / state.project.wordsPerPage))}p / 목표 ${chapter.pageGoal}p</span>
        </div>
        <div class="writing-document">
          <div class="chapter-kicker">CHAPTER ${String(chapter.number).padStart(2, "0")}</div>
          <input value="${escapeHtml(chapter.title)}" data-editor-title="${chapter.id}" aria-label="장 제목" />
          <p class="chapter-summary">${escapeHtml(chapter.summary)}</p>
          <textarea class="draft-area" id="draft-area" data-draft="${chapter.id}" placeholder="이 장의 원고를 작성하세요.">${escapeHtml(chapter.draft)}</textarea>
        </div>
      </div>
      <aside class="editor-evidence">
        <div class="editor-pane-title">EVIDENCE · ${chapterSources.length} SOURCES</div>
        <div class="evidence-list">
          ${chapterSources.length ? chapterSources.map((source) => `
            <article class="evidence-card">
              <div class="source-ref"><strong>[${sourceLabel(source.id)}] ${escapeHtml(source.title)}</strong><span class="badge gray">${escapeHtml(source.type)}</span></div>
              <p>${escapeHtml(source.text || "추출된 본문이 없습니다.")}</p>
              <button class="btn small" data-insert-citation="${source.id}">[${sourceLabel(source.id)}] 인용 삽입</button>
            </article>`).join("") : `<div class="empty-state"><strong>연결된 소스가 없습니다.</strong>목차 설계에서 소스를 연결하세요.</div>`}
        </div>
      </aside>
    </section>
  `);
}

function renderValidation() {
  const report = validationReport();
  const labels = { pass: ["✓", "통과"], warn: ["!", "확인"], fail: ["×", "보완"] };
  return shell(`
    ${pageHeading(
      "GROUNDING REVIEW",
      "길게 쓰는 것보다<br>끝까지 검증하는 것이 중요합니다.",
      "목표 분량, 장별 소스 연결, 본문 인용, 소스 준비 상태를 한 번에 점검합니다. 실제 AI 연동 시에는 문장 단위 의미 유사도와 인용 충실도 검사를 추가할 수 있습니다.",
      `<button class="btn primary" data-action="run-validation">${icons.check} 전체 검수 실행</button>`
    )}
    <div class="grid two">
      <section class="card validation-score">
        <div>
          <div class="score-ring" style="--score:${report.score}%"><div><strong>${report.score}</strong><small>GROUNDING SCORE</small></div></div>
          <p style="margin:18px 0 0;color:var(--muted);font-size:12px">${report.score >= 85 ? "출력 준비에 가까운 상태입니다." : report.score >= 65 ? "핵심 구조는 좋지만 보완이 필요합니다." : "소스와 원고 연결을 먼저 강화하세요."}</p>
        </div>
      </section>
      <section class="card">
        <div class="card-header"><div><h2>검수 항목</h2><p>${state.validation.ranAt ? new Date(state.validation.ranAt).toLocaleString("ko-KR") + " 실행" : "현재 프로젝트 기준 자동 계산"}</p></div></div>
        <div class="card-body check-list">
          ${report.checks.map((check) => `
            <div class="check-row">
              <span class="check-icon ${check.state === "warn" ? "warn" : check.state === "fail" ? "fail" : ""}">${labels[check.state][0]}</span>
              <div><strong>${check.label}</strong><p>${check.detail}</p></div>
              <span class="badge ${check.state === "warn" ? "orange" : check.state === "fail" ? "red" : ""}">${labels[check.state][1]}</span>
            </div>`).join("")}
        </div>
      </section>
    </div>
    <div class="section-title"><div><h2>장별 근거 현황</h2><p>소스가 부족하거나 인용이 없는 장을 먼저 보완하세요.</p></div></div>
    <div class="card table-wrap">
      <table>
        <thead><tr><th>장</th><th>목표 분량</th><th>연결 소스</th><th>본문 인용</th><th>상태</th></tr></thead>
        <tbody>
          ${state.chapters.map((chapter) => {
            const citationCount = citationsIn(chapter.draft).length;
            const healthy = chapter.sourceIds.length >= 1 && (!chapter.draft || citationCount >= 1);
            return `<tr>
              <td><strong>${chapter.number}. ${escapeHtml(chapter.title)}</strong><small>${escapeHtml(chapter.summary)}</small></td>
              <td>${chapter.pageGoal}p</td>
              <td>${chapter.sourceIds.map(sourceLabel).join(", ") || "-"}</td>
              <td>${citationCount}개</td>
              <td><span class="badge ${healthy ? "" : "orange"}">${healthy ? "양호" : "보완 필요"}</span></td>
            </tr>`;
          }).join("")}
        </tbody>
      </table>
    </div>
  `);
}

function renderExport() {
  const report = validationReport();
  return shell(`
    ${pageHeading(
      "PUBLISH",
      "원고와 근거를<br>함께 내보내세요.",
      "현재 개발 단계에서는 검토용 Markdown, 인쇄용 HTML, 프로젝트 JSON 백업을 제공합니다. 최종 Word·PDF 출판은 Phase 4에서 조판 검증과 함께 구현합니다."
    )}
    <div class="grid two">
      <section class="card">
        <div class="card-header"><div><h2>출력 형식</h2><p>원하는 형식으로 로컬에 다운로드합니다.</p></div></div>
        <div class="card-body">
          <div class="export-card">
            <div class="export-icon">MD</div>
            <div><h3>Markdown 원고</h3><p>장별 본문과 참고문헌을 포함한 편집 가능한 텍스트</p></div>
            <button class="btn" data-export-download="markdown">${icons.download} 다운로드</button>
          </div>
          <div class="export-card">
            <div class="export-icon">HTML</div>
            <div><h3>인쇄용 HTML</h3><p>브라우저에서 열고 PDF로 인쇄할 수 있는 단일 문서</p></div>
            <div class="source-actions">
              <button class="btn" data-export-download="html">${icons.download} 다운로드</button>
              <a class="btn" href="/api/exports/html?preview=1" target="_blank" rel="noopener">미리보기</a>
            </div>
          </div>
          <div class="export-card">
            <div class="export-icon">{ }</div>
            <div><h3>프로젝트 JSON</h3><p>소스, 목차, 원고, 설정을 포함한 전체 백업</p></div>
            <button class="btn" data-export-download="json">${icons.download} 다운로드</button>
          </div>
        </div>
      </section>
      <section class="card">
        <div class="card-header"><div><h2>출력 전 요약</h2><p>현재 프로젝트 스냅샷</p></div><span class="badge ${report.score >= 80 ? "" : "orange"}">${report.score}점</span></div>
        <div class="card-body">
          <div class="check-list">
            ${[
              ["교재 제목", state.project.title],
              ["목표 독자", state.project.audience],
              ["목표 / 배정 분량", `${state.project.pageTarget}p / ${pageTotal()}p`],
              ["원고 작성", `${draftedChapters()} / ${state.chapters.length}장`],
              ["등록 소스", `${state.sources.length}개`],
              ["본문 인용", `${report.citationCount}개`]
            ].map(([label, value]) => `
              <div class="check-row">
                <span class="check-icon">✓</span>
                <div><strong>${label}</strong><p>${escapeHtml(value)}</p></div>
              </div>`).join("")}
          </div>
        </div>
      </section>
    </div>
  `);
}

function renderModal() {
  if (!state.modal) return "";
  if (state.modal === "settings") {
    return `
      <div class="modal-backdrop" data-action="close-modal">
        <form class="modal" id="settings-form">
          <div class="modal-header"><h2>프로젝트 설정</h2><button type="button" class="icon-btn" data-action="close-modal">×</button></div>
          <div class="modal-body form-grid">
            <div class="field full"><label>교재 제목</label><input class="input" name="title" value="${escapeHtml(state.project.title)}" required /></div>
            <div class="field full"><label>부제</label><input class="input" name="subtitle" value="${escapeHtml(state.project.subtitle)}" /></div>
            <div class="field full"><label>주제</label><input class="input" name="subject" value="${escapeHtml(state.project.subject)}" required /></div>
            <div class="field full"><label>목표 독자</label><input class="input" name="audience" value="${escapeHtml(state.project.audience)}" required /></div>
            <div class="field"><label>난이도</label><select class="select" name="level">
              ${["입문", "입문-중급", "중급", "중급-고급", "고급"].map((item) => `<option ${state.project.level === item ? "selected" : ""}>${item}</option>`).join("")}
            </select></div>
            <div class="field"><label>문체</label><select class="select" name="tone">
              ${["설명형 + 실습 중심", "학술적 설명형", "사례 중심", "워크북형", "강의 대본형"].map((item) => `<option ${state.project.tone === item ? "selected" : ""}>${item}</option>`).join("")}
            </select></div>
            <div class="field full"><label>목표 페이지</label><div class="range-row"><input type="range" name="pageTarget" min="200" max="300" step="10" value="${state.project.pageTarget}" /><input class="input" name="pageTargetText" type="number" min="200" max="300" value="${state.project.pageTarget}" /></div><small>200~300페이지 범위에서 설정합니다.</small></div>
          </div>
          <div class="modal-footer"><button type="button" class="btn" data-action="close-modal">취소</button><button class="btn primary" type="submit">설정 저장</button></div>
        </form>
      </div>`;
  }

  if (state.modal === "source") {
    return `
      <div class="modal-backdrop" data-action="close-modal">
        <form class="modal" id="source-form">
          <div class="modal-header"><h2>텍스트 소스 추가</h2><button type="button" class="icon-btn" data-action="close-modal">×</button></div>
          <div class="modal-body form-grid">
            <div class="field full"><label>자료명</label><input class="input" name="title" required placeholder="예: 산업별 AI 활용 보고서" /></div>
            <div class="field"><label>저자 / 기관</label><input class="input" name="author" required placeholder="기관명" /></div>
            <div class="field"><label>발행 연도</label><input class="input" name="year" value="${new Date().getFullYear()}" /></div>
            <div class="field"><label>자료 유형</label><select class="select" name="type"><option>TXT</option><option>INTERVIEW</option><option>NOTE</option><option>WEB_EXCERPT</option></select></div>
            <div class="field"><label>신뢰도 분류</label><select class="select" name="trust"><option>공식 자료</option><option>학술 자료</option><option>정책 자료</option><option>1차 자료</option><option>참고 자료</option></select></div>
            <div class="field full"><label>근거 본문 또는 핵심 발췌</label><textarea class="textarea" name="text" required placeholder="교재 집필에 사용할 원문이나 핵심 발췌를 입력하세요."></textarea></div>
          </div>
          <div class="modal-footer"><button type="button" class="btn" data-action="close-modal">취소</button><button class="btn primary" type="submit">소스 등록</button></div>
        </form>
      </div>`;
  }

  if (state.modal === "source-url") {
    return `
      <div class="modal-backdrop" data-action="close-modal">
        <form class="modal" id="source-url-form">
          <div class="modal-header"><h2>웹사이트 URL 등록</h2><button type="button" class="icon-btn" data-action="close-modal">×</button></div>
          <div class="modal-body form-grid">
            <div class="field full"><label>URL</label><input class="input" name="url" type="url" required placeholder="https://example.com/guide" /></div>
            <div class="field full"><label>자료명</label><input class="input" name="title" placeholder="비워두면 도메인 이름을 사용합니다." /></div>
            <div class="field full"><small>현재 첫 개발 단계에서는 URL을 등록하고 검토 상태로 보존합니다. 단일 페이지 스냅샷 수집기는 다음 Phase 1 작업에서 연결합니다.</small></div>
          </div>
          <div class="modal-footer"><button type="button" class="btn" data-action="close-modal">취소</button><button class="btn primary" type="submit">URL 등록</button></div>
        </form>
      </div>`;
  }

  return "";
}

function render() {
  const views = {
    dashboard: renderDashboard,
    sources: renderSources,
    outline: renderOutline,
    editor: renderEditor,
    validation: renderValidation,
    export: renderExport
  };
  document.querySelector("#app").innerHTML = (views[state.activeView] || renderDashboard)();
  bindDropzone();
}

function showToast(message) {
  document.querySelector(".toast")?.remove();
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  document.body.append(toast);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.remove(), 2600);
}

function saveAndRender(message) {
  persist();
  render();
  if (message) showToast(message);
}

function createDraft(chapter) {
  const sources = chapter.sourceIds
    .map((id) => state.sources.find((source) => source.id === id))
    .filter((source) => source && isSourceApproved(source));
  const sections = chapter.sections.length ? chapter.sections : ["핵심 개념", "실무 적용", "점검 활동"];
  const sourceParagraphs = sources.map((source) => `${source.text} [${sourceLabel(source.id)}]`);
  return `## 이 장에서 배울 내용

${chapter.summary}

${sections.map((section, index) => `### ${index + 1}. ${section}

${sourceParagraphs[index % Math.max(1, sourceParagraphs.length)] || "이 절에 사용할 근거 소스를 먼저 연결하세요."}

이 내용을 실제 업무에 적용할 때는 목표, 입력 자료, 기대하는 출력 형식, 사람의 검토 지점을 순서대로 정의해야 합니다. 단순한 기능 소개보다 학습자가 직접 판단하고 수정할 수 있는 활동을 포함하면 이해와 전이가 높아집니다.${sources.length ? ` [${sourceLabel(sources[index % sources.length].id)}]` : ""}

> 실습 질문: 현재 업무에서 이 원칙을 적용할 수 있는 가장 작은 과제는 무엇인가요?
`).join("\n")}
## 장 요약

이 장에서는 ${chapter.title}에 필요한 핵심 개념과 적용 절차를 살펴보았습니다. 다음 장으로 넘어가기 전에 사용한 근거와 실습 결과를 다시 확인하세요.`;
}

function autoBalancePages() {
  if (!state.chapters.length) return;
  const base = Math.floor(state.project.pageTarget / state.chapters.length);
  let remainder = state.project.pageTarget - base * state.chapters.length;
  state.chapters.forEach((chapter) => {
    chapter.pageGoal = base + (remainder > 0 ? 1 : 0);
    remainder -= remainder > 0 ? 1 : 0;
  });
  saveAndRender(`${state.project.pageTarget}페이지에 맞게 장별 분량을 배분했습니다.`);
}

function generateDemo() {
  const chapter = state.chapters.find((item) => !item.draft.trim()) || state.chapters[0];
  if (!chapter) return;
  chapter.draft = createDraft(chapter);
  chapter.status = "draft";
  chapter.updatedAt = nowIso();
  state.selectedChapterId = chapter.id;
  state.activeView = "editor";
  saveAndRender(`${chapter.number}장 데모 초안을 생성했습니다.`);
}

function insertIntoDraft(text) {
  const area = document.querySelector("#draft-area");
  const chapter = getSelectedChapter();
  if (!area || !chapter) return;
  const start = area.selectionStart;
  const end = area.selectionEnd;
  area.value = area.value.slice(0, start) + text + area.value.slice(end);
  area.selectionStart = area.selectionEnd = start + text.length;
  area.focus();
  chapter.draft = area.value;
  chapter.updatedAt = nowIso();
  persist();
}

async function addFiles(files) {
  let addedCount = 0;

  for (const file of files) {
    try {
      const { source } = await requestJson("/sources/file", {
        method: "POST",
        body: {
          projectId: state.project.id,
          fileName: file.name,
          mimeType: file.type,
          contentBase64: await fileToBase64(file)
        }
      });
      state.sources.push(source);
      addedCount += 1;
    } catch (error) {
      showToast(`${file.name}: ${error.message}`);
    }
  }

  if (addedCount) {
    saveAndRender(`${addedCount}개 파일을 서버에 등록했습니다.`);
  }
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("파일을 읽지 못했습니다."));
    reader.onload = () => {
      const result = String(reader.result || "");
      resolve(result.includes(",") ? result.split(",")[1] : result);
    };
    reader.readAsDataURL(file);
  });
}

function bindDropzone() {
  const dropzone = document.querySelector("#dropzone");
  if (!dropzone) return;
  ["dragenter", "dragover"].forEach((eventName) => dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropzone.classList.add("dragging");
  }));
  ["dragleave", "drop"].forEach((eventName) => dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropzone.classList.remove("dragging");
  }));
  dropzone.addEventListener("drop", (event) => addFiles([...event.dataTransfer.files]));
}

document.addEventListener("click", async (event) => {
  const viewTarget = event.target.closest("[data-view]");
  if (viewTarget) {
    state.activeView = viewTarget.dataset.view;
    saveAndRender();
    return;
  }

  const actionTarget = event.target.closest("[data-action]");
  if (actionTarget) {
    const action = actionTarget.dataset.action;
    if (action === "open-settings") state.modal = "settings";
    if (action === "open-source-modal") state.modal = "source";
    if (action === "open-url-modal") state.modal = "source-url";
    if (action === "close-modal") state.modal = null;
    if (action === "pick-files") document.querySelector("#file-input").click();
    if (action === "auto-balance") return autoBalancePages();
    if (action === "generate-demo") return generateDemo();
    if (action === "generate-selected") {
      const chapter = getSelectedChapter();
      if (chapter && (!chapter.draft || confirm("현재 원고를 데모 초안으로 덮어쓸까요?"))) {
        chapter.draft = createDraft(chapter);
        chapter.status = "draft";
        return saveAndRender(`${chapter.number}장 초안을 생성했습니다.`);
      }
    }
    if (action === "add-chapter") {
      const number = state.chapters.length + 1;
      const chapter = {
        id: uid("ch"),
        number,
        title: `새로운 ${number}장`,
        summary: "이 장의 학습 목표와 범위를 작성하세요.",
        pageGoal: 20,
        status: "outline",
        sourceIds: state.sources.filter(isSourceApproved).slice(0, 2).map((source) => source.id),
        sections: ["핵심 개념", "실무 사례", "실습과 점검"],
        draft: "",
        updatedAt: nowIso()
      };
      state.chapters.push(chapter);
      state.selectedChapterId = chapter.id;
      return saveAndRender(`${number}장을 추가했습니다.`);
    }
    if (action === "run-validation") {
      state.validation.ranAt = nowIso();
      return saveAndRender("프로젝트 전체 검수를 완료했습니다.");
    }
    render();
    return;
  }

  if (event.target.classList.contains("modal-backdrop")) {
    state.modal = null;
    render();
    return;
  }

  const openChapter = event.target.closest("[data-open-chapter]");
  if (openChapter) {
    state.selectedChapterId = openChapter.dataset.openChapter;
    state.activeView = "editor";
    saveAndRender();
    return;
  }

  const selectChapter = event.target.closest("[data-select-chapter]");
  if (selectChapter) {
    state.selectedChapterId = selectChapter.dataset.selectChapter;
    saveAndRender();
    return;
  }

  const sourceStatus = event.target.closest("[data-source-status]");
  if (sourceStatus) {
    const id = sourceStatus.dataset.sourceId;
    const status = sourceStatus.dataset.sourceStatus;
    try {
      const { source } = await requestJson(`/sources/${id}/status`, {
        method: "PATCH",
        body: { projectId: state.project.id, status }
      });
      state.sources = state.sources.map((item) => item.id === id ? source : item);
      saveAndRender(status === "approved" ? "근거 사용을 승인했습니다." : "소스 상태를 변경했습니다.");
    } catch (error) {
      showToast(error.message);
    }
    return;
  }

  const deleteChapter = event.target.closest("[data-delete-chapter]");
  if (deleteChapter) {
    const id = deleteChapter.dataset.deleteChapter;
    const chapter = state.chapters.find((item) => item.id === id);
    if (chapter && confirm(`"${chapter.title}" 장을 삭제할까요?`)) {
      state.chapters = state.chapters.filter((item) => item.id !== id);
      state.chapters.forEach((item, index) => item.number = index + 1);
      state.selectedChapterId = state.chapters[0]?.id || "";
      saveAndRender("장을 삭제했습니다.");
    }
    return;
  }

  const citation = event.target.closest("[data-insert-citation]");
  if (citation) {
    insertIntoDraft(` [${sourceLabel(citation.dataset.insertCitation)}]`);
    showToast("인용 표식을 삽입했습니다.");
    return;
  }

  const insert = event.target.closest("[data-insert]");
  if (insert) {
    insertIntoDraft(insert.dataset.insert);
    return;
  }

  const exportDownload = event.target.closest("[data-export-download]");
  if (exportDownload) {
    const format = exportDownload.dataset.exportDownload;
    window.location.assign(`/api/exports/${format}?download=${Date.now()}`);
    showToast("브라우저에 파일 다운로드를 요청했습니다.");
    return;
  }

});

document.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);

  if (form.id === "settings-form") {
    const target = clamp(Number(data.get("pageTargetText") || data.get("pageTarget")), 200, 300);
    state.project = {
      ...state.project,
      title: data.get("title").trim(),
      subtitle: data.get("subtitle").trim(),
      subject: data.get("subject").trim(),
      audience: data.get("audience").trim(),
      level: data.get("level"),
      tone: data.get("tone"),
      pageTarget: target
    };
    state.modal = null;
    saveAndRender("프로젝트 설정을 저장했습니다.");
  }

  if (form.id === "source-form") {
    try {
      const { source } = await requestJson("/sources/manual", {
        method: "POST",
        body: {
          projectId: state.project.id,
          title: data.get("title").trim(),
          type: data.get("type"),
          author: data.get("author").trim(),
          year: data.get("year").trim(),
          trust: data.get("trust"),
          text: data.get("text").trim()
        }
      });
      state.sources.push(source);
      state.modal = null;
      saveAndRender("텍스트 소스를 등록했습니다. 승인 후 집필에 사용됩니다.");
    } catch (error) {
      showToast(error.message);
    }
  }

  if (form.id === "source-url-form") {
    try {
      const { source } = await requestJson("/sources/url", {
        method: "POST",
        body: {
          projectId: state.project.id,
          url: data.get("url").trim(),
          title: data.get("title").trim()
        }
      });
      state.sources.push(source);
      state.modal = null;
      saveAndRender("URL을 등록했습니다. 스냅샷 수집 전에는 근거로 사용할 수 없습니다.");
    } catch (error) {
      showToast(error.message);
    }
  }
});

document.addEventListener("input", (event) => {
  const target = event.target;
  if (target.matches("[name='pageTarget']")) {
    const text = document.querySelector("[name='pageTargetText']");
    if (text) text.value = target.value;
  }
  if (target.matches("[name='pageTargetText']")) {
    const range = document.querySelector("[name='pageTarget']");
    if (range) range.value = target.value;
  }

  const titleId = target.dataset.chapterTitle;
  if (titleId) {
    const chapter = state.chapters.find((item) => item.id === titleId);
    if (chapter) {
      chapter.title = target.value;
      persist();
    }
  }

  const pagesId = target.dataset.chapterPages;
  if (pagesId) {
    const chapter = state.chapters.find((item) => item.id === pagesId);
    if (chapter) {
      chapter.pageGoal = clamp(Number(target.value || 4), 4, 80);
      persist();
    }
  }

  const editorTitleId = target.dataset.editorTitle;
  if (editorTitleId) {
    const chapter = state.chapters.find((item) => item.id === editorTitleId);
    if (chapter) {
      chapter.title = target.value;
      persist();
    }
  }

  const draftId = target.dataset.draft;
  if (draftId) {
    const chapter = state.chapters.find((item) => item.id === draftId);
    if (chapter) {
      chapter.draft = target.value;
      chapter.status = target.value.trim() ? "draft" : "outline";
      chapter.updatedAt = nowIso();
      persist();
    }
  }
});

document.querySelector("#file-input").addEventListener("change", (event) => {
  addFiles([...event.target.files]);
  event.target.value = "";
});

bootstrap();
