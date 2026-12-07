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

interface McQuestion {
  id: string;
  prompt: string;
  question_type: string;
  choices: string[] | null;
  difficulty: string;
}

interface McExerciseResponse {
  exerciseId: string;
  topicSlug: string;
  questions: McQuestion[];
}

interface McSubmitResponse {
  score: number;
  maxScore: number;
  feedback: Array<{ questionId: string; correct: boolean; canonicalAnswer: string; explanation: string }>;
}

@Component({
  selector: 'app-tense-exercise-mc',
  standalone: true,
  imports: [RouterLink, IrregularVerbsPopupComponent],
  template: `
    <main class="min-h-screen bg-[#F7F5F0] px-5 py-8 text-[#4B5B5B] sm:px-8 sm:py-12">
      <div class="mx-auto max-w-4xl">
        <a [routerLink]="['/2-bac/tenses', slug()]" class="inline-flex min-h-11 items-center font-semibold text-[#0A6B6B] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]">← Back to lesson</a>
        <header class="tenses-top-header mt-5 rounded-2xl p-6 text-white shadow-sm sm:p-8">
          <p class="text-xs font-bold uppercase tracking-[.18em] text-[#F5C56D]">{{ tenseTitle() }} · Practice</p>
          <h1 class="font-display mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">{{ modeTitle() }}</h1>
          <p class="mt-2 text-sm leading-6 text-white/90">Choose one answer for each question, then submit the exercise.</p>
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
        } @else if (questions().length === 0) {
          <section class="mt-5 rounded-2xl border border-[#DDE6E1] bg-white p-5" role="status"><h2 class="font-display text-lg font-bold text-[#0B3B3B]">No questions available</h2><p class="mt-2 text-sm">This practice set has no active questions yet.</p></section>
        } @else if (unsupportedCount() > 0) {
          <section class="mt-5 rounded-2xl border border-[#E6D5A9] bg-white p-5" role="status"><h2 class="font-display text-lg font-bold text-[#0B3B3B]">This set is not a multiple-choice exercise</h2><p class="mt-2 text-sm">This page currently supports multiple-choice questions.</p></section>
        } @else {
          <ol class="mt-5 m-0 list-none divide-y divide-[#DDE6E1] p-0">
            @for (question of questions(); track question.id; let index = $index) {
              <li class="py-2.5 first:pt-0 last:pb-0">
                <div class="flex items-start gap-2.5">
                  <span class="grid size-7 shrink-0 place-items-center rounded-full bg-[#E8F2F0] text-xs font-extrabold text-[#0A6B6B]" aria-hidden="true">{{ index + 1 }}</span>
                  <p class="m-0 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-base font-semibold leading-7 text-[#173E3D]">
                    @for (part of promptParts(question.prompt); track $index; let partIndex = $index) {
                      <span>{{ part }}</span>
                      @if (partIndex < blankCount(question.prompt)) {
                        <span class="inline-flex min-h-9 min-w-20 items-center justify-center rounded-md border-2 border-dashed border-[#A9C6BB] bg-[#F0F7F3] px-3 text-[#0A6B6B]" aria-label="answer blank">&nbsp;</span>
                      }
                    }
                  </p>
                </div>
                <fieldset class="mt-2 grid gap-1 pl-[38px] sm:grid-cols-3">
                  <legend class="sr-only">Choose an answer for question {{ index + 1 }}</legend>
                  @for (choice of question.choices ?? []; track choice) {
                    <button type="button" [disabled]="finalResult() !== null" [attr.aria-pressed]="selected()[question.id] === choice" (click)="select(question.id, choice)" class="flex min-h-10 items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B] disabled:cursor-default" [class.border-[#20825A]]="isCorrectChoice(question.id, choice)" [class.bg-[#E9F5ED]]="isCorrectChoice(question.id, choice)" [class.text-[#176346]]="isCorrectChoice(question.id, choice)" [class.border-[#C9554D]]="isWrongChoice(question.id, choice)" [class.bg-[#FBEDEC]]="isWrongChoice(question.id, choice)" [class.text-[#9C342F]]="isWrongChoice(question.id, choice)" [class.border-[#0A6B6B]]="!questionFeedback(question.id) && selected()[question.id] === choice" [class.bg-[#E8F2F0]]="!questionFeedback(question.id) && selected()[question.id] === choice" [class.text-[#0B3B3B]]="!questionFeedback(question.id) && selected()[question.id] === choice" [class.border-[#D7DFDB]]="!isCorrectChoice(question.id, choice) && !isWrongChoice(question.id, choice) && selected()[question.id] !== choice" [class.bg-white]="!isCorrectChoice(question.id, choice) && !isWrongChoice(question.id, choice) && selected()[question.id] !== choice" [class.hover:bg-[#F7F8F6]]="finalResult() === null">
                      <span class="grid size-5 shrink-0 place-items-center rounded-full border-2" [class.border-[#20825A]]="isCorrectChoice(question.id, choice)" [class.border-[#C9554D]]="isWrongChoice(question.id, choice)" [class.border-[#0A6B6B]]="!questionFeedback(question.id) && selected()[question.id] === choice" [class.border-[#AAB8B2]]="!isCorrectChoice(question.id, choice) && !isWrongChoice(question.id, choice) && selected()[question.id] !== choice" aria-hidden="true">@if (selected()[question.id] === choice) { <span class="size-2.5 rounded-full" [class.bg-[#176346]]="isCorrectChoice(question.id, choice)" [class.bg-[#9C342F]]="isWrongChoice(question.id, choice)" [class.bg-[#0A6B6B]]="!questionFeedback(question.id)"></span> }</span>
                      <span>{{ choice }}</span>
                      @if (isCorrectChoice(question.id, choice)) { <span class="ml-auto text-xs font-extrabold text-[#176346]">Correct</span> }
                      @else if (isWrongChoice(question.id, choice)) { <span class="ml-auto text-xs font-extrabold text-[#9C342F]">Your answer</span> }
                    </button>
                  }
                </fieldset>
                @if (questionFeedback(question.id); as result) {
                  <p class="mb-0 mt-2 pl-[38px] text-sm font-semibold" [class.text-[#176346]]="result.correct" [class.text-[#9C342F]]="!result.correct" role="status" aria-live="polite">
                    @if (result.correct) { ✓ Correct. }
                    @else { ✗ Incorrect. Correct answer: <strong>{{ result.canonicalAnswer }}</strong>. <span class="font-normal text-[#53615F]">{{ result.explanation }}</span> }
                  </p>
                }
              </li>
            }
          </ol>

          @if (submitError()) { <p class="mt-4 rounded-lg border border-[#D9958C] bg-white px-4 py-3 text-sm text-[#9C342F]" role="alert">{{ submitError() }}</p> }
          @if (finalResult(); as result) {
            <section class="mt-5 rounded-2xl border border-[#B9D8C7] bg-[#E8F5EC] p-5 text-[#176346]" aria-live="polite" aria-labelledby="mc-score-title">
              <h2 id="mc-score-title" class="font-display text-xl font-extrabold">Exercise complete</h2>
              <p class="mb-0 mt-1 text-lg font-bold">Your score: {{ result.score }} / {{ result.maxScore }}</p>
            </section>
          } @else {
            <div class="mt-5 flex flex-wrap items-center gap-3">
              <button type="button" (click)="submitExercise()" [disabled]="!allAnswered() || submitting()" class="inline-flex min-h-12 items-center justify-center rounded-lg bg-[#0A6B6B] px-6 font-extrabold text-white hover:bg-[#084F4F] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">{{ submitting() ? 'Submitting…' : 'Submit' }}</button>
              <span class="text-sm text-[#53615F]">{{ answeredCount() }} of {{ questions().length }} answers selected</span>
            </div>
          }
        }
      </div>
    </main>
  `,
})
export class TenseExerciseMcComponent {
  private readonly http = inject(HttpClient);
  private readonly route = inject(ActivatedRoute);
  protected readonly slug = signal('');
  protected readonly exerciseId = signal('');
  protected readonly topicSlug = signal('');
  protected readonly questions = signal<McQuestion[]>([]);
  protected readonly selected = signal<Record<string, string>>({});
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly submitError = signal('');
  protected readonly submitting = signal(false);
  protected readonly finalResult = signal<McSubmitResponse | null>(null);
  protected readonly unsupportedCount = computed(() => this.questions().filter((question) => question.question_type !== 'multiple_choice' || !Array.isArray(question.choices) || question.choices.length !== 3).length);
  protected readonly answeredCount = computed(() => Object.keys(this.selected()).length);
  protected readonly allAnswered = computed(() => this.questions().length > 0 && this.answeredCount() === this.questions().length);
  protected readonly tenseTitle = computed(() => tenseName(this.topicSlug() || this.slug()));
  protected readonly modeTitle = computed(() => exerciseMode(this.exerciseId()));
  protected readonly showIrregularVerbs = computed(() => IRREGULAR_VERB_SLUGS.has(this.slug()));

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
    this.http.get<McExerciseResponse>(`/api/grammar/practice/exercises/${encodeURIComponent(exerciseId)}`).subscribe({
      next: (response) => {
        this.topicSlug.set(response.topicSlug ?? this.slug());
        this.questions.set(response.questions ?? []);
        this.selected.set({});
        this.finalResult.set(null);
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
  protected select(questionId: string, choice: string): void {
    if (this.finalResult()) return;
    this.selected.update((selected) => ({ ...selected, [questionId]: choice }));
  }

  protected questionFeedback(questionId: string): McSubmitResponse['feedback'][number] | undefined {
    return this.finalResult()?.feedback.find((item) => item.questionId === questionId);
  }

  protected isCorrectChoice(questionId: string, choice: string): boolean {
    const result = this.questionFeedback(questionId);
    return !!result && (result.correct ? this.selected()[questionId] === choice : result.canonicalAnswer === choice);
  }

  protected isWrongChoice(questionId: string, choice: string): boolean {
    const result = this.questionFeedback(questionId);
    return !!result && !result.correct && this.selected()[questionId] === choice;
  }

  protected submitExercise(): void {
    if (!this.allAnswered() || this.submitting()) return;
    this.submitting.set(true);
    this.submitError.set('');
    this.http.post<McSubmitResponse>(`/api/grammar/practice/exercises/${encodeURIComponent(this.exerciseId())}/submit`, { answers: this.selected() }).subscribe({
      next: (result) => {
        this.finalResult.set(result);
        this.submitting.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.submitting.set(false);
        this.submitError.set(error.status ? `Submission failed (HTTP ${error.status}). Please try again.` : 'Submission failed. Check your connection and try again.');
      },
    });
  }
}
