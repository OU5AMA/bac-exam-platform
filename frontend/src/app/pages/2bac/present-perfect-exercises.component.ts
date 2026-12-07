import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SkillCardComponent } from '../../shared/skill-card.component';

interface PracticeExercise {
  exerciseId: string;
}

interface PracticeExerciseResponse {
  topicSlug: string;
  exercises: PracticeExercise[];
}

const PRESENT_PERFECT_EXERCISES = [
  { id: 'pp-aff-fi', title: 'Present Perfect - Affirmative (fill in)', description: 'Complete affirmative sentences with the present perfect.', icon: '✍️' },
  { id: 'pp-neg-fi', title: 'Present Perfect - Negative (fill in)', description: 'Practice negative present perfect forms.', icon: '✍️' },
  { id: 'pp-all-fi', title: 'Present Perfect - Mixed (fill in)', description: 'Review statements and questions in the present perfect.', icon: '🧩' },
  { id: 'mix-pp-ppc-fi', title: 'Present Perfect vs Present Perfect Continuous (fill in)', description: 'Choose the form that fits each context.', icon: '🔄' },
  { id: 'pp-aff-mc', title: 'Present Perfect - Affirmative (multiple choice)', description: 'Choose the correct affirmative form.', icon: '✅' },
  { id: 'pp-neg-mc', title: 'Present Perfect - Negative (multiple choice)', description: 'Choose the correct negative form.', icon: '✅' },
  { id: 'pp-all-mc', title: 'Present Perfect - Mixed (multiple choice)', description: 'Review mixed present perfect forms.', icon: '🧩' },
  { id: 'mix-pp-ppc-fi-2', title: 'Present Perfect vs Present Perfect Continuous (set 2, fill in)', description: 'Continue comparing the two present perfect forms.', icon: '🔄' },
] as const;

@Component({
  selector: 'app-present-perfect-exercises',
  standalone: true,
  imports: [RouterLink, SkillCardComponent],
  template: `
    <main class="min-h-screen bg-[#F7F5F0] px-5 py-8 text-[#4B5B5B] sm:px-8 sm:py-12">
      <div class="mx-auto max-w-6xl">
        <a routerLink="/2-bac/tenses/present-perfect" class="inline-flex min-h-11 items-center font-semibold text-[#0A6B6B] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]">← Back to lesson</a>
        <header class="tenses-top-header mt-5 rounded-2xl p-6 text-white shadow-sm sm:p-8">
          <p class="text-xs font-bold uppercase tracking-[.18em] text-[#F5C56D]">English Tenses · Practice</p>
          <h1 class="font-display mt-2 text-3xl font-extrabold tracking-tight">Present Perfect exercises</h1>
          <p class="mt-2 text-sm leading-6 text-white/90">Choose a practice set to continue.</p>
        </header>
        @if (loading()) {
          <div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading practice sets" aria-busy="true">
            @for (placeholder of placeholders; track placeholder) { <div class="min-h-64 animate-pulse rounded-2xl bg-white" aria-hidden="true"></div> }
          </div>
        } @else if (error()) {
          <section class="mt-6 rounded-2xl border border-[#D9958C] bg-white p-5" role="alert">
            <h2 class="font-display text-lg font-bold text-[#0B3B3B]">Practice sets couldn’t load</h2>
            <p class="mt-2 text-sm">{{ error() }}</p>
            <button type="button" (click)="loadExercises()" class="mt-4 inline-flex min-h-11 items-center rounded-lg bg-[#0A6B6B] px-4 font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Try again</button>
          </section>
        } @else {
          <ul class="mt-6 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
            @for (exercise of exercises(); track exercise.id) {
              <li>
                <app-skill-card [title]="exercise.title" [icon]="exercise.icon" [description]="exercise.description" [lessonUrl]="lessonUrl" [practiceUrl]="['/2-bac/tenses', topicSlug, 'practice', exercise.id]" [available]="true" />
              </li>
            }
          </ul>
        }
      </div>
    </main>
  `,
})
export class PresentPerfectExercisesComponent {
  private readonly http = inject(HttpClient);
  protected readonly topicSlug = 'present-perfect';
  protected readonly lessonUrl = ['/2-bac/tenses', this.topicSlug];
  protected readonly placeholders = [1, 2, 3, 4, 5, 6];
  protected readonly exercises = signal<typeof PRESENT_PERFECT_EXERCISES[number][]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');

  constructor() { this.loadExercises(); }

  protected loadExercises(): void {
    this.loading.set(true);
    this.error.set('');
    this.http.get<PracticeExerciseResponse>(`/api/grammar/practice/${this.topicSlug}/exercises`).subscribe({
      next: (response) => {
        const available = new Set((response.exercises ?? []).map((exercise) => exercise.exerciseId));
        const missing = PRESENT_PERFECT_EXERCISES.filter((exercise) => !available.has(exercise.id));
        if (missing.length) {
          this.exercises.set([]);
          this.error.set(`Some practice sets are not available yet: ${missing.map((exercise) => exercise.id).join(', ')}.`);
        } else {
          this.exercises.set([...PRESENT_PERFECT_EXERCISES]);
        }
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        console.error('Could not load Present Perfect practice sets.', { status: error.status, url: error.url, message: error.message });
        this.error.set(error.status
          ? `The practice service returned HTTP ${error.status}. Please try again later.`
          : 'The practice service could not be reached. Check your connection and try again.');
        this.loading.set(false);
      },
    });
  }
}
