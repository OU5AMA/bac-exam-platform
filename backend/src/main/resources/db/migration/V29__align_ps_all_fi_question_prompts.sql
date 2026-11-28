-- Move the complete question response into one leading blank for question items.
UPDATE grammar_questions
SET prompt = '___ (Ali / play) tennis after school?',
    correct_answer = 'Does Ali play',
    accepted_answers = '["Does Ali play", "does ali play"]'::jsonb
WHERE id = 'ps-all-fi-03' AND exercise_id = 'ps-all-fi';

UPDATE grammar_questions
SET prompt = '___ (your parents / live) near here?',
    correct_answer = 'Do your parents live',
    accepted_answers = '["Do your parents live", "do your parents live"]'::jsonb
WHERE id = 'ps-all-fi-04' AND exercise_id = 'ps-all-fi';

UPDATE grammar_questions
SET prompt = '___ (where / they / meet) after class?',
    correct_answer = 'do they meet',
    accepted_answers = '["do they meet", "Do they meet"]'::jsonb
WHERE id = 'ps-all-fi-05' AND exercise_id = 'ps-all-fi';

UPDATE grammar_questions
SET prompt = '___ (what / he / do) at weekends?',
    correct_answer = 'does he do',
    accepted_answers = '["does he do", "Does he do"]'::jsonb
WHERE id = 'ps-all-fi-06' AND exercise_id = 'ps-all-fi';

UPDATE grammar_questions
SET prompt = '___ (why / Sara / study) English at home?',
    correct_answer = 'does Sara study',
    accepted_answers = '["does Sara study", "does sara study"]'::jsonb
WHERE id = 'ps-all-fi-08' AND exercise_id = 'ps-all-fi';

UPDATE grammar_questions
SET prompt = '___ (how often / you / visit) your aunt?',
    correct_answer = 'do you visit',
    accepted_answers = '["do you visit", "Do you visit"]'::jsonb
WHERE id = 'ps-all-fi-09' AND exercise_id = 'ps-all-fi';

UPDATE grammar_questions
SET prompt = '___ (your teacher / teach) science at school?',
    correct_answer = 'Does your teacher teach',
    accepted_answers = '["Does your teacher teach", "does your teacher teach"]'::jsonb
WHERE id = 'ps-all-fi-14' AND exercise_id = 'ps-all-fi';

UPDATE grammar_questions
SET prompt = '___ (how often / your cousins / go) swimming in winter?',
    correct_answer = 'do your cousins go',
    accepted_answers = '["do your cousins go", "Do your cousins go"]'::jsonb
WHERE id = 'ps-all-fi-19' AND exercise_id = 'ps-all-fi';
