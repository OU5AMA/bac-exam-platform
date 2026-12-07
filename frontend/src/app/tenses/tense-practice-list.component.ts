import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TENSES } from './tense-data';

interface PracticeExercise {
  exerciseId: string;
  title: string;
  questionCount: number;
}

interface PracticeExerciseResponse {
  topicSlug: string;
  exercises: PracticeExercise[];
}

@Component({
  selector: 'app-tense-practice-list',
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="min-h-screen bg-[#F7F5F0] px-5 py-8 text-[#4B5B5B] sm:px-8 sm:py-12">
      <div class="mx-auto max-w-4xl">
        <a [routerLink]="['/2-bac/tenses', slug()]" class="inline-flex min-h-11 items-center font-semibold text-[#0A6B6B] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]">← Back to lesson</a>
        <header class="tenses-top-header mt-5 rounded-2xl p-6 text-white shadow-sm sm:p-8">
          <p class="text-xs font-bold uppercase tracking-[.18em] text-[#F5C56D]">English Tenses · {{ tenseTitle() }} practice</p>
          <h1 class="font-display mt-2 text-3xl font-extrabold tracking-tight">{{ tenseTitle() }} exercises</h1>
          <p class="mt-2 text-sm leading-6 text-white/90">Choose a practice set to continue.</p>
        </header>

        @if (loading()) {
          <div class="mt-5 grid gap-3 sm:grid-cols-2" aria-label="Loading practice sets" aria-busy="true">
            <div class="h-32 animate-pulse rounded-2xl bg-white"></div>
            <div class="h-32 animate-pulse rounded-2xl bg-white"></div>
          </div>
        } @else if (error()) {
          <section class="mt-5 rounded-2xl border border-[#D9958C] bg-white p-5" role="alert">
            <h2 class="font-display text-lg font-bold text-[#0B3B3B]">Practice sets couldn’t load</h2>
            <p class="mt-2 text-sm">{{ error() }}</p>
            <button type="button" (click)="loadExercises()" class="mt-4 inline-flex min-h-11 items-center rounded-lg bg-[#0A6B6B] px-4 font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Try again</button>
          </section>
        } @else if (exercises().length === 0) {
          <section class="mt-5 rounded-2xl border border-[#DDE6E1] bg-white p-5" role="status">
            <h2 class="font-display text-lg font-bold text-[#0B3B3B]">No exercises found</h2>
            <p class="mt-2 text-sm">There are no active practice sets for this tense yet. Please check back soon.</p>
          </section>
        } @else {
          <ul class="mt-5 grid list-none gap-3 p-0 sm:grid-cols-2">
            @for (exercise of exercises(); track exercise.exerciseId) {
              <li>
                <a [routerLink]="['/2-bac/tenses', slug(), 'practice', exercise.exerciseId]" class="flex min-h-32 flex-col rounded-2xl border border-[#E1E8E3] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">
                  <span class="font-display text-xl font-extrabold text-[#0B3B3B]">{{ exercise.title }}</span>
                  <span class="mt-2 text-sm font-semibold text-[#53615F]">{{ exercise.questionCount }} questions</span>
                  <span class="mt-auto pt-4 text-sm font-bold text-[#0A6B6B]">Open exercise <span aria-hidden="true">→</span></span>
                </a>
              </li>
            }
          </ul>
        }
      </div>
    </main>
  `,
})
export class TensePracticeListComponent {
  private readonly http = inject(HttpClient);
  private readonly route = inject(ActivatedRoute);
  protected readonly slug = signal('');
  protected readonly tenseTitle = computed(() => TENSES.find((tense) => tense.slug === this.slug())?.title ?? 'Tense');
  protected readonly exercises = signal<PracticeExercise[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');

  constructor() {
    this.route.paramMap.subscribe((params) => {
      this.slug.set(params.get('slug') ?? '');
      this.loadExercises();
    });
  }

  protected loadExercises(): void {
    const slug = this.slug();
    if (!slug) return;

    this.loading.set(true);
    this.error.set('');
    this.http.get<PracticeExerciseResponse>(`/api/grammar/practice/${encodeURIComponent(slug)}/exercises`).subscribe({
      next: (response) => {
        this.exercises.set(response.exercises ?? []);
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.exercises.set([]);
        console.error('Could not load tense practice sets.', {
          slug,
          status: error.status,
          url: error.url,
          message: error.message,
        });
        this.error.set(error.status
          ? `The practice service returned HTTP ${error.status}. Please try again later.`
          : 'The practice service could not be reached. Check your connection and try again.');
        this.loading.set(false);
      },
    });
  }
}
