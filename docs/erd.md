# ERD

운동 세션(workouts) → 종목(workout_exercises) → 세트(workout_sets)의 3단 구조가 핵심입니다.
실제 스키마는 `backend/src/main/resources/db/migration/V1__init_schema.sql`에 있습니다.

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

## 설계 메모

- 무게는 항상 `weight_kg`로 저장하고, lb 사용자는 화면에서만 변환합니다.
- 통계 API는 `workouts(user_id, performed_at)` 인덱스를 타도록 기간 조건을 항상 붙입니다.
- 볼륨 = Σ(weight_kg × reps). 추정 1RM = weight × (1 + reps / 30) (Epley).
- 운동 기록 저장은 세션 + 종목 + 세트를 한 요청으로 받아 한 트랜잭션에서 처리합니다.
