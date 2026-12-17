import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import Chart from 'chart.js/auto';
import { finalize, Subscription } from 'rxjs';

import { AuthService } from '../auth/auth.service';
import { AdminTeacherRequestsComponent } from '../admin/admin-teacher-requests.component';
import { randomLoadingMessage } from '../shared/loading-messages';
import { DailyChallengeComponent } from './daily-challenge.component';
import { ClassPanelComponent } from '../classes/class-panel.component';
import { loadProgressMasteryCatalog, MasteryActivity, MasterySkill } from './progress-mastery-catalog';

type TimeRange = 'week' | 'month' | 'all';
type ProgressAnalytics = {
  mastery: Array<{ skill: MasterySkill; percentage: number; attempts: number }>;
  timelineLabels: string[];
  timelineSeries: Array<{ label: string; scores: Array<number | null> }>;
};
type TimelineDataset = { label: string; data: Array<number | null>; color: string };
type TimelineRangeData = { labels: string[]; datasets: TimelineDataset[] };
type ProgressRecord = { unitNumber: number; skill: string; score: number; maxScore: number; activityId: string | null; recordedAt: string };
type MasteryMetric = { label: MasterySkill; value: number; attempts: number; completed: number; total: number; active: boolean; color: string };
type BadgeDisplay = { code: string; title: string; description: string; icon: string; background: string; foreground: string };
type PointsSummary = { individualPoints: number; className: string | null; classPoints: number | null };

const TIMELINE_SERIES = [
  { label: 'Reading Comprehension', skill: 'Reading' as MasterySkill, color: '#16A34A' },
  { label: 'Vocabulary', skill: 'Vocabulary' as MasterySkill, color: '#7C3AED' },
  { label: 'Grammar', skill: 'Grammar' as MasterySkill, color: '#F97316' },
  { label: 'Function', skill: 'Function' as MasterySkill, color: '#2563EB' },
  { label: 'Writing', skill: 'Writing' as MasterySkill, color: '#DC2626' },
];
const SKILL_COLORS: Record<MasterySkill, string> = {
  Vocabulary: '#7C3AED', Grammar: '#F97316', Reading: '#16A34A', Function: '#2563EB', Writing: '#DC2626',
};

const BADGE_CATALOG: Record<string, BadgeDisplay> = {
  GRAMMAR_GURU: { code: 'GRAMMAR_GURU', title: 'Grammar Guru', description: 'Scored 100% on a grammar exercise.', icon: '✓', background: '#E8F0FE', foreground: '#174EA6' },
  VOCAB_MASTER: { code: 'VOCAB_MASTER', title: 'Vocab Master', description: 'Completed three vocabulary crosswords.', icon: 'Aa', background: '#E6F4F1', foreground: '#0B6255' },
  OPINION_EXPERT: { code: 'OPINION_EXPERT', title: 'Opinion Expert', description: 'Earned a perfect score in Function practice.', icon: '✦', background: '#FFF0D5', foreground: '#8A4B08' },
  DAILY_CHALLENGE: { code: 'DAILY_CHALLENGE', title: 'Daily Challenger', description: 'Beat the clock with a perfect score in a daily challenge.', icon: '⏱', background: '#FFF0D5', foreground: '#71420C' },
  READING_PRO: { code: 'READING_PRO', title: 'Reading Pro', description: 'Scored 100% on a reading exercise.', icon: '▤', background: '#E8F5E9', foreground: '#1B5E20' },
  WRITING_STAR: { code: 'WRITING_STAR', title: 'Writing Star', description: 'Scored 100% on a writing task.', icon: '✍', background: '#FCE8E6', foreground: '#A50E0E' },
};

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DailyChallengeComponent, ClassPanelComponent, AdminTeacherRequestsComponent],
  template: `
    <section aria-labelledby="dashboard-title">
      @if (auth.currentUser(); as user) {
        @if (user.roles.includes('ADMIN')) {
          <header class="mb-6"><p class="text-sm font-semibold text-[#0A6B6B]">Administration</p><h1 id="dashboard-title" class="font-display mt-2 text-3xl font-extrabold tracking-[-0.04em] text-[#0B3B3B] sm:text-4xl">Admin dashboard</h1><p class="mt-2 max-w-2xl text-sm leading-6 text-[#53615F]">Review teacher applications and manage access to teaching tools.</p></header>
          <app-admin-teacher-requests />
        } @else {
        <div class="mb-8">
          <p class="text-sm font-semibold text-[#0A6B6B]">Your learning space</p>
          <h1 id="dashboard-title" class="font-display mt-2 text-3xl font-extrabold tracking-[-0.04em] text-[#0B3B3B] sm:text-4xl">Welcome back</h1>
        </div>

        @if (user.accountStatus === 'PENDING_APPROVAL') {
          <div role="status" class="mb-8 rounded-xl border border-[#F5A623]/50 bg-[#F5A623]/10 px-5 py-4 text-sm leading-6 text-[#4B5B5B] sm:px-6">
            <p class="font-semibold text-[#12302F]">Your teacher account is awaiting admin approval.</p>
            <p class="mt-1">You'll be able to create and manage exams once approved.</p>
          </div>
        } @else if (user.accountStatus === 'REJECTED') {
          <div role="alert" class="mb-8 rounded-xl border border-[#B42318]/40 bg-[#FDECEA] px-5 py-4 text-sm leading-6 text-[#7A1810] sm:px-6">
            Your account request was not approved. Contact support if you think this is a mistake.
          </div>
        }

        <article aria-labelledby="rewards-heading" class="relative mb-8 overflow-hidden rounded-2xl bg-[#0B3B3B] p-6 text-white shadow-sm sm:p-8">
          <div class="relative z-10">
            <p class="text-xs font-bold uppercase tracking-[0.18em] text-[#F5C56D]">Keep your momentum</p>
            <h2 id="rewards-heading" class="font-display mt-2 text-lg font-bold">Your rewards and streak</h2>
            <div class="mt-5 flex flex-col gap-5 sm:flex-row sm:items-end sm:gap-10">
              <div>
                <p class="text-3xl font-extrabold tabular-nums tracking-tight sm:text-4xl">⭐ {{ pointsSummary()?.individualPoints ?? 0 }} <span class="text-lg font-bold">Points</span></p>
                @if (pointsLoading()) {
                  <p class="mt-1 text-sm text-white/80" role="status">Loading your points…</p>
                } @else if (pointsError()) {
                  <p class="mt-1 text-sm text-white/80" role="status">Points are temporarily unavailable.</p>
                }
                @if (!pointsLoading() && !pointsError() && pointsSummary()?.className && pointsSummary()?.classPoints !== null) {
                  <p class="mt-2 text-sm font-semibold text-white/90">Contributing to {{ pointsSummary()?.className }} ({{ pointsSummary()?.classPoints }} pts)</p>
                }
              </div>
              <div class="sm:border-l sm:border-white/20 sm:pl-8">
                <p class="text-2xl font-extrabold tracking-tight sm:text-3xl">🔥 {{ dashboardSummary()?.currentStreak ?? user.currentStreak }} Day Streak!</p>
                @if ((dashboardSummary()?.streakFreezes ?? user.streakFreezes) > 0) {
                  <p class="mt-2 text-sm text-white/85">You have {{ dashboardSummary()?.streakFreezes ?? user.streakFreezes }} Streak Freeze{{ (dashboardSummary()?.streakFreezes ?? user.streakFreezes) === 1 ? '' : 's' }}. Don't lose your chain!</p>
                } @else {
                  <p class="mt-2 text-sm text-white/85">Complete an exercise every day to keep your streak alive!</p>
                }
                @if (dashboardDataLoading()) { <p class="mt-2 text-sm font-semibold text-white/80" role="status">{{ dashboardLoadingMessage() }}</p> }
              </div>
            </div>
          </div>
          <span class="pointer-events-none absolute -bottom-8 -right-2 text-8xl opacity-10" aria-hidden="true">⭐</span>
        </article>

        <app-daily-challenge />

        <app-class-panel />

        <section aria-labelledby="achievements-heading" class="mt-8">
          <div>
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">Keep building your skills</p>
            <h2 id="achievements-heading" class="font-display mt-2 text-2xl font-extrabold tracking-[-0.03em] text-[#0B3B3B]">Your Achievements</h2>
          </div>
          @if (earnedBadges().length > 0) {
            <ul class="mt-5 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
              @for (badge of earnedBadges(); track badge.code) {
                <li>
                  <article class="flex h-full items-start gap-4 rounded-2xl border border-[#E1E7E3] bg-white p-5 shadow-sm">
                    <span aria-hidden="true" [style.background-color]="badge.background" [style.color]="badge.foreground" class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xl font-extrabold">{{ badge.icon }}</span>
                    <div>
                      <h3 class="font-display text-base font-bold text-[#0B3B3B]">{{ badge.title }}</h3>
                      <p class="mt-1 text-sm leading-6 text-[#4B5B5B]">{{ badge.description }}</p>
                    </div>
                  </article>
                </li>
              }
            </ul>
          } @else {
            <p class="mt-4 rounded-xl border border-dashed border-[#C9D8D1] bg-white/70 p-5 text-sm leading-6 text-[#4B5B5B]" role="status">Complete exercises to earn badges!</p>
          }
        </section>

        <section aria-labelledby="progress-heading" class="mt-8">
          <article class="rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-7">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 id="progress-heading" class="font-display text-lg font-extrabold tracking-[-0.025em] text-[#0B3B3B]">Your progress</h2>
                <p class="mt-1 text-sm text-[#4B5B5B]">{{ currentChart() === 'timeline' ? 'Your saved exercise results over time.' : 'Mastery uses unique vocabulary and unit activities. Retries keep your best score.' }}</p>
              </div>
              <span class="rounded-full bg-[#E8F2F0] px-3 py-1.5 text-xs font-bold text-[#075B5B]">{{ currentChart() === 'timeline' ? 'Scores out of 100' : 'Mastery percentage' }}</span>
            </div>
            <div class="mt-5 inline-flex w-full max-w-md rounded-xl bg-[#F0F2EF] p-1" role="group" aria-label="Progress chart view">
              <button type="button" (click)="selectChart('timeline')" [attr.aria-pressed]="currentChart() === 'timeline'" [class.bg-white]="currentChart() === 'timeline'" [class.text-[#075B5B]]="currentChart() === 'timeline'" [class.shadow-sm]="currentChart() === 'timeline'" class="min-h-11 flex-1 rounded-lg px-3 py-2 text-sm font-bold text-[#536361] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Score Over Time</button>
              <button type="button" (click)="selectChart('mastery')" [attr.aria-pressed]="currentChart() === 'mastery'" [class.bg-white]="currentChart() === 'mastery'" [class.text-[#075B5B]]="currentChart() === 'mastery'" [class.shadow-sm]="currentChart() === 'mastery'" class="min-h-11 flex-1 rounded-lg px-3 py-2 text-sm font-bold text-[#536361] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Skill Mastery</button>
            </div>
            @if (currentChart() === 'timeline') {
              <div class="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                <label for="progress-time-range" class="text-sm font-semibold text-[#173E3D]">Time Range:</label>
                <select id="progress-time-range" [value]="selectedTimeRange()" (change)="selectTimeRange($any($event.target).value)" class="min-h-11 w-full max-w-xs rounded-lg border border-[#C9D1CF] bg-white px-3 text-sm font-semibold text-[#173E3D] focus:border-[#0A6B6B] focus:outline-none focus:ring-4 focus:ring-[#0A6B6B]/15">
                  @for (range of timeRangeOptions; track range.value) { <option [value]="range.value" [selected]="selectedTimeRange() === range.value">{{ range.label }}</option> }
                </select>
              </div>
            } @else {
              <div class="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                <label for="mastery-unit" class="text-sm font-semibold text-[#173E3D]">View:</label>
                <select id="mastery-unit" [value]="selectedUnit()" (change)="selectUnit($any($event.target).value)" class="min-h-11 w-full max-w-xs rounded-lg border border-[#C9D1CF] bg-white px-3 text-sm font-semibold text-[#173E3D] focus:border-[#0A6B6B] focus:outline-none focus:ring-4 focus:ring-[#0A6B6B]/15">
                  @for (unit of unitOptions; track unit.value) { <option [value]="unit.value" [selected]="selectedUnit() === unit.value">{{ unit.label }}</option> }
                </select>
              </div>
            }
            @if (currentChart() === 'mastery' && !masteryCatalogLoading()) {
              <ul class="mt-4 flex list-none flex-wrap gap-x-4 gap-y-2 p-0" aria-label="Skill mastery legend">
                @for (skill of masterySkills(); track skill.label) {
                  <li class="inline-flex items-center gap-2 text-xs font-semibold text-[#344C4B]"><span class="h-3 w-3 rounded-full" [style.background-color]="skill.color" aria-hidden="true"></span>{{ skill.label }} <span class="tabular-nums">{{ skill.active ? skill.completed + ' / ' + skill.total + ' · ' + skill.value + '%' : 'No activities' }}</span></li>
                }
              </ul>
            }
            @if (currentChart() === 'mastery' && masteryCatalogLoading()) {
              <p class="mt-4 rounded-xl border border-[#DDE6E1] bg-[#F8FAF9] p-4 text-sm" role="status">Loading unit activity requirements…</p>
            }
            @if (analyticsLoading()) {
              <p class="mt-4 rounded-xl border border-[#DDE6E1] bg-[#F8FAF9] p-4 text-sm" role="status" aria-live="polite">Loading your saved progress…</p>
            } @else if (analyticsError()) {
              <div class="mt-4 rounded-xl border border-[#D9958C] bg-[#FFF9F8] p-4 text-sm" role="alert"><p class="m-0">Your progress could not be loaded.</p><button type="button" (click)="loadAnalytics()" class="mt-3 inline-flex min-h-10 items-center rounded-lg bg-[#0A6B6B] px-4 font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Try again</button></div>
            } @else if (!hasChartData()) {
              <p class="mt-4 rounded-xl border border-dashed border-[#C9D8D1] bg-[#F8FAF9] p-5 text-sm leading-6" role="status">Complete and save a practice exercise to see your progress here.</p>
            }
            <div class="relative mt-5 h-80 w-full sm:h-96" [class.hidden]="analyticsLoading() || analyticsError() || !hasChartData()">
              <canvas #progressChart role="img" [attr.aria-label]="currentChart() === 'timeline' ? 'Line chart titled Exam Progress, showing saved scores for Reading Comprehension, Vocabulary, Grammar, Function, and Writing for ' + selectedTimeRangeLabel() + '.' : 'Radar chart titled Skill Mastery, showing Vocabulary, Grammar, Reading, Function, and Writing mastery percentages for ' + selectedUnitLabel() + '.'" aria-describedby="progress-chart-description"></canvas>
            </div>
            @if (currentChart() === 'timeline') {
              @if (progressLoading()) {
                <p class="mt-3 text-sm text-[#536361]" role="status">Loading your saved scores…</p>
              } @else if (progressError()) {
                <div class="mt-3 flex flex-wrap items-center gap-3 text-sm text-[#7A1810]" role="alert">
                  <span>Score history is temporarily unavailable.</span>
                  <button type="button" (click)="reloadProgress()" class="min-h-11 rounded-lg border border-[#0A6B6B] px-4 font-bold text-[#075B5B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Try again</button>
                </div>
              } @else if (!activeTimeline().labels.length) {
                <p class="mt-3 rounded-xl border border-dashed border-[#C9D8D1] bg-white/70 p-4 text-sm leading-6 text-[#4B5B5B]" role="status">Your score history will appear here after you complete a scored exercise.</p>
              }
            }
            @if (currentChart() === 'mastery' && selectedUnit() === 'current') {
              <section aria-labelledby="started-units-heading" class="mt-6 border-t border-[#E5E7E5] pt-5">
                <h3 id="started-units-heading" class="font-display text-base font-bold text-[#0B3B3B]">Your started units</h3>
                @if (progressLoading()) {
                  <p class="mt-3 text-sm text-[#536361]" role="status">Loading your unit progress…</p>
                } @else if (progressError()) {
                  <p class="mt-3 text-sm text-[#7A1810]" role="status">Unit progress is temporarily unavailable.</p>
                } @else if (startedUnitProgress().length) {
                  <ul class="mt-3 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
                    @for (unit of startedUnitProgress(); track unit.unitNumber) {
                      <li class="rounded-xl border border-[#E1E7E3] bg-[#FAFBF9] p-4">
                        <div class="flex items-center justify-between gap-3">
                          <span class="text-sm font-semibold text-[#173E3D]">Unit {{ unit.unitNumber }}</span>
                          <span class="text-sm font-bold tabular-nums text-[#075B5B]">{{ unit.progress }}%</span>
                        </div>
                        <div class="mt-3 flex h-3 overflow-hidden rounded-full bg-[#E8ECE9]" role="img" [attr.aria-label]="'Unit ' + unit.unitNumber + ' mastery: ' + unit.progress + ' percent. ' + unit.segmentSummary">
                          @for (segment of unit.segments; track segment.label) {
                            <span class="h-full transition-[width] duration-500" [style.width.%]="segment.width" [style.background-color]="segment.color" [attr.title]="segment.label + ': ' + segment.value + '%'" aria-hidden="true"></span>
                          }
                        </div>
                        <div class="mt-2 flex flex-wrap gap-x-3 gap-y-1">
                          @for (segment of unit.segments; track segment.label) {
                            <span class="inline-flex items-center gap-1 text-[11px] font-semibold text-[#536361]"><span class="h-2 w-2 rounded-full" [style.background-color]="segment.color" aria-hidden="true"></span>{{ segment.label }} {{ segment.value }}%</span>
                          }
                        </div>
                      </li>
                    }
                  </ul>
                } @else {
                  <p class="mt-3 rounded-xl border border-dashed border-[#C9D8D1] bg-white/70 p-4 text-sm leading-6 text-[#4B5B5B]" role="status">Your unit progress will appear here after you complete a scored exercise.</p>
                }
              </section>
            }
            <p id="progress-chart-description" class="sr-only">{{ currentChart() === 'timeline' ? 'Use View chart data to read exact scores for each section and time period.' : 'Use View chart data to read the exact mastery percentage for each skill.' }}</p>
            <details class="mt-4 rounded-xl border border-[#E5E7E5]">
              <summary class="min-h-11 cursor-pointer px-4 py-3 text-sm font-semibold text-[#0A6B6B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">View chart data</summary>
              <div class="overflow-x-auto px-4 pb-4">
                @if (currentChart() === 'timeline') {
                  <table id="progress-chart-data" [attr.aria-label]="'Exam Progress scores for ' + selectedTimeRangeLabel()" class="min-w-[42rem] w-full border-collapse text-left text-sm">
                    <caption class="sr-only">Exam Progress scores for {{ selectedTimeRangeLabel() }}</caption>
                    <thead><tr class="border-b border-[#DDE5E1] text-[#173E3D]"><th scope="col" class="px-2 py-2 font-bold">{{ selectedTimeRangeLabel() === 'Last Week' ? 'Day' : 'Period' }}</th>@for (dataset of activeTimeline().datasets; track dataset.label) { <th scope="col" class="px-2 py-2 font-bold">{{ dataset.label }}</th> }</tr></thead>
                    <tbody>@for (period of activeTimeline().labels; track $index; let periodIndex = $index) { <tr class="border-b border-[#EDF0EE] last:border-0"><th scope="row" class="px-2 py-2 font-semibold text-[#173E3D]">{{ period }}</th>@for (dataset of activeTimeline().datasets; track dataset.label) { <td class="px-2 py-2 text-[#4B5B5B]">{{ dataset.data[periodIndex] ?? '—' }}</td> }</tr> }</tbody>
                  </table>
                } @else {
                  <table id="progress-chart-data" [attr.aria-label]="'Skill Mastery percentages for ' + selectedUnitLabel()" class="min-w-72 w-full border-collapse text-left text-sm">
                    <caption class="sr-only">Skill Mastery percentages for {{ selectedUnitLabel() }}</caption>
                    <thead><tr class="border-b border-[#DDE5E1] text-[#173E3D]"><th scope="col" class="px-2 py-2 font-bold">Skill</th><th scope="col" class="px-2 py-2 font-bold">Mastery</th></tr></thead>
                    <tbody>@for (skill of masterySkills(); track skill.label) { <tr class="border-b border-[#EDF0EE] last:border-0"><th scope="row" class="px-2 py-2 font-semibold text-[#173E3D]">{{ skill.label }}</th><td class="px-2 py-2 text-[#4B5B5B]">{{ skill.active ? skill.completed + ' / ' + skill.total + ' complete · ' + skill.value + '%' : 'No activities in this unit' }}</td></tr> }</tbody>
                  </table>
                }
              </div>
            </details>
          </article>
        </section>
        }
      }
    </section>
  `,
})
export class DashboardComponent implements AfterViewInit, OnDestroy {
  private readonly http = inject(HttpClient);
  protected readonly auth = inject(AuthService);
  protected readonly dashboardDataLoading = signal(true);
  protected readonly dashboardLoadingMessage = signal(randomLoadingMessage());
  protected readonly dashboardSummary = signal<{ currentStreak: number; streakFreezes: number } | null>(null);
  protected readonly pointsSummary = signal<PointsSummary | null>(null);
  protected readonly pointsLoading = signal(true);
  protected readonly pointsError = signal(false);
  protected readonly progressRecords = signal<ProgressRecord[]>([]);
  protected readonly masteryCatalog = signal<MasteryActivity[]>([]);
  protected readonly masteredVocabularyActivityIds = signal(new Set<string>());
  protected readonly masteryCatalogLoading = signal(true);
  protected readonly progressLoading = signal(true);
  protected readonly progressError = signal(false);
  protected readonly earnedBadges = computed(() => {
    const earned = new Set((this.auth.currentUser()?.badges ?? '').split(',').map((badge) => badge.trim()).filter(Boolean));
    return Object.values(BADGE_CATALOG).filter((badge) => earned.has(badge.code));
  });
  @ViewChild('progressChart') private readonly progressCanvas?: ElementRef<HTMLCanvasElement>;
  protected readonly currentChart = signal<'timeline' | 'mastery'>('mastery');
  protected readonly analytics = signal<ProgressAnalytics | null>(null);
  protected readonly analyticsLoading = signal(true);
  protected readonly analyticsError = signal(false);
  protected readonly selectedTimeRange = signal<TimeRange>('all');
  protected readonly selectedUnit = signal('current');
  private analyticsRequest?: Subscription;

  protected readonly timeRangeOptions: { value: TimeRange; label: string }[] = [
    { value: 'week', label: 'Last Week' },
    { value: 'month', label: 'Last Month' },
    { value: 'all', label: 'All Time' },
  ];
  protected readonly unitOptions = [
    { value: 'current', label: 'Current Progress' },
    { value: 'all', label: 'All Units' },
    ...Array.from({ length: 10 }, (_, index) => ({ value: String(index + 1), label: `Unit ${index + 1}` })),
  ];

  protected readonly activeTimeline = computed<TimelineRangeData>(() => {
    const analytics = this.analytics();
    return {
      labels: analytics?.timelineLabels ?? [],
      datasets: (analytics?.timelineSeries ?? []).map((series) => ({
        label: series.label,
        data: series.scores,
        color: TIMELINE_SERIES.find((item) => item.label === series.label)?.color ?? '#0A6B6B',
      })),
    };
  });
  protected readonly masterySkills = computed(() => {
    const unitFilter = this.selectedUnit() === 'all' ? null : this.selectedUnit() === 'current'
      ? this.startedUnitNumbers().at(-1) ?? null : Number(this.selectedUnit());
    return this.masteryForUnits(unitFilter === null ? null : [unitFilter]);
  });
  protected readonly hasChartData = computed(() => this.currentChart() === 'mastery'
    ? !this.masteryCatalogLoading() && !this.progressError() && this.masterySkills().some((skill) => skill.active)
    : this.activeTimeline().labels.length > 0 && this.activeTimeline().datasets.some((dataset) => dataset.data.some((score) => score !== null)));
  private readonly startedUnitNumbers = computed(() => [...new Set(this.progressRecords()
    .map((record) => record.unitNumber)
    .filter((unit) => Number.isInteger(unit) && unit >= 1 && unit <= 10))].sort((a, b) => a - b));
  protected readonly startedUnitProgress = computed(() => this.startedUnitNumbers().map((unitNumber) => {
    const skills = this.masteryForUnits([unitNumber]).filter((skill) => skill.active);
    const progress = this.averageScore(skills.map((skill) => skill.value));
    return {
      unitNumber,
      progress,
      segments: skills.map((skill) => ({ label: skill.label, color: skill.color, value: skill.value, width: skill.value / skills.length })),
      segmentSummary: skills.map((skill) => `${skill.label} ${skill.value}%`).join(', '),
    };
  }));

  private chart?: Chart;

  constructor() {
    if (this.auth.currentUser()?.roles.includes('ADMIN')) return;

    this.http.get<{ currentStreak: number; streakFreezes: number }>('/api/progress/dashboard')
      .pipe(finalize(() => this.dashboardDataLoading.set(false)))
      .subscribe({
        next: (summary) => this.dashboardSummary.set(summary),
        error: () => this.dashboardSummary.set(null),
      });
    this.http.get<PointsSummary>('/api/progress/points')
      .pipe(finalize(() => this.pointsLoading.set(false)))
      .subscribe({
        next: (summary) => this.pointsSummary.set(summary),
        error: () => this.pointsError.set(true),
      });
    this.loadAnalytics();
    this.reloadProgress();
    void loadProgressMasteryCatalog(this.http).then((catalog) => {
      this.masteryCatalog.set(catalog.activities);
      this.masteredVocabularyActivityIds.set(new Set(catalog.masteredVocabularyActivityIds));
      this.masteryCatalogLoading.set(false);
      requestAnimationFrame(() => this.renderChart());
    }).catch(() => this.masteryCatalogLoading.set(false));
  }

  protected reloadProgress(): void {
    this.progressLoading.set(true);
    this.progressError.set(false);
    this.http.get<ProgressRecord[]>('/api/progress/history')
      .pipe(finalize(() => this.progressLoading.set(false)))
      .subscribe({
        next: (records) => {
          this.progressRecords.set(records);
          if (this.selectedUnit() === 'current') this.loadAnalytics();
          if (this.chart) this.renderChart();
        },
        error: () => this.progressError.set(true),
      });
  }

  ngAfterViewInit(): void {
    this.renderChart();
  }

  protected selectChart(chart: 'timeline' | 'mastery'): void {
    if (this.currentChart() === chart) return;
    this.currentChart.set(chart);
    this.loadAnalytics();
  }

  protected selectTimeRange(value: string): void {
    if (!this.timeRangeOptions.some((option) => option.value === value)) return;
    this.selectedTimeRange.set(value as TimeRange);
    this.loadAnalytics();
  }

  protected selectUnit(value: string): void {
    if (!this.unitOptions.some((option) => option.value === value)) return;
    this.selectedUnit.set(value);
    this.loadAnalytics();
  }

  protected selectedTimeRangeLabel(): string {
    return this.timeRangeOptions.find((option) => option.value === this.selectedTimeRange())?.label ?? 'All Time';
  }

  protected selectedUnitLabel(): string {
    return this.unitOptions.find((option) => option.value === this.selectedUnit())?.label ?? 'All Units';
  }

  protected loadAnalytics(): void {
    this.analyticsRequest?.unsubscribe();
    this.analyticsLoading.set(true);
    this.analyticsError.set(false);
    const currentUnit = this.startedUnitNumbers().at(-1);
    const requestedUnit = this.selectedUnit() === 'current' ? currentUnit?.toString() : this.selectedUnit();
    const unit = this.currentChart() !== 'mastery' || !requestedUnit || requestedUnit === 'all'
      ? ''
      : `&unitNumber=${encodeURIComponent(requestedUnit)}`;
    const url = `/api/progress/analytics?range=${encodeURIComponent(this.selectedTimeRange())}${unit}`;
    this.analyticsRequest = this.http.get<ProgressAnalytics>(url)
      .pipe(finalize(() => this.analyticsLoading.set(false)))
      .subscribe({
        next: (result) => {
          this.analytics.set(result);
          requestAnimationFrame(() => this.renderChart());
        },
        error: () => {
          this.analytics.set(null);
          this.analyticsError.set(true);
          this.chart?.destroy();
          this.chart = undefined;
        },
      });
  }

  private masteryForUnits(units: number[] | null): MasteryMetric[] {
    const activities = this.masteryCatalog().filter((activity) => units === null || units.includes(activity.unitNumber));
    const records = this.progressRecords();
    return (['Vocabulary', 'Grammar', 'Reading', 'Function', 'Writing'] as MasterySkill[]).map((label) => {
      const required = activities.filter((activity) => activity.skill === label);
      let earned = 0;
      let attempts = 0;
      let completed = 0;
      for (const activity of required) {
        const attemptsForActivity = records.filter((record) => record.unitNumber === activity.unitNumber && record.activityId === activity.activityId);
        const markedVocabularyWord = activity.skill === 'Vocabulary' && this.masteredVocabularyActivityIds().has(activity.activityId);
        if (attemptsForActivity.length || markedVocabularyWord) attempts++;
        const best = Math.max(Number(markedVocabularyWord), attemptsForActivity.reduce((score, record) => Math.max(score, Math.min(1, Math.max(0, record.score / Math.max(1, record.maxScore)))), 0));
        earned += best;
        if (best >= 1) completed++;
      }
      return {
        label,
        value: required.length ? Math.round(earned * 100 / required.length) : 0,
        attempts,
        completed,
        total: required.length,
        active: required.length > 0,
        color: SKILL_COLORS[label],
      };
    });
  }

  private averageScore(scores: number[]): number {
    return scores.length ? Math.round(scores.reduce((total, score) => total + score, 0) / scores.length) : 0;
  }

  private renderChart(): void {
    const canvas = this.progressCanvas?.nativeElement;
    if (!canvas) return;

    this.chart?.destroy();
    this.chart = undefined;
    if (!this.hasChartData()) return;
    if (this.currentChart() === 'timeline') {
      const timeline = this.activeTimeline();
      this.chart = new Chart(canvas, {
      type: 'line',
      data: {
        labels: timeline.labels,
        datasets: timeline.datasets.map(({ label, data, color }) => ({
          label,
          data,
          borderColor: color,
          backgroundColor: color,
          borderWidth: 3,
          pointStyle: 'circle',
          pointRadius: 5,
          pointHoverRadius: 7,
          tension: 0.4,
          fill: false,
        })),
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          title: {
            display: true,
            text: 'Exam Progress',
            color: '#263434',
            font: { size: 18, weight: 'bold' },
            padding: { bottom: 16 },
          },
          legend: {
            position: 'top',
            align: 'center',
            labels: { usePointStyle: true, pointStyle: 'circle', boxWidth: 8, boxHeight: 8, padding: 16, color: '#344747' },
          },
          tooltip: {
            callbacks: { label: (context) => context.parsed.y === null ? '' : `${context.dataset.label}: ${context.parsed.y} / 100` },
          },
        },
        scales: {
          x: {
            grid: { color: '#E8ECE9' },
            border: { color: '#CCD5D0' },
            ticks: { color: '#536361' },
          },
          y: {
            beginAtZero: true,
            min: 0,
            max: 100,
            ticks: { stepSize: 20, color: '#536361' },
            grid: { color: '#E8ECE9' },
            border: { color: '#CCD5D0' },
          },
        },
      },
      });
      return;
    }

    const masterySkills = this.masterySkills();
    this.chart = new Chart(canvas, {
      type: 'radar',
      data: {
        labels: masterySkills.map((skill) => skill.label),
        datasets: [{
          label: 'Mastery',
          data: masterySkills.map((skill) => skill.active ? skill.value : null),
          borderColor: '#0A6B6B',
          backgroundColor: 'rgba(10, 107, 107, 0.3)',
          borderWidth: 3,
          pointStyle: 'circle',
          pointRadius: 5,
          pointHoverRadius: 7,
          pointBackgroundColor: masterySkills.map((skill) => skill.color),
          pointBorderColor: '#FFFFFF',
          tension: 0.2,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: {
            display: true,
            text: 'Skill Mastery',
            color: '#263434',
            font: { size: 18, weight: 'bold' },
            padding: { bottom: 16 },
          },
          legend: {
            position: 'top',
            align: 'center',
            labels: { usePointStyle: true, pointStyle: 'circle', color: '#344747' },
          },
          tooltip: {
            callbacks: { label: (context) => `${context.label}: ${context.parsed.r}%` },
          },
        },
        scales: {
          r: {
            min: 0,
            max: 100,
            ticks: { stepSize: 20, showLabelBackdrop: false, color: '#536361' },
            pointLabels: { color: (context) => masterySkills[context.index]?.color ?? '#344747', font: { size: 12, weight: 'bold' } },
            grid: { color: '#DDE5E1' },
            angleLines: { color: '#DDE5E1' },
          },
        },
      },
    });
  }

  ngOnDestroy(): void {
    this.analyticsRequest?.unsubscribe();
    this.chart?.destroy();
  }
}
