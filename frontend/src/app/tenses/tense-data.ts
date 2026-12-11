export type TenseTime = 'Present' | 'Past' | 'Future';
export type TenseAspect = 'Simple' | 'Continuous' | 'Perfect' | 'Perfect Continuous';

export interface TenseDefinition {
  title: string;
  slug: string;
  time: TenseTime;
  aspect: TenseAspect;
  prompt: string;
  answer: string;
  choices: string[];
}

export const TENSES: TenseDefinition[] = [
  { title: 'Present Simple', slug: 'present-simple', time: 'Present', aspect: 'Simple', prompt: 'Maya ___ to school by bus every day.', answer: 'goes', choices: ['goes', 'is going', 'has gone'] },
  { title: 'Present Continuous', slug: 'present-continuous', time: 'Present', aspect: 'Continuous', prompt: 'Listen! The baby ___ in the next room.', answer: 'is crying', choices: ['cries', 'is crying', 'has cried'] },
  { title: 'Present Perfect', slug: 'present-perfect', time: 'Present', aspect: 'Perfect', prompt: 'We ___ our homework, so we can go out now.', answer: 'have finished', choices: ['finished', 'are finishing', 'have finished'] },
  { title: 'Present Perfect Continuous', slug: 'present-perfect-continuous', time: 'Present', aspect: 'Perfect Continuous', prompt: 'She ___ English for three years.', answer: 'has been studying', choices: ['studies', 'has studied', 'has been studying'] },
  { title: 'Past Simple', slug: 'past-simple', time: 'Past', aspect: 'Simple', prompt: 'They ___ the museum last Saturday.', answer: 'visited', choices: ['visit', 'were visiting', 'visited'] },
  { title: 'Past Continuous', slug: 'past-continuous', time: 'Past', aspect: 'Continuous', prompt: 'At eight last night, I ___ for my exam.', answer: 'was studying', choices: ['studied', 'was studying', 'have studied'] },
  { title: 'Past Perfect', slug: 'past-perfect', time: 'Past', aspect: 'Perfect', prompt: 'The film ___ before we arrived at the cinema.', answer: 'had started', choices: ['started', 'was starting', 'had started'] },
  { title: 'Past Perfect Continuous', slug: 'past-perfect-continuous', time: 'Past', aspect: 'Perfect Continuous', prompt: 'He was tired because he ___ all morning.', answer: 'had been working', choices: ['worked', 'had worked', 'had been working'] },
  { title: 'Future Simple', slug: 'future-simple', time: 'Future', aspect: 'Simple', prompt: 'I think it ___ tomorrow.', answer: 'will rain', choices: ['rains', 'will rain', 'will be raining'] },
  { title: 'Be Going To', slug: 'be-going-to', time: 'Future', aspect: 'Simple', prompt: 'Look at those clouds — it ___ soon.', answer: 'is going to rain', choices: ['will rain', 'is going to rain', 'rains'] },
  { title: 'Future Continuous', slug: 'future-continuous', time: 'Future', aspect: 'Continuous', prompt: 'This time tomorrow, we ___ to Rabat.', answer: 'will be travelling', choices: ['travel', 'will travel', 'will be travelling'] },
  { title: 'Future Perfect', slug: 'future-perfect', time: 'Future', aspect: 'Perfect', prompt: 'By Friday, they ___ the project.', answer: 'will have completed', choices: ['complete', 'will complete', 'will have completed'] },
  { title: 'Future Perfect Continuous', slug: 'future-perfect-continuous', time: 'Future', aspect: 'Perfect Continuous', prompt: 'By June, I ___ here for five years.', answer: 'will have been working', choices: ['will work', 'will have worked', 'will have been working'] },
];

export const TENSE_TIMES: TenseTime[] = ['Present', 'Past', 'Future'];
