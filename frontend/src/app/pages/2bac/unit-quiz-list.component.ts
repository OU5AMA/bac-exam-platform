import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-unit-quiz-list',
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="min-h-screen bg-[#F7F5F0] px-4 py-6 text-[#344C4B] sm:px-6 sm:py-10">
      <div class="mx-auto max-w-4xl">
        <a [routerLink]="['/2-bac/unit', unit()]" class="inline-flex min-h-11 items-center font-semibold text-[#0A6B6B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]">← Back to Unit {{ unit() }}</a>
        <header class="mt-5 rounded-2xl bg-[#0B3B3B] p-5 text-white sm:p-8">
          <p class="text-xs font-bold uppercase tracking-[.18em] text-[#F5C56D]">2nd Year Baccalaureate · Unit {{ unit() }}</p>
          <h1 class="font-display mt-3 text-3xl font-extrabold sm:text-4xl">Tests and quizzes</h1>
          <p class="mt-3 max-w-2xl text-sm leading-6 text-white/90 sm:text-base">Choose a test for this unit. The comprehensive test covers vocabulary, language functions, and grammar from Units 3 and 4.</p>
        </header>
        <section class="mt-5" aria-label="Available tests">
          <a [routerLink]="['/2-bac/unit', unit(), 'quizzes', 'units-3-4-comprehensive']" class="group flex min-h-48 flex-col rounded-2xl border border-[#DDE6E1] bg-white p-5 shadow-sm transition hover:border-[#0A6B6B] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B] sm:p-7">
            <span class="text-xs font-extrabold uppercase tracking-[.15em] text-[#0A6B6B]">45 minutes · 20 points · Standard and SEN versions</span>
            <span class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B]">English Language Test — Units 3 and 4</span>
            <span class="mt-2 max-w-2xl text-sm leading-6 text-[#53615F]">Review vocabulary, cause, effect and purpose, and the four perfect tenses. Open the test and choose the standard or SEN version.</span>
            <span class="mt-auto pt-5 text-sm font-extrabold text-[#0A6B6B]">Open test <span aria-hidden="true">→</span></span>
          </a>
        </section>
      </div>
    </main>
  `,
})
export class UnitQuizListComponent {
  private readonly route = inject(ActivatedRoute);
  protected readonly unit = computed(() => Number(this.route.snapshot.paramMap.get('unitId')) === 4 ? 4 : 3);
}
