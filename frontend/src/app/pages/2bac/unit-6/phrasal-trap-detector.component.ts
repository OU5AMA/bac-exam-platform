import { Component, computed, inject, signal } from '@angular/core';

import { TRAP_ITEMS } from './phrasal-verbs-data';
import { Unit6PhrasalVerbsProgressService } from './phrasal-verbs-progress.service';

@Component({
  selector: 'app-unit-6-phrasal-trap-detector',
  standalone: true,
  template: `
    <article class="overflow-hidden rounded-3xl border border-[#E8E2D8] bg-white shadow-md">
      <header class="mb-1 flex flex-col gap-3 border-b border-[#F0EDE7] px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div><p class="text-xs font-bold uppercase tracking-[.16em] text-[#A65314]">2Bac national exam prep</p>
        <h2 class="font-display mt-1 text-xl font-extrabold text-[#172321] sm:text-2xl">Trap Detector</h2>
        <p class="mt-1 text-sm leading-6 text-[#737A76]">Tap the broken phrase or choose its correction to reveal the fix.</p></div>
        <div class="shrink-0 rounded-2xl border border-[#F0DDB9] bg-[#FFF6E7] px-4 py-2 text-center"><p class="text-xs font-semibold text-[#A65314]">Traps fixed</p><p class="font-display text-xl font-extrabold text-[#6C3B14]">{{ answeredCount() }} / {{ items.length }}</p></div>
      </header>
      <section class="grid gap-3 p-4 sm:p-6" aria-label="Phrasal verb grammar traps">
        @for (item of items; track item.id; let index = $index) {
          <article class="rounded-2xl border border-[#EAE6DF] bg-[#FDFCF9] p-4 sm:p-5">
            <div class="flex flex-wrap items-center justify-between gap-2"><h3 class="font-display text-base font-extrabold text-[#0B3B3B]">Trap {{ index + 1 }}</h3><span class="text-xs font-semibold text-[#667575]">{{ answers()[item.id] === undefined ? 'Choose a fix' : (answers()[item.id] === item.correctIndex ? 'Correct' : 'Review the fix') }}</span></div>
            <p class="mt-3 text-sm leading-7 text-[#303A36]">{{ item.beforeError }}<button type="button" (click)="answer(item.id, item.correctIndex)" [disabled]="answers()[item.id] !== undefined" [attr.aria-label]="'Fix the highlighted error: ' + item.errorSpan" class="trap-word rounded bg-[#FFF0D1] px-1 font-bold text-[#805300] underline decoration-[#C0781A] decoration-dotted underline-offset-2 hover:bg-[#FFE7B8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B] disabled:cursor-default">{{ item.errorSpan }}</button>{{ item.afterError }}</p>
            <fieldset class="mt-3"><legend class="sr-only">Correct the highlighted part in trap {{ index + 1 }}</legend><div class="grid gap-2 sm:grid-cols-2">
              @for (option of item.options; track option; let optionIndex = $index) {
                <button type="button" (click)="answer(item.id, optionIndex)" [disabled]="answers()[item.id] !== undefined" [class.border-[#27824B]]="answers()[item.id] === optionIndex && optionIndex === item.correctIndex" [class.bg-[#E9F7ED]]="answers()[item.id] === optionIndex && optionIndex === item.correctIndex" [class.border-[#D18A21]]="answers()[item.id] === optionIndex && optionIndex !== item.correctIndex" [class.bg-[#FFF4DC]]="answers()[item.id] === optionIndex && optionIndex !== item.correctIndex" class="min-h-11 rounded-lg border border-[#DDE6E1] bg-white px-3 py-2 text-left text-sm font-semibold text-[#173E3D] hover:border-[#0A6B6B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B] disabled:cursor-default">{{ option }}</button>
              }
            </div></fieldset>
            @if (answers()[item.id] !== undefined) {
              <div class="mt-3 rounded-lg border p-3" [class.border-[#B8D7C4]]="answers()[item.id] === item.correctIndex" [class.bg-[#EFF8F1]]="answers()[item.id] === item.correctIndex" [class.border-[#F1D59E]]="answers()[item.id] !== item.correctIndex" [class.bg-[#FFF8E9]]="answers()[item.id] !== item.correctIndex" role="status" aria-live="polite">
                <p class="text-xs font-extrabold uppercase tracking-wide" [class.text-[#176346]]="answers()[item.id] === item.correctIndex" [class.text-[#805300]]="answers()[item.id] !== item.correctIndex">{{ answers()[item.id] === item.correctIndex ? 'That’s right' : 'Correct sentence' }}</p>
                <p class="mt-1 text-sm font-semibold text-[#173E3D]">{{ item.canonical }}</p>
                <p class="mt-1 text-sm leading-6 text-[#53615F]">{{ item.explanation }}</p>
              </div>
            }
          </article>
        }
      </section>
      @if (allAnswered()) {
        <footer class="border-t border-[#EEF1EF] bg-[#F8FAF9] p-4 sm:p-6" aria-live="polite">
          <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><h3 class="font-display text-lg font-extrabold text-[#0B3B3B]">Practice complete</h3><p class="mt-1 text-sm font-semibold text-[#53615F]">Score: {{ score() }} / {{ items.length }}</p>@if (saveState()) { <p class="mt-1 text-sm" role="status">{{ saveState() }}</p> }</div><div class="flex flex-col gap-2 sm:flex-row">
            @if (saveState() !== 'Score saved.' && saveState() !== 'Practice complete. Score not saved.') { <button type="button" (click)="saveScore()" [disabled]="saving()" class="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#0A6B6B] px-5 text-sm font-bold text-white hover:bg-[#075B5B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B] disabled:opacity-60">{{ saving() ? 'Saving…' : 'Save score' }}</button> }
            <button type="button" (click)="retry()" class="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#0A6B6B] px-5 text-sm font-bold text-[#075B5B] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Try again</button>
          </div></div>
        </footer>
      }
    </article>
  `,
})
export class Unit6PhrasalTrapDetectorComponent {
  protected readonly items = TRAP_ITEMS;
  protected readonly answers = signal<Record<string, number>>({});
  protected readonly answeredCount = computed(() => Object.keys(this.answers()).length);
  protected readonly score = computed(() => this.items.filter((item) => this.answers()[item.id] === item.correctIndex).length);
  protected readonly allAnswered = computed(() => this.items.every((item) => this.answers()[item.id] !== undefined));
  protected readonly saving = signal(false);
  protected readonly saveState = signal('');
  private readonly progress = inject(Unit6PhrasalVerbsProgressService);

  protected answer(id: string, optionIndex: number): void {
    if (this.answers()[id] !== undefined) return;
    this.answers.update((answers) => ({ ...answers, [id]: optionIndex }));
  }

  protected async saveScore(): Promise<void> {
    if (this.saving()) return;
    this.saving.set(true);
    try {
      const choice = await this.progress.save('trap-detector', this.score(), this.items.length);
      this.saveState.set(choice === 'saved' ? 'Score saved.' : choice === 'skipped' ? 'Practice complete. Score not saved.' : 'Save cancelled. You can try again.');
    } catch {
      this.saveState.set('Could not save your score. Please try again.');
    } finally {
      this.saving.set(false);
    }
  }

  protected retry(): void { this.answers.set({}); this.saveState.set(''); }
}
