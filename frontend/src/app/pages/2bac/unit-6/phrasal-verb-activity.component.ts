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
    <div class="min-h-screen bg-[#FAF7F2] text-[#292F2E]">
      <header class="sticky top-0 z-30 border-b border-[#E8E2D8] bg-[#FAF7F2]/95 backdrop-blur-md">
        <div class="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-3 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div class="flex items-center gap-3">
            <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0A6B6B] text-sm font-extrabold text-white shadow-sm">Z→L</span>
            <div class="min-w-0"><p class="font-display text-lg font-extrabold leading-tight text-[#172321]">Zero to Launch</p><p class="text-xs font-medium text-[#737A76] sm:text-sm">A 2Bac Phrasal Verb Adventure</p></div>
          </div>
          <nav aria-label="Phrasal-verb activities" class="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
            <ul class="flex min-w-max gap-1.5 rounded-2xl bg-[#EAE6DF] p-1">
              @for (item of activityNav; track item.id) {
                <li><a [routerLink]="['/2-bac/unit/6/grammar/exercises', item.id]" [attr.aria-current]="activityId() === item.id ? 'page' : null" class="inline-flex min-h-10 items-center rounded-xl px-3 text-xs font-bold text-[#626A66] transition hover:text-[#172321] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B] sm:px-3.5 sm:text-sm" [class.bg-white]="activityId() === item.id" [class.text-[#172321]]="activityId() === item.id" [class.shadow-sm]="activityId() === item.id">{{ item.label }}</a></li>
              }
            </ul>
          </nav>
          <a routerLink="/2-bac/unit/6/grammar/exercises" class="hidden min-h-10 items-center rounded-xl border border-[#E5DED4] bg-white px-3 text-xs font-bold text-[#46514D] hover:bg-[#F8F6F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B] md:inline-flex">All activities</a>
        </div>
      </header>

      <div class="mx-auto max-w-5xl px-4 pt-4 sm:px-6">
        <div class="flex flex-wrap items-center justify-center gap-2 text-[11px] font-bold sm:justify-start sm:text-xs" aria-label="Particle key">
          <span class="mr-1 text-[#737A76]">Particle key:</span>
          <span class="rounded-full border border-[#B9DCD6] bg-[#E4F2EF] px-2.5 py-1 text-[#075B5B]">UP · start / rise</span>
          <span class="rounded-full border border-[#EFD39E] bg-[#FFF0D1] px-2.5 py-1 text-[#805300]">OFF · delay / cancel</span>
          <span class="rounded-full border border-[#B8CAC6] bg-[#E8EFED] px-2.5 py-1 text-[#0B3B3B]">OUT · empty / solve</span>
          <span class="rounded-full border border-[#B9DCD6] bg-[#D9F0EC] px-2.5 py-1 text-[#075B5B]">DOWN · refuse / stop</span>
          <span class="rounded-full border border-[#EFD39E] bg-[#FFF0D1] px-2.5 py-1 text-[#805300]">IN · submit / fill</span>
        </div>
      </div>

      <main class="mx-auto max-w-5xl px-4 py-5 pb-12 sm:px-6">
        <a routerLink="/2-bac/unit/6/grammar/exercises" class="mb-3 inline-flex min-h-10 items-center rounded-md text-xs font-semibold text-[#0A6B6B] hover:text-[#084F4F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B] md:hidden">← All activities</a>
        <section aria-live="polite">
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
      </main>
      <footer class="px-4 py-5 text-center text-xs text-[#959A96]">Zero to Launch · Interactive 2Bac phrasal verb practice</footer>
    </div>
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
