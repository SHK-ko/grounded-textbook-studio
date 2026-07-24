# 개발 문서

이 디렉터리는 Grounded Textbook Studio의 제품, 기술, 품질 기준을 정의합니다.

| 문서 | 목적 | 주요 독자 |
|---|---|---|
| `00-product-context.md` | 문제, 사용자, 원칙, 용어 정의 | 전원 |
| `01-prd.md` | 제품 요구사항과 수용 기준 | 기획, 디자인, 개발 |
| `02-user-flows.md` | 핵심 작업 흐름과 예외 | 기획, 디자인, QA |
| `03-system-architecture.md` | 권장 시스템 경계와 처리 방식 | 백엔드, 인프라 |
| `04-data-model.md` | 핵심 엔터티와 상태 모델 | 백엔드, 프론트엔드 |
| `05-generation-pipeline.md` | RAG 및 장문 생성 오케스트레이션 | AI, 백엔드 |
| `06-grounding-quality-policy.md` | 출처, 인용, 검수 정책 | AI, 콘텐츠, QA |
| `07-mvp-roadmap.md` | 단계별 범위와 완료 조건 | PM, 개발 |
| `08-evaluation-test-plan.md` | 제품·AI·시스템 평가 계획 | QA, AI |
| `09-open-questions.md` | 구현 전 결정이 필요한 항목 | 의사결정자 |
| `10-chatbot.md` | 교재 제작 앱 완료 후 추가할 챗봇 확장 명세 | 기획, AI, 백엔드, 보안 |
| `11-enterprise-discovery-questionnaire.md` | OCR·모델·페이지 템플릿 수요기업 확인 질문지 | PM, 보안, 수요기업 |
| `project-context.json` | 도구와 에이전트용 구조화 컨텍스트 | AI, 자동화 |
| `adr/` | 확정된 제품·아키텍처 결정과 이유 | 전원 |

## 문서 상태 규칙

- `Draft`: 논의가 필요한 초안
- `Accepted`: 구현 기준으로 승인
- `Superseded`: 새 문서나 결정으로 대체

현재 문서는 모두 `Draft`입니다. 결정이 끝난 문서는 상단 상태를 `Accepted`로 바꾸고 변경일을 기록합니다.
