# 시스템 아키텍처

- 상태: Draft
- 최종 수정: 2026-06-12 (챗봇 서비스 추가)

## 1. 설계 목표

- 200~300페이지 장문 작업을 중단과 재시도가 가능한 단계형 작업으로 처리
- 승인된 프로젝트 소스만 검색과 생성에 사용
- 문장부터 원문 위치까지 완전한 추적성 제공
- 모델, 검색기, 문서 파서를 교체할 수 있는 경계 유지
- 생성 비용과 품질을 프로젝트, 장, 절 단위로 관찰

## 2. 논리 아키텍처

```mermaid
flowchart LR
    UI["Web App"] --> API["Application API"]
    API --> DB[("Relational DB")]
    API --> OBJ[("Object Storage")]
    API --> Q["Job Queue"]

    Q --> ING["Ingestion Worker"]
    Q --> GEN["Generation Orchestrator"]
    Q --> PUB["Publishing Worker"]

    ING --> PARSE["Document Parsers / OCR"]
    ING --> OBJ
    ING --> DB
    ING --> IDX[("Search / Vector Index")]

    GEN --> RET["Retrieval Service"]
    RET --> IDX
    RET --> DB
    GEN --> LLM["Model Gateway"]
    GEN --> VAL["Grounding Validator"]
    GEN --> DB

    PUB --> DB
    PUB --> OBJ
    PUB --> RENDER["DOCX / PDF Renderer"]
```

## 3. 서비스 경계

### Web App

- 프로젝트, 소스, 목차, 근거, 원고 편집 UI
- 비동기 작업 상태 구독
- 원문과 인용 나란히 보기
- 자동 저장과 충돌 처리

### Application API

- 인증과 권한
- 프로젝트와 콘텐츠 CRUD
- 승인 상태 전이
- 작업 생성 및 조회
- 내보내기 요청

### Ingestion Worker

- 파일 검증과 해시
- 바이러스 검사 연동
- 문서 형식별 추출
- OCR
- 구조와 페이지 보존
- 청크 생성과 임베딩

### Retrieval Service

- 프로젝트와 승인 소스 필터를 강제
- 키워드와 의미 검색 결합
- 결과 중복 제거
- 상충 자료와 낮은 신뢰 결과 표시
- 검색 감사 로그 저장

### Generation Orchestrator

- 단계별 작업 상태 관리
- 프롬프트와 모델 버전 고정
- 구조화 출력 검증
- 절 단위 재시도
- 비용 제한과 취소
- 승인 게이트 확인

### Model Gateway

- 공급자별 API 차이 추상화
- 모델 허용 목록
- 요청 및 응답 메타데이터
- 속도 제한, 재시도, 회로 차단
- 민감정보 정책 적용

### Grounding Validator

- 인용 ID 존재 검사
- 문장과 근거 의미 일치 평가
- 금지 소스 사용 검사
- 무인용 사실 문장 탐지
- 중복과 용어 일관성 검사

### Publishing Worker

- 승인된 원고 스냅샷 생성
- 참고문헌과 인용 렌더링
- DOCX 또는 PDF 조판
- 실제 페이지 수 측정
- 산출물과 템플릿 버전 저장

## 4. 권장 배포 단위

초기에는 모듈형 모놀리스와 별도 워커 구성이 적합합니다.

```text
apps/
  web
  api
workers/
  ingestion
  generation
  publishing
packages/
  domain
  database
  retrieval
  model-gateway
  validation
  rendering
```

서비스를 처음부터 과도하게 분리하지 않습니다. 다만 웹 요청과 장시간 워커는 프로세스와 확장 단위를 분리합니다.

## 5. 권장 기술 후보

최종 선택은 `09-open-questions.md` 결정 후 확정합니다.

- Web: React 기반 SSR 프레임워크 + TypeScript
- API: TypeScript 또는 Python
- DB: PostgreSQL
- Queue: PostgreSQL 기반 작업 큐 또는 Redis 기반 큐
- Object storage: S3 호환 저장소
- Search: PostgreSQL full text + vector 확장으로 시작
- Document parsing: 형식별 검증된 파서와 OCR
- Rendering: DOCX 템플릿 엔진 + headless PDF renderer

## 6. 작업 상태 모델

```text
queued
  -> running
    -> waiting_for_approval
    -> completed
    -> partially_completed
    -> retryable_failed
    -> terminal_failed
    -> cancelled
```

작업은 다음 속성을 가져야 합니다.

- idempotency key
- parent job ID
- project, chapter, section ID
- input snapshot ID
- model and prompt version
- attempt count
- progress and checkpoint
- token and cost usage
- error category and redacted message

## 7. 데이터 보안

- 프로젝트별 테넌트 경계
- 원본 파일과 산출물 암호화
- 서명 URL의 짧은 만료 시간
- 업로드 파일 확장자와 실제 MIME 검증
- 프롬프트 로그에서 비밀과 개인정보 마스킹
- 삭제 요청 시 원본, 인덱스, 캐시, 산출물의 삭제 추적

## 8. 챗봇 서비스 추가

### 논리 아키텍처 (챗봇 포함)

```mermaid
flowchart LR
    CHAT_UI["챗봇 UI"] --> CHAT_API["Chat API"]
    CHAT_API --> AUTH_CHK["인스턴스 및 범위 확인"]
    CHAT_API --> SESSION_SVC["세션 관리"]
    CHAT_API --> RET["Retrieval Service (재사용)"]
    CHAT_API --> LLM["Model Gateway (재사용)"]
    CHAT_API --> DB[("DB (재사용)")]
    SESSION_SVC --> DB
```

### Chat API 서비스 경계

- 챗봇 인스턴스 유형(author_assist / learner / source_explorer)에 따라 소스 범위를 고정
- 학습자 챗봇은 발행 당시 생성한 불변 ChatbotCorpusSnapshot만 허용
- 대화 세션과 메시지는 설정된 보존 기간 동안 저장하고, 삭제·익명화·법적 보존 정책을 구분
- 세션 이력 전체를 검색 입력에 직접 사용하지 않고, 개인정보를 제거한 제한적 대화 요약과 현재 질문으로 검색 질의를 재작성
- 검색 캐시는 챗봇 인스턴스, 코퍼스 스냅샷, 권한 범위, 검색 버전이 같은 경우에만 재사용
- 학습자 챗봇은 읽기 전용 — 교재나 소스 데이터를 변경하지 않음
- 공개·비공개·링크 전용 접근 정책과 요청 속도·비용 상한을 강제
- 업로드 문서와 대화 입력의 프롬프트 인젝션을 명령이 아닌 데이터로 처리

### 공개 접근 보안

- 원문 접근 토큰을 데이터베이스에 저장하지 않고 `token_hash`만 저장
- 토큰은 생성 시 한 번만 표시하고 만료, 폐기, 회전 가능
- `private | unlisted | public` 공개 범위를 구분
- 공개 챗봇은 정적 비밀 토큰 대신 공개 slug와 서버 측 정책을 사용
- 링크 전용 챗봇은 충분한 엔트로피의 토큰과 해시 검증을 사용
- 인스턴스, IP 또는 사용자 기준 속도 제한과 일일 비용 한도 적용
- 관리자 화면과 로그에서 토큰, 개인정보, 대화 원문을 마스킹

### 재사용 가능한 기존 컴포넌트

| 컴포넌트 | 재사용 방식 |
|---|---|
| Retrieval Service | 소스 필터만 챗봇 인스턴스 범위로 교체하여 동일 사용 |
| Model Gateway | 동일하게 사용, 챗봇용 프롬프트 버전 추가 |
| Grounding Validator | 챗봇 응답의 인용 존재와 범위 검사에 재사용 |
| DB (SourceChunk, ContentVersion) | 읽기 전용으로 조회 |

### 확장 고려 사항

학습자 챗봇은 동시 사용자가 많을 수 있습니다.

- Chat API는 교재 제작 API와 프로세스를 분리하여 독립적으로 확장
- 세션 컨텍스트 요약을 캐시하여 반복 쿼리 비용 절감
- 세션 수, 응답 지연, 토큰 비용을 별도 메트릭으로 계측
- 챗봇 구현은 Phase 1~5 교재 제작 앱 출시와 안정화 이후에만 시작
- 핵심 교재 제작 앱은 Chat API 장애나 배포에 영향을 받지 않아야 함

## 9. 장애와 복구

- 생성 단계 완료 후 체크포인트 저장
- 외부 모델 오류는 지수 백오프 후 재시도
- 파서 오류는 문서 단위 격리
- 검색 인덱스는 DB 원본에서 재구성 가능
- 출판 산출물은 승인 원고 스냅샷에서 재생성 가능
