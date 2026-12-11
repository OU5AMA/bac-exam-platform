import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-vocabulary-exercises',
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="min-h-screen bg-[#F7F5F0] px-4 py-6 text-[#344C4B] sm:px-6 sm:py-10 lg:px-10">
      <div class="mx-auto max-w-4xl">
        <a [routerLink]="['/2-bac', 'unit', unitId(), 'vocabulary']" class="inline-flex min-h-11 items-center rounded-md text-sm font-semibold text-[#0A6B6B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]">
          <span aria-hidden="true" class="mr-2">←</span> Back to vocabulary
        </a>

        <header class="mt-5 rounded-2xl bg-[#0B3B3B] p-6 text-white shadow-sm sm:p-8">
          <p class="text-xs font-bold uppercase tracking-[.18em] text-[#F5C56D]">Unit {{ unitId() }} · Vocabulary</p>
          <h1 class="font-display mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Choose an exercise</h1>
          <p class="mt-3 max-w-2xl text-sm leading-6 text-white/90 sm:text-base">Practice the vocabulary in two ways. Match each English word to its Arabic translation, or solve a crossword using unit vocabulary.</p>
        </header>

        <section aria-labelledby="exercise-options-title" class="mt-7">
          <h2 id="exercise-options-title" class="font-display text-xl font-extrabold text-[#0B3B3B]">Available exercises</h2>
          <div class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <a [routerLink]="matchingPath()" [queryParams]="{ returnTo: 'vocabulary' }" class="group flex min-h-48 flex-col rounded-2xl border border-[#DDE6E1] bg-white p-5 shadow-sm transition hover:border-[#7BB5A7] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B] sm:p-6">
              <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8F2F0] text-xl font-extrabold text-[#075B5B]" aria-hidden="true">Aa</span>
              <span class="mt-4 flex items-center justify-between gap-3">
                <span class="font-display text-xl font-extrabold text-[#0B3B3B]">Match the word</span>
                <span class="text-xl text-[#0A6B6B] transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
              </span>
              <span class="mt-2 text-sm leading-6 text-[#53615F]">Match six English words with their Arabic translations.</span>
            </a>

            <a [routerLink]="crosswordPath()" class="group flex min-h-48 flex-col rounded-2xl border border-[#DDE6E1] bg-white p-5 shadow-sm transition hover:border-[#7BB5A7] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B] sm:p-6">
              <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF0D1] text-2xl font-extrabold text-[#805300]" aria-hidden="true">▦</span>
              <span class="mt-4 flex items-center justify-between gap-3">
                <span class="font-display text-xl font-extrabold text-[#0B3B3B]">Crossword</span>
                <span class="text-xl text-[#0A6B6B] transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
              </span>
              <span class="mt-2 text-sm leading-6 text-[#53615F]">Choose a crossword and use clues to review the unit’s vocabulary.</span>
            </a>
          </div>
        </section>
      </div>
    </main>
  `,
})
export class VocabularyExercisesComponent {
  readonly unitId = input.required<string>();
  protected readonly unitNumber = computed(() => Number(this.unitId()) || 1);

  protected matchingPath(): string[] {
    return ['/2-bac', 'unit', String(this.unitNumber()), 'vocabulary', 'exercises', 'matching'];
  }

  protected crosswordPath(): string[] {
    return ['/2-bac', 'unit', String(this.unitNumber()), 'vocabulary', 'exercises', 'crosswords'];
  }
}
