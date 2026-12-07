import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IrregularVerbsPopupComponent } from '../shared/irregular-verbs-popup.component';
import { exerciseMode, tenseName } from './tense-exercise-labels';

const IRREGULAR_VERB_SLUGS = new Set([
  'past-simple',
  'present-perfect',
  'present-perfect-continuous',
  'past-perfect',
  'past-perfect-continuous',
  'future-perfect',
  'future-perfect-continuous',
]);
const FUTURE_TENSE_COMPARISON_EXERCISES = new Set([
  'future-simple-versus-future-perfect-fi',
  'future-simple-versus-future-perfect',
]);

interface ExerciseQuestion {
  id: string;
  prompt: string;
  answerLength: number;
  question_type: string;
  choices: string[] | null;
  difficulty: string;
}

interface ExerciseResponse {
  exerciseId: string;
  topicSlug: string;
  questions: ExerciseQuestion[];
}

interface AnswerFeedback {
  correct: boolean;
  canonicalAnswer: string;
  explanation: string;
}

interface SubmitResponse {
  score: number;
  maxScore: number;
  feedback: Array<AnswerFeedback & { questionId: string }>;
}

@Component({
  selector: 'app-tense-exercise-fill-in',
  standalone: true,
  imports: [RouterLink, IrregularVerbsPopupComponent],
  template: `
    <main class="min-h-screen bg-[#F7F5F0] px-5 py-8 text-[#4B5B5B] sm:px-8 sm:py-12">
      <div class="mx-auto max-w-4xl">
        <a [routerLink]="['/2-bac/tenses', slug()]" class="inline-flex min-h-11 items-center font-semibold text-[#0A6B6B] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]">← Back to lesson</a>
        <header class="tenses-top-header mt-5 rounded-2xl p-6 text-white shadow-sm sm:p-8">
          <p class="text-xs font-bold uppercase tracking-[.18em] text-[#F5C56D]">{{ tenseTitle() }} · Practice</p>
          <h1 class="font-display mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">{{ modeTitle() }}</h1>
          <p class="mt-2 text-sm leading-6 text-white/90">Complete each sentence, check your answers, then submit the exercise.</p>
        </header>

        @if (showIrregularVerbs()) {
          <div class="mt-4 flex justify-end"><app-irregular-verbs-popup /></div>
        }

        @if (loading()) {
          <section class="mt-5 rounded-2xl bg-white p-6" aria-busy="true" aria-live="polite">Loading questions…</section>
        } @else if (error()) {
          <section class="mt-5 rounded-2xl border border-[#D9958C] bg-white p-5" role="alert">
            <h2 class="font-display text-lg font-bold text-[#0B3B3B]">The exercise couldn’t load</h2>
            <p class="mt-2 text-sm">{{ error() }}</p>
            <button type="button" (click)="loadQuestions()" class="mt-4 inline-flex min-h-11 items-center rounded-lg bg-[#0A6B6B] px-4 font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Try again</button>
          </section>
        } @else if (unsupportedCount() > 0) {
          <section class="mt-5 rounded-2xl border border-[#E6D5A9] bg-white p-5" role="status"><h2 class="font-display text-lg font-bold text-[#0B3B3B]">This set is not a fill-in exercise yet</h2><p class="mt-2 text-sm">This page currently supports fill-in questions.</p></section>
        } @else if (questions().length === 0) {
          <section class="mt-5 rounded-2xl border border-[#DDE6E1] bg-white p-5" role="status"><h2 class="font-display text-lg font-bold text-[#0B3B3B]">No questions available</h2><p class="mt-2 text-sm">This practice set has no active questions yet.</p></section>
        } @else {
          <form class="mt-5" (submit)="$event.preventDefault(); submitExercise()">
            <ol class="m-0 list-none divide-y divide-[#DDE6E1] p-0">
              @for (question of questions(); track question.id; let index = $index) {
                <li class="py-2.5 first:pt-0 last:pb-0">
                  <div class="flex items-start gap-2.5">
                    <span class="grid size-7 shrink-0 place-items-center rounded-full bg-[#E8F2F0] text-xs font-extrabold text-[#0A6B6B]" aria-hidden="true">{{ index + 1 }}</span>
                    <p class="m-0 flex min-w-0 flex-1 flex-wrap items-center gap-x-1.5 gap-y-1 text-base font-semibold leading-7 text-[#173E3D]">
                      @for (part of promptParts(question.prompt); track $index; let partIndex = $index) {
                        <span>{{ part }}</span>
                        @if (partIndex < blankCount(question.prompt)) {
                          <input
                            type="text"
                            autocomplete="off"
                            autocapitalize="off"
                            spellcheck="false"
                            [attr.aria-label]="'Answer blank ' + (partIndex + 1) + ' for question ' + (index + 1)"
                            [value]="answer(question.id, partIndex)"
                            [style.width]="inputWidth(question, question.id, partIndex)"
                            [class.uniform-answer-width]="isFutureComparisonExercise()"
                            [disabled]="submitted() || feedback()[question.id]?.correct"
                            (input)="updateAnswer(question.id, partIndex, $event)"
                            (keyup.enter)="$event.preventDefault(); checkAnswer(question)"
                            class="inline-field min-h-10 w-28 max-w-full rounded-lg border-2 bg-[#FCFDFC] px-2 text-center text-base font-bold text-[#173E3D] outline-none transition focus-visible:ring-2 focus-visible:ring-[#0A6B6B] sm:w-36"
                            [class.border-[#20825A]]="feedback()[question.id]?.correct"
                            [class.border-[#C9554D]]="feedback()[question.id] && !feedback()[question.id].correct"
                            [class.border-[#C9D6D0]]="!feedback()[question.id]"
                            [attr.aria-invalid]="feedback()[question.id] && !feedback()[question.id].correct ? 'true' : null"
                          />
                        }
                      }
                      @if (feedback()[question.id]; as result) {
                        @if (result.correct) {
                          <span class="font-bold text-[#176346]" role="status" aria-live="polite">✓ Correct</span>
                        } @else {
                          <span class="text-sm font-bold text-[#9C342F]" role="status" aria-live="polite">✗ Not quite. Correct answer: <strong>{{ result.canonicalAnswer }}</strong><span class="font-normal text-[#53615F]"> — {{ result.explanation }}</span></span>
                        }
                      }
                    </p>
                    <button type="button" (click)="checkAnswer(question)" [disabled]="submitted() || feedback()[question.id]?.correct || !answerLine(question.id).trim() || checking()[question.id]" class="inline-flex min-h-10 shrink-0 items-center justify-center self-start rounded-lg bg-[#0A6B6B] px-4 text-sm font-extrabold text-white hover:bg-[#084F4F] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">
                      @if (checking()[question.id]) { Checking… } @else { Check }
                    </button>
                  </div>

                </li>
              }
            </ol>

            @if (submitError()) { <p class="mt-4 rounded-lg border border-[#D9958C] bg-white px-4 py-3 text-sm text-[#9C342F]" role="alert">{{ submitError() }}</p> }
            @if (finalResult(); as result) {
              <section class="mt-5 rounded-2xl border border-[#B9D8C7] bg-[#E8F5EC] p-5 text-[#176346]" aria-live="polite" aria-labelledby="score-title">
                <h2 id="score-title" class="font-display text-xl font-extrabold">Exercise complete</h2>
                <p class="mb-0 mt-1 text-lg font-bold">Your score: {{ result.score }} / {{ result.maxScore }}</p>
              </section>
            } @else {
              <div class="mt-5 flex flex-wrap items-center gap-3">
                <button type="submit" [disabled]="!allFilled() || submitting()" class="inline-flex min-h-12 items-center justify-center rounded-lg bg-[#0A6B6B] px-6 font-extrabold text-white hover:bg-[#084F4F] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">{{ submitting() ? 'Submitting…' : 'Submit' }}</button>
                <span class="text-sm text-[#53615F]">{{ filledCount() }} of {{ blankTotal() }} answers filled</span>
              </div>
            }
          </form>
        }
      </div>
    </main>
  `,
  styles: [`.inline-field { field-sizing: content; min-width: 10ch; max-width: min(90vw, 32rem); } .inline-field.uniform-answer-width { field-sizing: fixed; }`],
})
export class TenseExerciseFillInComponent {
  private readonly http = inject(HttpClient);
  private readonly route = inject(ActivatedRoute);
  protected readonly slug = signal('');
  protected readonly exerciseId = signal('');
  protected readonly topicSlug = signal('');
  protected readonly questions = signal<ExerciseQuestion[]>([]);
  protected readonly answers = signal<Record<string, string[]>>({});
  protected readonly feedback = signal<Record<string, AnswerFeedback>>({});
  protected readonly checking = signal<Record<string, boolean>>({});
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly submitError = signal('');
  protected readonly submitting = signal(false);
  protected readonly submitted = signal(false);
  protected readonly finalResult = signal<SubmitResponse | null>(null);
  protected readonly unsupportedCount = computed(() => this.questions().filter((question) => question.question_type !== 'fill_in').length);
  protected readonly tenseTitle = computed(() => tenseName(this.topicSlug() || this.slug()));
  protected readonly modeTitle = computed(() => exerciseMode(this.exerciseId()));
  protected readonly showIrregularVerbs = computed(() => IRREGULAR_VERB_SLUGS.has(this.slug()));
  protected readonly blankTotal = computed(() => this.questions().reduce((total, question) => total + this.blankCount(question.prompt), 0));
  protected readonly filledCount = computed(() => this.questions().reduce((total, question) => total + (this.answers()[question.id] ?? []).filter((answer) => answer.trim().length > 0).length, 0));
  protected readonly allFilled = computed(() => this.blankTotal() > 0 && this.filledCount() === this.blankTotal());

  constructor() {
    this.route.paramMap.subscribe((params) => {
      const slug = params.get('slug') ?? '';
      this.slug.set(slug);
      this.topicSlug.set(slug);
      this.exerciseId.set(params.get('exerciseId') ?? '');
      this.loadQuestions();
    });
  }

  protected loadQuestions(): void {
    const exerciseId = this.exerciseId();
    if (!exerciseId) return;
    this.loading.set(true);
    this.error.set('');
    this.http.get<ExerciseResponse>(`/api/grammar/practice/exercises/${encodeURIComponent(exerciseId)}`).subscribe({
      next: (response) => {
        this.topicSlug.set(response.topicSlug ?? this.slug());
        const questions = response.questions ?? [];
        const orderedQuestions = FUTURE_TENSE_COMPARISON_EXERCISES.has(exerciseId)
          ? this.shuffleQuestions(questions)
          : questions;
        this.questions.set(orderedQuestions);
        this.answers.set(Object.fromEntries(orderedQuestions.map((question) => [question.id, Array(this.blankCount(question.prompt)).fill('')])));
        this.feedback.set({});
        this.finalResult.set(null);
        this.submitted.set(false);
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.questions.set([]);
        this.error.set(error.status ? `The practice service returned HTTP ${error.status}. Please try again.` : 'The practice service could not be reached. Check your connection and try again.');
        this.loading.set(false);
      },
    });
  }

  protected promptParts(prompt: string): string[] { return prompt.split('___'); }
  protected blankCount(prompt: string): number { return Math.max(0, this.promptParts(prompt).length - 1); }
  protected answer(questionId: string, blankIndex: number): string { return this.answers()[questionId]?.[blankIndex] ?? ''; }
  protected inputWidth(question: ExerciseQuestion, questionId: string, blankIndex: number): string {
    const visibleLength = Math.max(question.answerLength ?? 0, this.answer(questionId, blankIndex).length);
    if (this.isFutureComparisonExercise()) {
      return `${Math.max(24, this.answer(questionId, blankIndex).length + 2)}ch`;
    }
    return `${Math.max(10, visibleLength + 2)}ch`;
  }

  protected isFutureComparisonExercise(): boolean {
    return FUTURE_TENSE_COMPARISON_EXERCISES.has(this.exerciseId());
  }

  private shuffleQuestions(questions: ExerciseQuestion[]): ExerciseQuestion[] {
    const shuffled = [...questions];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
    }
    return shuffled;
  }
  protected answerLine(questionId: string): string { return (this.answers()[questionId] ?? []).join(' / '); }

  protected updateAnswer(questionId: string, blankIndex: number, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.answers.update((answers) => ({ ...answers, [questionId]: answers[questionId].map((answer, index) => index === blankIndex ? value : answer) }));
    this.feedback.update((feedback) => { const next = { ...feedback }; delete next[questionId]; return next; });
  }

  protected checkAnswer(question: ExerciseQuestion): void {
    const answer = this.answerLine(question.id).trim();
    if (!answer) return;
    this.checking.update((checking) => ({ ...checking, [question.id]: true }));
    this.http.post<AnswerFeedback>('/api/grammar/practice/check', { exerciseId: this.exerciseId(), questionId: question.id, answer }).subscribe({
      next: (result) => {
        this.feedback.update((feedback) => ({ ...feedback, [question.id]: result }));
        this.checking.update((checking) => ({ ...checking, [question.id]: false }));
      },
      error: (error: HttpErrorResponse) => {
        this.checking.update((checking) => ({ ...checking, [question.id]: false }));
        this.submitError.set(error.status ? `Answer check failed (HTTP ${error.status}). Please try again.` : 'Answer check failed. Check your connection and try again.');
      },
    });
  }

  protected submitExercise(): void {
    if (!this.allFilled() || this.submitting()) return;
    this.submitting.set(true);
    this.submitError.set('');
    const answers = Object.fromEntries(this.questions().map((question) => [question.id, this.answerLine(question.id).trim()]));
    this.http.post<SubmitResponse>(`/api/grammar/practice/exercises/${encodeURIComponent(this.exerciseId())}/submit`, { answers }).subscribe({
      next: (result) => {
        this.feedback.set(Object.fromEntries(result.feedback.map((item) => [item.questionId, item])));
        this.finalResult.set(result);
        this.submitted.set(true);
        this.submitting.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.submitting.set(false);
        this.submitError.set(error.status ? `Submission failed (HTTP ${error.status}). Please try again.` : 'Submission failed. Check your connection and try again.');
      },
    });
  }
}
