import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

interface PlacementOption {
  id: string;
  text: string;
}

interface PlacementQuestion {
  number: number;
  dialogue: string;
  options: PlacementOption[];
}

interface PlacementLevel {
  min_question: number;
  max_question: number;
  level: string;
}

type AssessmentStatus = 'Strong' | 'Developing' | 'Review next' | 'Limited evidence';

interface AssessmentDomain {
  title: string;
  questionNumbers: number[];
  recommendation: string;
}

interface DomainResult extends AssessmentDomain {
  total: number;
  attempted: number;
  correct: number;
  accuracy: number;
  coverage: number;
  status: AssessmentStatus;
  missed: number[];
  unanswered: number[];
}

interface LevelResult {
  title: string;
  total: number;
  attempted: number;
  correct: number;
  accuracy: number;
}

interface AssessmentReport {
  domains: DomainResult[];
  strongAreas: DomainResult[];
  areasToDevelop: DomainResult[];
  limitedAreas: DomainResult[];
  levels: LevelResult[];
  teacherNotes: string[];
}

interface PlacementTestData {
  metadata: {
    title: string;
    source_title: string;
    question_count: number;
    total_marks: number;
    time_limit_minutes: number;
    instructions: string;
    scoring: {
      correct_answer: number;
      incorrect_answer: number;
      unanswered: number;
    };
  };
  questions: PlacementQuestion[];
  answer_key: Record<string, string>;
  placement_levels: PlacementLevel[];
  placement_guidance: string[];
}

const ASSESSMENT_DOMAINS: AssessmentDomain[] = [
  {
    title: 'Verb forms and time',
    questionNumbers: [3, 6, 7, 12, 16, 17, 18, 19, 22, 23, 24, 25, 32, 34, 35, 36, 37, 44, 48, 50, 51, 54, 59, 62, 68],
    recommendation: 'Review present, past, perfect, progressive, and future forms. Contrast completed actions with actions in progress, and practice time expressions in context.',
  },
  {
    title: 'Nouns, pronouns, and quantity',
    questionNumbers: [2, 4, 5, 8, 10, 11, 14, 21],
    recommendation: 'Practice count and uncountable nouns, articles, demonstratives, possessives, quantifiers, and agreement with singular and plural subjects.',
  },
  {
    title: 'Modals and hypothetical meaning',
    questionNumbers: [28, 31, 33, 38, 39, 41, 42, 45, 52, 55, 57, 58, 60, 61, 66, 70],
    recommendation: 'Review ability, possibility, obligation, advice, hypothetical conditionals, regrets, and modal perfect forms.',
  },
  {
    title: 'Questions, clauses, and passive voice',
    questionNumbers: [26, 27, 40, 46, 47, 53, 63, 64, 65, 67, 69],
    recommendation: 'Practice question tags, relative clauses, word order after negative adverbs, connectors, reported structures, and passive voice.',
  },
  {
    title: 'Vocabulary, collocations, and word choice',
    questionNumbers: [1, 9, 13, 15, 20, 29, 30, 43, 49, 56],
    recommendation: 'Build vocabulary through short dialogues. Review common collocations, phrasal verbs, prepositions, adjective forms, and fixed expressions.',
  },
];

const CEFR_SCORE_BANDS = ['A1', 'A1+', 'A2', 'A2+', 'B1', 'B1+', 'B2', 'B2+', 'C1', 'C1+', 'C2', 'C2+'];

@Component({
  selector: 'app-placement-test',
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="min-h-screen bg-[#F7F5F0] px-4 py-6 text-[#344C4B] sm:px-6 sm:py-10 lg:px-10">
      <div class="mx-auto max-w-5xl">
        <a routerLink="/2-bac" class="inline-flex min-h-11 items-center rounded-md text-sm font-semibold text-[#0A6B6B] hover:text-[#084F4F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]">
          <span aria-hidden="true" class="mr-2">←</span> Courses
        </a>

        @if (loading()) {
          <section class="mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-6 shadow-sm sm:p-8" aria-busy="true" aria-label="Loading placement test">
            <div class="h-8 w-2/3 animate-pulse rounded-lg bg-[#E8F2F0]"></div>
            <div class="mt-4 h-4 w-full animate-pulse rounded bg-[#EEF1EF]"></div>
            <div class="mt-2 h-4 w-4/5 animate-pulse rounded bg-[#EEF1EF]"></div>
          </section>
        } @else if (loadError()) {
          <section class="mt-5 rounded-2xl border border-[#D9958C] bg-white p-6 shadow-sm sm:p-8" role="alert">
            <h1 class="font-display text-2xl font-extrabold text-[#0B3B3B]">The placement test couldn’t load</h1>
            <p class="mt-2 leading-6">{{ loadError() }}</p>
            <button type="button" (click)="loadTest()" class="mt-4 inline-flex min-h-11 items-center rounded-lg bg-[#0A6B6B] px-4 font-bold text-white hover:bg-[#084F4F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Try again</button>
          </section>
        } @else if (test(); as testData) {
          @if (submitted()) {
            <section class="mt-5 rounded-2xl border border-[#DDE6E1] bg-white p-6 shadow-sm sm:p-9" aria-labelledby="placement-results-title">
              <p class="text-xs font-bold uppercase tracking-[.18em] text-[#0A6B6B]">Test complete</p>
              <h1 id="placement-results-title" class="font-display mt-2 text-3xl font-extrabold tracking-tight text-[#0B3B3B] sm:text-4xl">Your result</h1>
              <div class="mt-6 grid gap-4 sm:grid-cols-3">
                <div class="rounded-xl bg-[#E8F2F0] p-5"><p class="text-sm font-bold text-[#075B5B]">Score · estimated level</p><p class="font-display mt-1 text-3xl font-extrabold text-[#0B3B3B]">{{ estimatedLevel() }}</p><p class="mt-1 text-sm font-semibold text-[#53615F]">{{ score() }} / {{ testData.metadata.total_marks }} points</p></div>
                <div class="rounded-xl bg-[#F5F8F6] p-5"><p class="text-sm font-bold text-[#53615F]">Answered</p><p class="font-display mt-1 text-3xl font-extrabold text-[#0B3B3B]">{{ answeredCount() }} <span class="text-lg font-bold">/ {{ testData.metadata.question_count }}</span></p></div>
                <div class="rounded-xl bg-[#F5F8F6] p-5"><p class="text-sm font-bold text-[#53615F]">Unanswered</p><p class="font-display mt-1 text-3xl font-extrabold text-[#0B3B3B]">{{ unansweredCount() }}</p></div>
              </div>
              <p class="mt-3 text-xs leading-5 text-[#53615F]">The A1–C2+ label is an approximate band based on this score, not an official CEFR placement. Use the teacher’s judgment and the test guidance below for placement.</p>
              <aside class="mt-5 rounded-xl border-l-4 border-[#F5A623] bg-[#FFF7E8] p-4 text-sm leading-6 text-[#71420C]">
                <h2 class="font-bold">Placement guidance</h2>
                <p class="mt-1">Use your score as a guide. Final placement is at the teacher’s discretion.</p>
                <ul class="mt-2 list-disc space-y-1 pl-5">
                  @for (guidance of testData.placement_guidance; track guidance) { <li>{{ guidance }}</li> }
                </ul>
              </aside>
              @if (timeExpired()) { <p class="mt-4 rounded-lg bg-[#FFF0D1] px-4 py-3 text-sm font-semibold text-[#805300]" role="status">Time ran out, so your answers were submitted automatically.</p> }

              <section class="mt-6 rounded-xl border border-[#DDE6E1] bg-[#F5F8F6] p-5 sm:p-6" aria-labelledby="assessment-action-title">
                <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 id="assessment-action-title" class="font-display text-xl font-extrabold text-[#0B3B3B]">Want a skill-by-skill review?</h2>
                    <p class="mt-1 max-w-2xl text-sm leading-6 text-[#53615F]">See what this test suggests you know, what to practice next, and what a teacher may want to check with you.</p>
                  </div>
                  <button type="button" (click)="toggleAssessment()" [attr.aria-expanded]="assessmentShown()" aria-controls="placement-assessment" class="inline-flex min-h-12 shrink-0 items-center justify-center rounded-lg bg-[#0A6B6B] px-5 font-extrabold text-white hover:bg-[#084F4F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">
                    {{ assessmentShown() ? 'Hide assessment' : 'Assess my result' }}
                  </button>
                </div>
              </section>

              @if (assessmentShown()) {
                @if (assessmentReport(); as report) {
                  <section id="placement-assessment" class="mt-4 space-y-5 rounded-2xl border border-[#CFE0D8] bg-white p-5 shadow-sm sm:p-7" aria-labelledby="assessment-title" aria-live="polite">
                    <header>
                      <p class="text-xs font-bold uppercase tracking-[.16em] text-[#0A6B6B]">Based on your answers in this test</p>
                      <h2 id="assessment-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B]">Your learning assessment</h2>
                      <p class="mt-2 text-sm leading-6 text-[#53615F]">These are practice signals, not a complete measure of your English. A short multiple-choice test cannot fully assess speaking, writing, or how independently you use these skills.</p>
                    </header>

                    <div class="grid gap-4 sm:grid-cols-2">
                      <section class="rounded-xl border border-[#CFE4D6] bg-[#F0F8F2] p-4" aria-labelledby="assessment-strengths-title">
                        <h3 id="assessment-strengths-title" class="font-bold text-[#175B39]">Strong points</h3>
                        @if (report.strongAreas.length) {
                          <ul class="mt-3 space-y-3">
                            @for (area of report.strongAreas; track area.title) {
                              <li class="text-sm leading-6 text-[#244C38]"><strong>{{ area.title }}</strong> · {{ area.correct }}/{{ area.attempted }} correct ({{ area.accuracy }}%).</li>
                            }
                          </ul>
                        } @else {
                          <p class="mt-3 text-sm leading-6 text-[#53615F]">No area reached the strong range with enough answered questions yet. Start with the practice priorities below.</p>
                        }
                      </section>

                      <section class="rounded-xl border border-[#E9DDBA] bg-[#FFFAEC] p-4" aria-labelledby="assessment-practice-title">
                        <h3 id="assessment-practice-title" class="font-bold text-[#71420C]">What to enhance next</h3>
                        @if (report.areasToDevelop.length) {
                          <ul class="mt-3 space-y-4">
                            @for (area of report.areasToDevelop; track area.title) {
                              <li class="text-sm leading-6 text-[#614A22]">
                                <strong>{{ area.title }}</strong> · {{ area.correct }}/{{ area.attempted }} correct ({{ area.accuracy }}%).
                                <p class="mt-1">{{ area.recommendation }}</p>
                                @if (area.missed.length) { <p class="mt-1 text-xs font-semibold">Review missed questions: {{ area.missed.join(', ') }}.</p> }
                              </li>
                            }
                          </ul>
                        } @else {
                          <p class="mt-3 text-sm leading-6 text-[#614A22]">No clear practice priority emerged from the answered items. Review any missed answers below and confirm your skills in class.</p>
                        }
                      </section>
                    </div>

                    @if (report.limitedAreas.length) {
                      <section class="rounded-xl border border-[#D9DFE2] bg-[#F5F8F9] p-4" aria-labelledby="assessment-limited-title">
                        <h3 id="assessment-limited-title" class="font-bold text-[#344C4B]">Not enough evidence yet</h3>
                        <p class="mt-1 text-sm leading-6 text-[#53615F]">These areas had too few answered questions for a reliable judgment:</p>
                        <ul class="mt-2 flex flex-wrap gap-2">
                          @for (area of report.limitedAreas; track area.title) {
                            <li class="rounded-full bg-white px-3 py-1 text-sm font-semibold text-[#344C4B]">{{ area.title }} · {{ area.attempted }}/{{ area.total }} attempted</li>
                          }
                        </ul>
                      </section>
                    }

                    <details class="rounded-xl border border-[#DDE6E1]">
                      <summary class="cursor-pointer rounded-xl px-4 py-4 font-bold text-[#0B3B3B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Teacher notes and score breakdown</summary>
                      <div class="space-y-4 px-4 pb-4">
                        <ul class="list-disc space-y-2 pl-5 text-sm leading-6 text-[#344C4B]">
                          @for (note of report.teacherNotes; track note) { <li>{{ note }}</li> }
                        </ul>
                        <div>
                          <h3 class="text-sm font-bold text-[#0B3B3B]">Performance by section</h3>
                          <ul class="mt-2 grid gap-2 sm:grid-cols-2">
                            @for (level of report.levels; track level.title) {
                              <li class="rounded-lg bg-[#F5F8F6] p-3 text-sm text-[#344C4B]"><strong>{{ level.title }}</strong><br>{{ level.correct }}/{{ level.attempted }} answered correctly · {{ level.attempted }}/{{ level.total }} attempted</li>
                            }
                          </ul>
                        </div>
                        @for (area of report.domains; track area.title) {
                          @if (area.status !== 'Strong' && area.status !== 'Review next') {
                            <p class="text-sm leading-6 text-[#53615F]"><strong>{{ area.title }}:</strong> {{ area.status }} · {{ area.correct }}/{{ area.attempted }} correct from {{ area.attempted }}/{{ area.total }} attempted.</p>
                          }
                        }
                      </div>
                    </details>
                  </section>
                }
              }

              <details class="mt-6 rounded-xl border border-[#DDE6E1] bg-white">
                <summary class="cursor-pointer rounded-xl px-4 py-4 font-bold text-[#0B3B3B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Review all answers</summary>
                <ol class="space-y-3 px-4 pb-4">
                  @for (question of testData.questions; track question.number) {
                    <li class="rounded-lg bg-[#F7F8F6] p-4">
                      <p class="text-xs font-extrabold uppercase tracking-wide text-[#0A6B6B]">Question {{ question.number }}</p>
                      <p class="mt-2 whitespace-pre-line text-sm leading-6 text-[#173E3D]">{{ question.dialogue }}</p>
                      <p class="mt-2 text-sm">Your answer: <strong>{{ optionText(question, answers()[question.number]) || 'Not answered' }}</strong></p>
                      <p class="mt-1 text-sm">Correct answer: <strong>{{ optionText(question, testData.answer_key[question.number]) }}</strong></p>
                    </li>
                  }
                </ol>
              </details>
              <button type="button" (click)="restart(testData)" class="mt-6 inline-flex min-h-12 items-center justify-center rounded-lg bg-[#0A6B6B] px-5 font-extrabold text-white hover:bg-[#084F4F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Take the test again</button>
            </section>
          } @else if (!started()) {
            <header class="mt-5 rounded-2xl bg-[#0B3B3B] p-6 text-white shadow-sm sm:p-9">
              <p class="text-xs font-bold uppercase tracking-[.18em] text-[#F5C56D]">English · Placement</p>
              <h1 class="font-display mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">{{ testData.metadata.title }}</h1>
              <p class="mt-3 max-w-2xl leading-7 text-white/90">Find a comfortable starting point for your English studies with this progressive language test.</p>
            </header>
            <section class="mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-6 shadow-sm sm:p-8" aria-labelledby="instructions-title">
              <div class="flex flex-wrap gap-3">
                <span class="rounded-full bg-[#E8F2F0] px-4 py-2 text-sm font-bold text-[#075B5B]">{{ testData.metadata.question_count }} questions</span>
                <span class="rounded-full bg-[#F5F8F6] px-4 py-2 text-sm font-bold text-[#173E3D]">{{ testData.metadata.time_limit_minutes }} minutes</span>
                <span class="rounded-full bg-[#F5F8F6] px-4 py-2 text-sm font-bold text-[#173E3D]">1 point per correct answer</span>
              </div>
              <h2 id="instructions-title" class="font-display mt-6 text-2xl font-extrabold text-[#0B3B3B]">Before you begin</h2>
              <p class="mt-3 leading-7">{{ testData.metadata.instructions }}</p>
              <ul class="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-[#53615F]">
                <li>Questions become more challenging as you progress. Answer as many as you can within the time.</li>
                <li>You can move between questions and change your answers before submitting.</li>
                <li>Each correct answer earns one point. Incorrect and unanswered questions earn zero.</li>
              </ul>
              <button type="button" (click)="startTest(testData)" class="mt-6 inline-flex min-h-12 items-center justify-center rounded-lg bg-[#0A6B6B] px-6 font-extrabold text-white shadow-sm hover:bg-[#084F4F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Start placement test <span aria-hidden="true" class="ml-2">→</span></button>
            </section>
          } @else {
            <header class="mt-5 rounded-2xl bg-[#0B3B3B] p-5 text-white shadow-sm sm:p-7">
              <div class="flex flex-wrap items-start justify-between gap-4">
                <div><p class="text-xs font-bold uppercase tracking-[.18em] text-[#F5C56D]">Placement Test</p><h1 class="font-display mt-2 text-2xl font-extrabold sm:text-3xl">Question {{ currentIndex() + 1 }} <span class="text-lg font-semibold text-white/75">of {{ testData.metadata.question_count }}</span></h1></div>
                <div class="min-w-28 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-center" [class.border-[#F5C56D]]="secondsRemaining() <= 300">
                  <p class="text-xs font-bold uppercase tracking-wide text-white/80">Time left</p>
                  <time class="font-display text-2xl font-extrabold tabular-nums" [attr.aria-label]="'Time remaining ' + formattedTime()">{{ formattedTime() }}</time>
                </div>
                <button type="button" (click)="toggleTimer()" [attr.aria-pressed]="timerPaused()" [attr.aria-label]="timerPaused() ? 'Resume countdown' : 'Pause countdown'" class="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/35 bg-white/10 px-4 text-sm font-bold text-white hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C56D]">
                  {{ timerPaused() ? '▶ Resume' : 'Ⅱ Pause' }}
                </button>
              </div>
              <div class="mt-5 flex items-center justify-between gap-3 text-sm font-semibold"><span>{{ answeredCount() }} of {{ testData.metadata.question_count }} answered</span><span>{{ progressPercent() }}% complete</span></div>
              <div class="mt-2 h-2 overflow-hidden rounded-full bg-white/20" role="progressbar" aria-label="Questions answered" [attr.aria-valuenow]="answeredCount()" [attr.aria-valuemin]="0" [attr.aria-valuemax]="testData.metadata.question_count"><div class="h-full rounded-full bg-[#F5C56D] transition-[width]" [style.width.%]="progressPercent()"></div></div>
            </header>

            @if (timerPaused()) { <p class="mt-3 rounded-lg bg-[#FFF7E8] px-4 py-3 text-sm font-semibold text-[#71420C]" role="status">Countdown paused. Resume when you’re ready.</p> }
            @if (secondsRemaining() === 300) { <p class="mt-3 rounded-lg bg-[#FFF0D1] px-4 py-3 text-sm font-semibold text-[#805300]" role="status">Five minutes remaining.</p> }
            @if (currentQuestion(); as question) {
              <section class="mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8" aria-labelledby="question-dialogue">
                <p class="text-xs font-bold uppercase tracking-[.16em] text-[#0A6B6B]">Choose the best answer</p>
                <div id="question-dialogue" class="mt-3 whitespace-pre-line rounded-xl bg-[#F5F8F6] p-4 text-base font-semibold leading-7 text-[#173E3D] sm:p-5">{{ question.dialogue }}</div>
                <fieldset class="mt-5">
                  <legend class="mb-3 text-sm font-bold text-[#344C4B]">Select one option</legend>
                  <div class="grid gap-3 sm:grid-cols-2">
                    @for (option of question.options; track option.id) {
                      <label [for]="'placement-option-' + question.number + '-' + option.id" class="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border border-[#D7DFDB] bg-white p-4 text-sm font-semibold text-[#173E3D] transition hover:border-[#0A6B6B]/50 has-[:checked]:border-[#0A6B6B] has-[:checked]:bg-[#E8F2F0]">
                        <input [id]="'placement-option-' + question.number + '-' + option.id" [name]="'question-' + question.number" type="radio" [value]="option.id" [checked]="answers()[question.number] === option.id" (change)="selectAnswer(question.number, option.id)" class="h-5 w-5 shrink-0 accent-[#0A6B6B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]" />
                        <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F1F4F2] text-xs font-extrabold text-[#53615F]">{{ option.id }}</span>
                        <span>{{ option.text }}</span>
                      </label>
                    }
                  </div>
                </fieldset>
              </section>
            }

            <details class="mt-4 rounded-xl border border-[#DDE6E1] bg-white">
              <summary class="cursor-pointer px-4 py-4 text-sm font-bold text-[#0B3B3B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Question navigator · {{ answeredCount() }} answered</summary>
              <nav aria-label="Jump to question" class="px-4 pb-4">
                <ol class="grid grid-cols-5 gap-2 sm:grid-cols-10">
                  @for (question of testData.questions; track question.number; let i = $index) {
                    <li><button type="button" (click)="goTo(i)" [attr.aria-label]="'Question ' + question.number + (answers()[question.number] ? ', answered' : ', unanswered')" [attr.aria-pressed]="currentIndex() === i" class="relative inline-flex min-h-11 w-full items-center justify-center rounded-lg border text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]" [class.border-[#0A6B6B]]="currentIndex() === i" [class.bg-[#E8F2F0]]="answers()[question.number]" [class.text-[#075B5B]]="answers()[question.number]" [class.border-[#D7DFDB]]="!answers()[question.number] && currentIndex() !== i" [class.bg-white]="!answers()[question.number]">{{ question.number }}@if (answers()[question.number]) { <span aria-hidden="true" class="ml-1 text-[#176346]">✓</span> }</button></li>
                  }
                </ol>
              </nav>
            </details>

            @if (confirmSubmit()) {
              <section class="mt-4 rounded-xl border border-[#E8D6A9] bg-[#FFF7E8] p-5" aria-labelledby="confirm-submit-title">
                <h2 id="confirm-submit-title" class="font-display text-lg font-extrabold text-[#71420C]">Submit your test?</h2>
                <p class="mt-2 text-sm leading-6 text-[#71420C]">@if (unansweredCount()) { You still have {{ unansweredCount() }} unanswered questions. } You can’t change your answers after submitting.</p>
                <div class="mt-4 flex flex-wrap gap-3">
                  <button type="button" (click)="finishTest()" class="inline-flex min-h-11 items-center rounded-lg bg-[#0A6B6B] px-4 font-bold text-white hover:bg-[#084F4F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Submit test</button>
                  <button type="button" (click)="confirmSubmit.set(false)" class="inline-flex min-h-11 items-center rounded-lg border border-[#C9D1CF] bg-white px-4 font-bold text-[#173E3D] hover:bg-[#F5F8F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Keep working</button>
                </div>
              </section>
            }

            <div class="my-5 flex flex-wrap items-center justify-between gap-3">
              <button type="button" (click)="goTo(currentIndex() - 1)" [disabled]="currentIndex() === 0" class="inline-flex min-h-12 items-center rounded-lg border border-[#C9D1CF] bg-white px-5 font-bold text-[#173E3D] hover:bg-[#F5F8F6] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">← Previous</button>
              @if (currentIndex() < testData.questions.length - 1) {
                <button type="button" (click)="goTo(currentIndex() + 1)" class="ml-auto inline-flex min-h-12 items-center rounded-lg bg-[#0A6B6B] px-5 font-extrabold text-white hover:bg-[#084F4F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Next question <span aria-hidden="true" class="ml-2">→</span></button>
              } @else {
                <button type="button" (click)="confirmSubmit.set(true)" class="ml-auto inline-flex min-h-12 items-center rounded-lg bg-[#0A6B6B] px-5 font-extrabold text-white hover:bg-[#084F4F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Review and submit</button>
              }
            </div>
          }
        }
      </div>
    </main>
  `,
})
export class PlacementTestComponent implements OnDestroy {
  private readonly http = inject(HttpClient);
  protected readonly test = signal<PlacementTestData | null>(null);
  protected readonly loading = signal(true);
  protected readonly loadError = signal('');
  protected readonly started = signal(false);
  protected readonly submitted = signal(false);
  protected readonly timerPaused = signal(false);
  protected readonly assessmentShown = signal(false);
  protected readonly timeExpired = signal(false);
  protected readonly confirmSubmit = signal(false);
  protected readonly currentIndex = signal(0);
  protected readonly answers = signal<Record<number, string>>({});
  protected readonly secondsRemaining = signal(0);
  protected readonly currentQuestion = computed(() => this.test()?.questions[this.currentIndex()] ?? null);
  protected readonly answeredCount = computed(() => Object.keys(this.answers()).length);
  protected readonly unansweredCount = computed(() => Math.max(0, (this.test()?.metadata.question_count ?? 0) - this.answeredCount()));
  protected readonly score = computed(() => {
    const data = this.test();
    if (!data) return 0;
    return data.questions.reduce((total, question) => total + (this.answers()[question.number] === data.answer_key[question.number] ? 1 : 0), 0);
  });
  protected readonly estimatedLevel = computed(() => {
    const totalMarks = this.test()?.metadata.total_marks ?? 0;
    if (totalMarks <= 0) return CEFR_SCORE_BANDS[0];
    const bandIndex = Math.min(CEFR_SCORE_BANDS.length - 1, Math.floor(this.score() / (totalMarks + 1) * CEFR_SCORE_BANDS.length));
    return CEFR_SCORE_BANDS[bandIndex];
  });
  protected readonly assessmentReport = computed<AssessmentReport | null>(() => {
    const data = this.test();
    if (!data || !this.submitted()) return null;

    const answerMap = this.answers();
    const domains = ASSESSMENT_DOMAINS.map((domain): DomainResult => {
      const questions = data.questions.filter((question) => domain.questionNumbers.includes(question.number));
      const attemptedQuestions = questions.filter((question) => Boolean(answerMap[question.number]));
      const correctQuestions = attemptedQuestions.filter((question) => answerMap[question.number] === data.answer_key[question.number]);
      const accuracy = attemptedQuestions.length ? Math.round(correctQuestions.length / attemptedQuestions.length * 100) : 0;
      const minimumEvidence = Math.max(3, Math.ceil(questions.length * 0.4));
      const status: AssessmentStatus = attemptedQuestions.length < minimumEvidence
        ? 'Limited evidence'
        : accuracy >= 80
          ? 'Strong'
          : accuracy < 55
            ? 'Review next'
            : 'Developing';

      return {
        ...domain,
        total: questions.length,
        attempted: attemptedQuestions.length,
        correct: correctQuestions.length,
        accuracy,
        coverage: questions.length ? Math.round(attemptedQuestions.length / questions.length * 100) : 0,
        status,
        missed: attemptedQuestions.filter((question) => answerMap[question.number] !== data.answer_key[question.number]).map((question) => question.number),
        unanswered: questions.filter((question) => !answerMap[question.number]).map((question) => question.number),
      };
    });

    const levels = data.placement_levels.map((level): LevelResult => {
      const questions = data.questions.filter((question) => question.number >= level.min_question && question.number <= level.max_question);
      const attemptedQuestions = questions.filter((question) => Boolean(answerMap[question.number]));
      const correct = attemptedQuestions.filter((question) => answerMap[question.number] === data.answer_key[question.number]).length;
      return {
        title: `${level.level} · Q${level.min_question}–${level.max_question}`,
        total: questions.length,
        attempted: attemptedQuestions.length,
        correct,
        accuracy: attemptedQuestions.length ? Math.round(correct / attemptedQuestions.length * 100) : 0,
      };
    });

    const unansweredIn = (domain: DomainResult) => domain.unanswered.length > 0;
    const teacherNotes = [
      `${this.unansweredCount()} unanswered item(s) may reflect pacing or skipped questions; check the student's reasoning before treating them as knowledge gaps.`,
      'This is a multiple-choice recognition test. Confirm productive use with a short writing task and a conversation.',
      'The test’s level labels group item ranges by difficulty; they are not a certified CEFR placement result.',
      ...domains.filter(unansweredIn).map((domain) => `${domain.title} includes unanswered item(s)${domain.unanswered.length ? `: ${domain.unanswered.join(', ')}` : ''}; gather more evidence before drawing a conclusion.`),
    ];

    return {
      domains,
      strongAreas: domains.filter((domain) => domain.status === 'Strong'),
      areasToDevelop: domains.filter((domain) => domain.status === 'Review next' || domain.status === 'Developing'),
      limitedAreas: domains.filter((domain) => domain.status === 'Limited evidence'),
      levels,
      teacherNotes,
    };
  });
  protected readonly progressPercent = computed(() => {
    const total = this.test()?.metadata.question_count ?? 0;
    return total ? Math.round(this.answeredCount() / total * 100) : 0;
  });
  protected readonly formattedTime = computed(() => {
    const minutes = Math.floor(this.secondsRemaining() / 60);
    const seconds = this.secondsRemaining() % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  });
  private timerHandle: number | null = null;

  constructor() { this.loadTest(); }

  ngOnDestroy(): void { this.clearTimer(); }

  protected loadTest(): void {
    this.loading.set(true);
    this.loadError.set('');
    this.http.get<PlacementTestData>('assets/data/language_hub_placement_test.json').subscribe({
      next: (data) => {
        if (!data?.questions?.length || data.questions.length !== data.metadata.question_count) {
          this.loadError.set('The test data is incomplete. Please try loading it again.');
          this.loading.set(false);
          return;
        }
        this.test.set(data);
        this.secondsRemaining.set(data.metadata.time_limit_minutes * 60);
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.loadError.set(error.status ? `The test data returned HTTP ${error.status}. Please try again.` : 'The test data could not be reached. Check your connection and try again.');
        this.loading.set(false);
      },
    });
  }

  protected startTest(data: PlacementTestData): void {
    this.started.set(true);
    this.secondsRemaining.set(data.metadata.time_limit_minutes * 60);
    this.timerPaused.set(false);
    this.runTimer();
  }

  protected toggleTimer(): void {
    if (!this.started() || this.submitted()) return;
    if (this.timerPaused()) {
      this.timerPaused.set(false);
      this.runTimer();
      return;
    }
    this.clearTimer();
    this.timerPaused.set(true);
  }

  private runTimer(): void {
    this.clearTimer();
    this.timerHandle = window.setInterval(() => {
      const nextValue = this.secondsRemaining() - 1;
      if (nextValue <= 0) {
        this.secondsRemaining.set(0);
        this.timeExpired.set(true);
        this.finishTest();
      } else {
        this.secondsRemaining.set(nextValue);
      }
    }, 1000);
  }

  protected selectAnswer(questionNumber: number, optionId: string): void {
    this.answers.update((current) => ({ ...current, [questionNumber]: optionId }));
  }

  protected goTo(index: number): void {
    const count = this.test()?.questions.length ?? 0;
    if (index < 0 || index >= count) return;
    this.currentIndex.set(index);
    this.confirmSubmit.set(false);
  }

  protected optionText(question: PlacementQuestion, optionId: string | undefined): string {
    return question.options.find((option) => option.id === optionId)?.text ?? '';
  }

  protected finishTest(): void {
    this.clearTimer();
    this.timerPaused.set(false);
    this.confirmSubmit.set(false);
    this.submitted.set(true);
  }

  protected toggleAssessment(): void {
    this.assessmentShown.update((shown) => !shown);
  }

  protected restart(data: PlacementTestData): void {
    this.clearTimer();
    this.answers.set({});
    this.currentIndex.set(0);
    this.secondsRemaining.set(data.metadata.time_limit_minutes * 60);
    this.started.set(false);
    this.submitted.set(false);
    this.assessmentShown.set(false);
    this.timeExpired.set(false);
    this.timerPaused.set(false);
    this.confirmSubmit.set(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  private clearTimer(): void {
    if (this.timerHandle !== null) {
      window.clearInterval(this.timerHandle);
      this.timerHandle = null;
    }
  }
}
