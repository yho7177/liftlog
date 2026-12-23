CREATE TABLE routines (
    id         BIGSERIAL PRIMARY KEY,
    user_id    BIGINT      NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    name       VARCHAR(50) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, name)
);

CREATE TABLE routine_exercises (
    id          BIGSERIAL PRIMARY KEY,
    routine_id  BIGINT  NOT NULL REFERENCES routines (id) ON DELETE CASCADE,
    exercise_id BIGINT  NOT NULL REFERENCES exercises (id),
    order_no    INTEGER NOT NULL,
    UNIQUE (routine_id, order_no) DEFERRABLE INITIALLY DEFERRED
);

CREATE TABLE routine_sets (
    id                  BIGSERIAL PRIMARY KEY,
    routine_exercise_id BIGINT  NOT NULL REFERENCES routine_exercises (id) ON DELETE CASCADE,
    set_no              INTEGER NOT NULL,
    weight_kg           NUMERIC(6, 2) CHECK (weight_kg >= 0), -- NULL = 무게 미지정, 기록 시 입력
    reps                INTEGER NOT NULL CHECK (reps > 0),
    UNIQUE (routine_exercise_id, set_no) DEFERRABLE INITIALLY DEFERRED
);
