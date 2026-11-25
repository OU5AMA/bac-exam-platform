import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-tense-exercise-placeholder',
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="min-h-screen bg-[#F7F5F0] px-5 py-8 text-[#4B5B5B] sm:px-8 sm:py-12">
      <section class="mx-auto max-w-3xl rounded-2xl border border-[#E5E7E5] bg-white p-6 shadow-sm sm:p-8">
        <a [routerLink]="['/2-bac/tenses', slug(), 'practice']" class="inline-flex min-h-11 items-center font-semibold text-[#0A6B6B] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]">← All practice sets</a>
        <p class="mt-6 text-xs font-bold uppercase tracking-[.18em] text-[#0A6B6B]">Present Simple practice</p>
        <h1 class="font-display mt-2 text-3xl font-extrabold text-[#0B3B3B]">{{ exerciseId() }}</h1>
        <p class="mt-3 leading-7">This exercise is coming soon.</p>
      </section>
    </main>
  `,
})
export class TenseExercisePlaceholderComponent {
  readonly slug = input.required<string>();
  readonly exerciseId = input.required<string>();
}
