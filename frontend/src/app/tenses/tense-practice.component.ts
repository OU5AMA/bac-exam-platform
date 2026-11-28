import { Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TENSES } from './tense-data';

@Component({
  selector: 'app-tense-practice',
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="min-h-screen bg-[#F7F5F0] px-5 py-8 text-[#4B5B5B] sm:px-8 sm:py-12"><div class="mx-auto max-w-3xl">
      <a routerLink="/2-bac/tenses" class="inline-flex min-h-11 items-center font-semibold text-[#0A6B6B] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]">← All tenses</a>
      @if (tense(); as item) {
        <section class="mt-6 rounded-2xl border border-[#E5E7E5] bg-white p-6 shadow-sm sm:p-8" aria-labelledby="practice-title">
          <p class="text-xs font-bold uppercase tracking-[.18em] text-[#0A6B6B]">{{ item.time }} · {{ item.aspect }} practice</p><h1 id="practice-title" class="font-display mt-2 text-3xl font-extrabold text-[#0B3B3B]">{{ item.title }}</h1><p class="mt-3 leading-7">Choose the verb form that completes the sentence.</p>
          <div class="mt-6 rounded-xl bg-[#F5F8F6] p-5 sm:p-6"><p class="text-lg font-bold leading-8 text-[#173E3D]">{{ item.prompt }}</p><fieldset class="mt-4 grid gap-3"><legend class="sr-only">Answer choices</legend>@for (choice of item.choices; track choice) { <button type="button" [disabled]="checked()" [attr.aria-pressed]="selected() === choice" (click)="selected.set(choice)" class="min-h-12 rounded-lg border px-4 py-3 text-left font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B] disabled:cursor-default" [class.border-[#0A6B6B]]="selected() === choice" [class.bg-[#E8F2F0]]="selected() === choice" [class.border-[#D7DFDB]]="selected() !== choice" [class.bg-white]="selected() !== choice">{{ choice }}</button> }</fieldset></div>
          @if (checked()) { <p class="mt-4 rounded-lg px-4 py-3 font-semibold" [class.bg-[#E8F5EC]]="isCorrect()" [class.text-[#176346]]="isCorrect()" [class.bg-[#FFF0D1]]="!isCorrect()" [class.text-[#805300]]="!isCorrect()" role="status" aria-live="polite">@if (isCorrect()) { Correct. Well done! } @else { Not quite. The correct answer is <strong>{{ item.answer }}</strong>. }</p> }
          <div class="mt-5 flex flex-wrap gap-3">@if (!checked()) { <button type="button" (click)="check()" [disabled]="!selected()" class="inline-flex min-h-12 items-center justify-center rounded-lg bg-[#0A6B6B] px-5 font-extrabold text-white hover:bg-[#084F4F] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Check answer</button> } @else { <button type="button" (click)="reset()" class="inline-flex min-h-12 items-center justify-center rounded-lg bg-[#0A6B6B] px-5 font-extrabold text-white hover:bg-[#084F4F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Try again</button> }<a [routerLink]="['/2-bac/tenses', item.slug]" class="inline-flex min-h-12 items-center justify-center rounded-lg border border-[#D0DAD5] px-5 font-bold text-[#173E3D] hover:bg-[#F7F8F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Review lesson</a></div>
        </section>
      } @else {
        <section class="mt-6 rounded-2xl border border-[#E5E7E5] bg-white p-6" role="alert"><h1 class="font-display text-2xl font-extrabold text-[#0B3B3B]">Tense not found</h1><p class="mt-2">Choose one of the 12 tenses to practise.</p><a routerLink="/2-bac/tenses" class="mt-4 inline-flex min-h-11 items-center font-semibold text-[#0A6B6B] underline">Browse tenses</a></section>
      }
    </div></main>
  `,
})
export class TensePracticeComponent {
  readonly slug = input.required<string>();
  protected readonly selected = signal<string | null>(null);
  protected readonly checked = signal(false);
  protected readonly tense = computed(() => TENSES.find((item) => item.slug === this.slug()) ?? null);
  protected readonly isCorrect = computed(() => this.selected() === this.tense()?.answer);

  protected check(): void { if (this.selected()) this.checked.set(true); }
  protected reset(): void { this.checked.set(false); this.selected.set(null); }
}
