# 데이터 모델

- 상태: Draft
- 최종 수정: 2026-06-12 (챗봇 엔터티 추가)

## 1. 핵심 관계

```mermaid
erDiagram
    PROJECT ||--o{ PROJECT_MEMBER : has
    PROJECT ||--o{ SOURCE : contains
    SOURCE ||--o{ DOCUMENT_VERSION : versions
    DOCUMENT_VERSION ||--o{ SOURCE_CHUNK : splits
    PROJECT ||--o{ BOOK_NODE : structures
    BOOK_NODE ||--o{ CLAIM : plans
    CLAIM }o--o{ SOURCE_CHUNK : supported_by
    BOOK_NODE ||--o{ CONTENT_VERSION : versions
    CONTENT_VERSION ||--o{ SENTENCE : contains
    SENTENCE ||--o{ CITATION : cites
    CITATION }o--|| SOURCE_CHUNK : points_to
    PROJECT ||--o{ GENERATION_JOB : runs
    PROJECT ||--o{ REVIEW_ISSUE : reports
    PROJECT ||--o{ EXPORT_ARTIFACT : publishes
    PROJECT ||--o{ CHATBOT_INSTANCE : configures
    EXPORT_ARTIFACT ||--o{ CHATBOT_CORPUS_SNAPSHOT : freezes
    CHATBOT_CORPUS_SNAPSHOT ||--o{ CHATBOT_INSTANCE : scopes
    CHATBOT_INSTANCE ||--o{ CHAT_SESSION : serves
    CHAT_SESSION ||--o{ CHAT_MESSAGE : contains
    CHAT_MESSAGE ||--o{ CHAT_MESSAGE_CITATION : cites
    SOURCE_CHUNK ||--o{ CHAT_MESSAGE_CITATION : supports
    CHAT_MESSAGE ||--o{ CHAT_MESSAGE_TEXTBOOK_REFERENCE : references
```

## 2. 엔터티

### Project

```text
id
tenant_id
title
subtitle
subject
audience
prerequisites
difficulty
language
tone_profile
citation_style
target_page_min
target_page_max
status
created_by
created_at
updated_at
```

상태:

```text
draft -> sourcing -> outlining -> writing -> reviewing -> approved -> published -> archived
```

### Source

논리적 자료 단위입니다.

```text
id
project_id
title
author_or_org
publication_date
source_type
trust_class
approval_status
usage_scope
created_at
```

승인 상태:

```text
processing | needs_review | approved | excluded | failed
```

### DocumentVersion

실제 파일 또는 URL 스냅샷입니다.

```text
id
source_id
version_number
object_key
original_filename
mime_type
byte_size
sha256
parser_version
ocr_used
extraction_status
extracted_at
```

### SourceChunk

```text
id
document_version_id
sequence
page_start
page_end
section_path
chunk_type
text
normalized_text
token_count
embedding
bounding_boxes
quality_score
```

`bounding_boxes`는 PDF 원문 하이라이트에 필요합니다.

### BookNode

부, 장, 절을 하나의 트리로 표현합니다.

```text
id
project_id
parent_id
node_type
position
title
summary
learning_objectives
target_pages
status
locked_at
```

`node_type`: `part | chapter | section | appendix`

### Claim

원고 생성 전에 계획한 주장 단위입니다.

```text
id
book_node_id
claim_text
claim_type
importance
status
created_by_job_id
approved_by
approved_at
```

`claim_type`: `fact | explanation | example | instruction | opinion | transition`

사실과 설명은 근거가 필요합니다. 순수 전환 문장과 사용자 의견은 별도 표시할 수 있습니다.

### ClaimEvidence

```text
claim_id
source_chunk_id
relation
relevance_score
entailment_score
user_status
```

`relation`: `supports | contradicts | contextualizes`

### ContentVersion

```text
id
book_node_id
version_number
content_markdown
origin
base_version_id
generation_job_id
status
created_by
created_at
```

`origin`: `ai | human | merged`

### Sentence

문장 단위 검수와 인용 연결을 위한 파생 데이터입니다.

```text
id
content_version_id
sequence
text
sentence_type
requires_citation
start_offset
end_offset
```

### Citation

```text
id
sentence_id
source_chunk_id
locator_label
quote_snapshot
status
validation_score
created_at
```

`quote_snapshot`은 원문 버전이 바뀌어도 당시 인용 근거를 감사할 수 있게 합니다.

### ReviewIssue

```text
id
project_id
book_node_id
content_version_id
sentence_id
issue_type
severity
message
evidence
status
resolved_by
resolved_at
```

심각도:

```text
blocker | error | warning | suggestion
```

### GenerationJob

```text
id
project_id
book_node_id
job_type
status
idempotency_key
input_snapshot_id
prompt_version
model_id
attempt
progress
token_input
token_output
cost
started_at
finished_at
error_code
```

### ExportArtifact

```text
id
project_id
format
content_snapshot_id
template_version
object_key
actual_page_count
status
created_at
```

## 3. 챗봇 엔터티

### ChatbotInstance

챗봇 유형별 설정 단위입니다.

```text
id
project_id
type                    -- author_assist | source_explorer | learner
name
welcome_message
corpus_snapshot_id      -- learner 타입은 필수
visibility              -- private | unlisted | public
public_slug             -- public 타입의 공개 식별자
token_hash              -- unlisted 타입만 사용, 원문 토큰 저장 금지
token_expires_at
token_revoked_at
retention_policy_id
daily_request_limit
daily_cost_limit
status                  -- draft | active | suspended | archived
created_at
```

### ChatbotCorpusSnapshot

학습자 챗봇의 답변 범위를 발행 시점에 고정하는 불변 스냅샷입니다.

```text
id
project_id
export_artifact_id
content_snapshot_id
retrieval_index_version
created_at
created_by
```

하위 매핑:

```text
ChatbotCorpusContentVersion
  corpus_snapshot_id
  content_version_id

ChatbotCorpusDocumentVersion
  corpus_snapshot_id
  document_version_id

ChatbotCorpusChunk
  corpus_snapshot_id
  source_chunk_id

ChatbotPageMap
  corpus_snapshot_id
  book_node_id
  content_version_id
  page_start
  page_end
```

스냅샷은 생성 후 수정하지 않습니다. 새 교재 버전은 새 스냅샷을 만들고 관리자가 챗봇 인스턴스에 명시적으로 연결합니다.

### ChatSession

```text
id
project_id
chatbot_instance_id
user_id
anonymous_subject_id    -- 비로그인 사용자의 회전 가능한 가명 식별자
context_book_node_id    -- Type 1의 현재 장 또는 절, 선택
started_at
ended_at
message_count
total_token_input
total_token_output
total_cost
retention_expires_at
deleted_at
anonymized_at
```

### ChatMessage

```text
id
session_id
role                    -- user | assistant
text
confidence_label        -- high | medium | low | not_found
confidence_score
confidence_policy_version
token_input
token_output
cost
created_at
deleted_at
```

`confidence`는 모델의 자기평가를 그대로 사용하지 않습니다. 검색 품질, 인용 검수, 답변 가능성 판정의 버전된 정책으로 계산합니다.

### ChatMessageCitation

```text
id
chat_message_id
ordinal
source_chunk_id
document_version_id
locator_label
page_start
page_end
quote_snapshot
validation_status
validation_score
created_at
```

### ChatMessageTextbookReference

```text
id
chat_message_id
ordinal
book_node_id
content_version_id
page_start
page_end
label_snapshot
created_at
```

학습자 화면의 페이지는 예상값이 아니라 발행 산출물의 `ChatbotPageMap`에서 가져옵니다.

### ChatRetentionPolicy

```text
id
tenant_id
name
message_retention_days
store_message_text
anonymize_on_expiry
allow_user_deletion
legal_hold_enabled
created_at
```

### 챗봇 불변 조건

- learner 타입의 ChatbotInstance는 반드시 불변 ChatbotCorpusSnapshot을 가진다.
- ChatbotCorpusSnapshot의 ContentVersion, DocumentVersion, SourceChunk는 동일 project_id와 발행 시점의 승인 범위에 속해야 한다.
- ChatMessageCitation은 해당 인스턴스의 코퍼스 스냅샷 안에 있는 SourceChunk만 참조한다.
- 원문 접근 토큰은 저장하지 않고 단방향 해시만 저장한다.
- 챗봇 응답은 교재나 소스 데이터를 변경하지 않는다.
- ChatSession과 ChatMessage는 보존 정책에 따라 삭제 또는 익명화하며, 법적 보존이 필요한 경우에만 별도 hold 상태로 유지한다.
- 삭제 이후에도 집계 메트릭은 개인이나 메시지 원문을 복원할 수 없는 형태로만 보존한다.

## 4. 중요한 불변 조건

1. 승인된 원고 버전은 직접 덮어쓰지 않고 새 버전을 만든다.
2. Citation은 반드시 동일 프로젝트의 SourceChunk를 참조한다.
3. 생성 작업 입력은 승인된 Source와 특정 DocumentVersion으로 고정한다.
4. 승인된 장이 수정되면 상태는 `needs_review`로 돌아간다.
5. Source가 제외되어도 과거 원고의 감사 기록은 삭제하지 않는다.
6. 최종 산출물은 고정된 원고 스냅샷을 참조한다.
