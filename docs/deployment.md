# 배포

| 구성 요소 | 플랫폼 | 설정 |
| --- | --- | --- |
| 프론트엔드 | Vercel | Root Directory `frontend`, Vite 프리셋, [`frontend/vercel.json`](../frontend/vercel.json) |
| 백엔드 | Render (Docker, Free) | [`render.yaml`](../render.yaml) Blueprint, 리전 singapore |
| 데이터베이스 | Neon (Free) | PostgreSQL 17, 리전 AWS Asia Pacific (Singapore) |

## 요청 흐름

```mermaid
flowchart LR
    B[Browser] -- "/, /assets" --> V[Vercel CDN]
    B -- "/api/*" --> V
    V -- "rewrite (프록시)" --> R[Render<br/>liftlog-api]
    R -- "JDBC, SSL" --> N[(Neon)]
```

- `/api/*`를 Vercel에서 Render로 프록시해 브라우저 기준 단일 출처 유지
- Refresh 토큰 쿠키가 퍼스트파티 쿠키가 되어 `SameSite=Lax`로 동작, 서드파티 쿠키 차단 정책 영향 없음
- 프록시 응답 캐시 비활성화 (`x-vercel-enable-rewrite-caching: 0`)
- Vercel이 원래 `Origin` 헤더를 전달하므로 백엔드 CORS 허용 출처에 Vercel 도메인 등록

## 환경 변수 (Render)

| 키 | 값 | 비고 |
| --- | --- | --- |
| `SPRING_PROFILES_ACTIVE` | `prod` | Blueprint에서 지정 |
| `JWT_SECRET` | 256비트 난수 (Base64) | Blueprint `generateValue`로 자동 생성 |
| `DATABASE_URL` | `jdbc:postgresql://<host>/<db>?sslmode=require` | Neon 연결 문자열을 JDBC 형식으로 변환, 풀러(`-pooler`)가 아닌 직접 연결 호스트 |
| `DATABASE_USERNAME` / `DATABASE_PASSWORD` | Neon 역할 정보 | |
| `CORS_ALLOWED_ORIGINS` | `https://<project>.vercel.app` | 쉼표로 여러 출처 지정 가능 |

- 운영 프로필은 비밀 값의 기본값이 없어 누락 시 기동 실패
- 쿠키: `Secure`, `HttpOnly`, `SameSite=Lax`, Path `/api/auth`

## 무료 플랜 제약과 대응

| 제약 | 대응 |
| --- | --- |
| Render: 15분 유휴 시 인스턴스 중지, 재기동 약 1분 | 로딩 화면에 서버 기동 안내 표시 |
| Render: 0.1 CPU, 512MB | 직렬 GC, 스레드 스택 축소, C1 컴파일러만 사용해 메모리와 기동 시간 절감 |
| Neon: 5분 유휴 시 컴퓨트 중지, 1GB 스토리지 | 커넥션 풀 최대 5, 최소 유휴 1 |

## 배포 파이프라인

- `main` 푸시 → GitHub Actions CI(빌드, 테스트) 통과 후 Render 자동 배포 (`autoDeployTrigger: checksPass`, `backend/**` 변경 시에만)
- Vercel: `main` 푸시마다 프로덕션 배포, PR마다 프리뷰 배포
- 스키마 변경은 애플리케이션 기동 시 Flyway 마이그레이션으로 반영

## 유휴 중지 방지

- [`.github/workflows/keep-alive.yml`](../.github/workflows/keep-alive.yml): 09:00~21:00 KST 동안 10분 간격으로 백엔드 `/actuator/health` 호출
- Render 무료 인스턴스는 15분 무요청 시 중지되고 재기동에 약 1분 이상 소요: 주 사용 시간대 첫 요청 지연 제거
- 시간대 제한으로 월 인스턴스 사용량을 무료 한도(750시간) 이내로 유지
- 저장소 활동이 60일간 없으면 GitHub가 예약 워크플로를 비활성화하므로 장기 미사용 시 재활성화 필요

## 데모 계정 초기화

- [`.github/workflows/demo-reset.yml`](../.github/workflows/demo-reset.yml): 매일 09:10 KST 실행 (유휴 중지 방지 핑 시작 직후, 서버 기동 상태에서 실행), 수동 실행 지원
- [`scripts/reset_demo.py`](../scripts/reset_demo.py): 공개 API로 기존 기록 삭제 후 오늘 기준 최근 12주치 기록 재생성 (푸시·풀·하체·전신 분할, 주간 점진적 증량, 디로드 주간 포함)
- 서버 내부 스케줄러 대신 외부 실행 방식 채택: 무료 인스턴스는 유휴 시 중지되어 내부 스케줄 실행 보장 불가
- 실행 전 백엔드 `/actuator/health`를 직접 호출해 휴면 인스턴스 기동 완료(UP)까지 최대 5분 대기: Vercel 프록시 경유 첫 요청이 기동 중 게이트웨이 오류로 실패하는 문제 방지
- 날짜를 실행일 기준으로 다시 생성해 대시보드 지표가 항상 최근 데이터로 표시
