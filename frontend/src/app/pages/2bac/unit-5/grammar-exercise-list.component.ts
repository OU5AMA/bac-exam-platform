import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-unit-5-grammar-exercise-list',
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="min-h-screen bg-[#F7F5F0] px-4 py-6 text-[#344C4B] sm:px-6 sm:py-10 lg:px-10">
      <div class="mx-auto max-w-4xl">
        <a routerLink="/2-bac/unit/5/grammar" class="inline-flex min-h-11 items-center rounded-md text-sm font-semibold text-[#0A6B6B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]">← Review the Unit 5 lesson</a>
        <header class="mt-5 rounded-2xl bg-[#0B3B3B] p-5 text-white sm:p-8">
          <p class="text-xs font-bold uppercase tracking-[.18em] text-[#F5C56D]">2BAC English · Unit 5 · Women and Power</p>
          <h1 class="font-display mt-3 text-3xl font-extrabold sm:text-4xl">Passive Voice Exercises</h1>
          <p class="mt-3 max-w-2xl text-sm leading-6 text-white/90 sm:text-base">Choose one activity at a time. Your score is saved separately for each completed exercise.</p>
        </header>
        <section aria-label="Available exercises" class="mt-5 grid gap-4 sm:grid-cols-2">
          @for (exercise of exercises; track exercise.href) {
            <a [routerLink]="exercise.href" class="group flex min-h-48 flex-col rounded-2xl border border-[#DDE6E1] bg-white p-5 shadow-sm transition hover:border-[#0A6B6B] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B] sm:p-6">
              <span class="text-xs font-extrabold uppercase tracking-[.15em] text-[#0A6B6B]">{{ exercise.label }}</span>
              <span class="font-display mt-2 text-xl font-extrabold text-[#0B3B3B]">{{ exercise.title }}</span>
              <span class="mt-2 text-sm leading-6 text-[#53615F]">{{ exercise.description }}</span>
              <span class="mt-auto pt-5 text-sm font-extrabold text-[#0A6B6B]">Start exercise <span aria-hidden="true">→</span></span>
            </a>
          }
        </section>
      </div>
    </main>
  `,
})
export class Unit5GrammarExerciseListComponent {
  protected readonly exercises = [
    { label: '14 questions · type your answer', title: 'Fill in the blank', description: 'Complete each passive sentence by writing the missing verb form.', href: '/2-bac/unit/5/grammar/exercises/fill-in-the-blank' },
    { label: '12 questions · choose one', title: 'Choose the right answer', description: 'Select the correct form or sentence for each context.', href: '/2-bac/unit/5/grammar/exercises/choose-the-right-answer' },
    { label: '10 questions · simple', title: 'Sentence transformations', description: 'Rewrite active sentences as passive sentences. Leave out an unneeded doer or include it with by.', href: '/2-bac/unit/5/grammar/exercises/transformations/simple' },
    { label: '10 questions · advanced', title: 'Advanced transformations', description: 'Rewrite full sentences, keeping the tense, question form, and sentence details.', href: '/2-bac/unit/5/grammar/exercises/transformations/advanced' },
  ];
}
