import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

import { LoginGateModalComponent } from '../../../shared/login-gate-modal.component';
import { Unit6ActivityId } from './phrasal-verbs-data';
import { Unit6PhrasalVerbsProgressService } from './phrasal-verbs-progress.service';
import { Unit6PhrasalStoryComponent } from './phrasal-story.component';
import { Unit6PhrasalTrapDetectorComponent } from './phrasal-trap-detector.component';
import { Unit6ParticleTugOfWarComponent } from './particle-tug-of-war.component';

const ACTIVITY_NAV: Array<{ id: Unit6ActivityId; label: string }> = [
  { id: 'story', label: 'Play the Story' },
  { id: 'trap-detector', label: 'Trap Detector' },
  { id: 'tug-of-war', label: 'Particle Tug-of-War' },
];

@Component({
  selector: 'app-unit-6-phrasal-verb-activity',
  standalone: true,
  imports: [LoginGateModalComponent, RouterLink, Unit6PhrasalStoryComponent, Unit6PhrasalTrapDetectorComponent, Unit6ParticleTugOfWarComponent],
  template: `
    <main class="min-h-screen bg-[#F7F5F0] px-4 py-6 text-[#344C4B] sm:px-6 sm:py-10 lg:px-10">
      <div class="mx-auto max-w-5xl">
        <a routerLink="/2-bac/unit/6/grammar/exercises" class="inline-flex min-h-11 items-center rounded-md text-sm font-semibold text-[#0A6B6B] hover:text-[#084F4F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]">← All phrasal-verb activities</a>
        <header class="mt-4 sm:mt-5">
          <p class="text-xs font-bold uppercase tracking-[.18em] text-[#0A6B6B]">Unit 6 · Grammar practice</p>
          <h1 class="font-display mt-2 text-3xl font-extrabold tracking-tight text-[#0B3B3B] sm:text-4xl">{{ title() }}</h1>
          <p class="mt-2 max-w-2xl text-sm leading-6 text-[#53615F]">Practise phrasal verbs in context. Your answers are checked here; sign in to save your best score.</p>
        </header>

        <nav aria-label="Phrasal-verb activities" class="mt-5 -mx-4 overflow-x-auto border-y border-[#DDE6E1] bg-white/80 px-4 sm:mx-0 sm:rounded-xl sm:border sm:px-2 sm:py-1">
          <ul class="flex min-w-max gap-1 py-1">
            @for (item of activityNav; track item.id) {
              <li><a [routerLink]="['/2-bac/unit/6/grammar/exercises', item.id]" [attr.aria-current]="activityId() === item.id ? 'page' : null" class="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-bold text-[#53615F] hover:bg-[#F1F8F6] hover:text-[#075B5B] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0A6B6B]" [class.bg-[#E8F2F0]]="activityId() === item.id" [class.text-[#075B5B]]="activityId() === item.id">{{ item.label }}</a></li>
            }
          </ul>
        </nav>

        <section class="mt-5" aria-live="polite">
          @switch (activityId()) {
            @case ('story') { <app-unit-6-phrasal-story /> }
            @case ('trap-detector') { <app-unit-6-phrasal-trap-detector /> }
            @case ('tug-of-war') { <app-unit-6-particle-tug-of-war /> }
            @default {
              <article class="rounded-2xl border border-[#DDE6E1] bg-white p-6">
                <h2 class="font-display text-xl font-extrabold text-[#0B3B3B]">Activity not found</h2>
                <p class="mt-2 text-sm text-[#53615F]">Choose one of the three activities above.</p>
                <a routerLink="/2-bac/unit/6/grammar/exercises" class="mt-4 inline-flex min-h-11 items-center rounded-lg bg-[#0A6B6B] px-4 font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Back to activities</a>
              </article>
            }
          }
        </section>
      </div>
    </main>
    <app-login-gate-modal />
  `,
})
export class Unit6PhrasalVerbActivityComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly progress = inject(Unit6PhrasalVerbsProgressService);
  protected readonly activityNav = ACTIVITY_NAV;
  protected readonly activityId = toSignal(this.route.paramMap.pipe(map((params) => params.get('exerciseId') ?? '')), { initialValue: '' });
  protected readonly title = computed(() => ACTIVITY_NAV.find((item) => item.id === this.activityId())?.label ?? 'Phrasal Verbs Practice');

  constructor() { this.progress.load(); }
}
