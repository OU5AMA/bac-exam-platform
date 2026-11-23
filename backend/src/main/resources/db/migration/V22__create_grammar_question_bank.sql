CREATE TABLE grammar_questions (
    id               VARCHAR(80) PRIMARY KEY,
    topic_slug       VARCHAR(80) NOT NULL,
    question_type    VARCHAR(24) NOT NULL
        CHECK (question_type IN ('fill_in', 'multiple_choice')),
    prompt           TEXT NOT NULL,
    correct_answer   TEXT NOT NULL,
    accepted_answers JSONB NOT NULL DEFAULT '[]'::jsonb
        CHECK (jsonb_typeof(accepted_answers) = 'array'),
    choices          JSONB,
    difficulty       VARCHAR(16),
    explanation      TEXT NOT NULL DEFAULT '',
    metadata         JSONB NOT NULL DEFAULT '{}'::jsonb
        CHECK (jsonb_typeof(metadata) = 'object'),
    active           BOOLEAN NOT NULL DEFAULT TRUE,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (
        (question_type = 'fill_in' AND choices IS NULL)
        OR
        (question_type = 'multiple_choice'
            AND jsonb_typeof(choices) = 'array'
            AND jsonb_array_length(choices) >= 2)
    )
);

CREATE INDEX idx_grammar_questions_topic_active
    ON grammar_questions(topic_slug, active, difficulty);

-- Initial tenses content: Present Simple quick-check and core-use coverage.
INSERT INTO grammar_questions
    (id, topic_slug, question_type, prompt, correct_answer, accepted_answers, choices, difficulty, explanation, metadata)
VALUES
    ('ps-quick-1', 'present-simple', 'fill_in',
     'She ___ (go) to work by bus.',
     'goes', '["goes"]'::jsonb, NULL, 'Easy',
     'With she, add -s to the verb.',
     '{"source":"quick-check","use":"habit"}'::jsonb),
    ('ps-quick-2', 'present-simple', 'fill_in',
     'They ___ (not / watch) TV in the morning.',
     'don''t watch', $$["don't watch", "do not watch"]$$::jsonb, NULL, 'Easy',
     'Use do not with they; the main verb stays in its base form.',
     '{"source":"quick-check","use":"habit"}'::jsonb),
    ('ps-quick-3', 'present-simple', 'fill_in',
     '___ he ___ (speak) French?',
     'Does he speak', '["Does he speak"]'::jsonb, NULL, 'Easy',
     'Use does before he and keep the main verb in its base form.',
     '{"source":"quick-check","use":"question"}'::jsonb),
    ('ps-quick-4', 'present-simple', 'fill_in',
     'Water ___ (boil) at 100°C.',
     'boils', '["boils"]'::jsonb, NULL, 'Easy',
     'Use the Present Simple for facts and general truths.',
     '{"source":"quick-check","use":"fact"}'::jsonb),
    ('ps-use-schedule', 'present-simple', 'fill_in',
     'The train ___ at 6.',
     'leaves', '["leaves"]'::jsonb, NULL, 'Easy',
     'Use the Present Simple for fixed schedules and timetables.',
     '{"source":"core-use","use":"schedule"}'::jsonb);
