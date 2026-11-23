import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { SkillCardComponent } from '../shared/skill-card.component';
import { TENSES, TENSE_TIMES, TenseTime } from './tense-data';

@Component({
  selector: 'app-tenses-list',
  standalone: true,
  imports: [RouterLink, SkillCardComponent],
  template: `
    <main class="min-h-screen bg-[#F7F5F0] px-5 py-8 text-[#4B5B5B] sm:px-8 sm:py-12 lg:px-12">
      <div class="mx-auto max-w-6xl">
        <a routerLink="/2-bac" class="inline-flex min-h-11 items-center rounded-sm text-sm font-semibold text-[#0A6B6B] hover:text-[#084F4F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]">← Back to 2 Bac</a>
        <header class="mt-8"><p class="text-xs font-bold uppercase tracking-[0.2em] text-[#0A6B6B]">English grammar</p><h1 class="font-display mt-3 text-3xl font-extrabold tracking-[-0.04em] text-[#0B3B3B] sm:text-4xl">The 12 English tenses</h1><p class="mt-3 max-w-2xl leading-7">Choose a tense to review its lesson or practise it with a quick question.</p></header>
        @for (time of times; track time) {
          <section [attr.aria-labelledby]="'tense-' + time.toLowerCase()" class="mt-8 sm:mt-10">
            <div class="flex items-end justify-between gap-3"><div><p class="text-xs font-bold uppercase tracking-[.16em] text-[#0A6B6B]">Time</p><h2 [id]="'tense-' + time.toLowerCase()" class="font-display mt-1 text-2xl font-extrabold text-[#0B3B3B]">{{ time }}</h2></div><span class="rounded-full bg-[#E8F2F0] px-3 py-1.5 text-xs font-bold text-[#075B5B]">4 aspects</span></div>
            <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
              @for (tense of tensesFor(time); track tense.slug) {
                <app-skill-card [title]="tense.title" [icon]="'Aa'" [subtitle]="tense.aspect" [description]="'Review the ' + tense.title + ' form and practise when to use it.'" [lessonUrl]="['/2-bac/tenses', tense.slug]" [practiceUrl]="['/2-bac/tenses', tense.slug, 'practice']" />
              }
            </div>
          </section>
        }
      </div>
    </main>
  `,
})
export class TensesListComponent {
  protected readonly times = TENSE_TIMES;
  protected tensesFor(time: TenseTime) { return TENSES.filter((tense) => tense.time === time); }
}
