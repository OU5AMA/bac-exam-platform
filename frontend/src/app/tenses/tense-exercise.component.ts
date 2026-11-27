import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TenseExerciseFillInComponent } from './tense-exercise-fill-in.component';
import { TenseExerciseMcComponent } from './tense-exercise-mc.component';

@Component({
  selector: 'app-tense-exercise',
  standalone: true,
  imports: [TenseExerciseFillInComponent, TenseExerciseMcComponent],
  template: `
    @if (isMultipleChoice()) {
      <app-tense-exercise-mc />
    } @else {
      <app-tense-exercise-fill-in />
    }
  `,
})
export class TenseExerciseComponent {
  private readonly route = inject(ActivatedRoute);
  protected readonly isMultipleChoice = signal(false);

  constructor() {
    this.route.paramMap.subscribe((params) => {
      this.isMultipleChoice.set((params.get('exerciseId') ?? '').endsWith('-mc'));
    });
  }
}
