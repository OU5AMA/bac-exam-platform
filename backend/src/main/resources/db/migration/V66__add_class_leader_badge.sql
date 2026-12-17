ALTER TABLE class_members
    ADD COLUMN is_leader BOOLEAN NOT NULL DEFAULT FALSE;

UPDATE class_members cm
SET is_leader = TRUE
FROM classes c
WHERE c.id = cm.class_id
  AND c.owner_id = cm.user_id;

CREATE UNIQUE INDEX uk_class_members_one_leader_per_class
    ON class_members (class_id)
    WHERE is_leader = TRUE;
