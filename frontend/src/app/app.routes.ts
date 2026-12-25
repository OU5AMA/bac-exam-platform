import { Routes } from '@angular/router';

import { authGuard } from './auth/auth.guard';
import { adminGuard } from './auth/admin.guard';
import { ShellComponent } from './shell/shell.component';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: '9issemi · My class. Learn. Grow. Shine.',
    loadComponent: () => import('./home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'sign-in',
    title: 'Sign in · 9issemi',
    loadComponent: () => import('./auth/sign-in.component').then((m) => m.SignInComponent),
  },
  {
    path: 'sign-up',
    title: 'Create your account · 9issemi',
    loadComponent: () => import('./auth/sign-up.component').then((m) => m.SignUpComponent),
  },
  {
    path: '2-bac',
    loadComponent: () => import('./pages/2bac/grade-hub.component').then((m) => m.GradeHubComponent),
    title: '2 Baccalaureate · 9issemi',
  },
  {
    path: '2-bac/unit/:unitId/vocabulary',
    loadComponent: () => import('./pages/2bac/unit-1/vocabulary-lesson.component').then((m) => m.VocabularyLessonComponent),
    title: 'Vocabulary · Unit 1 · 9issemi',
  },
  {
    path: '2-bac/unit/:unitId/vocabulary/exercises/matching',
    loadComponent: () => import('./pages/2bac/vocabulary-matching.component').then((m) => m.VocabularyMatchingComponent),
    title: 'Vocabulary Matching · 9issemi',
  },
  {
    path: '2-bac/unit/:unitId/vocabulary/exercises',
    loadComponent: () => import('./pages/2bac/vocabulary-exercises.component').then((m) => m.VocabularyExercisesComponent),
    title: 'Vocabulary Exercises · 9issemi',
  },
  {
    path: '2-bac/unit/1/grammar',
    loadComponent: () => import('./pages/2bac/unit-1/grammar-lesson.component').then((m) => m.GrammarLessonComponent),
    title: 'Grammar · Unit 1 · 9issemi',
  },
  {
    path: '2-bac/unit/1/grammar/exercises',
    loadComponent: () => import('./pages/2bac/unit-1/grammar-exercises.component').then((m) => m.GrammarExercisesComponent),
    title: 'Grammar Exercises · 9issemi',
  },
  {
    path: '2-bac/unit/2/grammar',
    loadComponent: () => import('./pages/2bac/unit-2/grammar-lesson.component').then((m) => m.Unit2GrammarLessonComponent),
    title: 'Grammar · Unit 2 · 9issemi',
  },
  {
    path: '2-bac/unit/2/grammar/exercises/:exerciseId',
    loadComponent: () => import('./pages/2bac/unit-2/grammar-exercise.component').then((m) => m.GrammarExerciseComponent),
    title: 'Grammar Exercise · Unit 2 · 9issemi',
  },
  {
    path: '2-bac/unit/2/grammar/exercises',
    loadComponent: () => import('./pages/2bac/unit-2/grammar-exercise-list.component').then((m) => m.GrammarExerciseListComponent),
    title: 'Grammar Exercises · Unit 2 · 9issemi',
  },
  {
    path: '2-bac/unit/5/grammar',
    loadComponent: () => import('./pages/2bac/unit-5/grammar-lesson.component').then((m) => m.Unit5GrammarLessonComponent),
    title: 'Grammar · Unit 5 · Passive Voice · 9issemi',
  },
  {
    path: '2-bac/unit/5/grammar/exercises/fill-in-the-blank',
    data: { exerciseMode: 'fill' },
    loadComponent: () => import('./pages/2bac/unit-5/grammar-exercises.component').then((m) => m.Unit5GrammarExercisesComponent),
    title: 'Fill in the Blank · Unit 5 Grammar · 9issemi',
  },
  {
    path: '2-bac/unit/5/grammar/exercises/choose-the-right-answer',
    data: { exerciseMode: 'multiple-choice' },
    loadComponent: () => import('./pages/2bac/unit-5/grammar-exercises.component').then((m) => m.Unit5GrammarExercisesComponent),
    title: 'Choose the Right Answer · Unit 5 Grammar · 9issemi',
  },
  {
    path: '2-bac/unit/5/grammar/exercises/transformations/simple',
    data: { transformationLevel: 'simple' },
    loadComponent: () => import('./pages/2bac/unit-5/grammar-transformations.component').then((m) => m.Unit5GrammarTransformationsComponent),
    title: 'Simple Passive Transformations · Unit 5 · 9issemi',
  },
  {
    path: '2-bac/unit/5/grammar/exercises/transformations/advanced',
    data: { transformationLevel: 'advanced' },
    loadComponent: () => import('./pages/2bac/unit-5/grammar-transformations.component').then((m) => m.Unit5GrammarTransformationsComponent),
    title: 'Advanced Passive Transformations · Unit 5 · 9issemi',
  },
  {
    path: '2-bac/unit/5/grammar/exercises/transformations',
    redirectTo: '/2-bac/unit/5/grammar/exercises',
  },
  {
    path: '2-bac/unit/5/grammar/exercises',
    loadComponent: () => import('./pages/2bac/unit-5/grammar-exercise-list.component').then((m) => m.Unit5GrammarExerciseListComponent),
    title: 'Grammar Exercises · Unit 5 · 9issemi',
  },
  {
    path: '2-bac/unit/6/grammar/exercises/:exerciseId',
    loadComponent: () => import('./pages/2bac/unit-6/phrasal-verb-activity.component').then((m) => m.Unit6PhrasalVerbActivityComponent),
    title: 'Phrasal Verb Activity · Unit 6 · 9issemi',
  },
  {
    path: '2-bac/unit/6/grammar/exercises',
    loadComponent: () => import('./pages/2bac/unit-6/phrasal-verbs-exercises.component').then((m) => m.Unit6PhrasalVerbsExercisesComponent),
    title: 'Phrasal Verbs Practice · Unit 6 · 9issemi',
  },
  {
    path: '2-bac/unit/:unitId/grammar',
    data: { grammarPage: 'lesson' },
    loadComponent: () => import('./pages/2bac/perfect-grammar.component').then((m) => m.PerfectGrammarLessonComponent),
    title: 'Perfect Tenses · 9issemi',
  },
  {
    path: '2-bac/unit/:unitId/grammar/exercises',
    data: { grammarPage: 'exercises' },
    loadComponent: () => import('./pages/2bac/perfect-grammar.component').then((m) => m.PerfectGrammarExercisesComponent),
    title: 'Perfect Tense Practice · 9issemi',
  },
  {
    path: '2-bac/unit/:unitId/quizzes/:testId',
    loadComponent: () => import('./pages/2bac/unit-3-4-test.component').then((m) => m.Unit34TestComponent),
    title: 'English Language Test · 2nd Baccalaureate · 9issemi',
  },
  {
    path: '2-bac/unit/:unitId/quizzes',
    loadComponent: () => import('./pages/2bac/unit-quiz-list.component').then((m) => m.UnitQuizListComponent),
    title: 'Unit Tests · 2nd Baccalaureate · 9issemi',
  },
  {
    path: '2-bac/unit/:unitId/writing/lesson/short-story',
    loadComponent: () => import('./pages/2bac/writing-short-story.component').then((m) => m.WritingShortStoryComponent),
    title: 'Short Story Writing · 9issemi',
  },
  {
    path: '2-bac/unit/:unitId/reading/exercises',
    redirectTo: '2-bac/unit/:unitId/reading',
    pathMatch: 'full',
  },
  {
    path: '2-bac/unit/:unitId/reading/exercises/:type',
    redirectTo: '2-bac/unit/:unitId/reading',
    pathMatch: 'full',
  },
  {
    path: '2-bac/unit/:unitId/reading/lesson',
    redirectTo: '2-bac/unit/:unitId/reading',
    pathMatch: 'full',
  },
  {
    path: '2-bac/unit/:unitId/:skill/lesson',
    loadComponent: () => import('./pages/2bac/skill-lesson.component').then((m) => m.SkillLessonComponent),
    title: 'Skill Lesson · 9issemi',
  },
  {
    path: '2-bac/unit/:unitId/:skill/exercises',
    loadComponent: () => import('./pages/2bac/exercise-type-chooser.component').then((m) => m.ExerciseTypeChooserComponent),
    title: 'Practice · 9issemi',
  },
  {
    path: '2-bac/unit/:unitId/vocabulary/exercises/crosswords',
    loadComponent: () => import('./exercises/crossword/crossword-list.component').then((m) => m.CrosswordListComponent),
    title: 'Crosswords · 9issemi',
  },
  {
    path: '2-bac/unit/:unitId/vocabulary/exercises/crosswords/puzzle',
    loadComponent: () => import('./exercises/crossword/crossword-page.component').then((m) => m.CrosswordPageComponent),
    title: 'Crossword · 9issemi',
  },
  {
    path: '2-bac/unit/:unitId/:skill/exercises/:type',
    loadComponent: () => import('./pages/2bac/exercise-type-page.component').then((m) => m.ExerciseTypePageComponent),
    title: 'Practice Activity · 9issemi',
  },
  {
    path: '2-bac/unit/1/function',
    loadComponent: () => import('./pages/2bac/function-lesson.component').then((m) => m.FunctionLessonComponent),
    title: 'Expressing Opinion · Unit 1 · 9issemi',
  },
  {
    path: '2-bac/unit/1/reading',
    data: { unitNumber: 1 },
    loadComponent: () => import('./reading/reading-list.component').then((m) => m.ReadingListComponent),
    title: 'Reading · Unit 1 · 9issemi',
  },
  {
    path: '2-bac/unit/2/reading',
    data: { unitNumber: 2 },
    loadComponent: () => import('./reading/reading-list.component').then((m) => m.ReadingListComponent),
    title: 'Reading · Unit 2 · 9issemi',
  },
  {
    path: '2-bac/unit/3/reading',
    data: { unitNumber: 3 },
    loadComponent: () => import('./reading/reading-list.component').then((m) => m.ReadingListComponent),
    title: 'Reading · Unit 3 · 9issemi',
  },
  {
    path: '2-bac/unit/4/reading',
    data: { unitNumber: 4 },
    loadComponent: () => import('./reading/reading-list.component').then((m) => m.ReadingListComponent),
    title: 'Reading · Unit 4 · 9issemi',
  },
  {
    path: '2-bac/unit/5/reading',
    data: { unitNumber: 5 },
    loadComponent: () => import('./reading/reading-list.component').then((m) => m.ReadingListComponent),
    title: 'Reading · Unit 5 · 9issemi',
  },
  {
    path: '2-bac/unit/6/reading',
    data: { unitNumber: 6 },
    loadComponent: () => import('./reading/reading-list.component').then((m) => m.ReadingListComponent),
    title: 'Reading · Unit 6 · 9issemi',
  },
  {
    path: '2-bac/unit/7/reading',
    data: { unitNumber: 7 },
    loadComponent: () => import('./reading/reading-list.component').then((m) => m.ReadingListComponent),
    title: 'Reading · Unit 7 · 9issemi',
  },
  {
    path: '2-bac/unit/8/reading',
    data: { unitNumber: 8 },
    loadComponent: () => import('./reading/reading-list.component').then((m) => m.ReadingListComponent),
    title: 'Reading · Unit 8 · 9issemi',
  },
  {
    path: '2-bac/unit/9/reading',
    data: { unitNumber: 9 },
    loadComponent: () => import('./reading/reading-list.component').then((m) => m.ReadingListComponent),
    title: 'Reading · Unit 9 · 9issemi',
  },
  {
    path: '2-bac/unit/10/reading',
    data: { unitNumber: 10 },
    loadComponent: () => import('./reading/reading-list.component').then((m) => m.ReadingListComponent),
    title: 'Reading · Unit 10 · 9issemi',
  },
  {
    path: '2-bac/unit/1/exam',
    data: { title: 'Exam Simulator', description: 'The Unit 1 exam simulator will be available here soon.' },
    loadComponent: () => import('./pages/2bac/unit-placeholder.component').then((m) => m.UnitPlaceholderComponent),
    title: 'Exam Simulator · Unit 1 · 9issemi',
  },
  {
    path: '2-bac/unit/:unitId',
    loadComponent: () => import('./pages/2bac/unit-hub.component').then((m) => m.UnitHubComponent),
    title: 'Unit · 2 Bac · 9issemi',
  },
  {
    path: '2-bac/national-exam',
    loadComponent: () => import('./pages/2bac/national-exam.component').then((m) => m.NationalExamComponent),
    title: 'National Exam Prep · 9issemi',
  },
  {
    path: 'placement-test',
    loadComponent: () => import('./pages/placement-test.component').then((m) => m.PlacementTestComponent),
    title: 'Placement Test · 9issemi',
  },
  {
    path: 'irregular-verbs',
    loadComponent: () => import('./pages/irregular-verbs.component').then((m) => m.IrregularVerbsComponent),
    title: 'Irregular Verbs · 9issemi',
  },
  {
    path: '2-bac/tenses',
    loadComponent: () => import('./tenses/tenses-list.component').then((m) => m.TensesListComponent),
    title: 'English Tenses · 2 Bac · 9issemi',
  },
  {
    path: '2-bac/tenses/present-perfect/practice',
    loadComponent: () => import('./pages/2bac/present-perfect-exercises.component').then((m) => m.PresentPerfectExercisesComponent),
    title: 'Present Perfect Exercises · 9issemi',
  },
  {
    path: '2-bac/tenses/:slug/practice',
    loadComponent: () => import('./tenses/tense-practice-list.component').then((m) => m.TensePracticeListComponent),
    title: 'Tense Practice Sets · 9issemi',
  },
  {
    path: '2-bac/tenses/:slug/practice/:exerciseId',
    loadComponent: () => import('./tenses/tense-exercise.component').then((m) => m.TenseExerciseComponent),
    title: 'Tense Exercise · 9issemi',
  },
  {
    path: '2-bac/tenses/:slug',
    loadComponent: () => import('./tenses/tense-lesson.component').then((m) => m.TenseLessonComponent),
    title: 'Tense Lesson · 9issemi',
  },
  {
    path: '2-bac/reading',
    loadComponent: () => import('./reading/reading-list.component').then((m) => m.ReadingListComponent),
    title: 'Reading Practice · 2 Bac · 9issemi',
  },
  {
    path: '2-bac/reading/:slug',
    loadComponent: () => import('./reading/reading-exam.component').then((m) => m.ReadingExamComponent),
    title: 'Reading Exam · 2 Bac · 9issemi',
  },
  {
    path: '2-bac/exercices/unit-1/vocabulary/crosswords',
    loadComponent: () => import('./exercises/crossword/crossword-list.component').then((m) => m.CrosswordListComponent),
    title: 'Crosswords · Unit 1 · 9issemi',
  },
  {
    path: '2-bac/exercices/unit-1/vocabulary/crossword',
    loadComponent: () => import('./exercises/crossword/crossword-page.component').then((m) => m.CrosswordPageComponent),
    title: 'Crossword · Unit 1 · 9issemi',
  },
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        title: 'Dashboard · 9issemi',
        loadComponent: () => import('./dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'profile',
        title: 'Profile · 9issemi',
        loadComponent: () => import('./profile/profile.component').then((m) => m.ProfileComponent),
      },
      {
        path: 'leaderboard',
        title: 'Class Leaderboard · 9issemi',
        loadComponent: () => import('./pages/leaderboard/leaderboard.component').then((m) => m.LeaderboardComponent),
      },
      {
        path: 'admin',
        canActivate: [adminGuard],
        title: 'Teacher Requests · Admin · 9issemi',
        loadComponent: () => import('./admin/admin-page.component').then((m) => m.AdminPageComponent),
      },
      // future feature routes go here
    ],
  },
  { path: '**', redirectTo: 'sign-in' },
];
