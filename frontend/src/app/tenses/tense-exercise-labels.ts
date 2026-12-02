import { TENSES } from './tense-data';

const VARIANT_LABELS: Record<string, string> = {
  aff: 'Affirmative',
  neg: 'Negative',
  all: 'All Forms',
};

const FORMAT_LABELS: Record<string, string> = {
  fi: 'Fill-in',
  mc: 'Multiple-Choice',
};

export function tenseName(topicSlug: string): string {
  const knownTitle = TENSES.find((tense) => tense.slug === topicSlug)?.title;
  if (knownTitle) return knownTitle;
  return topicSlug ? topicSlug.split('-').map(capitalize).join(' ') : 'Tense';
}

export function exerciseMode(exerciseId: string): string {
  const parts = exerciseId.split('-');
  const variant = parts.map((part) => VARIANT_LABELS[part]).find(Boolean) ?? 'Practice';
  const format = parts.map((part) => FORMAT_LABELS[part]).find(Boolean);
  return format ? `${variant} — ${format}` : variant;
}

function capitalize(value: string): string {
  return value ? value[0].toUpperCase() + value.slice(1) : value;
}
