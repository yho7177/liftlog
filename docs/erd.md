# ERD

운동 세션(workouts) → 종목(workout_exercises) → 세트(workout_sets) 3단 구조.
스키마 정의: [`db/migration`](../backend/src/main/resources/db/migration)

```mermaid
erDiagram
    users ||--o{ exercises : "만든 사용자 종목"
    users ||--o{ workouts : "기록"
    workouts ||--|{ workout_exercises : "포함"
    exercises ||--o{ workout_exercises : "사용됨"
    workout_exercises ||--|{ workout_sets : "세트"
    users ||--o{ refresh_tokens : "세션"
    users ||--o{ routines : "루틴"
    routines ||--|{ routine_exercises : "포함"
    exercises ||--o{ routine_exercises : "사용됨"
    routine_exercises ||--|{ routine_sets : "세트"

    users {
        bigint id PK
        varchar email UK
        varchar password_hash
        varchar nickname
        varchar unit "KG | LB"
        timestamptz created_at
        timestamptz updated_at
    }
    exercises {
        bigint id PK
        varchar name
        varchar body_part "CHEST, BACK, SHOULDERS, LEGS, ARMS, CORE, CARDIO, FULL_BODY"
        bigint owner_id FK "NULL이면 기본 종목"
        timestamptz created_at
    }
    workouts {
        bigint id PK
        bigint user_id FK
        date performed_at
        varchar memo
        int duration_min
        timestamptz created_at
        timestamptz updated_at
    }
    workout_exercises {
        bigint id PK
        bigint workout_id FK
        bigint exercise_id FK
        int order_no
    }
    refresh_tokens {
        bigint id PK
        bigint user_id FK
        varchar token_hash UK "SHA-256"
        timestamptz expires_at
        timestamptz created_at
    }
    workout_sets {
        bigint id PK
        bigint workout_exercise_id FK
        int set_no
        numeric weight_kg
        int reps
    }
    routines {
        bigint id PK
        bigint user_id FK
        varchar name "사용자별 유일"
        timestamptz created_at
        timestamptz updated_at
    }
    routine_exercises {
        bigint id PK
        bigint routine_id FK
        bigint exercise_id FK
        int order_no
    }
    routine_sets {
        bigint id PK
        bigint routine_exercise_id FK
        int set_no
        numeric weight_kg "NULL이면 무게 미지정"
        int reps
    }
```

## 설계 결정

- 무게는 `weight_kg` 단일 단위로 저장, lb는 표시 단계에서 변환
- 통계 쿼리는 기간 조건 필수, `workouts(user_id, performed_at)` 복합 인덱스 사용
- 기본 종목과 사용자 정의 종목을 `exercises.owner_id` NULL 여부로 구분
- 볼륨 = Σ(weight_kg × reps), 추정 1RM = weight × (1 + reps / 30) (Epley)
- 세션, 종목, 세트를 단일 요청, 단일 트랜잭션으로 저장
- 종목, 세트 순번 유니크 제약은 `DEFERRABLE INITIALLY DEFERRED`: 전체 교체 시 삭제 전 삽입 순서와 무관하게 커밋 시점에 검증
- Refresh 토큰은 원문 대신 SHA-256 해시 저장, 재발급 시 회전
- 루틴은 기록과 같은 3단 구조의 별도 테이블로 분리, 기록에서 루틴을 참조하지 않아 루틴 변경과 삭제가 기존 기록에 영향 없음
