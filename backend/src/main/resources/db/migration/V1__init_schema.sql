-- Liftlog initial schema (see docs/erd.md)

CREATE TABLE users (
    id            BIGSERIAL PRIMARY KEY,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    nickname      VARCHAR(50)  NOT NULL,
    unit          VARCHAR(2)   NOT NULL DEFAULT 'KG' CHECK (unit IN ('KG', 'LB')),
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE exercises (
    id         BIGSERIAL PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    body_part  VARCHAR(20)  NOT NULL
        CHECK (body_part IN ('CHEST', 'BACK', 'SHOULDERS', 'LEGS', 'ARMS', 'CORE', 'CARDIO', 'FULL_BODY')),
    owner_id   BIGINT REFERENCES users (id) ON DELETE CASCADE, -- NULL = built-in exercise
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_exercises_owner ON exercises (owner_id);

CREATE TABLE workouts (
    id           BIGSERIAL PRIMARY KEY,
    user_id      BIGINT      NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    performed_at DATE        NOT NULL,
    memo         VARCHAR(500),
    duration_min INTEGER CHECK (duration_min >= 0),
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_workouts_user_performed ON workouts (user_id, performed_at DESC);

CREATE TABLE workout_exercises (
    id          BIGSERIAL PRIMARY KEY,
    workout_id  BIGINT  NOT NULL REFERENCES workouts (id) ON DELETE CASCADE,
    exercise_id BIGINT  NOT NULL REFERENCES exercises (id),
    order_no    INTEGER NOT NULL,
    UNIQUE (workout_id, order_no) DEFERRABLE INITIALLY DEFERRED
);

CREATE TABLE workout_sets (
    id                  BIGSERIAL PRIMARY KEY,
    workout_exercise_id BIGINT        NOT NULL REFERENCES workout_exercises (id) ON DELETE CASCADE,
    set_no              INTEGER       NOT NULL,
    weight_kg           NUMERIC(6, 2) NOT NULL CHECK (weight_kg >= 0),
    reps                INTEGER       NOT NULL CHECK (reps > 0),
    UNIQUE (workout_exercise_id, set_no) DEFERRABLE INITIALLY DEFERRED
);
