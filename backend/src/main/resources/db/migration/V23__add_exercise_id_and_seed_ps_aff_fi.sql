ALTER TABLE grammar_questions
    ADD COLUMN exercise_id VARCHAR(80);

-- Keep existing question-bank rows grouped as legacy content.
UPDATE grammar_questions
SET exercise_id = 'legacy-tense'
WHERE exercise_id IS NULL;

CREATE INDEX idx_grammar_questions_exercise_active
    ON grammar_questions(exercise_id, active);

-- Approved initial affirmative fill-in set for Present Simple.
INSERT INTO grammar_questions
    (id, exercise_id, topic_slug, question_type, prompt, correct_answer, accepted_answers, choices, difficulty, explanation)
VALUES
    ('ps-aff-fi-01', 'ps-aff-fi', 'present-simple', 'fill_in', 'She ___ (go) to school by bus.', 'goes', '["goes"]'::jsonb, NULL, 'easy', 'Add -es to verbs ending in -o with he, she, or it.'),
    ('ps-aff-fi-02', 'ps-aff-fi', 'present-simple', 'fill_in', 'They ___ (play) football after school.', 'play', '["play"]'::jsonb, NULL, 'easy', 'Use the base verb with I, you, we, and they.'),
    ('ps-aff-fi-03', 'ps-aff-fi', 'present-simple', 'fill_in', 'My father ___ (watch) TV every evening.', 'watches', '["watches"]'::jsonb, NULL, 'easy', 'Add -es to verbs ending in -ch with he, she, or it.'),
    ('ps-aff-fi-04', 'ps-aff-fi', 'present-simple', 'fill_in', 'We ___ (study) English at school.', 'study', '["study"]'::jsonb, NULL, 'easy', 'Use the base verb with we.'),
    ('ps-aff-fi-05', 'ps-aff-fi', 'present-simple', 'fill_in', 'Lina ___ (wash) her hands before lunch.', 'washes', '["washes"]'::jsonb, NULL, 'easy', 'Add -es to verbs ending in -sh with she.'),
    ('ps-aff-fi-06', 'ps-aff-fi', 'present-simple', 'fill_in', 'I ___ (read) books every weekend.', 'read', '["read"]'::jsonb, NULL, 'easy', 'Use the base verb with I.'),
    ('ps-aff-fi-07', 'ps-aff-fi', 'present-simple', 'fill_in', 'The little boy ___ (carry) his schoolbag every day.', 'carries', '["carries"]'::jsonb, NULL, 'medium', 'Change consonant + y to -ies with he, she, or it.'),
    ('ps-aff-fi-08', 'ps-aff-fi', 'present-simple', 'fill_in', 'My friends ___ (visit) their grandparents on Sundays.', 'visit', '["visit"]'::jsonb, NULL, 'medium', 'Use the base verb with plural subjects.'),
    ('ps-aff-fi-09', 'ps-aff-fi', 'present-simple', 'fill_in', 'Adam ___ (fix) his bicycle after school.', 'fixes', '["fixes"]'::jsonb, NULL, 'medium', 'Add -es to verbs ending in -x with he.'),
    ('ps-aff-fi-10', 'ps-aff-fi', 'present-simple', 'fill_in', 'You ___ (finish) your homework before dinner.', 'finish', '["finish"]'::jsonb, NULL, 'medium', 'Use the base verb with you.'),
    ('ps-aff-fi-11', 'ps-aff-fi', 'present-simple', 'fill_in', 'Sara ___ (study) English for one hour daily.', 'studies', '["studies"]'::jsonb, NULL, 'medium', 'Change consonant + y to -ies with she.'),
    ('ps-aff-fi-12', 'ps-aff-fi', 'present-simple', 'fill_in', 'My mother ___ (teach) English at a local school.', 'teaches', '["teaches"]'::jsonb, NULL, 'medium', 'Add -es to verbs ending in -ch with she.'),
    ('ps-aff-fi-13', 'ps-aff-fi', 'present-simple', 'fill_in', 'The baby ___ (cry) when he feels hungry.', 'cries', '["cries"]'::jsonb, NULL, 'medium', 'Change consonant + y to -ies with he.'),
    ('ps-aff-fi-14', 'ps-aff-fi', 'present-simple', 'fill_in', 'Our teacher ___ (explain) difficult lessons clearly.', 'explains', '["explains"]'::jsonb, NULL, 'medium', 'Add -s to most verbs with he, she, or it.'),
    ('ps-aff-fi-15', 'ps-aff-fi', 'present-simple', 'fill_in', 'The shopkeeper ___ (sell) fresh fruit every morning.', 'sells', '["sells"]'::jsonb, NULL, 'medium', 'Add -s to most verbs with he, she, or it.'),
    ('ps-aff-fi-16', 'ps-aff-fi', 'present-simple', 'fill_in', 'The girl ___ (play) the piano after dinner.', 'plays', '["plays"]'::jsonb, NULL, 'medium', 'Keep vowel + y and add -s with she.'),
    ('ps-aff-fi-17', 'ps-aff-fi', 'present-simple', 'fill_in', 'My brother and sister ___ (go) to the gym together.', 'go', '["go"]'::jsonb, NULL, 'hard', 'Use the base verb with compound plural subjects.'),
    ('ps-aff-fi-18', 'ps-aff-fi', 'present-simple', 'fill_in', 'Each student ___ (carry) a notebook to class.', 'carries', '["carries"]'::jsonb, NULL, 'hard', 'Each takes a singular verb; change consonant + y to -ies.'),
    ('ps-aff-fi-19', 'ps-aff-fi', 'present-simple', 'fill_in', 'The woman who lives next door ___ (watch) our house.', 'watches', '["watches"]'::jsonb, NULL, 'hard', 'The subject woman is singular, so add -es to watch.'),
    ('ps-aff-fi-20', 'ps-aff-fi', 'present-simple', 'fill_in', 'One of my classmates ___ (study) French every evening.', 'studies', '["studies"]'::jsonb, NULL, 'hard', 'One is singular; change consonant + y to -ies.');
