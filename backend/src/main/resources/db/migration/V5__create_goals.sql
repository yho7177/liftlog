ALTER TABLE users
    ADD COLUMN weekly_workout_goal INTEGER CHECK (weekly_workout_goal > 0); -- NULL = 목표 없음

CREATE TABLE exercise_goals (
    id               BIGSERIAL PRIMARY KEY,
    user_id          BIGINT        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    exercise_id      BIGINT        NOT NULL REFERENCES exercises (id),
    target_weight_kg NUMERIC(6, 2) NOT NULL CHECK (target_weight_kg > 0),
    created_at       TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_at       TIMESTAMPTZ   NOT NULL DEFAULT now(),
    UNIQUE (user_id, exercise_id)
);
