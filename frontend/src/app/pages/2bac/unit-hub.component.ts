import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SkillCardComponent } from '../../shared/skill-card.component';

import { COURSE_UNITS } from './unit-data';
import { exercisesPath, lessonPath, UnitSkill } from './unit-skill-routes';

const UNIT_DATA: Record<number, { title: string; function: string }> = {
  1: { title: 'The Gifts of Youth', function: 'Expressing Opinion' },
  2: { title: 'Humour', function: 'Expressing Opinion' },
  3: { title: 'Education', function: 'Expressing Opinion' },
  4: { title: 'Sustainable Development', function: 'Expressing Opinion' },
  5: { title: 'Women and Power', function: 'Expressing Opinion' },
  6: { title: 'Cultural Values', function: 'Expressing Opinion' },
  7: { title: 'Citizenship', function: 'Expressing Opinion' },
  8: { title: 'International Organisations', function: 'Expressing Opinion' },
  9: { title: 'Science and Technology', function: 'Expressing Opinion' },
  10: { title: 'Brain Drain', function: 'Expressing Opinion' },
};

interface UnitCard {
  title: string;
  icon: string;
  description: string;
  subtitle?: string;
  skill: UnitSkill;
  available: boolean;
  featured?: boolean;
  quizCard?: boolean;
}

@Component({
  selector: 'app-unit-hub',
  standalone: true,
  imports: [RouterLink, SkillCardComponent],
  template: `
    <main class="min-h-screen bg-[#F7F5F0] px-5 py-8 text-[#4B5B5B] sm:px-8 sm:py-12 lg:px-12">
      <div class="mx-auto max-w-6xl">
        <a routerLink="/2-bac" class="inline-flex min-h-11 items-center rounded-sm text-sm font-semibold text-[#0A6B6B] hover:text-[#084F4F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]">
          <span aria-hidden="true" class="mr-2 text-lg">←</span> Back to 2 Bac
        </a>

        @if (unit(); as selectedUnit) {
          <header class="mt-8">
            <p class="text-xs font-bold uppercase tracking-[0.2em] text-[#0A6B6B]">2nd Year Baccalaureate</p>
            <h1 class="font-display mt-3 text-3xl font-extrabold tracking-[-0.04em] text-[#0B3B3B] sm:text-4xl">Unit {{ selectedUnit.id }}: {{ selectedUnit.title }}</h1>
            <p class="mt-3 max-w-2xl leading-7">Choose a skill to practice and build your confidence in this unit.</p>
          </header>

          <section aria-labelledby="skills-title" class="mt-8 sm:mt-10">
            <h2 id="skills-title" class="font-display text-2xl font-extrabold tracking-[-0.03em] text-[#0B3B3B]">Explore this unit</h2>
            <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
              @for (card of cards(); track card.title) {
                <app-skill-card [title]="card.title" [icon]="card.icon" [description]="card.description" [subtitle]="card.subtitle" [available]="card.available" [featured]="card.featured ?? false" [lessonUrl]="card.quizCard ? quizListPath(selectedUnit.id) : lessonCardPath(selectedUnit.id, card.skill)" [practiceUrl]="card.quizCard ? quizListPath(selectedUnit.id) : practicePath(selectedUnit.id, card.skill)" [practiceQueryParams]="practiceQueryParams(card.skill)" />
              }
            </div>
          </section>
        } @else {
          <section class="mt-8 rounded-2xl border border-[#E5E7E5] bg-white p-8" role="alert">
            <h1 class="font-display text-2xl font-extrabold text-[#0B3B3B]">Unit not found</h1>
            <p class="mt-2">Choose a unit from the 2 Bac course page.</p>
            <a routerLink="/2-bac" class="mt-5 inline-flex min-h-11 items-center font-semibold text-[#0A6B6B] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]">Browse all units</a>
          </section>
        }
      </div>
    </main>
  `,
})
export class UnitHubComponent {
  readonly unitId = input.required<string>();
  protected readonly unit = computed(() => {
    const id = Number(this.unitId());
    const courseUnit = COURSE_UNITS.find((item) => item.id === id);
    return courseUnit ? { ...courseUnit, ...UNIT_DATA[id] } : null;
  });

  protected lessonCardPath(unitId: number, skill: UnitSkill): string[] {
    if (skill === 'grammar' || skill === 'function') {
      if (unitId === 1) return ['/2-bac', 'unit', String(unitId), skill];
      if (skill === 'grammar' && unitId === 2) return ['/2-bac', 'unit', '2', 'grammar'];
      if (skill === 'grammar' && (unitId === 3 || unitId === 4)) return ['/2-bac', 'unit', String(unitId), 'grammar'];
      if (skill === 'grammar' && unitId === 5) return ['/2-bac', 'unit', '5', 'grammar'];
      return lessonPath(unitId, skill);
    }
    if (skill === 'reading') return ['/2-bac', 'unit', String(unitId), 'reading'];
    if (skill === 'vocabulary') return ['/2-bac', 'unit', String(unitId), 'vocabulary'];
    return lessonPath(unitId, skill);
  }

  protected practicePath(unitId: number, skill: UnitSkill): string[] {
    if (skill === 'vocabulary') return ['/2-bac', 'unit', String(unitId), 'vocabulary', 'exercises'];
    if (skill === 'grammar' && unitId === 1) return ['/2-bac/unit/1/grammar/exercises'];
    if (skill === 'grammar' && (unitId === 3 || unitId === 4)) return ['/2-bac', 'unit', String(unitId), 'grammar', 'exercises'];
    if (skill === 'grammar' && unitId === 5) return ['/2-bac', 'unit', '5', 'grammar', 'exercises'];
    if (skill === 'reading') return ['/2-bac', 'unit', String(unitId), 'reading'];
    return exercisesPath(unitId, skill);
  }

  protected quizListPath(unitId: number): string[] { return ['/2-bac', 'unit', String(unitId), 'quizzes']; }

  protected practiceQueryParams(skill: UnitSkill): Record<string, string> {
    return skill === 'vocabulary' ? { returnTo: 'vocabulary' } : {};
  }

  protected cards(): UnitCard[] {
    const cards: UnitCard[] = [
      { title: 'Vocabulary', skill: 'vocabulary', icon: 'Aa', description: 'Match English words with their Arabic translations and build unit vocabulary.', available: true },
      { title: 'Grammar', skill: 'grammar', icon: '✎', description: 'Review grammar rules and practice using them in context.', available: true },
      { title: 'Reading', skill: 'reading', icon: '▤', description: 'Practice reading comprehension and analyzing texts.', available: true },
      { title: 'Function', skill: 'function', icon: '✦', description: 'Learn clear opinion starters and build a convincing argument.', subtitle: UNIT_DATA[Number(this.unitId())]?.function ?? 'Expressing Opinion', available: true },
      { title: 'Writing', skill: 'writing', icon: '↗', description: 'Explore guided writing lessons and practice activities.', available: true },
    ];
    if (Number(this.unitId()) === 3 || Number(this.unitId()) === 4) {
      cards.push({ title: 'Quiz', skill: 'grammar', icon: '✓', description: 'Take tests covering grammar, language functions, and unit vocabulary.', available: true, quizCard: true });
    }
    return cards;
  }
}
