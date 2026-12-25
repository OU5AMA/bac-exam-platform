import { Component, computed, inject, signal } from '@angular/core';

import { PARTICLES, PARTICLE_BADGE_CLASSES, STORY_SCENES, StoryChoice } from './phrasal-verbs-data';
import { Unit6PhrasalVerbsProgressService } from './phrasal-verbs-progress.service';

@Component({
  selector: 'app-unit-6-phrasal-story',
  standalone: true,
  template: `
    <div class="space-y-4">
      <section class="rounded-3xl border border-[#E8E2D8] bg-white p-4 shadow-sm sm:p-5" aria-label="Story progress">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div><p class="text-xs font-bold uppercase tracking-[.16em] text-[#0A6B6B]">Episode 1 · Casablanca eco-delivery</p><h2 class="font-display mt-1 text-lg font-extrabold text-[#172321] sm:text-xl">Yassir & Salma’s Startup Sprint</h2></div>
          <div class="flex items-center gap-3"><div class="text-right"><p class="text-xs font-medium text-[#737A76]">Particle Radar</p><p class="font-display text-base font-extrabold text-[#172321]">{{ score() }} / {{ scenes.length }} solved</p></div><div class="flex items-center gap-1.5" aria-hidden="true">@for (scene of scenes; track scene.id; let index = $index) { <span class="h-3 w-3 rounded-full" [class.bg-[#10A66F]]="index < score()" [class.bg-[#F5B644]]="index === sceneIndex() && !complete()" [class.bg-[#E7E5E1]]="index > sceneIndex()"></span> }</div></div>
        </div>
        <div class="mt-3.5 h-2.5 overflow-hidden rounded-full bg-[#F0EEE9]" role="progressbar" [attr.aria-valuenow]="complete() ? 100 : ((sceneIndex() + 1) / scenes.length) * 100" aria-valuemin="0" aria-valuemax="100" aria-label="Story scene progress"><div class="h-full rounded-full bg-[#19A875] transition-all duration-500" [style.width.%]="complete() ? 100 : ((sceneIndex() + 1) / scenes.length) * 100"></div></div>
      </section>

      <article class="overflow-hidden rounded-3xl border border-[#E8E2D8] bg-white shadow-md">
        <header class="flex flex-wrap items-start justify-between gap-3 border-b border-[#F0EDE7] px-4 py-4 sm:px-6">
          <div><p class="text-xs font-bold uppercase tracking-[.16em] text-[#0A6B6B]">Choose the best 2Bac phrasal verb</p><h2 class="font-display mt-1 text-xl font-extrabold text-[#172321] sm:text-2xl">{{ sceneTitle() }}</h2></div>
          <span class="rounded-full bg-[#F2F0EB] px-3 py-1.5 text-xs font-bold text-[#59615D]">Scene {{ sceneIndex() + 1 }} of {{ scenes.length }}</span>
        </header>

        @if (!complete()) {
          <section class="p-4 sm:p-6" aria-labelledby="story-scene-heading">
            <figure class="overflow-hidden rounded-xl border border-[#E5E7E5] bg-[#F5F8F6]">
              @if (!imageFailed()) { <img [src]="currentScene().imageSrc" [alt]="'Scene ' + currentScene().id + ': ' + sceneTitle()" (error)="imageFailed.set(true)" class="aspect-[16/9] max-h-80 w-full object-cover object-center" /> }
              <figcaption class="border-t border-[#E5E7E5] px-3 py-2 text-xs font-semibold text-[#667575]">Scene {{ currentScene().id }} · {{ sceneTitle() }}</figcaption>
            </figure>
            <p id="story-scene-heading" class="font-display mt-4 text-base font-medium leading-relaxed text-[#303A36] sm:text-xl">{{ currentScene().narrative }}</p>
            <fieldset class="mt-5">
              <legend class="text-sm font-extrabold text-[#173E3D]">What should Yassir and Salma do?</legend>
              <div class="mt-3 grid gap-2">
                @for (choice of currentScene().choices; track choice.verb; let index = $index) {
                  <button type="button" (click)="choose(index)" [disabled]="selectedIndex() !== null" [class.border-[#27824B]]="selectedIndex() === index && index === currentScene().correctIndex" [class.bg-[#E9F7ED]]="selectedIndex() === index && index === currentScene().correctIndex" [class.border-[#D18A21]]="selectedIndex() === index && index !== currentScene().correctIndex" [class.bg-[#FFF4DC]]="selectedIndex() === index && index !== currentScene().correctIndex" [class.hover:border-[#0A6B6B]]="selectedIndex() === null" class="flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border border-[#DDE6E1] bg-white px-4 py-3 text-left text-sm font-semibold leading-6 text-[#173E3D] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B] disabled:cursor-default">
                    <span>{{ choice.label }}</span><span class="flex shrink-0 flex-wrap items-center justify-end gap-1.5"><span class="rounded-full px-2.5 py-1 text-[11px] font-extrabold" [class]="particleClass(choice.particle)">{{ choice.particle }}</span>@if (index === currentScene().correctIndex && selectedIndex() === index) { <span class="text-xs font-extrabold text-[#176346]">Correct</span> } @else if (selectedIndex() === index) { <span class="text-xs font-extrabold text-[#8A4B08]">Try again</span> }</span>
                  </button>
                }
              </div>
            </fieldset>
            @if (selectedIndex() !== null) {
              <div class="mt-4 rounded-xl border p-4" [class.border-[#B8D7C4]]="isCorrect()" [class.bg-[#EFF8F1]]="isCorrect()" [class.border-[#F1D59E]]="!isCorrect()" [class.bg-[#FFF8E9]]="!isCorrect()" role="status" aria-live="polite">
                <p class="text-sm font-bold" [class.text-[#176346]]="isCorrect()" [class.text-[#805300]]="!isCorrect()">{{ isCorrect() ? currentScene().feedbackCorrect : currentScene().feedbackWrong }}</p>
                @if (isCorrect()) { <p class="mt-2 text-xs font-semibold text-[#53615F]">Added to Particle Radar: <span class="font-extrabold text-[#0B3B3B]">{{ currentScene().discoveredVerb }}</span> <span class="ml-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold" [class]="particleClass(currentScene().particle)">{{ currentScene().particle }}</span></p> }
                <button type="button" (click)="continueStory()" class="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-[#0A6B6B] px-4 text-sm font-bold text-white hover:bg-[#075B5B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B] sm:w-auto">{{ isLastScene() ? 'See your recap' : 'Continue story' }} <span class="ml-2" aria-hidden="true">→</span></button>
              </div>
            }
          </section>
        } @else {
          <section class="p-5 sm:p-7" aria-labelledby="story-recap-heading" aria-live="polite">
            <p class="text-xs font-bold uppercase tracking-[.16em] text-[#0A6B6B]">Launch complete</p>
            <h3 id="story-recap-heading" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B]">They built it together.</h3>
            <p class="mt-2 max-w-2xl text-sm leading-6 text-[#53615F]">Yassir and Salma started out with an idea, carried out their first delivery, figured out a route, kept up with new orders, and watched the service take off.</p>
            <div class="mt-5 rounded-xl bg-[#F1F8F6] p-4"><p class="text-sm font-bold text-[#0B3B3B]">Your score</p><p class="mt-1 text-3xl font-extrabold tabular-nums text-[#075B5B]">{{ score() }} <span class="text-base font-bold">/ {{ scenes.length }}</span></p></div>
            @if (saveState()) { <p class="mt-3 text-sm font-semibold text-[#53615F]" role="status" aria-live="polite">{{ saveState() }}</p> }
            <div class="mt-5 flex flex-col gap-2 sm:flex-row">
              @if (saveState() !== 'Score saved.' && saveState() !== 'Practice complete. Score not saved.') { <button type="button" (click)="saveScore()" [disabled]="saving()" class="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#0A6B6B] px-5 text-sm font-bold text-white hover:bg-[#075B5B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B] disabled:opacity-60">{{ saving() ? 'Saving…' : 'Save score' }}</button> }
              <button type="button" (click)="restart()" class="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#0A6B6B] px-5 text-sm font-bold text-[#075B5B] hover:bg-[#F1F8F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Play again</button>
            </div>
          </section>
        }
      </article>

      <aside aria-labelledby="particle-radar-heading" class="rounded-3xl border border-[#E8E2D8] bg-white p-4 shadow-sm sm:p-5">
        <div class="flex items-center justify-between gap-2"><div><p class="text-xs font-bold uppercase tracking-[.16em] text-[#0A6B6B]">Your discoveries</p><h2 id="particle-radar-heading" class="font-display mt-1 text-lg font-extrabold text-[#172321]">Particle Radar</h2></div><span class="rounded-full bg-[#F2F0EB] px-2.5 py-1 text-xs font-bold text-[#59615D]">{{ discovered().length }} verbs</span></div>
        <div class="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          @for (particle of particles; track particle) {
            <section class="rounded-xl bg-[#F8FAF9] p-3" [attr.aria-label]="particle + ' phrasal verbs'">
              <span class="inline-flex rounded-full px-2.5 py-1 text-[11px] font-extrabold" [class]="particleClass(particle)">{{ particle }}</span>
              @if (verbsFor(particle).length) { <ul class="mt-2 space-y-1">@for (verb of verbsFor(particle); track verb) { <li class="break-words text-xs font-semibold text-[#344C4B]">{{ verb }}</li> }</ul> }
              @else { <p class="mt-2 text-xs text-[#667575]">Not found yet</p> }
            </section>
          }
        </div>
      </aside>
    </div>
  `,
})
export class Unit6PhrasalStoryComponent {
  protected readonly scenes = STORY_SCENES;
  protected readonly particles = PARTICLES;
  protected readonly sceneIndex = signal(0);
  protected readonly selectedIndex = signal<number | null>(null);
  protected readonly score = signal(0);
  protected readonly discovered = signal<Array<{ verb: string; particle: (typeof PARTICLES)[number] }>>([]);
  protected readonly complete = signal(false);
  protected readonly imageFailed = signal(false);
  protected readonly saving = signal(false);
  protected readonly saveState = signal('');
  protected readonly currentScene = computed(() => this.scenes[this.sceneIndex()]);
  protected readonly isCorrect = computed(() => this.selectedIndex() === this.currentScene().correctIndex);
  private readonly progress = inject(Unit6PhrasalVerbsProgressService);

  protected sceneTitle(): string { return ['The Idea', 'First Delivery', 'The Setback', 'The Solution', 'Launch Success'][this.sceneIndex()]; }
  protected isLastScene(): boolean { return this.sceneIndex() === this.scenes.length - 1; }
  protected particleClass(particle: (typeof PARTICLES)[number]): string { return PARTICLE_BADGE_CLASSES[particle]; }
  protected verbsFor(particle: (typeof PARTICLES)[number]): string[] { return [...new Set(this.discovered().filter((item) => item.particle === particle).map((item) => item.verb))]; }

  protected choose(index: number): void {
    if (this.selectedIndex() !== null) return;
    const scene = this.currentScene();
    const choice: StoryChoice = scene.choices[index];
    this.selectedIndex.set(index);
    if (index === scene.correctIndex) {
      this.score.update((score) => score + 1);
      this.discovered.update((items) => items.some((item) => item.verb === choice.verb) ? items : [...items, { verb: choice.verb, particle: choice.particle }]);
    }
  }

  protected continueStory(): void {
    if (this.isLastScene()) {
      this.complete.set(true);
      return;
    }
    this.sceneIndex.update((index) => index + 1);
    this.selectedIndex.set(null);
    this.imageFailed.set(false);
  }

  protected async saveScore(): Promise<void> {
    if (this.saving()) return;
    this.saving.set(true);
    try {
      const choice = await this.progress.save('story', this.score(), this.scenes.length);
      this.saveState.set(choice === 'saved' ? 'Score saved.' : choice === 'skipped' ? 'Practice complete. Score not saved.' : 'Save cancelled. You can try again.');
    } catch {
      this.saveState.set('Could not save your score. Please try again.');
    } finally {
      this.saving.set(false);
    }
  }

  protected restart(): void {
    this.sceneIndex.set(0); this.selectedIndex.set(null); this.score.set(0); this.discovered.set([]); this.complete.set(false); this.imageFailed.set(false); this.saveState.set('');
  }
}
