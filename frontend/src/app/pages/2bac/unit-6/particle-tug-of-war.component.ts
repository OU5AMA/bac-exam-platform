import { Component, ElementRef, OnDestroy, ViewChild, computed, inject, signal } from '@angular/core';

import { PARTICLES, PARTICLE_BADGE_CLASSES, TUG_PROMPTS, Particle } from './phrasal-verbs-data';
import { Unit6PhrasalVerbsProgressService } from './phrasal-verbs-progress.service';

type GameState = 'ready' | 'playing' | 'complete';

@Component({
  selector: 'app-unit-6-particle-tug-of-war',
  standalone: true,
  template: `
    <article class="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-[#E8E2D8] bg-white shadow-md">
      <header class="flex flex-wrap items-start justify-between gap-3 border-b border-[#F0EDE7] px-4 py-4 sm:px-6">
        <div><p class="text-xs font-bold uppercase tracking-[.16em] text-[#0A6B6B]">45-second sprint</p><h2 class="font-display mt-1 text-xl font-extrabold text-[#172321] sm:text-2xl">Particle Tug-of-War</h2></div>
        <button type="button" (click)="toggleMute()" [attr.aria-pressed]="muted()" [attr.aria-label]="muted() ? 'Unmute sound effects' : 'Mute sound effects'" class="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#E5DED4] bg-white px-3 text-sm font-bold text-[#46514D] hover:bg-[#F8F6F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">{{ muted() ? '🔇 Muted' : '🔊 Sound on' }}</button>
      </header>

      @if (state() === 'ready') {
        <section class="p-5 sm:p-7" aria-labelledby="tug-rules-heading">
          <h3 id="tug-rules-heading" class="font-display text-xl font-extrabold text-[#0B3B3B]">Choose the particle that completes the phrasal verb.</h3>
          <p class="mt-2 max-w-2xl text-sm leading-6 text-[#53615F]">You have 45 seconds. Correct answers score 1 point. A streak of 3 correct answers scores ×2; a streak of 5 or more scores ×3. Any wrong answer resets the streak.</p>
          <div class="mt-4 flex flex-wrap gap-2" aria-label="Particles in this sprint">@for (particle of particles; track particle) { <span class="rounded-full px-3 py-1.5 text-xs font-extrabold" [class]="particleClass(particle)">{{ particle }}</span> }</div>
          <button type="button" (click)="start()" class="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#0A6B6B] px-6 text-base font-extrabold text-white shadow-sm hover:bg-[#075B5B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B] sm:w-auto">Start the 45-second sprint <span class="ml-2" aria-hidden="true">→</span></button>
        </section>
      } @else if (state() === 'playing') {
        <section class="p-4 sm:p-6" aria-labelledby="tug-question-heading">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div><p class="text-xs font-bold uppercase tracking-wide text-[#667575]">Score</p><p class="text-2xl font-extrabold tabular-nums text-[#0B3B3B]">{{ score() }} <span class="text-sm font-bold">points</span></p></div>
            <div class="rounded-xl border border-[#E4E9E6] bg-[#F8FAF9] px-4 py-2 text-center"><p class="text-[11px] font-bold uppercase tracking-wide text-[#667575]">Time left</p><p class="font-mono text-2xl font-extrabold tabular-nums" [class.text-[#A12A35]]="secondsLeft() <= 10" [class.text-[#075B5B]]="secondsLeft() > 10" role="timer" aria-label="Seconds remaining">{{ secondsLeft() }}s</p></div>
            <div class="text-right"><p class="text-xs font-bold uppercase tracking-wide text-[#667575]">Streak</p><p class="text-xl font-extrabold tabular-nums text-[#075B5B]">{{ streak() }} <span class="text-sm">×{{ multiplier() }}</span></p></div>
          </div>
          <div class="mt-5 rounded-3xl bg-gradient-to-br from-[#163B38] to-[#263D38] p-5 text-center text-white shadow-lg sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[.16em] text-[#0A6B6B]">Complete the phrase</p>
            <h3 id="tug-question-heading" class="font-display mt-3 text-3xl font-extrabold text-white sm:text-4xl">{{ currentPrompt().baseVerb }} <span class="text-[#F5B644]">___</span></h3>
            <p class="mt-2 text-sm text-white/80">{{ currentPrompt().contextClue }}</p>
            <div class="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-5">
              @for (particle of particleOptions(); track particle) {
                <button type="button" (click)="answer(particle)" class="min-h-12 rounded-2xl border-2 border-white/70 bg-white px-3 py-2 text-sm font-extrabold shadow-sm hover:-translate-y-0.5 hover:border-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B644]" [class]="particleClass(particle)">{{ particle }}</button>
              }
            </div>
            @if (feedback()) { <p class="mt-4 text-sm font-bold" [class.text-[#176346]]="feedback() === 'Correct'" [class.text-[#8A4B08]]="feedback() === 'Not quite'" role="status" aria-live="polite">{{ feedback() }}@if (feedback() === 'Correct') { ×{{ lastMultiplier() }} } @else { {{ lastCorrectParticle() }} }</p> }
          </div>
        </section>
      } @else {
        <section class="p-5 sm:p-7" aria-labelledby="tug-results-heading" aria-live="polite">
          <p class="text-xs font-bold uppercase tracking-[.16em] text-[#0A6B6B]">Sprint complete</p>
          <h3 id="tug-results-heading" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B]">Your results</h3>
          <div class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div class="rounded-xl bg-[#F1F8F6] p-3"><p class="text-xs font-semibold text-[#53615F]">Score</p><p class="mt-1 text-2xl font-extrabold tabular-nums text-[#075B5B]">{{ score() }}</p></div>
            <div class="rounded-xl bg-[#F8FAF9] p-3"><p class="text-xs font-semibold text-[#53615F]">Correct</p><p class="mt-1 text-2xl font-extrabold tabular-nums text-[#0B3B3B]">{{ correctCount() }}</p></div>
            <div class="rounded-xl bg-[#FFF8E9] p-3"><p class="text-xs font-semibold text-[#53615F]">Missed</p><p class="mt-1 text-2xl font-extrabold tabular-nums text-[#805300]">{{ wrongCount() }}</p></div>
            <div class="rounded-xl bg-[#F8FAF9] p-3"><p class="text-xs font-semibold text-[#53615F]">Best streak</p><p class="mt-1 text-2xl font-extrabold tabular-nums text-[#0B3B3B]">{{ bestStreak() }}</p></div>
          </div>
          @if (saveState()) { <p class="mt-3 text-sm font-semibold text-[#53615F]" role="status">{{ saveState() }}</p> }
          <div class="mt-5 flex flex-col gap-2 sm:flex-row">
            @if (saveState() !== 'Score saved.' && saveState() !== 'Practice complete. Score not saved.') { <button type="button" (click)="saveScore()" [disabled]="saving()" class="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#0A6B6B] px-5 text-sm font-bold text-white hover:bg-[#075B5B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B] disabled:opacity-60">{{ saving() ? 'Saving…' : 'Save score' }}</button> }
            <button type="button" (click)="playAgain()" class="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#0A6B6B] px-5 text-sm font-bold text-[#075B5B] hover:bg-[#F1F8F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Play again</button>
          </div>
        </section>
      }
      <audio #correctAudio src="/assets/unit6/phrasal-verbs/chimes/correct.wav" preload="none" hidden></audio>
      <audio #wrongAudio src="/assets/unit6/phrasal-verbs/chimes/wrong.wav" preload="none" hidden></audio>
    </article>
  `,
})
export class Unit6ParticleTugOfWarComponent implements OnDestroy {
  @ViewChild('correctAudio') private correctAudio?: ElementRef<HTMLAudioElement>;
  @ViewChild('wrongAudio') private wrongAudio?: ElementRef<HTMLAudioElement>;
  protected readonly particles = PARTICLES;
  protected readonly state = signal<GameState>('ready');
  protected readonly secondsLeft = signal(45);
  protected readonly promptIndex = signal(0);
  protected readonly score = signal(0);
  protected readonly streak = signal(0);
  protected readonly bestStreak = signal(0);
  protected readonly correctCount = signal(0);
  protected readonly wrongCount = signal(0);
  protected readonly feedback = signal('');
  protected readonly lastMultiplier = signal(1);
  protected readonly lastCorrectParticle = signal<Particle>('UP');
  protected readonly saving = signal(false);
  protected readonly saveState = signal('');
  protected readonly muted = signal(this.readMutedPreference());
  protected readonly currentPrompt = computed(() => TUG_PROMPTS[this.promptIndex() % TUG_PROMPTS.length]);
  protected readonly multiplier = computed(() => this.streak() >= 5 ? 3 : this.streak() >= 3 ? 2 : 1);
  protected readonly particleOptions = computed(() => {
    const offset = this.promptIndex() % PARTICLES.length;
    return [...PARTICLES.slice(offset), ...PARTICLES.slice(0, offset)];
  });
  private readonly progress = inject(Unit6PhrasalVerbsProgressService);
  private timer?: ReturnType<typeof setInterval>;

  protected particleClass(particle: Particle): string { return PARTICLE_BADGE_CLASSES[particle]; }

  protected toggleMute(): void {
    const muted = !this.muted();
    this.muted.set(muted);
    try { localStorage.setItem('unit6-phrasal-verbs-muted', String(muted)); } catch { /* Sound remains muted for this page session. */ }
  }

  protected start(): void {
    this.resetRound();
    this.state.set('playing');
    this.timer = setInterval(() => {
      const next = this.secondsLeft() - 1;
      this.secondsLeft.set(next);
      if (next <= 0) this.finish();
    }, 1000);
  }

  protected answer(particle: Particle): void {
    if (this.state() !== 'playing') return;
    this.lastCorrectParticle.set(this.currentPrompt().correctParticle);
    const correct = particle === this.currentPrompt().correctParticle;
    this.feedback.set(correct ? 'Correct' : 'Not quite');
    if (correct) {
      this.correctCount.update((count) => count + 1);
      const nextStreak = this.streak() + 1;
      const multiplier = nextStreak >= 5 ? 3 : nextStreak >= 3 ? 2 : 1;
      this.streak.set(nextStreak);
      this.bestStreak.update((best) => Math.max(best, nextStreak));
      this.lastMultiplier.set(multiplier);
      this.score.update((score) => Math.min(100, score + multiplier));
    } else {
      this.wrongCount.update((count) => count + 1);
      this.streak.set(0);
      this.lastMultiplier.set(1);
    }
    this.playChime(correct);
    this.promptIndex.update((index) => index + 1);
  }

  protected async saveScore(): Promise<void> {
    if (this.saving()) return;
    this.saving.set(true);
    try {
      const choice = await this.progress.save('tug-of-war', this.score(), 100);
      this.saveState.set(choice === 'saved' ? 'Score saved.' : choice === 'skipped' ? 'Practice complete. Score not saved.' : 'Save cancelled. You can try again.');
    } catch {
      this.saveState.set('Could not save your score. Please try again.');
    } finally {
      this.saving.set(false);
    }
  }

  protected playAgain(): void {
    this.resetRound();
    this.state.set('ready');
  }

  private finish(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
    this.secondsLeft.set(0);
    this.state.set('complete');
  }

  private resetRound(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
    this.secondsLeft.set(45); this.promptIndex.set(0); this.score.set(0); this.streak.set(0); this.bestStreak.set(0); this.correctCount.set(0); this.wrongCount.set(0); this.feedback.set(''); this.lastMultiplier.set(1); this.saveState.set('');
  }

  private playChime(correct: boolean): void {
    if (this.muted()) return;
    const audio = correct ? this.correctAudio?.nativeElement : this.wrongAudio?.nativeElement;
    if (!audio) return;
    audio.currentTime = 0;
    void audio.play().catch(() => undefined);
  }

  private readMutedPreference(): boolean {
    try { return localStorage.getItem('unit6-phrasal-verbs-muted') === 'true'; } catch { return false; }
  }

  ngOnDestroy(): void { if (this.timer) clearInterval(this.timer); }
}
