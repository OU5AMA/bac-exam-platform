-- Add the requested youth and character words for Unit 1 vocabulary practice.
INSERT INTO vocabulary_words
    (unit_number, cluster, word, part_of_speech, definition, example_sentence, collocation, noun_form, adjective_form, darija_gloss)
VALUES
    (1, 'Mind & Creativity', 'GIFTED', 'adjective', 'Having a natural ability to do something especially well.', 'The gifted student designed a simple app to help her classmates.', 'a gifted student', NULL, NULL, 'موهوب'),
    (1, 'Character & Growth', 'SELF-CONFIDENCE', 'noun', 'Belief in your own abilities and judgment.', 'Practising her speech helped her develop self-confidence.', 'build self-confidence', 'SELF-CONFIDENCE', 'SELF-CONFIDENT', 'الثقة بالنفس'),
    (1, 'Character & Growth', 'SELF-CONFIDENT', 'adjective', 'Feeling sure of your own abilities.', 'He felt self-confident when he presented his project to the class.', 'feel self-confident', 'SELF-CONFIDENCE', 'SELF-CONFIDENT', 'واثق من نفسه'),
    (1, 'Mind & Creativity', 'SKILFUL', 'adjective', 'Having the ability to do something well through practice; also spelled skillful in American English.', 'The skilful volunteers repaired the old computers for the school.', 'a skilful worker', 'SKILL', 'SKILFUL', 'ماهر'),
    (1, 'Character & Growth', 'EMPATHY', 'noun', 'The ability to understand and share another person’s feelings.', 'Empathy helped the students understand why their new classmate felt nervous.', 'show empathy', NULL, NULL, 'تعاطف'),
    (1, 'Character & Growth', 'OPEN-MINDED', 'adjective', 'Willing to consider ideas and opinions different from your own.', 'An open-minded teacher listens to every student’s suggestion.', 'an open-minded person', 'OPEN-MINDEDNESS', 'OPEN-MINDED', 'منفتح الذهن'),
    (1, 'Character & Growth', 'OPEN-MINDEDNESS', 'noun', 'Willingness to consider different ideas and opinions.', 'Open-mindedness helps a team find solutions everyone can accept.', 'show open-mindedness', 'OPEN-MINDEDNESS', 'OPEN-MINDED', 'انفتاح الذهن'),
    (1, 'Energy & Initiative', 'PERSEVERE', 'verb', 'To continue trying despite difficulty or delay.', 'If you persevere with your studies, you can reach your goals.', 'persevere through difficulty', NULL, NULL, 'يثابر'),
    (1, 'Character & Growth', 'TOLERATE', 'verb', 'To accept or allow something different or difficult without complaining.', 'We should tolerate different opinions during a class discussion.', 'tolerate differences', NULL, NULL, 'يتسامح مع'),
    (1, 'Character & Growth', 'TOLERANT', 'adjective', 'Accepting opinions, beliefs, or behavior that differ from your own.', 'A tolerant community makes people from different backgrounds feel welcome.', 'be tolerant of', 'TOLERANCE', 'TOLERANT', 'متسامح'),
    (1, 'Character & Growth', 'PESSIMISM', 'noun', 'The tendency to expect that bad things will happen.', 'Despite the setback, the team replaced pessimism with a practical plan.', 'overcome pessimism', 'PESSIMISM', 'PESSIMISTIC', 'تشاؤم'),
    (1, 'Character & Growth', 'PESSIMISTIC', 'adjective', 'Expecting that bad things will happen or that a situation will fail.', 'Rather than feeling pessimistic, Salma looked for another way to solve the problem.', 'feel pessimistic about', 'PESSIMISM', 'PESSIMISTIC', 'متشائم')
ON CONFLICT (unit_number, word) DO NOTHING;
