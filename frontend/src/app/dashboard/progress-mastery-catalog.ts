import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { getUnitReadingMeta } from '../reading/reading.registry';

export type MasterySkill = 'Vocabulary' | 'Grammar' | 'Reading' | 'Function' | 'Writing';
export interface MasteryActivity {
  unitNumber: number;
  skill: MasterySkill;
  activityId: string;
  label: string;
}
export interface MasteryCatalogData {
  activities: MasteryActivity[];
  masteredVocabularyActivityIds: string[];
}

interface VocabularyResponse { words?: Array<{ id: number }> }
interface VocabularyMasteryResponse { unitNumber: number; wordId: number }
interface ExerciseListResponse extends Array<{ id: string }> {}
interface CrosswordIndex { crosswords?: Array<{ id: string }> }

const UNIT_ONE_GRAMMAR_EXERCISES = [1, 2, 3, 4];

export async function loadProgressMasteryCatalog(http: HttpClient): Promise<MasteryCatalogData> {
  const activities: MasteryActivity[] = [];
  const masteredVocabulary = await firstValueFrom(http.get<VocabularyMasteryResponse[]>('/api/vocabulary/mastery')).catch(() => []);
  const add = (unitNumber: number, skill: MasterySkill, activityId: string, label: string) => {
    activities.push({ unitNumber, skill, activityId, label });
  };

  await Promise.all(Array.from({ length: 10 }, async (_, index) => {
    const unitNumber = index + 1;
    const [vocabulary, grammar, crosswords] = await Promise.all([
      firstValueFrom(http.get<VocabularyResponse>(`/api/vocabulary/unit/${unitNumber}`)).catch(() => null),
      firstValueFrom(http.get<ExerciseListResponse>(`/api/grammar/unit/${unitNumber}/exercises`)).catch(() => null),
      firstValueFrom(http.get<CrosswordIndex>(`/crosswords/unit-${unitNumber}/index.json`)).catch(() => null),
    ]);

    for (const word of vocabulary?.words ?? []) add(unitNumber, 'Vocabulary', `vocabulary-word:${word.id}`, 'Vocabulary word');
    for (const exercise of grammar ?? []) add(unitNumber, 'Grammar', `grammar-unit-${unitNumber}:${exercise.id}`, 'Grammar exercise');
    if (unitNumber === 1) {
      for (const id of UNIT_ONE_GRAMMAR_EXERCISES) add(1, 'Grammar', `grammar-unit-1:static-${id}`, 'Grammar exercise');
      add(1, 'Grammar', 'grammar-unit-1:lesson-quiz', 'Grammar lesson quiz');
      add(1, 'Function', 'function-unit-1:opinion-feedback', 'Function practice');
    }
    for (const puzzle of crosswords?.crosswords ?? []) add(unitNumber, 'Vocabulary', `vocabulary-crossword:${puzzle.id}`, 'Vocabulary crossword');

    const readings = getUnitReadingMeta(unitNumber);
    const readingKeys = new Set(readings.map((item) => canonicalReadingKey(item.slug)));
    for (const key of readingKeys) add(unitNumber, 'Reading', `reading-unit-${unitNumber}:${key}`, 'Reading text');
    add(unitNumber, 'Writing', `writing-unit-${unitNumber}:sequence`, 'Story sequence');
    add(unitNumber, 'Writing', `writing-unit-${unitNumber}:story`, 'Short story');
  }));

  return {
    activities,
    masteredVocabularyActivityIds: masteredVocabulary.map((item) => `vocabulary-word:${item.wordId}`),
  };
}

export function canonicalReadingKey(slug: string): string {
  return slug.replace(/-(?:sen|standard|normal)$/i, '');
}
