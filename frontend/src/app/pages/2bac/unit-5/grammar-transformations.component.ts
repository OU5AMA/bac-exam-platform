import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { LoginGateModalComponent } from '../../../shared/login-gate-modal.component';
import { LoginGateService, SaveChoice } from '../../../shared/login-gate.service';

interface TransformationQuestion {
  id: number;
  level: 'simple' | 'advanced';
  active: string;
  passivePrompt: string;
  answers: string[];
  canonical: string;
  explanation: string;
}

type SaveState = 'idle' | 'saving' | 'saved' | 'skipped' | 'cancelled' | 'error';

@Component({
  selector: 'app-unit-5-grammar-transformations',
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
          <p class="mt-3 max-w-2xl text-sm leading-6 text-white/90 sm:text-base">Rewrite each active sentence in the passive voice. Complete the sentence starter with the new verb form and the rest of the sentence. Your answers are checked at the end.</p>
          <div class="mt-5 flex flex-wrap gap-2"><span class="rounded-full bg-white/15 px-3 py-2 text-sm font-semibold">{{ questions().length }} transformations</span></div>
        </header>

        @if (!checked()) {
          @for (group of groups(); track group.level) {
            <section class="mt-5 rounded-2xl border border-[#DDE6E1] bg-white p-5 shadow-sm sm:p-7" [attr.aria-labelledby]="group.level+'-heading'">
              <div class="flex flex-wrap items-end justify-between gap-3"><div><p class="text-xs font-bold uppercase tracking-[.16em] text-[#0A6B6B]">{{ group.kicker }}</p><h2 [id]="group.level+'-heading'" class="font-display mt-1 text-2xl font-extrabold text-[#0B3B3B]">{{ group.title }}</h2></div><span class="rounded-full bg-[#E8F2F0] px-3 py-1.5 text-xs font-bold text-[#075B5B]">{{ answeredIn(group.level) }} / {{ group.questions.length }} answered</span></div>
              <div class="mt-5 space-y-3">@for (question of group.questions; track question.id) {<div class="rounded-xl border border-[#E5ECE8] bg-[#FAFCFB] p-4 sm:p-5"><p class="text-xs font-bold uppercase tracking-wide text-[#53615F]">Active sentence · who first</p><p class="mt-1 leading-6 text-[#173E3D]">{{ question.active }}</p><label [for]="'transform-'+question.id" class="mt-3 block font-semibold leading-6 text-[#0B3B3B]">{{ question.id - (mode === 'advanced' ? 10 : 0) }}. {{ question.passivePrompt }}</label><input [id]="'transform-'+question.id" type="text" autocomplete="off" [value]="answers()[question.id] || ''" (input)="setAnswer(question.id, $event)" class="mt-2 min-h-11 w-full rounded-lg border border-[#B9C9C3] bg-white px-3 text-[#0B3B3B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]" placeholder="Type the rest of the sentence"></div>}</div>
            </section>
          }
          <div class="mt-5 rounded-2xl border border-[#DDE6E1] bg-white p-4 sm:flex sm:items-center sm:justify-between sm:gap-4 sm:p-5"><p class="text-sm leading-6 text-[#53615F]">{{ answeredCount() }} / {{ questions().length }} answered. You can leave out a pronoun doer, or add it with <strong>by + object pronoun</strong>: “The glass was broken” or “The glass was broken by me.” Complete every sentence to check your score.</p><button type="button" (click)="submit()" [disabled]="!allAnswered() || saveState() === 'saving'" class="mt-3 inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-[#0A6B6B] px-5 font-extrabold text-white hover:bg-[#084F4F] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B] sm:mt-0 sm:w-auto">Check answers</button></div>
        } @else {
          <section class="mt-5 rounded-2xl border border-[#DDE6E1] bg-white p-5 shadow-sm sm:p-7" aria-labelledby="result-heading"><p class="text-xs font-extrabold uppercase tracking-[.16em] text-[#0A6B6B]">Practice complete</p><h2 id="result-heading" class="font-display mt-1 text-3xl font-extrabold text-[#0B3B3B]">{{ score() }} / {{ questions().length }}</h2><p class="mt-2 text-sm leading-6" role="status">@if (saveState() === 'saving') { Saving your Unit 5 grammar score… } @else if (saveState() === 'saved') { Your transformation score was saved to Unit 5 grammar progress. } @else if (saveState() === 'skipped') { Practice complete. Your score was not saved. } @else if (saveState() === 'error' || saveState() === 'cancelled') { Your result is ready, but it was not saved. } @else { Your result is ready. }</p>
            @if (saveState() === 'error' || saveState() === 'cancelled') {<button type="button" (click)="saveScore()" class="mt-3 min-h-10 rounded-lg border border-[#0A6B6B] px-4 text-sm font-bold text-[#075B5B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Try saving again</button>}
            <div class="mt-5 h-3 overflow-hidden rounded-full bg-[#E5ECE8]" role="progressbar" [attr.aria-valuenow]="score()" aria-valuemin="0" [attr.aria-valuemax]="questions().length" aria-label="Transformation score"><div class="h-full rounded-full bg-[#0A6B6B]" [style.width.%]="scorePercent()"></div></div>
            <h3 class="font-display mt-7 text-xl font-extrabold text-[#0B3B3B]">Review your answers</h3>
            <ol class="mt-3 space-y-3">@for (question of questions(); track question.id) {<li class="rounded-xl border border-[#E5ECE8] p-4" [class.bg-[#EAF5EF]]="isCorrect(question)" [class.bg-[#FFF4DC]]="!isCorrect(question)"><p class="text-sm font-bold">{{ question.id - (mode === 'advanced' ? 10 : 0) }}. {{ question.passivePrompt }}</p><p class="mt-1 text-sm"><span class="font-semibold">Your answer:</span> {{ answers()[question.id] }}</p><p class="mt-1 text-sm"><span class="font-semibold">Canonical answer:</span> {{ question.canonical }}@if (question.answers.length > 1) { <span class="text-[#53615F]"> (also accepted: {{ question.answers.slice(1).join('; ') }})</span> }</p><p class="mt-2 text-xs leading-5 text-[#53615F]">{{ question.explanation }}</p></li>}</ol>
            <div class="mt-6 flex flex-col gap-3 sm:flex-row"><a routerLink="/2-bac/unit/5/grammar" class="inline-flex min-h-12 items-center justify-center rounded-lg border border-[#0A6B6B] bg-white px-5 font-extrabold text-[#075B5B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Review the lesson</a><button type="button" (click)="retry()" class="inline-flex min-h-12 items-center justify-center rounded-lg bg-[#F5A623] px-5 font-extrabold text-[#273A36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Try again</button></div>
          </section>
        }
      </div>
    </main>
  `,
})
export class Unit5GrammarTransformationsComponent {
  private readonly gate = inject(LoginGateService);
  protected readonly mode = inject(ActivatedRoute).snapshot.data['transformationLevel'] as 'simple' | 'advanced';
  protected readonly title = this.mode === 'simple' ? 'Passive Voice Transformations' : 'Advanced Passive Transformations';

  protected readonly simpleQuestions: TransformationQuestion[] = [
    { id: 1, level: 'simple', active: 'Many people speak French in Morocco.', passivePrompt: 'French ___.', answers: ['is spoken in Morocco', 'is spoken in Morocco by many people'], canonical: 'is spoken in Morocco', explanation: 'Present simple passive: am/is/are + past participle (spoken).' },
    { id: 2, level: 'simple', active: 'The mechanic repaired my father’s car yesterday.', passivePrompt: 'My father’s car ___.', answers: ['was repaired yesterday', 'was repaired yesterday by the mechanic'], canonical: 'was repaired yesterday', explanation: 'Past simple passive: was/were + past participle (repaired).' },
    { id: 3, level: 'simple', active: 'The teacher is correcting the exam papers now.', passivePrompt: 'The exam papers ___.', answers: ['are being corrected now', 'are being corrected now by the teacher'], canonical: 'are being corrected now', explanation: 'Present continuous passive: am/is/are being + past participle (corrected).' },
    { id: 4, level: 'simple', active: 'Someone was painting the classroom walls.', passivePrompt: 'The classroom walls ___.', answers: ['were being painted'], canonical: 'were being painted', explanation: 'Past continuous passive: was/were being + past participle (painted).' },
    { id: 5, level: 'simple', active: 'The association has built a new library.', passivePrompt: 'A new library ___.', answers: ['has been built', 'has been built by the association'], canonical: 'has been built', explanation: 'Present perfect passive: has/have been + past participle (built).' },
    { id: 6, level: 'simple', active: 'They had cancelled the flight before we arrived.', passivePrompt: 'The flight ___.', answers: ['had been cancelled before we arrived', 'had been canceled before we arrived', "'d been cancelled before we arrived", "'d been canceled before we arrived", 'had been cancelled by them before we arrived', 'had been canceled by them before we arrived', "'d been cancelled by them before we arrived", "'d been canceled by them before we arrived"], canonical: 'had been cancelled before we arrived', explanation: 'Past perfect passive: had been + past participle (cancelled/canceled). You can leave out they or use by them.' },
    { id: 7, level: 'simple', active: 'The ministry will announce the results next Monday.', passivePrompt: 'The results ___.', answers: ['will be announced next Monday', "'ll be announced next Monday", 'will be announced next Monday by the ministry', "'ll be announced next Monday by the ministry"], canonical: 'will be announced next Monday', explanation: 'Future simple passive: will be + past participle (announced).' },
    { id: 8, level: 'simple', active: 'Students must submit their projects on time.', passivePrompt: 'Projects ___.', answers: ['must be submitted on time', 'must be submitted on time by students'], canonical: 'must be submitted on time', explanation: 'Modal passive: must + be + past participle (submitted).' },
    { id: 9, level: 'simple', active: 'Parents should encourage their children to read.', passivePrompt: 'Children ___.', answers: ['should be encouraged to read', 'should be encouraged to read by their parents'], canonical: 'should be encouraged to read', explanation: 'Modal passive: should + be + past participle (encouraged).' },
    { id: 10, level: 'simple', active: 'You can download the application for free.', passivePrompt: 'The application ___.', answers: ['can be downloaded for free', 'can be downloaded for free by you'], canonical: 'can be downloaded for free', explanation: 'Modal passive: can + be + past participle (downloaded). You can leave out you or say by you.' },
  ];

  protected readonly advancedQuestions: TransformationQuestion[] = [
    { id: 11, level: 'advanced', active: 'A famous Moroccan architect designed this museum in Rabat in 2014.', passivePrompt: 'This museum ___.', answers: ['was designed in Rabat by a famous Moroccan architect in 2014', 'was designed in Rabat in 2014 by a famous Moroccan architect', 'was designed by a famous Moroccan architect in Rabat in 2014'], canonical: 'was designed in Rabat by a famous Moroccan architect in 2014', explanation: 'Past simple passive. Place markers (in Rabat) generally come before time markers (in 2014).' },
    { id: 12, level: 'advanced', active: 'The university gave the best female students laptops at the ceremony yesterday.', passivePrompt: 'The best female students ___.', answers: ['were given laptops at the ceremony yesterday', 'were given laptops at the ceremony yesterday by the university'], canonical: 'were given laptops at the ceremony yesterday', explanation: 'Past simple passive with two objects. Start with the people who received the laptops.' },
    { id: 13, level: 'advanced', active: 'People do not use landline phones in modern offices anymore.', passivePrompt: 'Landline phones ___.', answers: ['are not used in modern offices anymore', "aren't used in modern offices anymore"], canonical: 'are not used in modern offices anymore', explanation: 'Negative present simple passive: are not (or aren’t) + past participle.' },
    { id: 14, level: 'advanced', active: 'Did the local authorities organize the youth forum in Marrakesh last month?', passivePrompt: 'Was ___?', answers: ['the youth forum organized in Marrakesh last month', 'the youth forum organised in Marrakesh last month', 'the youth forum organized in Marrakesh last month by the local authorities', 'the youth forum organised in Marrakesh last month by the local authorities'], canonical: 'the youth forum organized in Marrakesh last month', explanation: 'Past simple passive question: Was + receiver + past participle. Keep the place before the time.' },
    { id: 15, level: 'advanced', active: 'Heavy rain has delayed several flights at the airport since this morning.', passivePrompt: 'Several flights ___.', answers: ['have been delayed at the airport by heavy rain since this morning', 'have been delayed at the airport since this morning by heavy rain'], canonical: 'have been delayed at the airport by heavy rain since this morning', explanation: 'Present perfect passive: have been + past participle. The flights are plural, so use have.' },
    { id: 16, level: 'advanced', active: 'The committee is going to hold the international conference in Tangier next year.', passivePrompt: 'The international conference ___.', answers: ['is going to be held in Tangier next year', "'s going to be held in Tangier next year", 'is going to be held in Tangier next year by the committee', "'s going to be held in Tangier next year by the committee"], canonical: 'is going to be held in Tangier next year', explanation: 'Going-to future passive: is/am/are going to be + past participle.' },
    { id: 17, level: 'advanced', active: 'Nobody has ever beaten our school team on this pitch.', passivePrompt: 'Our school team ___.', answers: ['has never been beaten on this pitch', "'s never been beaten on this pitch"], canonical: 'has never been beaten on this pitch', explanation: 'Present perfect passive. Put never between has and been.' },
    { id: 18, level: 'advanced', active: 'The fire brigade put out the fire in the factory quickly last night.', passivePrompt: 'The fire ___.', answers: ['in the factory was put out quickly last night', 'in the factory was put out quickly last night by the fire brigade', 'was put out quickly in the factory last night', 'was put out quickly in the factory last night by the fire brigade'], canonical: 'in the factory was put out quickly last night', explanation: 'Past simple passive. Keep the phrasal verb put out together.' },
    { id: 19, level: 'advanced', active: 'Will the technicians have installed the new Wi-Fi network in all classrooms by Friday?', passivePrompt: 'Will ___?', answers: ['the new Wi-Fi network have been installed in all classrooms by Friday', 'the new Wi-Fi network have been installed in all classrooms by Friday by the technicians'], canonical: 'the new Wi-Fi network have been installed in all classrooms by Friday', explanation: 'Future perfect passive question: Will + receiver + have been + past participle.' },
    { id: 20, level: 'advanced', active: 'Volunteers were distributing food boxes to poor families in the village all afternoon.', passivePrompt: 'Food boxes ___.', answers: ['were being distributed to poor families in the village all afternoon', 'were being distributed to poor families in the village all afternoon by volunteers'], canonical: 'were being distributed to poor families in the village all afternoon', explanation: 'Past continuous passive: were being + past participle. Food boxes is plural, so use were.' },
  ];

  private readonly allGroups = [
    { level: 'simple' as const, kicker: 'Exercise 1 · Simple forms', title: 'Build the passive sentence', questions: this.simpleQuestions },
    { level: 'advanced' as const, kicker: 'Exercise 2 · More challenging forms', title: 'Transform the full sentence', questions: this.advancedQuestions },
  ];
  protected readonly groups = computed(() => this.allGroups.filter((group) => group.level === this.mode));
  protected readonly questions = computed(() => this.mode === 'simple' ? this.simpleQuestions : this.advancedQuestions);
  protected readonly answers = signal<Record<number, string>>({});
  protected readonly checked = signal(false);
  protected readonly saveState = signal<SaveState>('idle');
  protected readonly answeredCount = computed(() => this.questions().filter((q) => Boolean(this.answers()[q.id]?.trim())).length);
  protected readonly allAnswered = computed(() => this.answeredCount() === this.questions().length);
  protected readonly score = computed(() => this.questions().filter((q) => this.isCorrect(q)).length);
  protected readonly scorePercent = computed(() => Math.round((this.score() / this.questions().length) * 100));

  protected answeredIn(level: TransformationQuestion['level']): number {
    return this.groups().find((group) => group.level === level)?.questions.filter((q) => Boolean(this.answers()[q.id]?.trim())).length ?? 0;
  }

  protected setAnswer(id: number, event: Event): void { this.answers.update((current) => ({ ...current, [id]: (event.target as HTMLInputElement).value })); }

  protected isCorrect(question: TransformationQuestion): boolean {
    const value = this.normalize(this.answers()[question.id] ?? '');
    return question.answers.some((answer) => this.normalize(answer) === value);
  }

  protected submit(): void { if (!this.allAnswered() || this.checked()) return; this.checked.set(true); void this.saveScore(); }

  protected async saveScore(): Promise<void> {
    this.saveState.set('saving');
    try {
      const choice: SaveChoice = await this.gate.requestSave({ unitNumber: 5, skill: 'GRAMMAR', score: this.score(), maxScore: this.questions().length, activityId: `grammar-unit-5:passive-transformations-${this.mode}` }, { allowSkip: true });
      this.saveState.set(choice === 'saved' ? 'saved' : choice === 'skipped' ? 'skipped' : 'cancelled');
    } catch { this.saveState.set('error'); }
  }

  protected retry(): void { this.answers.set({}); this.checked.set(false); this.saveState.set('idle'); }

  private normalize(value: string): string { return value.trim().toLowerCase().replace(/[.!?]+$/, '').replace(/\s+/g, ' '); }
}
