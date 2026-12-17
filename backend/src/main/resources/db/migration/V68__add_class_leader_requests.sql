CREATE TABLE class_leader_requests (
    id BIGSERIAL PRIMARY KEY,
    class_id BIGINT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    requester_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(16) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'DECLINED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    reviewed_at TIMESTAMPTZ
);

CREATE UNIQUE INDEX uk_class_leader_requests_pending
    ON class_leader_requests (class_id, requester_id)
    WHERE status = 'PENDING';

CREATE INDEX idx_class_leader_requests_pending_class
    ON class_leader_requests (class_id, created_at)
    WHERE status = 'PENDING';
