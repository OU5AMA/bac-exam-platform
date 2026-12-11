import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

interface VocabularyWord {
  id: number;
  word: string;
  darijaGloss: string | null;
}

interface VocabularyLesson {
  unitNumber: number;
  words: VocabularyWord[];
}

interface MatchPair {
  id: number;
  english: string;
  arabic: string;
}

type ProgressSaveState = 'idle' | 'saving' | 'saved' | 'error';

@Component({
  selector: 'app-vocabulary-matching',
  standalone: true,
  imports: [RouterLink],
  styles: [`
    @keyframes match-shake {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-4px); }
      75% { transform: translateX(4px); }
    }
    .match-shake { animation: match-shake 220ms ease-in-out 2; }
    @media (prefers-reduced-motion: reduce) { .match-shake { animation: none; } }
  `],
  template: `
    <main class="min-h-screen bg-[#F7F5F0] px-4 py-6 text-[#344C4B] sm:px-6 sm:py-10 lg:px-10">
      <div class="mx-auto max-w-4xl">
        <a [routerLink]="['/2-bac/unit', unitNumber()]" class="inline-flex min-h-11 items-center rounded-md text-sm font-semibold text-[#0A6B6B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]">
          <span aria-hidden="true" class="mr-2">←</span> Back to Unit {{ unitNumber() }}
        </a>

        <header class="mt-5 rounded-2xl bg-[#0B3B3B] p-6 text-white shadow-sm sm:p-8">
          <p class="text-xs font-bold uppercase tracking-[.18em] text-[#F5C56D]">Unit {{ unitNumber() }} · Vocabulary</p>
          <h1 class="font-display mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Match the words</h1>
          <p class="mt-3 max-w-2xl text-sm leading-6 text-white/90 sm:text-base">Choose an English word, then tap its Arabic translation. Match all six to finish the round.</p>
          @if (!loading() && (pairs().length === 6 || roundExhausted())) {
            <div class="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p class="m-0 rounded-full bg-white/15 px-4 py-2 text-sm font-bold" aria-live="polite">{{ matchedCount() }} / 6 matched</p>
              @if (!roundExhausted()) { <button type="button" (click)="newRound()" [disabled]="progressState() === 'saving'" class="inline-flex min-h-11 items-center rounded-lg bg-[#F5A623] px-4 py-2 text-sm font-extrabold text-[#273A36] hover:bg-[#F7B94B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-wait disabled:opacity-70">New round <span class="ml-2" aria-hidden="true">↻</span></button> }
            </div>
          }
        </header>

        @if (loading()) {
          <div class="mt-6 animate-pulse space-y-4" aria-label="Loading vocabulary" aria-busy="true"><div class="h-10 w-1/3 rounded bg-[#DDE6E1]"></div><div class="grid gap-4 md:grid-cols-2"><div class="h-72 rounded-2xl bg-white"></div><div class="h-72 rounded-2xl bg-white"></div></div></div>
        } @else if (error()) {
          <section class="mt-6 rounded-2xl border border-[#D9958C] bg-white p-6" role="alert">
            <h2 class="font-display text-xl font-bold text-[#0B3B3B]">Vocabulary isn’t available</h2>
            <p class="mt-2">{{ error() }}</p>
            <button type="button" (click)="loadVocabulary()" class="mt-3 inline-flex min-h-11 items-center rounded-lg bg-[#0A6B6B] px-4 font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Try again</button>
          </section>
        } @else if (pairs().length < 6 && !roundExhausted()) {
          <section class="mt-6 rounded-2xl border border-[#E5E7E5] bg-white p-6" role="status">
            <h2 class="font-display text-xl font-bold text-[#0B3B3B]">More vocabulary is needed</h2>
            <p class="mt-2 leading-6">This unit needs at least six words with Arabic translations before a matching round can start.</p>
            <a [routerLink]="['/2-bac/unit', unitNumber(), 'vocabulary']" class="mt-3 inline-flex min-h-11 items-center font-bold text-[#0A6B6B] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Review vocabulary lesson</a>
          </section>
        } @else {
          <p class="sr-only" aria-live="polite">{{ feedback() }}</p>
          @if (progressState() === 'saved') {
            <p class="mt-5 rounded-xl border border-[#A8D3BE] bg-[#EAF7EF] p-4 text-sm font-bold text-[#176346]" role="status">Round complete. Your score was saved.</p>
          } @else if (progressState() === 'saving') {
            <p class="mt-5 rounded-xl border border-[#DDE6E1] bg-white p-4 text-sm font-semibold" role="status">Round complete. Saving your score…</p>
          } @else if (progressState() === 'error') {
            <div class="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D9958C] bg-white p-4" role="alert">
              <p class="m-0 text-sm font-semibold">Round complete, but the score could not be saved.</p>
              <button type="button" (click)="saveProgress()" class="inline-flex min-h-10 items-center rounded-lg bg-[#0A6B6B] px-4 text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Retry save</button>
            </div>
          } @else {
            <p class="mt-5 rounded-xl border border-[#DDE6E1] bg-white p-4 text-sm font-semibold" role="status">{{ feedback() }}</p>
          }
          @if (roundExhausted()) {
            <div class="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F0C781] bg-[#FFF7E8] p-4" role="status">
              <p class="m-0 text-sm font-semibold text-[#71420C]">Incorrect tiles are locked. Match the remaining tiles to finish this round.</p>
            </div>
          }

          <div class="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
            <section aria-labelledby="english-tiles-heading" class="rounded-2xl border border-[#E1E8E3] bg-white p-4 shadow-sm sm:p-5">
              <h2 id="english-tiles-heading" class="font-display mb-3 text-lg font-extrabold text-[#0B3B3B]">English</h2>
              <div class="grid gap-2.5">
                @for (pair of pairs(); track pair.id) {
                  <button type="button" (click)="chooseEnglish(pair.id)" [disabled]="matchedIds().has(pair.id) || checking()" [attr.aria-label]="pair.english + (matchedIds().has(pair.id) ? ', matched' : '')" [attr.aria-pressed]="selectedEnglishId() === pair.id" [class]="tileClasses(pair.id, 'english')" class="min-h-14 w-full rounded-xl border px-4 py-3 text-left font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B] disabled:cursor-default">
                    {{ pair.english }}
                  </button>
                }
                @for (pair of wrongEnglishTiles(); track pair.id) {
                  <button type="button" disabled [attr.aria-label]="pair.english + ', incorrect match, locked'" [class]="tileClasses(pair.id, 'english')" class="min-h-14 w-full rounded-xl border px-4 py-3 text-left font-bold disabled:cursor-not-allowed"><span aria-hidden="true">{{ pair.english }}</span><span class="sr-only">Incorrect match, locked.</span></button>
                }
              </div>
            </section>

            <section aria-labelledby="arabic-tiles-heading" class="rounded-2xl border border-[#E1E8E3] bg-white p-4 shadow-sm sm:p-5">
              <h2 id="arabic-tiles-heading" class="font-display mb-3 text-lg font-extrabold text-[#0B3B3B]">العربية</h2>
              <div class="grid gap-2.5">
                @for (pair of arabicTiles(); track pair.id) {
                  <button type="button" (click)="chooseArabic(pair.id)" [disabled]="matchedIds().has(pair.id) || checking()" [attr.aria-label]="pair.arabic + (matchedIds().has(pair.id) ? ', matched' : '')" [attr.aria-pressed]="selectedArabicId() === pair.id" [class]="tileClasses(pair.id, 'arabic')" class="min-h-14 w-full rounded-xl border px-4 py-3 text-right font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B] disabled:cursor-default" lang="ar" dir="rtl">
                    {{ pair.arabic }}
                  </button>
                }
                @for (pair of wrongArabicTiles(); track pair.id) {
                  <button type="button" disabled [attr.aria-label]="pair.arabic + ', incorrect match, locked'" [class]="tileClasses(pair.id, 'arabic')" class="min-h-14 w-full rounded-xl border px-4 py-3 text-right font-bold disabled:cursor-not-allowed" lang="ar" dir="rtl"><span aria-hidden="true">{{ pair.arabic }}</span><span class="sr-only">Incorrect match, locked.</span></button>
                }
              </div>
            </section>
          </div>

        }
      </div>
    </main>
  `,
})
export class VocabularyMatchingComponent {
  private readonly http = inject(HttpClient);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly unitNumber = computed(() => Number(this.route.snapshot.paramMap.get('unitId')) || 1);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly sourceWords = signal<VocabularyWord[]>([]);
  protected readonly pairs = signal<MatchPair[]>([]);
  protected readonly arabicTiles = signal<MatchPair[]>([]);
  protected readonly wrongEnglishTiles = signal<MatchPair[]>([]);
  protected readonly wrongArabicTiles = signal<MatchPair[]>([]);
  protected readonly usedRoundIds = signal(new Set<number>());
  protected readonly roundExhausted = signal(false);
  protected readonly matchedIds = signal(new Set<number>());
  protected readonly selectedEnglishId = signal<number | null>(null);
  protected readonly selectedArabicId = signal<number | null>(null);
  protected readonly wrongIds = signal(new Set<number>());
  protected readonly checking = signal(false);
  protected readonly feedback = signal('Choose an English word, then choose its Arabic match.');
  protected readonly progressState = signal<ProgressSaveState>('idle');
  protected readonly matchedCount = computed(() => this.matchedIds().size);
  protected readonly isComplete = computed(() => this.roundExhausted()
    ? this.matchedCount() === this.pairs().length
    : this.pairs().length === 6 && this.matchedCount() === 6);

  constructor() { this.loadVocabulary(); }

  protected loadVocabulary(): void {
    this.loading.set(true);
    this.error.set('');
    this.http.get<VocabularyLesson>(`/api/vocabulary/unit/${this.unitNumber()}`).subscribe({
      next: (lesson) => {
        this.sourceWords.set(lesson.words ?? []);
        this.loading.set(false);
        this.newRound();
      },
      error: () => {
        this.error.set('This unit has no vocabulary list yet. Try another unit or return later.');
        this.loading.set(false);
      },
    });
  }

  protected newRound(): void {
    const candidates = this.availablePairs();
    if (candidates.length < 6) {
      this.pairs.set([]);
      this.arabicTiles.set([]);
      this.wrongEnglishTiles.set([]);
      this.wrongArabicTiles.set([]);
      this.roundExhausted.set(false);
      this.feedback.set('This unit needs at least six unique vocabulary words with Arabic translations.');
      return;
    }

    const shuffled = this.shuffle(candidates);
    const previousSignature = this.readPreviousRoundSignature();
    let selected = shuffled.slice(0, 6);
    if (candidates.length > 6 && this.roundSignature(selected) === previousSignature) {
      selected = [...selected.slice(0, 5), shuffled[6]];
      selected = this.shuffle(selected);
    }
    this.writePreviousRoundSignature(this.roundSignature(selected));
    this.pairs.set(selected);
    this.arabicTiles.set(this.shuffle(selected));
    this.wrongEnglishTiles.set([]);
    this.wrongArabicTiles.set([]);
    this.usedRoundIds.set(new Set(selected.map((pair) => pair.id)));
    this.roundExhausted.set(false);
    this.matchedIds.set(new Set());
    this.selectedEnglishId.set(null);
    this.selectedArabicId.set(null);
    this.wrongIds.set(new Set());
    this.checking.set(false);
    this.progressState.set('idle');
    this.feedback.set('Choose an English word, then choose its Arabic match.');
  }

  protected chooseEnglish(id: number): void {
    if (this.checking() || this.matchedIds().has(id)) return;
    this.selectedEnglishId.set(id);
    this.selectedArabicId.set(null);
    this.feedback.set('Now choose the matching Arabic translation.');
  }

  protected chooseArabic(id: number): void {
    if (this.checking() || this.matchedIds().has(id)) return;
    const englishId = this.selectedEnglishId();
    if (englishId === null) {
      this.feedback.set('Select an English word first.');
      return;
    }
    this.selectedArabicId.set(id);
    if (englishId === id) {
      const next = new Set(this.matchedIds()).add(id);
      this.matchedIds.set(next);
      this.selectedEnglishId.set(null);
      this.selectedArabicId.set(null);
      this.feedback.set(this.isComplete() ? 'All available pairs matched!' : 'Correct match. Choose another English word.');
      if (this.isComplete()) this.saveProgress();
      return;
    }

    this.checking.set(true);
    const englishPair = this.pairs().find((pair) => pair.id === englishId);
    const arabicPair = this.arabicTiles().find((pair) => pair.id === id);
    if (!englishPair || !arabicPair) {
      this.checking.set(false);
      return;
    }

    this.wrongIds.update((wrong) => new Set([...wrong, englishId, id]));
    this.wrongEnglishTiles.update((tiles) => [...tiles, englishPair]);
    this.wrongArabicTiles.update((tiles) => [...tiles, arabicPair]);
    const remainingPairs = this.pairs().filter((pair) => pair.id !== englishId && pair.id !== id);
    const used = this.usedRoundIds();
    const unused = this.shuffle(this.availablePairs().filter((pair) => !used.has(pair.id)));
    const replacements = unused.slice(0, 2);
    this.selectedEnglishId.set(null);
    this.selectedArabicId.set(null);
    this.checking.set(false);

    if (replacements.length < 2) {
      this.pairs.set(remainingPairs);
      this.arabicTiles.set(this.shuffle(remainingPairs));
      this.roundExhausted.set(true);
      this.feedback.set('The incorrect tiles are locked. Start a new round to continue matching.');
      return;
    }

    for (const pair of replacements) used.add(pair.id);
    this.usedRoundIds.set(new Set(used));
    const nextPairs = this.shuffle([...remainingPairs, ...replacements]);
    this.pairs.set(nextPairs);
    this.arabicTiles.set(this.shuffle(nextPairs));
    this.feedback.set('That pair was incorrect. Those tiles are locked; two unused pairs have been added.');
  }

  protected saveProgress(): void {
    if (!this.isComplete() || this.progressState() === 'saving' || this.progressState() === 'saved') return;
    this.progressState.set('saving');
    this.http.post('/api/progress/save', {
      unitNumber: this.unitNumber(),
      skill: 'VOCABULARY',
      score: this.matchedCount(),
      maxScore: 6,
    }).subscribe({
      next: () => {
        this.progressState.set('saved');
        void this.router.navigateByUrl(this.returnUrl(), { replaceUrl: true });
      },
      error: () => this.progressState.set('error'),
    });
  }

  private returnUrl(): string {
    const destination = this.route.snapshot.queryParamMap.get('returnTo');
    return destination === 'dashboard' ? '/dashboard' : `/2-bac/unit/${this.unitNumber()}/vocabulary`;
  }

  protected tileClasses(id: number, side: 'english' | 'arabic'): string {
    const matched = this.matchedIds().has(id);
    const wrong = this.wrongIds().has(id);
    const selected = side === 'english' ? this.selectedEnglishId() === id : this.selectedArabicId() === id;
    if (matched) return 'border-[#8BC7A5] bg-[#EAF7EF] text-[#176346]';
    if (wrong) return 'match-shake border-[#D9958C] bg-[#FCEBE9] text-[#9B3D2D]';
    if (selected) return 'border-[#0A6B6B] bg-[#E8F2F0] text-[#0B3B3B] ring-2 ring-[#0A6B6B]/20';
    return 'border-[#DDE6E1] bg-[#FAFCFB] text-[#173E3D] hover:border-[#7BB5A7] hover:bg-[#F1F8F5]';
  }

  private shuffle<T>(items: T[]): T[] {
    const shuffled = [...items];
    for (let index = shuffled.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
    }
    return shuffled;
  }

  private roundSignature(pairs: MatchPair[]): string {
    return pairs.map((pair) => pair.id).sort((a, b) => a - b).join(',');
  }

  private availablePairs(): MatchPair[] {
    const uniqueWords = new Map<string, MatchPair>();
    for (const word of this.sourceWords()) {
      const english = word.word?.trim();
      const arabic = word.darijaGloss?.trim()?.split('/')[0].trim();
      if (!english || !arabic) continue;
      const normalized = english.toLocaleLowerCase();
      if (!uniqueWords.has(normalized)) uniqueWords.set(normalized, { id: word.id, english, arabic });
    }
    return [...uniqueWords.values()];
  }

  private storageKey(): string { return `vocabulary-match-unit-${this.unitNumber()}-previous-round`; }

  private readPreviousRoundSignature(): string {
    try { return typeof sessionStorage === 'undefined' ? '' : sessionStorage.getItem(this.storageKey()) ?? ''; }
    catch { return ''; }
  }

  private writePreviousRoundSignature(signature: string): void {
    try { if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(this.storageKey(), signature); }
    catch { /* Round selection still works when session storage is unavailable. */ }
  }
}
