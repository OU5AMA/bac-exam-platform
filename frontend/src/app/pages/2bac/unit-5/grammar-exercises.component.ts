import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { LoginGateModalComponent } from '../../../shared/login-gate-modal.component';
import { LoginGateService, SaveChoice } from '../../../shared/login-gate.service';

interface FillQuestion {
  id: number;
  active: string;
  passivePrompt: string;
  answers: string[];
  canonical: string;
  explanation: string;
}

interface MultipleChoiceQuestion {
  id: number;
  sentence: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

type SaveState = 'idle' | 'saving' | 'saved' | 'skipped' | 'cancelled' | 'error';

@Component({
  selector: 'app-unit-5-grammar-exercises',
  standalone: true,
  imports: [RouterLink, LoginGateModalComponent],
  template: `
    <app-login-gate-modal />
    <main class="min-h-screen bg-[#F7F5F0] px-4 py-6 text-[#344C4B] sm:px-6 sm:py-10 lg:px-10">
      <div class="mx-auto max-w-4xl">
        <a routerLink="/2-bac/unit/5/grammar/exercises" class="inline-flex min-h-11 items-center rounded-md text-sm font-semibold text-[#0A6B6B] hover:text-[#084F4F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]"><span aria-hidden="true" class="mr-2">←</span> Back to exercises</a>
        <header class="mt-5 rounded-2xl bg-[#0B3B3B] p-5 text-white shadow-sm sm:p-8">
          <p class="text-xs font-bold uppercase tracking-[.18em] text-[#F5C56D]">2BAC English · Unit 5 · Women and Power</p>
          <h1 class="font-display mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">{{ title }}</h1>
          <p class="mt-3 max-w-2xl text-sm leading-6 text-white/90 sm:text-base">{{ instructions }} Your answers are checked at the end.</p>
          <div class="mt-5 flex flex-wrap gap-2"><span class="rounded-full bg-white/15 px-3 py-2 text-sm font-semibold">{{ questionCount() }} questions</span></div>
        </header>

        @if (!checked()) {
          @if (mode === 'fill') { <section class="mt-5 rounded-2xl border border-[#DDE6E1] bg-white p-5 shadow-sm sm:p-7" aria-labelledby="fill-heading">
            <div class="flex flex-wrap items-end justify-between gap-3"><div><p class="text-xs font-bold uppercase tracking-[.16em] text-[#0A6B6B]">Part 1 · Complete the sentence</p><h2 id="fill-heading" class="font-display mt-1 text-2xl font-extrabold text-[#0B3B3B]">Fill in the passive form</h2></div><span class="rounded-full bg-[#E8F2F0] px-3 py-1.5 text-xs font-bold text-[#075B5B]">{{ fillAnswered() }} / 14 answered</span></div>
            <div class="mt-5 space-y-3">@for (question of fillQuestions; track question.id) {<div class="rounded-xl border border-[#E5ECE8] bg-[#FAFCFB] p-4 sm:p-5"><p class="text-xs font-bold uppercase tracking-wide text-[#53615F]">Active sentence · who first</p><p class="mt-1 leading-6 text-[#173E3D]">{{ question.active }}</p><label [for]="'fill-'+question.id" class="mt-3 block font-semibold leading-6 text-[#0B3B3B]">{{ question.id }}. {{ question.passivePrompt }}</label><input [id]="'fill-'+question.id" type="text" autocomplete="off" [value]="fillAnswers()[question.id] || ''" (input)="setFillAnswer(question.id, $event)" class="mt-2 min-h-11 w-full rounded-lg border border-[#B9C9C3] bg-white px-3 text-[#0B3B3B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]" placeholder="Type the missing words"></div>}</div>
          </section> }

          @if (mode === 'multiple-choice') { <section class="mt-5 rounded-2xl border border-[#DDE6E1] bg-white p-5 shadow-sm sm:p-7" aria-labelledby="mc-heading">
            <div class="flex flex-wrap items-end justify-between gap-3"><div><p class="text-xs font-bold uppercase tracking-[.16em] text-[#0A6B6B]">Part 2 · Choose one answer</p><h2 id="mc-heading" class="font-display mt-1 text-2xl font-extrabold text-[#0B3B3B]">Select the correct sentence</h2></div><span class="rounded-full bg-[#E8F2F0] px-3 py-1.5 text-xs font-bold text-[#075B5B]">{{ mcAnswered() }} / 12 answered</span></div>
            <div class="mt-5 space-y-4">@for (question of mcQuestions; track question.id; let questionIndex = $index) {<fieldset class="rounded-xl border border-[#E5ECE8] bg-[#FAFCFB] p-4 sm:p-5"><legend class="max-w-full px-1 font-semibold leading-6 text-[#0B3B3B]">{{ questionIndex + 1 }}. {{ question.sentence }}</legend><div class="mt-3 grid gap-2 sm:grid-cols-2">@for (option of question.options; track option; let i = $index) {<label class="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-[#D8E0DC] bg-white px-3 py-2 hover:bg-[#F5F8F6] has-[:checked]:border-[#0A6B6B] has-[:checked]:bg-[#E8F2F0]"><input type="radio" [name]="'mc-'+question.id" [value]="i" [checked]="mcAnswers()[question.id] === i" (change)="setMcAnswer(question.id, i)" class="h-4 w-4 accent-[#0A6B6B]"><span class="text-sm font-semibold text-[#173E3D]">{{ option }}</span></label>}</div></fieldset>}</div>
          </section> }
          <div class="mt-5 flex flex-col gap-3 rounded-2xl border border-[#DDE6E1] bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"><p class="text-sm text-[#53615F]">{{ answeredCount() }} / {{ questionCount() }} answered. Complete every question to check your score.</p><button type="button" (click)="submit()" [disabled]="!allAnswered() || saveState() === 'saving'" class="inline-flex min-h-12 items-center justify-center rounded-lg bg-[#0A6B6B] px-5 font-extrabold text-white hover:bg-[#084F4F] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Check answers</button></div>
        } @else {
          <section class="mt-5 rounded-2xl border border-[#DDE6E1] bg-white p-5 shadow-sm sm:p-7" aria-labelledby="result-heading"><p class="text-xs font-extrabold uppercase tracking-[.16em] text-[#0A6B6B]">Practice complete</p><h2 id="result-heading" class="font-display mt-1 text-3xl font-extrabold text-[#0B3B3B]">{{ score() }} / {{ questionCount() }}</h2><p class="mt-2 text-sm leading-6" role="status">@if (saveState() === 'saving') { Saving your Unit 5 {{ title.toLowerCase() }} score… } @else if (saveState() === 'saved') { Your score was saved to Unit 5 grammar progress. } @else if (saveState() === 'skipped') { Practice complete. Your score was not saved. } @else if (saveState() === 'error' || saveState() === 'cancelled') { Your result is ready, but it was not saved. } @else { Your result is ready. }</p>
            @if (saveState() === 'error' || saveState() === 'cancelled') {<button type="button" (click)="saveScore()" class="mt-3 min-h-10 rounded-lg border border-[#0A6B6B] px-4 text-sm font-bold text-[#075B5B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Try saving again</button>}
            <div class="mt-5 h-3 overflow-hidden rounded-full bg-[#E5ECE8]" role="progressbar" [attr.aria-valuenow]="score()" aria-valuemin="0" [attr.aria-valuemax]="questionCount()" aria-label="Practice score"><div class="h-full rounded-full bg-[#0A6B6B]" [style.width.%]="scorePercent()"></div></div>
            <h3 class="font-display mt-7 text-xl font-extrabold text-[#0B3B3B]">Review your answers</h3>
            <ol class="mt-3 space-y-3">@if (mode === 'fill') { @for (question of fillQuestions; track question.id) {<li class="rounded-xl border border-[#E5ECE8] p-4" [class.bg-[#EAF5EF]]="isFillCorrect(question)" [class.bg-[#FFF4DC]]="!isFillCorrect(question)"><p class="text-sm font-bold">{{ question.id }}. {{ question.passivePrompt }}</p><p class="mt-1 text-sm"><span class="font-semibold">Your answer:</span> {{ fillAnswers()[question.id] }}</p><p class="mt-1 text-sm"><span class="font-semibold">Canonical answer:</span> {{ question.canonical }}@if (question.answers.length > 1) { <span class="text-[#53615F]"> (also accepted: {{ question.answers.slice(1).join(', ') }})</span> }</p><p class="mt-2 text-xs leading-5 text-[#53615F]">{{ question.explanation }}</p></li>} } @else { @for (question of mcQuestions; track question.id; let questionIndex = $index) {<li class="rounded-xl border border-[#E5ECE8] p-4" [class.bg-[#EAF5EF]]="mcAnswers()[question.id] === question.correctIndex" [class.bg-[#FFF4DC]]="mcAnswers()[question.id] !== question.correctIndex"><p class="text-sm font-bold">{{ questionIndex + 1 }}. {{ question.sentence }}</p><p class="mt-1 text-sm"><span class="font-semibold">Your answer:</span> {{ question.options[mcAnswers()[question.id] ?? -1] || 'No answer' }}</p><p class="mt-1 text-sm"><span class="font-semibold">Correct answer:</span> {{ question.options[question.correctIndex] }}</p><p class="mt-2 text-xs leading-5 text-[#53615F]">{{ question.explanation }}</p></li>} }</ol>
            <div class="mt-6 flex flex-col gap-3 sm:flex-row"><a routerLink="/2-bac/unit/5/grammar" class="inline-flex min-h-12 items-center justify-center rounded-lg border border-[#0A6B6B] bg-white px-5 font-extrabold text-[#075B5B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Review the lesson</a><button type="button" (click)="retry()" class="inline-flex min-h-12 items-center justify-center rounded-lg bg-[#F5A623] px-5 font-extrabold text-[#273A36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Try again</button></div>
          </section>
        }
      </div>
    </main>
  `,
})
export class Unit5GrammarExercisesComponent {
  private readonly gate = inject(LoginGateService);
  protected readonly mode = inject(ActivatedRoute).snapshot.data['exerciseMode'] as 'fill' | 'multiple-choice';

  protected readonly title = this.mode === 'fill' ? 'Fill in the Blank' : 'Choose the Right Answer';
  protected readonly instructions = this.mode === 'fill' ? 'Complete each passive sentence by writing the missing words.' : 'Choose the correct form or sentence for each question.';
  protected readonly fillQuestions: FillQuestion[] = [
    { id: 1, active: 'The teacher explains the grammar rule clearly.', passivePrompt: 'The grammar rule ___ clearly.', answers: ['is explained'], canonical: 'is explained', explanation: 'Present simple passive: am/is/are + past participle.' },
    { id: 2, active: 'Someone stole my bicycle outside the school.', passivePrompt: 'My bicycle ___ outside the school.', answers: ['was stolen'], canonical: 'was stolen', explanation: 'Past simple passive: was/were + past participle.' },
    { id: 3, active: 'Students have planted fifty trees in the courtyard.', passivePrompt: 'Fifty trees ___ in the courtyard.', answers: ['have been planted'], canonical: 'have been planted', explanation: 'Present perfect passive: have/has been + past participle.' },
    { id: 4, active: 'The school will announce the exam dates next week.', passivePrompt: 'The exam dates ___ next week.', answers: ['will be announced', "'ll be announced"], canonical: 'will be announced', explanation: 'Future simple passive: will be + past participle.' },
    { id: 5, active: 'Workers are repairing the main road today.', passivePrompt: 'The main road ___ today.', answers: ['is being repaired'], canonical: 'is being repaired', explanation: 'Present continuous passive: am/is/are being + past participle.' },
    { id: 6, active: 'Technicians were updating the computer lab at noon.', passivePrompt: 'The computer lab ___ at noon.', answers: ['was being updated'], canonical: 'was being updated', explanation: 'Past continuous passive: was/were being + past participle.' },
    { id: 7, active: 'Citizens can recycle plastic bottles at local centers.', passivePrompt: 'Plastic bottles ___ at local centers.', answers: ['can be recycled'], canonical: 'can be recycled', explanation: 'Modal passive: can + be + past participle.' },
    { id: 8, active: 'Everyone should respect traffic rules in the city.', passivePrompt: 'Traffic rules ___ in the city.', answers: ['should be respected'], canonical: 'should be respected', explanation: 'Modal passive: should + be + past participle.' },
    { id: 9, active: 'The company has written a new safety guide.', passivePrompt: 'A new safety guide ___.', answers: ['has been written'], canonical: 'has been written', explanation: 'Present perfect passive: has been + past participle.' },
    { id: 10, active: 'People must protect clean water for future generations.', passivePrompt: 'Clean water ___ for future generations.', answers: ['must be protected'], canonical: 'must be protected', explanation: 'Modal passive: must + be + past participle.' },
    { id: 11, active: 'The local club organizes a comedy night every spring.', passivePrompt: 'A comedy night ___ every spring.', answers: ['is organized', 'is organised'], canonical: 'is organized', explanation: 'Present simple passive: am/is/are + past participle.' },
    { id: 12, active: 'A team of engineers built the new bridge.', passivePrompt: 'The new bridge ___ by a team of engineers.', answers: ['was built'], canonical: 'was built', explanation: 'Past simple passive: was/were + past participle.' },
    { id: 13, active: 'Young volunteers have launched a literacy program in rural areas.', passivePrompt: 'A literacy program ___ in rural areas by young volunteers.', answers: ['has been launched'], canonical: 'has been launched', explanation: 'Present perfect passive: has been + past participle.' },
    { id: 14, active: 'Modern society must give women equal opportunities at work.', passivePrompt: 'Women ___ equal opportunities at work.', answers: ['must be given'], canonical: 'must be given', explanation: 'Modal passive: must + be + past participle.' },
  ];
  protected readonly mcQuestions: MultipleChoiceQuestion[] = [
    { id: 15, sentence: 'The new law ___ by the government last year.', options: ['passed', 'was passed', 'was passing', 'is passed'], correctIndex: 1, explanation: 'Past simple passive: was/were + past participle.' },
    { id: 16, sentence: 'Morning coffee ___ in the staff room every day.', options: ['serves', 'is served', 'was serving', 'has served'], correctIndex: 1, explanation: 'Present simple passive: am/is/are + past participle.' },
    { id: 17, sentence: 'Several scholarships ___ to top students this month.', options: ['have given', 'have been given', 'are giving', 'were give'], correctIndex: 1, explanation: 'Present perfect passive: have/has been + past participle.' },
    { id: 18, sentence: 'The electricity ___ off during the storm yesterday evening.', options: ['went', 'was gone', 'has gone', 'is going'], correctIndex: 0, explanation: '“Go off” has no passive form here. The sentence says the electricity went off by itself.' },
    { id: 19, sentence: 'Your phone battery ___ before the trip.', options: ['should charge', 'should be charged', 'should been charged', 'is charging'], correctIndex: 1, explanation: 'Modal passive: should + be + past participle.' },
    { id: 20, sentence: 'The festival ___ on time despite the rain.', options: ['started', 'was started', 'is started', 'has been start'], correctIndex: 0, explanation: '“Started” means the event began. It is not receiving an action here.' },
    { id: 21, sentence: 'The final report ___ by the committee right now.', options: ['reviews', 'is being reviewed', 'was reviewed', 'has been review'], correctIndex: 1, explanation: 'Present continuous passive: am/is/are being + past participle.' },
    { id: 22, sentence: 'All messages ___ before the meeting starts tomorrow.', options: ['will send', 'will be sent', 'are sent', 'were sending'], correctIndex: 1, explanation: 'Future simple passive: will be + past participle.' },
    { id: 23, sentence: 'The classroom windows ___ while we were taking notes.', options: ['were being cleaned', 'were cleaning', 'are being cleaned', 'have been cleaned'], correctIndex: 0, explanation: 'Past continuous passive: was/were being + past participle.' },
    { id: 24, sentence: 'Women’s leadership ___ in many local workplaces today.', options: ['supports', 'is supported', 'was supporting', 'has support'], correctIndex: 1, explanation: 'Present simple passive: am/is/are + past participle.' },
    { id: 25, sentence: 'Good humour ___ often ___ to reduce stress in class.', options: ['is / used', 'has / using', 'was / use', 'is / use'], correctIndex: 0, explanation: 'Present simple passive: am/is/are + past participle.' },
    { id: 26, sentence: 'Digital skills ___ to all high school students next year.', options: ['will teach', 'will be taught', 'are teaching', 'have taught'], correctIndex: 1, explanation: 'Future simple passive: will be + past participle.' },
  ];

  protected readonly fillAnswers = signal<Record<number, string>>({});
  protected readonly mcAnswers = signal<Record<number, number>>({});
  protected readonly checked = signal(false);
  protected readonly saveState = signal<SaveState>('idle');
  protected readonly fillAnswered = computed(() => this.fillQuestions.filter((q) => Boolean(this.fillAnswers()[q.id]?.trim())).length);
  protected readonly mcAnswered = computed(() => Object.keys(this.mcAnswers()).length);
  protected readonly questionCount = computed(() => this.mode === 'fill' ? this.fillQuestions.length : this.mcQuestions.length);
  protected readonly answeredCount = computed(() => this.mode === 'fill' ? this.fillAnswered() : this.mcAnswered());
  protected readonly allAnswered = computed(() => this.answeredCount() === this.questionCount());
  protected readonly score = computed(() => this.mode === 'fill' ? this.fillQuestions.filter((q) => this.isFillCorrect(q)).length : this.mcQuestions.filter((q) => this.mcAnswers()[q.id] === q.correctIndex).length);
  protected readonly scorePercent = computed(() => Math.round((this.score() / this.questionCount()) * 100));

  protected setFillAnswer(id: number, event: Event): void { this.fillAnswers.update((answers) => ({ ...answers, [id]: (event.target as HTMLInputElement).value })); }
  protected setMcAnswer(id: number, index: number): void { this.mcAnswers.update((answers) => ({ ...answers, [id]: index })); }

  protected isFillCorrect(question: FillQuestion): boolean {
    const answer = this.normalize(this.fillAnswers()[question.id] ?? '');
    return question.answers.some((accepted) => this.normalize(accepted) === answer);
  }

  protected submit(): void {
    if (!this.allAnswered() || this.checked()) return;
    this.checked.set(true);
    void this.saveScore();
  }

  protected async saveScore(): Promise<void> {
    this.saveState.set('saving');
    try {
      const choice: SaveChoice = await this.gate.requestSave({ unitNumber: 5, skill: 'GRAMMAR', score: this.score(), maxScore: this.questionCount(), activityId: `grammar-unit-5:${this.mode === 'fill' ? 'passive-fill' : 'passive-multiple-choice'}` }, { allowSkip: true });
      this.saveState.set(choice === 'saved' ? 'saved' : choice === 'skipped' ? 'skipped' : 'cancelled');
    } catch { this.saveState.set('error'); }
  }

  protected retry(): void { this.fillAnswers.set({}); this.mcAnswers.set({}); this.checked.set(false); this.saveState.set('idle'); }

  private normalize(value: string): string { return value.trim().toLowerCase().replace(/[.!?]+$/, '').replace(/\s+/g, ' '); }
}
