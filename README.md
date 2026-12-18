# Liftlog

운동을 세트 단위로 기록하고, 쌓인 기록을 차트와 캘린더 히트맵으로 보여주는 운동 기록 대시보드입니다.

> 진행 상황: 1주차 (설계, 프로젝트 세팅) 완료

## 기술 스택

| 영역 | 사용 기술 |
| --- | --- |
| 프론트 | React 19, TypeScript, Vite, React Router, TanStack Query, Zustand, React Hook Form + Zod, Tailwind CSS, Recharts |
| 백엔드 | Java 21, Spring Boot 4.2, Spring Data JPA, Flyway, PostgreSQL, springdoc-openapi |
| 테스트 | Vitest, Testing Library, MSW / JUnit 5, Testcontainers |
| 배포 | Vercel(프론트), Render(백엔드, Docker), Neon(PostgreSQL), GitHub Actions |

## 폴더 구조

```
liftlog/
├── frontend/   React 앱
├── backend/    Spring Boot API
└── docs/       ERD, API 명세(OpenAPI), 와이어프레임
```

## 설계 문서

- [ERD](docs/erd.md)
- [API 명세 (OpenAPI 3.1)](docs/openapi.yaml)
- [화면 와이어프레임](docs/wireframes.md)

## 로컬 실행

```bash
# 1. DB
docker compose up -d

# 2. 백엔드 (http://localhost:8080, Swagger: /swagger-ui.html)
cd backend && ./gradlew bootRun

# 3. 프론트 (http://localhost:5173)
cd frontend && cp .env.example .env && npm install && npm run dev
```

## 개발 계획

| 주차 | 내용 |
| --- | --- |
| 1 | 설계(ERD, API 명세, 와이어프레임), 프로젝트 세팅, CI |
| 2~3 | 백엔드 MVP: JWT 인증, 종목/기록 CRUD, 통계 API |
| 4~5 | 프론트 MVP: 로그인, 기록 폼, 기록 목록, 대시보드 차트와 히트맵 |
| 6 | Vercel + Render + Neon 무료 배포, 데모 계정 |
| 7~8 | 휴식 타이머 또는 PWA, E2E 테스트, 회고 |
