ALTER TABLE user_progress
    ADD COLUMN activity_id VARCHAR(160);

CREATE INDEX idx_user_progress_user_unit_skill_activity
    ON user_progress(user_id, unit_number, skill, activity_id);
