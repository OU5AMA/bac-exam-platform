import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-skill-card',
  standalone: true,
  imports: [RouterLink],
  template: `
    <article [class]="featured() ? 'flex min-h-64 flex-col rounded-2xl bg-gradient-to-br from-[#F5A623] to-[#C96C13] p-0 text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl' : 'flex min-h-64 flex-col rounded-2xl border border-[#E5E7E5] bg-white p-0 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md'">
      <a [routerLink]="lessonUrl()" [attr.aria-label]="title() + ' lesson'" class="flex flex-1 flex-col rounded-2xl p-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]">
        <div class="flex items-start justify-between gap-3">
          <span [class]="featured() ? 'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/30 text-2xl' : 'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E8F2F0] text-2xl text-[#0A6B6B]'" aria-hidden="true">{{ icon() }}</span>
          @if (featured()) { <span class="rounded-full bg-white/90 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#4B0082]">Featured</span> }
          @else if (available()) { <span class="rounded-full bg-[#E8F2F0] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0A6B6B]">Available</span> }
          @else { <span class="rounded-full bg-[#F0F1EF] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#667575]">Coming soon</span> }
        </div>
        <h2 [class]="featured() ? 'font-display mt-4 text-2xl font-bold text-white' : 'font-display mt-4 text-xl font-bold text-[#0B3B3B]'">{{ title() }}</h2>
        @if (subtitle()) { <p [class]="featured() ? 'mt-1 text-base font-semibold text-white' : 'mt-1 text-sm font-semibold text-[#5B3FA3]'">{{ subtitle() }}</p> }
        <p [class]="featured() ? 'mt-2 flex-1 text-sm leading-6 text-white' : 'mt-2 flex-1 text-sm leading-6 text-[#4B5B5B]'">{{ description() }}</p>
      </a>
      <a [routerLink]="practiceUrl()" [queryParams]="practiceQueryParams()" class="mx-6 mb-6 inline-flex min-h-11 w-fit items-center justify-center gap-2 rounded-lg bg-[#0A6B6B] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#084F4F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]">Practice <span aria-hidden="true">→</span></a>
    </article>
  `,
})
export class SkillCardComponent {
  readonly title = input.required<string>();
  readonly icon = input.required<string>();
  readonly description = input.required<string>();
  readonly lessonUrl = input.required<string[]>();
  readonly practiceUrl = input.required<string[]>();
  readonly practiceQueryParams = input<Record<string, string>>({});
  readonly subtitle = input<string>();
  readonly available = input(true);
  readonly featured = input(false);
}
