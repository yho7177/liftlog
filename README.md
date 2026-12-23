# HealthLog

세트 단위 운동 기록과 기록 기반 성장 지표 시각화를 제공하는 운동 기록 대시보드.

- 서비스: https://healthlog1.vercel.app
- 데모 계정: `demo@healthlog.dev` / `healthlog-demo` (로그인 화면의 데모 버튼으로 바로 접속, 매일 09:10 KST 초기화)
- 무료 인스턴스 특성상 일정 시간 미사용 후 첫 접속 시 서버 기동에 최대 1분 소요

## 주요 기능

- **운동 기록**: 세션, 종목, 세트(무게, 횟수) 단위 기록. 직전 세트 값 자동 복사, 작성 중 세션 로컬 보존
- **기록 목록**: 커서 기반 무한 스크롤, 낙관적 삭제와 실패 시 롤백
- **개인 최고기록 알림**: 저장 시 종목별 최고 무게 갱신 여부를 서버에서 판정해 토스트로 표시
- **휴식 타이머**: 세트 완료 체크 시 자동 시작, ±15초 조절, 종료 시 진동·브라우저 알림. 종료 시각 기준 계산으로 백그라운드 탭과 새로고침에도 정확
- **루틴 템플릿**: 자주 하는 종목과 세트 구성을 저장해 한 번에 불러오기. 작성 중인 기록을 루틴으로 저장, 무게 미지정 세트 지원
- **목표 설정**: 주간 운동 횟수와 종목별 목표 중량 설정, 대시보드에 달성률 표시. 목표 중량은 역대 최고 무게와 비교하고 최초 달성일 표시
- **대시보드**: 이번 달 운동 횟수, 총 볼륨, 연속 운동일, 최근 개인 최고기록(PR) 요약
- **시각화**: 주간/월간 볼륨 추이, 최근 30일 부위별 볼륨 비중, 연간 활동 히트맵
- **종목별 성장 추이**: 최고 무게와 추정 1RM(Epley) 라인 차트, 1개월/3개월/1년 조회
- **설정**: 닉네임, 무게 단위(kg/lb), 라이트/다크/시스템 테마
- **인증**: JWT Access 토큰 + HttpOnly 쿠키 기반 Refresh 토큰
- **반응형 UI**: 데스크톱 사이드바, 모바일 하단 탭바. 기록 화면은 모바일 우선 설계
- **PWA**: 홈 화면 설치, 앱 셸 캐시로 오프라인 실행, 새 버전 안내 후 사용자 선택으로 갱신 (기록 저장은 온라인 필요)
- **접근성**: 모든 차트에 표 보기 제공, 색상과 함께 범례·라벨로 구분

## 기술 스택

| 영역 | 사용 기술 |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, React Router, TanStack Query, Zustand, React Hook Form, Zod, Tailwind CSS, Recharts, vite-plugin-pwa (Workbox) |
| Backend | Java 25, Spring Boot 4.2, Spring Security (OAuth2 Resource Server), Spring Data JPA, JdbcClient, Flyway, PostgreSQL, springdoc-openapi |
| Test | Vitest, Testing Library, MSW, Playwright, JUnit 5, Testcontainers |
| Infra | Vercel, Render (Docker), Neon (PostgreSQL), GitHub Actions |

## 아키텍처

```mermaid
flowchart LR
    U[Browser] --> V[Vercel<br/>React SPA]
    V -- "/api/* 프록시" --> R[Render<br/>Spring Boot API]
    R --> N[(Neon<br/>PostgreSQL)]
    G[GitHub Actions] -. CI, E2E .-> V
    G -. CI, E2E .-> R
```

## 기술적 의사결정

| 주제 | 결정 | 근거 |
| --- | --- | --- |
| 상태 관리 | 서버 상태 TanStack Query, 클라이언트 상태 Zustand | 캐싱, 무효화, 낙관적 업데이트는 서버 상태 도구에 위임하고 작성 중 세션, 타이머 등 UI 상태만 전역 관리 |
| 폼 | React Hook Form + Zod | 동적 세트 필드 배열의 리렌더링 최소화, 프론트와 API 명세 간 검증 규칙 일치 |
| 기록 저장 API | 세션 + 종목 + 세트 일괄 저장 | 한 트랜잭션 처리로 부분 저장 방지, 요청 수 최소화 |
| 무게 단위 | DB는 kg 고정, lb는 화면 변환 | 통계 집계 시 단위 혼재 방지 |
| 목록 페이징 | 커서 기반 | 무한 스크롤 중 신규 기록 추가 시 중복, 누락 방지 |
| 인증 토큰 | Access: JWT(HS256, 30분), Refresh: 불투명 토큰(14일, HttpOnly 쿠키) | Refresh 토큰은 SHA-256 해시만 저장, 재발급 시 회전해 탈취 토큰 재사용 차단 |
| 통계 집계 | JdbcClient 네이티브 SQL | `generate_series`(빈 구간 채움), 윈도 함수(PR 판정) 등 PostgreSQL 기능 활용, JPA는 쓰기 모델에 집중 |
| 조회 모델 | 트랜잭션 안에서 응답 모델 생성 | OSIV 비활성화 상태에서 지연 로딩 예외 방지, 엔티티의 API 노출 차단 |
| 스키마 관리 | Flyway | 스키마 변경 이력 추적, 운영 DB와 로컬 DB 일치 |
| API 계약 | springdoc 생성 명세를 `docs/openapi.yaml`로 저장, 테스트로 일치 검증 | 명세와 구현의 불일치를 CI에서 차단, 프론트 타입 생성의 단일 원천 |
| 토큰 재발급 | Access 토큰은 메모리 보관, 401 응답 시 단일 재발급 요청 공유 후 재시도 | XSS 노출 면적 축소, 동시 요청 다수가 만료돼도 재발급은 1회 |
| 배포 출처 | Vercel rewrite로 `/api/*`를 백엔드에 프록시 | 단일 출처로 Refresh 쿠키를 퍼스트파티(`SameSite=Lax`)로 유지, 서드파티 쿠키 차단 영향 제거 |
| 루틴과 기록의 관계 | 참조 없이 루틴 내용을 기록 폼에 복사 | 루틴 수정, 삭제가 과거 기록에 영향을 주지 않음 |
| 루틴 불러오기 | 작성 중인 기록 뒤에 추가 | 입력 중인 내용 덮어쓰기 방지 |
| 목표 달성률 계산 | 달성 여부를 저장하지 않고 조회 시 기록에서 집계 | 기록 수정, 삭제 시에도 달성률과 달성일이 항상 기록과 일치 |
| 목표 설정 API | 종목 ID 기준 `PUT`, `DELETE` (멱등) | 종목당 목표 1개를 URL로 보장, 재시도에도 같은 결과 |
| PWA 캐시 범위 | 정적 파일만 사전 캐시, API 응답 제외 | 공용 기기에 개인 기록이 남는 문제와 오래된 통계 표시 방지 |
| 서비스 워커 갱신 | 자동 새로고침 대신 안내 후 사용자 선택 | 운동 기록 작성 중 화면이 초기화되는 상황 방지 |
| 네트워크 오류와 세션 만료 구분 | 토큰 재발급이 네트워크 오류로 실패하면 로그아웃하지 않고 연결 오류 화면 표시, 연결 복구 시 자동 재시도 | 오프라인 실행 시 로그인 화면으로 이동하는 문제 제거 |
| E2E 실행 환경 | Docker Compose 전체 스택 + 테스트별 신규 계정 | 목 없이 실제 쿠키, 프록시, DB까지 검증, 병렬 실행 시 데이터 간섭 제거 |
| 차트 | 막대·도넛·라인은 Recharts, 히트맵은 SVG 직접 구현 | 1년 격자는 라이브러리 없이 좌표 계산만으로 충분, 번들 크기와 커스터마이징 부담 축소 |
| 차트 색상 | CSS 변수 토큰, 부위별 고정 색상 | 테마 전환 시 차트 재렌더링 없이 색상 교체, 필터와 무관하게 같은 부위는 같은 색 |

## API

| 영역 | 엔드포인트 |
| --- | --- |
| 인증 | `POST /api/auth/signup` `POST /api/auth/login` `POST /api/auth/refresh` `POST /api/auth/logout` |
| 사용자 | `GET /api/me` `PATCH /api/me` |
| 종목 | `GET /api/exercises?q=&bodyPart=` `POST /api/exercises` `GET /api/exercises/{id}/progress?range=` |
| 운동 기록 | `GET /api/workouts?cursor=&size=` `POST /api/workouts` `GET` `PUT` `DELETE /api/workouts/{id}` |
| 루틴 | `GET /api/routines` `POST /api/routines` `GET` `PUT` `DELETE /api/routines/{id}` |
| 목표 | `GET /api/goals` `PUT` `DELETE /api/goals/weekly` `PUT` `DELETE /api/goals/exercises/{exerciseId}` |
| 통계 | `GET /api/stats/summary` `GET /api/stats/volume?period=` `GET /api/stats/body-parts` `GET /api/stats/heatmap?year=` |

전체 명세: [docs/openapi.yaml](docs/openapi.yaml), 실행 중 Swagger UI `/swagger-ui.html`

에러 응답 형식:

```json
{ "code": "INVALID_INPUT", "message": "입력값이 올바르지 않습니다.", "fieldErrors": [{ "field": "reps", "reason": "0보다 커야 합니다" }] }
```

## 설계 문서

- [ERD](docs/erd.md)
- [API 명세 (OpenAPI 3.1, springdoc 생성)](docs/openapi.yaml)
- [화면 설계](docs/wireframes.md)
- [배포 구성](docs/deployment.md)

## 프로젝트 구조

```
liftlog/
├── frontend/   React SPA, E2E 테스트(e2e/)
├── backend/    Spring Boot REST API
└── docs/       ERD, API 명세, 화면 설계
```

## 로컬 실행

### Docker Compose (전체 스택)

```bash
cp .env.example .env   # 포트 충돌 시 DB_PORT, BACKEND_PORT, FRONTEND_PORT 변경
docker compose up --build
```

| 서비스 | 주소 |
| --- | --- |
| Frontend (nginx, `/api` → backend 프록시) | http://localhost:3000 |
| Backend | http://localhost:8080 (Swagger UI: `/swagger-ui.html`) |
| PostgreSQL | localhost:5432 |

### 개발 모드

```bash
docker compose up -d db
cd backend && ./gradlew bootRun
cd frontend && cp .env.example .env && npm install && npm run dev   # http://localhost:5173
```

### 테스트

```bash
cd backend && ./gradlew test    # Testcontainers PostgreSQL 사용, Docker 필요
cd backend && ./gradlew test --tests '*ApiDocsTest' -Dopenapi.export=true   # docs/openapi.yaml 갱신
cd frontend && npm test

# E2E: 전체 스택 실행 후 데스크톱, 모바일 화면 크기로 검증
docker compose up --build --wait
cd frontend && npx playwright install chromium && npm run test:e2e   # 다른 주소: E2E_BASE_URL
```
