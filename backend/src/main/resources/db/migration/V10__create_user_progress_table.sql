CREATE TABLE user_progress (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    unit_number INT NOT NULL,
    skill VARCHAR(50) NOT NULL,
    score INT NOT NULL,
    max_score INT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_user_progress_unit_number CHECK (unit_number BETWEEN 1 AND 10),
    CONSTRAINT chk_user_progress_score CHECK (score >= 0 AND max_score > 0 AND score <= max_score)
);

CREATE INDEX idx_user_progress_user_id ON user_progress (user_id);
