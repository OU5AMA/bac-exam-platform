import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';

import { AuthService } from '../../../auth/auth.service';
import { LoginGateService, SaveChoice } from '../../../shared/login-gate.service';
import { Unit6ActivityId } from './phrasal-verbs-data';

export interface Unit6BestScore {
  score: number;
  maxScore: number;
  percentage: number;
}

type ProgressRecord = {
  unitNumber: number;
  skill: string;
  score: number;
  maxScore: number;
  activityId: string | null;
};

const ACTIVITY_IDS: Record<Unit6ActivityId, string> = {
  story: 'grammar-unit-6:phrasal-verbs-story',
  'trap-detector': 'grammar-unit-6:phrasal-verbs-trap-detector',
  'tug-of-war': 'grammar-unit-6:phrasal-verbs-tug-of-war',
};

const emptyScores = (): Record<Unit6ActivityId, Unit6BestScore | null> => ({
  story: null,
  'trap-detector': null,
  'tug-of-war': null,
});

@Injectable({ providedIn: 'root' })
export class Unit6PhrasalVerbsProgressService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly loginGate = inject(LoginGateService);
  readonly bestScores = signal(emptyScores());
  readonly loading = signal(false);
  private loadedForUserId: number | null = null;

  load(): void {
    const userId = this.auth.currentUser()?.id;
    if (!userId || this.loadedForUserId === userId || this.loading()) return;
    this.loadedForUserId = userId;
    this.loading.set(true);
    this.http.get<ProgressRecord[]>('/api/progress/history')
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (records) => {
          const scores = emptyScores();
          for (const record of records) {
            if (record.unitNumber !== 6 || record.skill !== 'GRAMMAR' || !record.activityId) continue;
            const activity = (Object.keys(ACTIVITY_IDS) as Unit6ActivityId[]).find((key) => ACTIVITY_IDS[key] === record.activityId);
            if (activity) this.keepBest(scores, activity, record.score, record.maxScore);
          }
          this.bestScores.set(scores);
        },
        error: () => undefined,
      });
  }

  async save(activity: Unit6ActivityId, score: number, maxScore: number): Promise<SaveChoice> {
    const choice = await this.loginGate.requestSave({
      unitNumber: 6,
      skill: 'GRAMMAR',
      score,
      maxScore,
      activityId: ACTIVITY_IDS[activity],
    }, { allowSkip: true });
    if (choice === 'saved') {
      this.bestScores.update((scores) => {
        const updated = { ...scores };
        this.keepBest(updated, activity, score, maxScore);
        return updated;
      });
    }
    return choice;
  }

  private keepBest(scores: Record<Unit6ActivityId, Unit6BestScore | null>, activity: Unit6ActivityId, score: number, maxScore: number): void {
    const percentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
    if (!scores[activity] || percentage > scores[activity]!.percentage) scores[activity] = { score, maxScore, percentage };
  }
}
