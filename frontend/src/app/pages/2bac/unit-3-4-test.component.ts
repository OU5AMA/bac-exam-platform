import { Component, computed, ElementRef, inject, signal, ViewChild } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

type Version = 'standard' | 'sen';
type TextQuestion = { id: string; prompt: string; senPrompt?: string; answers: string[]; points: number };
type ChoiceQuestion = { id: string; prompt: string; senPrompt?: string; options: string[]; answer: number; points: number };

@Component({
  selector: 'app-unit-34-test',
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="min-h-screen bg-[#F7F5F0] px-4 py-6 text-[#344C4B] sm:px-6 sm:py-10">
      <div class="mx-auto max-w-4xl">
        <a [routerLink]="['/2-bac/unit', unit, 'quizzes']" class="inline-flex min-h-11 items-center font-semibold text-[#0A6B6B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]">← Back to the test list</a>
        <header class="mt-5 rounded-2xl bg-[#0B3B3B] p-5 text-white sm:p-8">
          <p class="text-xs font-bold uppercase tracking-[.18em] text-[#F5C56D]">2nd Year Baccalaureate · Units 3 and 4</p>
          <h1 class="font-display mt-3 text-3xl font-extrabold sm:text-4xl">English Language Test</h1>
          <div class="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold"><span>Duration: 45 minutes</span><span>Mark: 20 points</span></div>
          <p class="mt-3 max-w-2xl text-sm leading-6 text-white/90">Vocabulary, cause, effect and purpose, and perfect tenses. Select a version before you begin.</p>
        </header>

        @if (!submitted()) {
          <section class="mt-5 rounded-2xl border border-[#DDE6E1] bg-white p-5 sm:p-6" aria-labelledby="version-title">
            <h2 id="version-title" class="font-display text-xl font-extrabold text-[#0B3B3B]">Choose your test version</h2>
            <div class="mt-3 grid gap-3 sm:grid-cols-2"><button type="button" (click)="version.set('standard')" [attr.aria-pressed]="version() === 'standard'" class="min-h-12 rounded-lg border px-4 py-3 text-left font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]" [class.border-[#0A6B6B]]="version() === 'standard'" [class.bg-[#E8F2F0]]="version() === 'standard'" [class.border-[#DDE6E1]]="version() !== 'standard'">Standard version</button><button type="button" (click)="version.set('sen')" [attr.aria-pressed]="version() === 'sen'" class="min-h-12 rounded-lg border px-4 py-3 text-left font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]" [class.border-[#0A6B6B]]="version() === 'sen'" [class.bg-[#E8F2F0]]="version() === 'sen'" [class.border-[#DDE6E1]]="version() !== 'sen'">SEN version</button></div>
            @if (version() === 'sen') { <p class="mt-3 text-sm leading-6 text-[#53615F]">This version uses shorter instructions, clearer prompts, and an extra time clue in one question. It tests the same skills and has the same mark.</p> }
          </section>

          <section class="mt-5 rounded-2xl border border-[#DDE6E1] bg-white p-5 sm:p-7" aria-labelledby="vocabulary-heading">
            <p class="text-xs font-extrabold uppercase tracking-[.15em] text-[#0A6B6B]">Section One · 7 points</p><h2 id="vocabulary-heading" class="font-display mt-1 text-2xl font-extrabold text-[#0B3B3B]">Vocabulary</h2>
            <h3 class="mt-5 font-bold text-[#0B3B3B]">Exercise 1 · Match each word with its meaning <span class="font-normal">(2 points)</span></h3>
            <p class="mt-2 text-sm leading-6 text-[#53615F]">Click a word, then click its matching meaning. You can change a pair at any time.</p>
            <div class="mt-3 grid gap-4 sm:grid-cols-2">
              <div class="space-y-2" role="group" aria-label="Words to match"><h4 class="text-sm font-bold text-[#0B3B3B]">Words</h4>@for (word of matchingWords; track word.id) {<button type="button" (click)="selectMatchWord(word.id)" [attr.aria-pressed]="isWordHighlighted(word.id)" class="flex min-h-12 w-full items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]" [class.border-[#176346]]="isWordHighlighted(word.id)" [class.bg-[#EAF5EF]]="isWordHighlighted(word.id)" [class.border-[#DDE6E1]]="!isWordHighlighted(word.id)" [class.bg-white]="!isWordHighlighted(word.id)"><span><strong>{{ word.number }}.</strong> {{ word.word }}</span><span class="text-xs font-semibold text-[#0A6B6B]">{{ textAnswers()[word.id] ? 'Matched: '+textAnswers()[word.id] : 'Choose' }}</span></button>}</div>
              <div class="space-y-2" role="group" aria-label="Meanings to match"><h4 class="text-sm font-bold text-[#0B3B3B]">Meanings</h4>@for (option of matchOptions; track option.letter) {<button type="button" (click)="selectMatchMeaning(option.letter)" [attr.aria-pressed]="isMeaningHighlighted(option.letter)" class="flex min-h-12 w-full items-start gap-3 rounded-lg border px-3 py-3 text-left text-sm leading-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]" [class.border-[#176346]]="isMeaningHighlighted(option.letter)" [class.bg-[#EAF5EF]]="isMeaningHighlighted(option.letter)" [class.border-[#DDE6E1]]="!isMeaningHighlighted(option.letter)" [class.bg-white]="!isMeaningHighlighted(option.letter)"><strong class="shrink-0">{{ option.letter }}.</strong><span>{{ option.meaning }}</span></button>}</div>
            </div><p class="sr-only" aria-live="polite">{{ matchStatus() }}</p>

            <h3 class="mt-7 font-bold text-[#0B3B3B]">Exercise 2 · Complete the sentences with words from the box <span class="font-normal">(3 points)</span></h3><p class="mt-1 text-sm leading-6">Use each word once: e-learning · vocational training · sustainable development · fossil fuels · inclusive education · recycling</p>
            <div class="mt-3 space-y-3">@for (question of vocabularyFill; track question.id; let i = $index) {<label class="block rounded-lg bg-[#FAFCFB] p-3 text-sm leading-6"><span class="font-semibold">{{ i + 1 }}. {{ prompt(question) }}</span><input [value]="textAnswers()[question.id] || ''" (input)="setTextAnswer(question.id,$event)" [attr.aria-label]="'Vocabulary answer '+(i+1)" class="mt-2 min-h-11 w-full rounded-lg border border-[#B9C9C3] bg-white px-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]" placeholder="Type the correct word or phrase"></label>}</div>

            <h3 class="mt-7 font-bold text-[#0B3B3B]">Exercise 3 · Choose the correct answer <span class="font-normal">(2 points)</span></h3>
            <div class="mt-3 space-y-3">@for (question of vocabularyChoice; track question.id; let i = $index) {<fieldset class="rounded-lg bg-[#FAFCFB] p-4"><legend class="font-semibold leading-6">{{ i + 1 }}. {{ prompt(question) }}</legend><div class="mt-2 grid gap-2 sm:grid-cols-3">@for (option of question.options; track option; let j = $index) {<label class="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-[#DDE6E1] bg-white px-3 py-2"><input type="radio" [name]="question.id" [checked]="choiceAnswers()[question.id] === j" (change)="setChoice(question.id,j)" class="h-4 w-4 accent-[#0A6B6B]"><span>{{ option }}</span></label>}</div></fieldset>}</div>
          </section>

          <section class="mt-5 rounded-2xl border border-[#DDE6E1] bg-white p-5 sm:p-7" aria-labelledby="functions-heading">
            <p class="text-xs font-extrabold uppercase tracking-[.15em] text-[#0A6B6B]">Section Two · 6 points</p><h2 id="functions-heading" class="font-display mt-1 text-2xl font-extrabold text-[#0B3B3B]">Functions: cause, effect and purpose</h2>
            <h3 class="mt-5 font-bold text-[#0B3B3B]">Exercise 1 · Choose the correct expression <span class="font-normal">(3 points)</span></h3>
            <div class="mt-3 space-y-3">@for (question of functionChoice; track question.id; let i = $index) {<fieldset class="rounded-lg bg-[#FAFCFB] p-4"><legend class="font-semibold leading-6">{{ i + 1 }}. {{ prompt(question) }}</legend><div class="mt-2 grid gap-2 sm:grid-cols-3">@for (option of question.options; track option; let j = $index) {<label class="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-[#DDE6E1] bg-white px-3 py-2"><input type="radio" [name]="question.id" [checked]="choiceAnswers()[question.id] === j" (change)="setChoice(question.id,j)" class="h-4 w-4 accent-[#0A6B6B]"><span>{{ option }}</span></label>}</div></fieldset>}</div>
            <h3 class="mt-7 font-bold text-[#0B3B3B]">Exercise 2 · Join the sentences using the expression <span class="font-normal">(3 points)</span></h3>
            <div class="mt-3 space-y-3">@for (question of functionJoin; track question.id; let i = $index) {<label class="block rounded-lg bg-[#FAFCFB] p-4 text-sm leading-6"><span class="font-semibold">{{ i + 1 }}. {{ prompt(question) }}</span><input [value]="textAnswers()[question.id] || ''" (input)="setTextAnswer(question.id,$event)" [attr.aria-label]="'Joined sentence '+(i+1)" class="mt-2 min-h-11 w-full rounded-lg border border-[#B9C9C3] bg-white px-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]" placeholder="Write one sentence using the expression"></label>}</div>
          </section>

          <section class="mt-5 rounded-2xl border border-[#DDE6E1] bg-white p-5 sm:p-7" aria-labelledby="grammar-heading">
            <p class="text-xs font-extrabold uppercase tracking-[.15em] text-[#0A6B6B]">Section Three · 7 points</p><h2 id="grammar-heading" class="font-display mt-1 text-2xl font-extrabold text-[#0B3B3B]">Grammar: the four perfect forms</h2>
            <h3 class="mt-5 font-bold text-[#0B3B3B]">Exercise 1 · Use the correct form of the verb in brackets <span class="font-normal">(4 points)</span></h3><p class="mt-1 text-sm">Use the time expression to help you.</p>
            <div class="mt-3 space-y-3">@for (question of grammarFill; track question.id; let i = $index) {<label class="block rounded-lg bg-[#FAFCFB] p-4 text-sm leading-6"><span class="font-semibold">{{ i + 1 }}. {{ prompt(question) }}</span><input [value]="textAnswers()[question.id] || ''" (input)="setTextAnswer(question.id,$event)" [attr.aria-label]="'Grammar answer '+(i+1)" class="mt-2 min-h-11 w-full rounded-lg border border-[#B9C9C3] bg-white px-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]" placeholder="Type the complete verb form"></label>}</div>
            <h3 class="mt-7 font-bold text-[#0B3B3B]">Exercise 2 · Choose the correct answer <span class="font-normal">(3 points)</span></h3>
            <div class="mt-3 space-y-3">@for (question of grammarChoice; track question.id; let i = $index) {<fieldset class="rounded-lg bg-[#FAFCFB] p-4"><legend class="font-semibold leading-6">{{ i + 1 }}. {{ prompt(question) }}</legend><div class="mt-2 grid gap-2 sm:grid-cols-1">@for (option of question.options; track option; let j = $index) {<label class="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-[#DDE6E1] bg-white px-3 py-2"><input type="radio" [name]="question.id" [checked]="choiceAnswers()[question.id] === j" (change)="setChoice(question.id,j)" class="h-4 w-4 accent-[#0A6B6B]"><span>{{ option }}</span></label>}</div></fieldset>}</div>
          </section>

          <div class="sticky bottom-3 z-10 mt-5 flex flex-col gap-3 rounded-2xl border border-[#DDE6E1] bg-white/95 p-4 shadow-lg backdrop-blur sm:flex-row sm:items-center sm:justify-between sm:p-5"><div><p class="text-sm font-semibold text-[#53615F]">{{ answeredCount() }} / {{ totalQuestions }} answers completed</p><p class="mt-1 text-xs text-[#53615F]">You can submit now. Unanswered items count as zero.</p></div><button type="button" (click)="submit()" class="inline-flex min-h-12 items-center justify-center rounded-lg bg-[#0A6B6B] px-5 font-extrabold text-white hover:bg-[#084F4F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Submit test</button></div>
        } @else {
          <section class="mt-5 rounded-2xl border border-[#DDE6E1] bg-white p-5 sm:p-8" aria-labelledby="results-title"><p class="text-xs font-extrabold uppercase tracking-[.15em] text-[#0A6B6B]">{{ version() === 'sen' ? 'SEN version' : 'Standard version' }} · Test complete</p><h2 id="results-title" class="font-display mt-2 text-3xl font-extrabold text-[#0B3B3B]">Your mark: {{ score() }} / 20</h2><p class="mt-2 leading-7">Review your responses and the suggested answers below.</p>
            <div class="mt-5 space-y-3">@for (item of reviewItems(); track item.id) {<button type="button" (click)="openReview(item.id)" aria-haspopup="dialog" [attr.aria-label]="'View feedback for '+item.label" class="flex min-h-16 w-full items-center justify-between gap-3 rounded-xl border border-[#DDE6E1] p-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]" [class.bg-[#EAF5EF]]="item.correct" [class.bg-[#FFF4DC]]="!item.correct"><span><span class="block font-bold text-[#0B3B3B]">{{ item.label }}</span><span class="mt-1 block text-xs font-semibold text-[#53615F]">{{ !item.response ? 'Not answered' : item.correct ? 'Correct' : 'Needs review' }} · {{ item.points }} {{ item.points === 1 ? 'point' : 'points' }}</span></span><span class="shrink-0 text-sm font-extrabold text-[#0A6B6B]">View feedback <span aria-hidden="true">↗</span></span></button>}</div>
            @if (selectedReview(); as item) {
              <dialog #feedbackDialog (close)="clearReview()" aria-labelledby="feedback-title" class="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl border-0 bg-transparent p-0 backdrop:bg-[#0B3B3B]/60">
                <section class="rounded-2xl border border-[#DDE6E1] bg-white p-5 shadow-2xl sm:p-7">
                  <div class="flex items-start justify-between gap-4"><div><p class="text-xs font-extrabold uppercase tracking-[.15em] text-[#0A6B6B]">{{ !item.response ? 'Not answered' : item.correct ? 'Correct answer' : 'Let’s review this answer' }} · {{ item.points }} {{ item.points === 1 ? 'point' : 'points' }}</p><h3 id="feedback-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B]">{{ item.label }}</h3></div><button type="button" (click)="closeReview()" aria-label="Close feedback" class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#B9C9C3] text-xl font-bold text-[#0B3B3B] hover:bg-[#F5F8F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">×</button></div>
                  <div class="mt-5 rounded-xl p-4" [class.bg-[#EAF5EF]]="item.correct" [class.bg-[#FFF4DC]]="!item.correct"><p class="text-sm leading-6"><strong>Question</strong><br>{{ item.question }}</p></div>
                  <p class="mt-4 text-sm leading-6"><strong>Your answer:</strong> {{ item.response || 'No answer' }}</p><p class="mt-2 text-sm leading-6"><strong>Suggested answer:</strong> {{ item.answer }}</p>
                  <div class="mt-4 rounded-xl border border-[#DDE6E1] bg-[#FAFCFB] p-4"><p class="font-bold text-[#0B3B3B]">Why</p><p class="mt-1 text-sm leading-6">{{ item.why }}</p>@if (!item.response) {<p class="mt-3 text-sm leading-6" role="status">No answer was entered for this item, so it received zero points. Review the suggested answer above.</p>} @else if (!item.correct) {<p class="mt-3 text-sm leading-6" role="status">Your answer did not match the needed meaning or verb form. Compare it with the clue and suggested answer above.</p>} @else {<p class="mt-3 text-sm font-semibold text-[#176346]" role="status">Your answer matches the expected answer.</p>}</div>
                </section>
              </dialog>
            }
            <button type="button" (click)="reset()" class="mt-6 inline-flex min-h-12 items-center justify-center rounded-lg bg-[#0A6B6B] px-5 font-extrabold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Take the test again</button>
          </section>
        }
      </div>
    </main>
  `,
})
export class Unit34TestComponent {
  private readonly route = inject(ActivatedRoute);
  protected readonly unit = Number(this.route.snapshot.paramMap.get('unitId')) === 4 ? 4 : 3;
  protected readonly version = signal<Version>('standard');
  protected readonly submitted = signal(false);
  protected readonly textAnswers = signal<Record<string, string>>({});
  protected readonly choiceAnswers = signal<Record<string, number>>({});
  protected readonly selectedMatch = signal<{ kind: 'word' | 'meaning'; id: string } | null>(null);
  protected readonly selectedReviewId = signal<string | null>(null);
  protected readonly selectedReview = computed(() => {
    const id = this.selectedReviewId();
    return id ? this.reviewItems().find((item) => item.id === id) ?? null : null;
  });
  protected readonly totalQuestions = 25;
  @ViewChild('feedbackDialog') private feedbackDialog?: ElementRef<HTMLDialogElement>;

  protected readonly matchingWords = [
    { id: 'match-illiteracy', number: 1, word: 'Illiteracy', answer: 'b' },
    { id: 'match-scholarship', number: 2, word: 'Scholarship', answer: 'c' },
    { id: 'match-solar', number: 3, word: 'Solar energy', answer: 'a' },
    { id: 'match-deforestation', number: 4, word: 'Deforestation', answer: 'd' },
  ];
  protected readonly matchOptions = [
    { letter: 'a', meaning: 'Energy obtained from the sun.' },
    { letter: 'b', meaning: 'The inability to read or write.' },
    { letter: 'c', meaning: 'Financial assistance given to students to continue their studies.' },
    { letter: 'd', meaning: 'The destruction or removal of large areas of forests.' },
  ];
  protected readonly vocabularyFill: TextQuestion[] = [
    { id: 'vocab-fill-1', prompt: '__________ allows students to study using digital platforms and the internet.', senPrompt: '__________ helps students learn using computers and the internet.', answers: ['e-learning', 'elearning'], points: 0.5 },
    { id: 'vocab-fill-2', prompt: '__________ provides learners with professional skills to prepare for specific jobs.', senPrompt: '__________ teaches people skills they need for specific jobs.', answers: ['vocational training'], points: 0.5 },
    { id: 'vocab-fill-3', prompt: '__________ ensures that students with different abilities and needs can learn together.', senPrompt: '__________ allows students with different abilities and needs to learn together.', answers: ['inclusive education'], points: 0.5 },
    { id: 'vocab-fill-4', prompt: 'Governments should promote __________ to protect the environment while meeting people’s needs.', senPrompt: 'Governments should promote __________ to protect the environment and meet people’s needs.', answers: ['sustainable development'], points: 0.5 },
    { id: 'vocab-fill-5', prompt: 'Coal, oil, and natural gas are examples of __________.', senPrompt: 'Coal, oil, and natural gas are __________.', answers: ['fossil fuels'], points: 0.5 },
    { id: 'vocab-fill-6', prompt: '__________ helps reduce waste by turning used materials into new products.', senPrompt: '__________ turns used materials into new products.', answers: ['recycling'], points: 0.5 },
  ];
  protected readonly vocabularyChoice: ChoiceQuestion[] = [
    { id: 'vocab-choice-1', prompt: 'People who have successfully completed university studies and obtained their qualifications are called:', senPrompt: 'People who have completed university studies are called:', options: ['graduates', 'undergraduates', 'postgraduates'], answer: 0, points: 1 },
    { id: 'vocab-choice-2', prompt: 'The gradual increase in the Earth’s average temperature is called:', options: ['climate change', 'global warming', 'the greenhouse effect'], answer: 1, points: 1 },
  ];
  protected readonly functionChoice: ChoiceQuestion[] = [
    { id: 'function-choice-1', prompt: 'Many rural areas suffer from illiteracy ______ the lack of educational facilities.', senPrompt: 'Many rural areas suffer from illiteracy ______ the lack of schools.', options: ['because', 'because of', 'so that'], answer: 1, points: 1 },
    { id: 'function-choice-2', prompt: 'Factories release harmful gases into the atmosphere. ______, air pollution is increasing.', senPrompt: 'Factories release harmful gases into the air. ______, air pollution is increasing.', options: ['In order to', 'As a result', 'Because of'], answer: 1, points: 1 },
    { id: 'function-choice-3', prompt: 'Governments should invest in renewable energy ______ reduce dependence on fossil fuels.', senPrompt: 'Governments should invest in renewable energy ______ reduce the use of fossil fuels.', options: ['consequently', 'due to', 'in order to'], answer: 2, points: 1 },
  ];
  protected readonly functionJoin: TextQuestion[] = [
    { id: 'function-join-1', prompt: 'University tuition fees are very expensive. Many students cannot afford higher education. (because of)', senPrompt: 'University fees are very expensive. Many students cannot afford higher education. (because of)', answers: ['because of'], points: 1 },
    { id: 'function-join-2', prompt: 'People should recycle plastic and paper. They want to reduce environmental pollution. (so that)', senPrompt: 'People should recycle plastic and paper. They want to reduce pollution. (so that)', answers: ['so that'], points: 1 },
    { id: 'function-join-3', prompt: 'Deforestation is increasing. Many animal species are losing their natural habitats. (as a result)', senPrompt: 'Deforestation is increasing. Many animals are losing their natural homes. (as a result)', answers: ['as a result'], points: 1 },
  ];
  protected readonly grammarFill: TextQuestion[] = [
    { id: 'grammar-fill-1', prompt: 'By the time students arrived at school, the teacher __________ the lesson. (already / start)', senPrompt: 'By the time students arrived at school, the teacher __________ the lesson. (already / start)', answers: ['had already started'], points: 1 },
    { id: 'grammar-fill-2', prompt: 'Environmental activists were exhausted because they __________ on the campaign for several hours. (work)', senPrompt: 'The environmental activists were tired because they __________ on the campaign for several hours. (work)', answers: ['had been working'], points: 1 },
    { id: 'grammar-fill-3', prompt: 'By 2030, the government __________ solar panels in many public schools. (install)', senPrompt: 'By 2030, the government __________ solar panels in many public schools. (install)', answers: ['will have installed'], points: 1 },
    { id: 'grammar-fill-4', prompt: 'By next September, she __________ at university for three years. (study)', senPrompt: 'By next September, she __________ at university for three years. (study)', answers: ['will have been studying'], points: 1 },
  ];
  protected readonly grammarChoice: ChoiceQuestion[] = [
    { id: 'grammar-choice-1', prompt: 'When we arrived at the conference, the speaker __________ about sustainable development for twenty minutes before we arrived.', senPrompt: 'When we arrived at the conference, the speaker __________ about sustainable development. He had started twenty minutes earlier and was still speaking.', options: ['had already spoken', 'had already been speaking', 'will have spoken'], answer: 1, points: 1 },
    { id: 'grammar-choice-2', prompt: 'By the end of this year, scientists __________ new ways to produce renewable energy.', options: ['had discovered', 'will have discovered', 'had been discovering'], answer: 1, points: 1 },
    { id: 'grammar-choice-3', prompt: 'Before the government introduced the new educational programme, many children __________ without access to basic education for years.', options: ['had been living', 'will have lived', 'have lived'], answer: 0, points: 1 },
  ];

  protected readonly answeredCount = computed(() => Object.values(this.textAnswers()).filter((value) => value.trim()).length + Object.keys(this.choiceAnswers()).length);
  protected readonly score = computed(() => {
    let points = 0;
    for (const word of this.matchingWords) if (this.textAnswers()[word.id] === word.answer) points += 0.5;
    for (const question of this.vocabularyFill) if (this.isTextCorrect(this.textAnswers()[question.id], question.answers)) points += question.points;
    for (const question of [...this.vocabularyChoice, ...this.functionChoice, ...this.grammarChoice]) if (this.choiceAnswers()[question.id] === question.answer) points += question.points;
    for (const question of this.functionJoin) if (this.isJoinCorrect(question.id, this.textAnswers()[question.id])) points += question.points;
    for (const question of this.grammarFill) if (this.isTextCorrect(this.textAnswers()[question.id], question.answers)) points += question.points;
    return points;
  });

  protected prompt(question: { prompt: string; senPrompt?: string }): string { return this.version() === 'sen' && question.senPrompt ? question.senPrompt : question.prompt; }
  protected setTextAnswer(id: string, event: Event): void { this.textAnswers.update((current) => ({ ...current, [id]: (event.target as HTMLInputElement).value })); }
  protected setChoice(id: string, index: number): void { this.choiceAnswers.update((current) => ({ ...current, [id]: index })); }
  protected matchStatus(): string {
    const selected = this.selectedMatch();
    if (!selected) return 'Select a word, then select its matching meaning.';
    return selected.kind === 'word' ? 'Word selected. Now select a meaning.' : 'Meaning selected. Now select a word.';
  }
  protected isWordHighlighted(id: string): boolean {
    const selected = this.selectedMatch();
    return Boolean(this.textAnswers()[id])
      || (selected?.kind === 'word' && selected.id === id)
      || (selected?.kind === 'meaning' && this.textAnswers()[id] === selected.id);
  }
  protected isMeaningHighlighted(letter: string): boolean {
    const selected = this.selectedMatch();
    return Object.values(this.textAnswers()).includes(letter)
      || (selected?.kind === 'meaning' && selected.id === letter)
      || (selected?.kind === 'word' && this.textAnswers()[selected.id] === letter)
  }
  protected selectMatchWord(id: string): void {
    const selected = this.selectedMatch();
    if (selected?.kind === 'meaning') { this.assignMatch(id, selected.id); return; }
    this.selectedMatch.set(selected?.kind === 'word' && selected.id === id ? null : { kind: 'word', id });
  }
  protected selectMatchMeaning(letter: string): void {
    const selected = this.selectedMatch();
    if (selected?.kind === 'word') { this.assignMatch(selected.id, letter); return; }
    this.selectedMatch.set(selected?.kind === 'meaning' && selected.id === letter ? null : { kind: 'meaning', id: letter });
  }
  private assignMatch(wordId: string, letter: string): void {
    this.textAnswers.update((current) => {
      const next = { ...current };
      for (const word of this.matchingWords) if (word.id !== wordId && next[word.id] === letter) delete next[word.id];
      next[wordId] = letter;
      return next;
    });
    this.selectedMatch.set(null);
  }
  protected submit(): void { this.submitted.set(true); }
  protected openReview(id: string): void {
    this.selectedReviewId.set(id);
    setTimeout(() => {
      const dialog = this.feedbackDialog?.nativeElement;
      if (dialog && !dialog.open) dialog.showModal();
    });
  }
  protected closeReview(): void { this.feedbackDialog?.nativeElement.close(); }
  protected clearReview(): void { this.selectedReviewId.set(null); }

  protected reviewItems() {
    const items: { id: string; label: string; question: string; response: string; answer: string; correct: boolean; points: number; why: string }[] = [];
    for (const word of this.matchingWords) {
      const meaning: Record<string, string> = { a: 'Energy that comes from the sun.', b: 'The inability to read or write.', c: 'Money or financial help for a student’s education.', d: 'The destruction or removal of large areas of forests.' };
      const response = this.textAnswers()[word.id] ?? '';
      items.push({ id: word.id, label: `Vocabulary · Match ${word.word}`, question: `Match “${word.word}” with the correct meaning.`, response, answer: word.answer, correct: response === word.answer, points: 0.5, why: this.explanation(word.id) });
      items[items.length - 1].answer = `${word.answer}. ${meaning[word.answer]}`;
    }
    for (const q of this.vocabularyFill) items.push(this.textReview('Vocabulary · Complete the sentence', q, this.textAnswers()[q.id] ?? ''));
    for (const q of this.vocabularyChoice) items.push(this.choiceReview('Vocabulary · Choose an answer', q));
    for (const q of this.functionChoice) items.push(this.choiceReview('Functions · Choose an expression', q));
    for (const q of this.functionJoin) items.push({ id: q.id, label: 'Functions · Join the sentences', question: this.prompt(q), response: this.textAnswers()[q.id] ?? '', answer: this.joinSuggestion(q.id), correct: this.isJoinCorrect(q.id, this.textAnswers()[q.id]), points: q.points, why: this.explanation(q.id) });
    for (const q of this.grammarFill) items.push(this.textReview('Grammar · Complete the verb form', q, this.textAnswers()[q.id] ?? ''));
    for (const q of this.grammarChoice) items.push(this.choiceReview('Grammar · Choose a tense', q));
    return items;
  }

  protected reset(): void { this.closeReview(); this.selectedReviewId.set(null); this.selectedMatch.set(null); this.textAnswers.set({}); this.choiceAnswers.set({}); this.submitted.set(false); this.version.set('standard'); }

  private textReview(label: string, q: TextQuestion, response: string) { return { id: q.id, label, question: this.prompt(q), response, answer: q.answers[0], correct: this.isTextCorrect(response, q.answers), points: q.points, why: this.explanation(q.id) }; }
  private choiceReview(label: string, q: ChoiceQuestion) { const selected = this.choiceAnswers()[q.id]; return { id: q.id, label, question: this.prompt(q), response: selected === undefined ? '' : q.options[selected], answer: q.options[q.answer], correct: selected === q.answer, points: q.points, why: this.explanation(q.id) }; }
  private isTextCorrect(value: string | undefined, answers: string[]): boolean { const normalized = this.normalize(value ?? ''); return !!normalized && answers.some((answer) => this.normalize(answer) === normalized); }
  private isJoinCorrect(id: string, value: string | undefined): boolean {
    const answer = this.normalize(value ?? '');
    if (id === 'function-join-1') return answer.includes('because of') && answer.includes('tuition') && answer.includes('cannot afford');
    if (id === 'function-join-2') return answer.includes('so that') && answer.includes('recycl') && answer.includes('pollution');
    return answer.includes('as a result') && answer.includes('deforestation') && (answer.includes('habitat') || answer.includes('natural home'));
  }
  private joinSuggestion(id: string): string {
    if (id === 'function-join-1') return 'Many students cannot afford higher education because of high university tuition fees.';
    if (id === 'function-join-2') return 'People should recycle plastic and paper so that they can reduce environmental pollution.';
    return 'Deforestation is increasing. As a result, many animal species are losing their natural habitats.';
  }
  private explanation(id: string): string {
    const explanations: Record<string, string> = {
      'match-illiteracy': 'Illiteracy means being unable to read or write.',
      'match-scholarship': 'A scholarship is financial help that lets a student continue their education.',
      'match-solar': 'Solar energy comes from sunlight.',
      'match-deforestation': 'Deforestation is the loss or removal of large areas of forest.',
      'vocab-fill-1': 'E-learning uses digital platforms and the internet for learning.',
      'vocab-fill-2': 'Vocational training teaches practical skills for a particular job.',
      'vocab-fill-3': 'Inclusive education helps students with different needs learn together.',
      'vocab-fill-4': 'Sustainable development meets people’s needs while protecting the environment.',
      'vocab-fill-5': 'Coal, oil, and natural gas are fossil fuels.',
      'vocab-fill-6': 'Recycling turns used materials into new products and reduces waste.',
      'vocab-choice-1': 'Graduates have completed their university studies and qualifications. Undergraduates are still studying for a first degree.',
      'vocab-choice-2': 'Global warming is the gradual rise in the Earth’s average temperature.',
      'function-choice-1': 'Because of comes before a noun phrase such as “the lack of schools.” Because is followed by a full clause.',
      'function-choice-2': 'As a result introduces an effect or consequence.',
      'function-choice-3': 'In order to is followed by a base verb and explains the purpose of an action.',
      'function-join-1': 'Because of introduces the cause. The high tuition fees are the cause; students’ difficulty paying is the result.',
      'function-join-2': 'So that introduces a purpose. Recycling is done with the aim of reducing pollution.',
      'function-join-3': 'As a result introduces the consequence. Habitat loss follows the increase in deforestation.',
      'grammar-fill-1': 'The lesson started before the students arrived, so use Past Perfect: had + past participle.',
      'grammar-fill-2': 'Several hours gives a duration continuing up to a past moment. Use Past Perfect Continuous: had been + verb-ing.',
      'grammar-fill-3': 'By 2030 sets a future deadline. Use Future Perfect for an action completed before that point: will have + past participle.',
      'grammar-fill-4': 'For three years gives a duration up to a future point. Use Future Perfect Continuous: will have been + verb-ing.',
      'grammar-choice-1': 'The speaker was still speaking, and the sentence gives a duration of twenty minutes. Use Past Perfect Continuous.',
      'grammar-choice-2': 'By the end of this year sets a future deadline. The discovery is viewed as complete by then, so use Future Perfect.',
      'grammar-choice-3': 'The children’s situation continued for years up to a past event. Use Past Perfect Continuous.',
    };
    return explanations[id] ?? 'Check the key word and the meaning of the sentence, then compare it with the suggested answer.';
  }
  private normalize(value: string): string { return value.toLowerCase().trim().replace(/[.,!?']/g, '').replace(/\s+/g, ' '); }
}
