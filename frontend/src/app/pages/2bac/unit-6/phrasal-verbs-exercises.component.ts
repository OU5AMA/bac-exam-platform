import { Component, effect, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../../auth/auth.service';
import { Unit6ActivityId } from './phrasal-verbs-data';
import { Unit6PhrasalVerbsProgressService } from './phrasal-verbs-progress.service';

const ACTIVITIES: Array<{ id: Unit6ActivityId; title: string; description: string; detail: string; difficulty: string; icon: string }> = [
  { id: 'story', title: 'Play the Story', description: 'Help Yassir and Salma launch an eco-delivery service in Casablanca. Choose a path, learn phrasal verbs, and build your Particle Radar.', detail: '5 scenes · choice story', difficulty: 'Guided', icon: '↗' },
  { id: 'trap-detector', title: 'Trap Detector', description: 'Spot five common phrasal-verb and grammar traps. Choose the fix, then compare it with the corrected sentence.', detail: '5 cards · click to fix', difficulty: 'Practice', icon: '⌕' },
  { id: 'tug-of-war', title: 'Particle Tug-of-War', description: 'A quick particle sprint. Choose UP, OFF, OUT, DOWN, or IN before the 45-second timer runs out.', detail: '20 prompts · 45 seconds', difficulty: 'Challenge', icon: '⚡' },
];

@Component({
  selector: 'app-unit-6-phrasal-verbs-exercises',
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="min-h-screen bg-[#F7F5F0] px-4 py-6 text-[#344C4B] sm:px-6 sm:py-10 lg:px-10">
      <div class="mx-auto max-w-5xl">
        <a routerLink="/2-bac/unit/6" class="inline-flex min-h-11 items-center rounded-md text-sm font-semibold text-[#0A6B6B] hover:text-[#084F4F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]">← Back to Unit 6</a>
        <header class="mt-4 rounded-2xl bg-[#0B3B3B] p-5 text-white shadow-sm sm:mt-5 sm:p-8">
          <p class="text-xs font-bold uppercase tracking-[.18em] text-[#F5C56D]">Unit 6 · Grammar · Phrasal Verbs</p>
          <h1 class="font-display mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Phrasal Verbs Practice</h1>
          <p class="mt-3 max-w-2xl text-sm leading-6 text-white/90 sm:text-base">Choose an activity and practise how particles change meaning. Play first, then save your score if you want to track your progress.</p>
        </header>

        <section aria-labelledby="phrasal-activity-heading" class="mt-7">
          <div class="flex flex-wrap items-end justify-between gap-3">
            <div><p class="text-xs font-bold uppercase tracking-[.16em] text-[#0A6B6B]">Choose your practice</p><h2 id="phrasal-activity-heading" class="font-display mt-1 text-2xl font-extrabold text-[#0B3B3B]">Three ways to learn</h2></div>
            <span class="rounded-full bg-[#E8F2F0] px-3 py-1.5 text-xs font-bold text-[#075B5B]">3 activities</span>
          </div>
          <ol class="mt-4 grid gap-4 lg:grid-cols-3">
            @for (activity of activities; track activity.id; let index = $index) {
              <li>
                <article class="flex h-full flex-col rounded-2xl border border-[#DDE6E1] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-6">
                  <div class="flex items-start justify-between gap-3">
                    <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F2F0] text-xl font-bold text-[#075B5B]" aria-hidden="true">{{ activity.icon }}</span>
                    <span class="rounded-full bg-[#F5F8F6] px-3 py-1.5 text-xs font-bold text-[#53615F]">{{ activity.difficulty }}</span>
                  </div>
                  <p class="mt-4 text-xs font-bold uppercase tracking-wide text-[#0A6B6B]">Activity {{ index + 1 }} · {{ activity.detail }}</p>
                  <h3 class="font-display mt-2 text-xl font-extrabold text-[#0B3B3B]">{{ activity.title }}</h3>
                  <p class="mt-2 flex-1 text-sm leading-6 text-[#53615F]">{{ activity.description }}</p>
                  <div class="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#EEF1EF] pt-4">
                    <p class="text-xs font-semibold text-[#53615F]">
                      @if (auth.currentUser()) {
                        @if (progress.bestScores()[activity.id]; as best) { Best: <strong class="text-[#0B3B3B]">{{ best.score }} / {{ best.maxScore }}</strong> }
                        @else { Not completed yet }
                      } @else { Sign in to track }
                    </p>
                    <a [routerLink]="['/2-bac/unit/6/grammar/exercises', activity.id]" class="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0A6B6B] px-4 text-sm font-extrabold text-white hover:bg-[#084F4F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B] sm:w-auto">Start <span aria-hidden="true">→</span></a>
                  </div>
                </article>
              </li>
            }
          </ol>
        </section>
        <footer class="my-7"><a routerLink="/2-bac/unit/6/grammar" class="inline-flex min-h-11 items-center font-semibold text-[#0A6B6B] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]">Review the Unit 6 Grammar lesson</a></footer>
      </div>
    </main>
  `,
})
export class Unit6PhrasalVerbsExercisesComponent {
  protected readonly activities = ACTIVITIES;
  protected readonly auth = inject(AuthService);
  protected readonly progress = inject(Unit6PhrasalVerbsProgressService);

  constructor() {
    effect(() => {
      this.auth.currentUser();
      this.progress.load();
    });
  }
}
