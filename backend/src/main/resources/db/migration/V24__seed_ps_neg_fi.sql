-- Approved initial negative fill-in set for Present Simple.
INSERT INTO grammar_questions
    (id, exercise_id, topic_slug, question_type, prompt, correct_answer, accepted_answers, choices, difficulty, explanation)
VALUES
    ('ps-neg-fi-01', 'ps-neg-fi', 'present-simple', 'fill_in', 'I enjoy music. → I ___ enjoy music.', 'don''t', '["don''t","do not"]'::jsonb, NULL, 'easy', 'Use don''t with I, you, we, and they.'),
    ('ps-neg-fi-02', 'ps-neg-fi', 'present-simple', 'fill_in', 'Mina reads comics. → Mina ___ read comics.', 'doesn''t', '["doesn''t","does not"]'::jsonb, NULL, 'easy', 'Use doesn''t with he, she, or it.'),
    ('ps-neg-fi-03', 'ps-neg-fi', 'present-simple', 'fill_in', 'We cook dinner at home. → We ___ cook dinner at home.', 'don''t', '["don''t","do not"]'::jsonb, NULL, 'easy', 'Use don''t with we; keep the main verb unchanged.'),
    ('ps-neg-fi-04', 'ps-neg-fi', 'present-simple', 'fill_in', 'The boys watch films. → The boys ___ watch films.', 'don''t', '["don''t","do not"]'::jsonb, NULL, 'easy', 'Use don''t with plural subjects.'),
    ('ps-neg-fi-05', 'ps-neg-fi', 'present-simple', 'fill_in', 'He carries a blue bag. → He ___ carry a blue bag.', 'doesn''t', '["doesn''t","does not"]'::jsonb, NULL, 'medium', 'Use doesn''t with he; the main verb stays in base form.'),
    ('ps-neg-fi-06', 'ps-neg-fi', 'present-simple', 'fill_in', 'My parents travel in summer. → My parents ___ travel in summer.', 'don''t', '["don''t","do not"]'::jsonb, NULL, 'medium', 'Use don''t with plural subjects.'),
    ('ps-neg-fi-07', 'ps-neg-fi', 'present-simple', 'fill_in', 'Sara drinks milk every morning. → Sara ___ drink milk every morning.', 'doesn''t', '["doesn''t","does not"]'::jsonb, NULL, 'medium', 'Use doesn''t with Sara; the main verb uses its base form.'),
    ('ps-neg-fi-08', 'ps-neg-fi', 'present-simple', 'fill_in', 'You need extra paper. → You ___ need extra paper.', 'don''t', '["don''t","do not"]'::jsonb, NULL, 'medium', 'Use don''t with you.'),
    ('ps-neg-fi-09', 'ps-neg-fi', 'present-simple', 'fill_in', 'The cat sleeps outside. → The cat ___ sleep outside.', 'doesn''t', '["doesn''t","does not"]'::jsonb, NULL, 'medium', 'Use doesn''t with a singular subject; keep the verb in base form.'),
    ('ps-neg-fi-10', 'ps-neg-fi', 'present-simple', 'fill_in', 'Our teacher teaches science. → Our teacher ___ teach science.', 'doesn''t', '["doesn''t","does not"]'::jsonb, NULL, 'hard', 'Use doesn''t with a singular subject; use the base verb.'),
    ('ps-neg-fi-11', 'ps-neg-fi', 'present-simple', 'fill_in', 'She ___ (not / speak) French at school.', 'doesn''t speak', '["doesn''t speak","does not speak"]'::jsonb, NULL, 'easy', 'After doesn''t, use the main verb''s base form.'),
    ('ps-neg-fi-12', 'ps-neg-fi', 'present-simple', 'fill_in', 'They ___ (not / go) to bed late.', 'don''t go', '["don''t go","do not go"]'::jsonb, NULL, 'easy', 'Use don''t with they; keep go in its base form.'),
    ('ps-neg-fi-13', 'ps-neg-fi', 'present-simple', 'fill_in', 'My brother ___ (not / have) a bicycle.', 'doesn''t have', '["doesn''t have","does not have"]'::jsonb, NULL, 'easy', 'After doesn''t, use have, not has.'),
    ('ps-neg-fi-14', 'ps-neg-fi', 'present-simple', 'fill_in', 'We ___ (not / take) the bus on Fridays.', 'don''t take', '["don''t take","do not take"]'::jsonb, NULL, 'medium', 'Use don''t with we; take stays in its base form.'),
    ('ps-neg-fi-15', 'ps-neg-fi', 'present-simple', 'fill_in', 'I ___ (not / do) homework after dinner.', 'don''t do', '["don''t do","do not do"]'::jsonb, NULL, 'medium', 'Use don''t with I; do stays in its base form.'),
    ('ps-neg-fi-16', 'ps-neg-fi', 'present-simple', 'fill_in', 'The baby ___ (not / cry) at night.', 'doesn''t cry', '["doesn''t cry","does not cry"]'::jsonb, NULL, 'medium', 'After doesn''t, use cry, not cries.'),
    ('ps-neg-fi-17', 'ps-neg-fi', 'present-simple', 'fill_in', 'Adam ___ (not / wash) his car on Sundays.', 'doesn''t wash', '["doesn''t wash","does not wash"]'::jsonb, NULL, 'medium', 'After doesn''t, use wash, not washes.'),
    ('ps-neg-fi-18', 'ps-neg-fi', 'present-simple', 'fill_in', 'These shops ___ (not / open) before nine.', 'don''t open', '["don''t open","do not open"]'::jsonb, NULL, 'hard', 'Use don''t with plural subjects.'),
    ('ps-neg-fi-19', 'ps-neg-fi', 'present-simple', 'fill_in', 'The nurse ___ (not / fix) computers at work.', 'doesn''t fix', '["doesn''t fix","does not fix"]'::jsonb, NULL, 'hard', 'After doesn''t, use fix, not fixes.'),
    ('ps-neg-fi-20', 'ps-neg-fi', 'present-simple', 'fill_in', 'Our neighbors ___ (not / work) on Saturdays.', 'don''t work', '["don''t work","do not work"]'::jsonb, NULL, 'hard', 'Use don''t with plural subjects.');
