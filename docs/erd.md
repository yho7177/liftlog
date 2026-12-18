# ERD

운동 세션(workouts) → 종목(workout_exercises) → 세트(workout_sets) 3단 구조.
스키마 정의: [`V1__init_schema.sql`](../backend/src/main/resources/db/migration/V1__init_schema.sql)

```mermaid
erDiagram
    users ||--o{ exercises : "만든 사용자 종목"
    users ||--o{ workouts : "기록"
    workouts ||--|{ workout_exercises : "포함"
    exercises ||--o{ workout_exercises : "사용됨"
    workout_exercises ||--|{ workout_sets : "세트"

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
    workout_sets {
        bigint id PK
        bigint workout_exercise_id FK
        int set_no
        numeric weight_kg
        int reps
    }
```

## 설계 결정

- 무게는 `weight_kg` 단일 단위로 저장, lb는 표시 단계에서 변환
- 통계 쿼리는 기간 조건 필수, `workouts(user_id, performed_at)` 복합 인덱스 사용
- 기본 종목과 사용자 정의 종목을 `exercises.owner_id` NULL 여부로 구분
- 볼륨 = Σ(weight_kg × reps), 추정 1RM = weight × (1 + reps / 30) (Epley)
- 세션, 종목, 세트를 단일 요청, 단일 트랜잭션으로 저장
