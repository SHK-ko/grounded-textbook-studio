# Grounded Textbook Studio

지정된 소스만을 근거로 200~300페이지 분량의 기업 교육 교재를 설계하고 집필하는 플랫폼입니다. 실제 컨설팅 현장에서 "우리 회사 자료로 된 교재가 필요하다"는 요구를 반복해서 접하고, 근거 없는 생성(환각)을 구조적으로 차단하면서 이 요구를 시스템으로 풀 수 있는지 검증하기 위해 시작했습니다.

핵심 설계는 승인된 소스에서 나온 내용만 교재에 반영하고, 모든 사실 문장에 인용 출처를 강제하는 것입니다. 소스 등록 → 근거 사용 승인 → 절 단위 근거 검색 → 인용 충실도 검수로 이어지는 파이프라인을 제품 규칙으로 정의하고, 외부 의존성 없이 규칙을 검증할 수 있도록 구현했습니다.

> 이 저장소는 구조와 코드만 공개합니다. 실제 고객사 자료·업로드 문서·운영 데이터는 포함하지 않습니다.

## 현재 단계

현재는 **Phase 1 소스 기반 구축 단계**입니다. 아래 문서를 기준으로 첫 번째 세로 기능을 구현하고 있습니다.

1. `docs/00-product-context.md`
2. `docs/01-prd.md`
3. `docs/02-user-flows.md`
4. `docs/03-system-architecture.md`
5. `docs/04-data-model.md`
6. `docs/05-generation-pipeline.md`
7. `docs/06-grounding-quality-policy.md`
8. `docs/07-mvp-roadmap.md`
9. `docs/08-evaluation-test-plan.md`
10. `docs/09-open-questions.md`
11. `docs/10-chatbot.md`
12. `docs/11-enterprise-discovery-questionnaire.md`
13. `docs/adr/README.md`

구현 에이전트는 루트의 `AGENTS.md`와 `docs/project-context.json`도 함께 사용합니다.

챗봇은 교재 제작 앱이 완성되고 안정화된 뒤 진행하는 Phase 6 확장 기능입니다. 현재 핵심 구현 범위에는 포함하지 않습니다.

현재 구현은 외부 의존성 없이 제품 규칙을 검증하기 위한 개발 어댑터를 사용합니다. `src/domain.mjs`는 프로젝트와 소스 상태 규칙, `src/repository.mjs`는 JSON·파일 저장소, `src/api.mjs`는 HTTP API를 담당합니다. 운영 데이터베이스와 객체 저장소 선택은 관련 ADR이 승인된 뒤 어댑터를 교체합니다.

## 개발 서버 실행

Node.js 18 이상이 필요합니다.

```powershell
npm start
```

브라우저에서 `http://127.0.0.1:4173`을 엽니다.

구문 검사:

```powershell
npm run check
```

테스트:

```powershell
npm test
```

개발 데이터와 업로드 파일은 Git에서 제외된 `.runtime/`에 저장됩니다.

## 현재 구현 범위

- 프로젝트 설정과 워크스페이스 서버 저장
- PDF, Word, PowerPoint, 스프레드시트, TXT, JPG/PNG 파일 등록
- 직접 입력 텍스트와 단일 웹사이트 URL 등록
- 파일 해시 기반 중복 감지와 원본 파일 보존
- 추출 상태와 근거 사용 승인 상태 분리
- 승인된 소스만 장별 집필 근거로 노출
- 소스 제외·복원 상태 전이
- 개발 검토용 Markdown, HTML, JSON 내보내기

TXT와 CSV는 현재 서버에서 텍스트를 추출합니다. PDF·Office 문서는 파서가 연결되지 않은 상태로, JPG/PNG는 OCR 정책이 결정되지 않은 상태로 정확히 표시합니다. URL은 등록만 하며 아직 원문 스냅샷을 수집하지 않습니다. 외부 AI API와 최종 Word·PDF 출판도 아직 호출하거나 생성하지 않습니다.

## 실제 서비스로 확장할 때 필요한 구성

### 1. 문서 수집

- PDF: 텍스트와 페이지 번호를 함께 추출
- DOCX: 제목, 표, 각주 구조를 보존
- 웹: URL, 접근일, 원문 위치를 저장
- 스캔 문서: OCR 결과와 원본 페이지 이미지를 연결

모든 텍스트 조각에는 최소한 아래 메타데이터가 필요합니다.

```json
{
  "sourceId": "src-1",
  "chunkId": "src-1-p12-c3",
  "page": 12,
  "heading": "2.3 도입 절차",
  "text": "원문 텍스트",
  "checksum": "원문 변경 감지용 해시"
}
```

### 2. 근거 검색

장 전체를 한 번에 생성하지 않고 절 단위로 처리합니다.

1. 절의 학습 목표와 핵심 질문 생성
2. 해당 절에 허용된 소스만 검색
3. 검색된 원문 조각과 인용 ID를 모델에 전달
4. 문단별 초안과 사용 근거 ID를 구조화된 JSON으로 수신
5. 인용이 없는 사실 문장을 차단하거나 재생성

### 3. 장문 생성 오케스트레이션

200~300페이지는 한 번의 모델 요청으로 생성하면 안 됩니다. 다음 계층으로 분리하는 것이 안전합니다.

```text
프로젝트 기준
  -> 전체 목차
    -> 장별 개요
      -> 절별 주장과 근거 목록
        -> 문단 초안
          -> 장 단위 중복/흐름 편집
            -> 책 전체 용어/문체 통일
```

각 단계의 산출물을 버전으로 저장하면 특정 장만 다시 생성할 수 있고 비용도 통제할 수 있습니다.

### 4. 검수

- 인용 충실도: 문장이 실제 원문으로 뒷받침되는가
- 인용 정확도: 연결된 페이지와 문구가 맞는가
- 출처 커버리지: 핵심 주장이 한 소스에 과도하게 의존하지 않는가
- 중복도: 장과 절 사이에 같은 설명이 반복되지 않는가
- 용어 일관성: 같은 개념을 동일한 용어로 사용하는가
- 분량 편차: 장별 목표 페이지 범위에 들어오는가

### 5. 권장 서버 구조

```text
web app
  -> project API
  -> ingestion worker
  -> document/object storage
  -> relational database
  -> vector search
  -> generation queue
  -> citation validator
  -> DOCX/PDF renderer
```

장문 생성은 수 분 이상 걸릴 수 있으므로 일반 HTTP 요청 하나로 처리하지 말고 작업 큐와 재시도 가능한 단계형 작업으로 구성해야 합니다.
