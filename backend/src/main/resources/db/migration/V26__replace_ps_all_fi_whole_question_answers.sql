-- Replace the initial ps-all-fi set with single-blank, whole-question answers.
DELETE FROM grammar_questions WHERE exercise_id = 'ps-all-fi';

INSERT INTO grammar_questions
    (id, exercise_id, topic_slug, question_type, prompt, correct_answer, accepted_answers, choices, difficulty, explanation)
VALUES
    ('ps-all-fi-01', 'ps-all-fi', 'present-simple', 'fill_in', 'Maya ___ (walk) to school every day.', 'walks', '["walks"]'::jsonb, NULL, 'easy', 'Add -s to most verbs with a singular subject.'),
    ('ps-all-fi-02', 'ps-all-fi', 'present-simple', 'fill_in', 'I ___ (not / drink) coffee at night.', 'don''t drink', '["don''t drink","do not drink"]'::jsonb, NULL, 'easy', 'Use don''t with I; keep the main verb in base form.'),
    ('ps-all-fi-03', 'ps-all-fi', 'present-simple', 'fill_in', '___ (Ali / play) tennis after school?', 'Does Ali play', '["Does Ali play","does Ali play"]'::jsonb, NULL, 'easy', 'Use does with Ali, then the verb''s base form.'),
    ('ps-all-fi-04', 'ps-all-fi', 'present-simple', 'fill_in', '___ (your parents / live) near here?', 'Do your parents live', '["Do your parents live","do your parents live"]'::jsonb, NULL, 'easy', 'Use do with plural subjects, followed by the base verb.'),
    ('ps-all-fi-05', 'ps-all-fi', 'present-simple', 'fill_in', 'Where ___ (they / meet) after class?', 'do they meet', '["do they meet","Do they meet"]'::jsonb, NULL, 'medium', 'Use do with they before the subject and base verb.'),
    ('ps-all-fi-06', 'ps-all-fi', 'present-simple', 'fill_in', 'What ___ (he / do) at weekends?', 'does he do', '["does he do","Does he do"]'::jsonb, NULL, 'medium', 'Use does with he, then the base verb do.'),
    ('ps-all-fi-07', 'ps-all-fi', 'present-simple', 'fill_in', 'The bus ___ (leave) at six every morning.', 'leaves', '["leaves"]'::jsonb, NULL, 'medium', 'Add -s to the verb for a singular subject.'),
    ('ps-all-fi-08', 'ps-all-fi', 'present-simple', 'fill_in', 'Why ___ (Sara / study) English at home?', 'does Sara study', '["does Sara study","Does Sara study"]'::jsonb, NULL, 'medium', 'Use does with Sara, followed by the base verb.'),
    ('ps-all-fi-09', 'ps-all-fi', 'present-simple', 'fill_in', 'How often ___ (you / visit) your aunt?', 'do you visit', '["do you visit","Do you visit"]'::jsonb, NULL, 'medium', 'Use do with you before the subject and base verb.'),
    ('ps-all-fi-10', 'ps-all-fi', 'present-simple', 'fill_in', 'The shop ___ (open) at eight every day.', 'opens', '["opens"]'::jsonb, NULL, 'easy', 'Add -s to the verb for a singular subject.'),
    ('ps-all-fi-11', 'ps-all-fi', 'present-simple', 'fill_in', 'We ___ (not / watch) movies on weekdays.', 'don''t watch', '["don''t watch","do not watch"]'::jsonb, NULL, 'easy', 'Use don''t with we; keep the verb in base form.'),
    ('ps-all-fi-12', 'ps-all-fi', 'present-simple', 'fill_in', 'My brother ___ (fix) bikes after class.', 'fixes', '["fixes"]'::jsonb, NULL, 'medium', 'Add -es to verbs ending in -x with he.'),
    ('ps-all-fi-13', 'ps-all-fi', 'present-simple', 'fill_in', 'Laila ___ (not / eat) meat.', 'doesn''t eat', '["doesn''t eat","does not eat"]'::jsonb, NULL, 'easy', 'Use doesn''t with Laila; keep eat in base form.'),
    ('ps-all-fi-14', 'ps-all-fi', 'present-simple', 'fill_in', '___ (your teacher / teach) science at school?', 'Does your teacher teach', '["Does your teacher teach","does your teacher teach"]'::jsonb, NULL, 'medium', 'Use does with a singular subject and the base verb.'),
    ('ps-all-fi-15', 'ps-all-fi', 'present-simple', 'fill_in', 'The children ___ (not / carry) phones to class.', 'don''t carry', '["don''t carry","do not carry"]'::jsonb, NULL, 'medium', 'Use don''t with plural subjects.'),
    ('ps-all-fi-16', 'ps-all-fi', 'present-simple', 'fill_in', 'Sam ___ (wash) dishes after dinner.', 'washes', '["washes"]'::jsonb, NULL, 'medium', 'Add -es to verbs ending in -sh with he.'),
    ('ps-all-fi-17', 'ps-all-fi', 'present-simple', 'fill_in', 'You ___ (not / need) a ticket today.', 'don''t need', '["don''t need","do not need"]'::jsonb, NULL, 'easy', 'Use don''t with you.'),
    ('ps-all-fi-18', 'ps-all-fi', 'present-simple', 'fill_in', 'The cat ___ (sleep) beside the window.', 'sleeps', '["sleeps"]'::jsonb, NULL, 'easy', 'Add -s to most verbs with a singular subject.'),
    ('ps-all-fi-19', 'ps-all-fi', 'present-simple', 'fill_in', 'How often ___ (your cousins / go) swimming in winter?', 'do your cousins go', '["do your cousins go","Do your cousins go"]'::jsonb, NULL, 'medium', 'Use do with plural subjects before the base verb.'),
    ('ps-all-fi-20', 'ps-all-fi', 'present-simple', 'fill_in', 'We ___ (read) together every Friday.', 'read', '["read"]'::jsonb, NULL, 'easy', 'Use the base verb with we.');
