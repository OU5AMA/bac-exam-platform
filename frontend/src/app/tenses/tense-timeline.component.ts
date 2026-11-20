import { Component, input } from '@angular/core';

export type TenseTimelineMode = 'repeated';

@Component({
  selector: 'app-tense-timeline',
  standalone: true,
  template: `
    <figure class="rounded-xl border border-[#DDE9E4] bg-[#F4F9F6] p-4 sm:p-6" [attr.data-mode]="mode()">
      <ol aria-label="The same wake-up routine across three days" class="timeline-track relative grid list-none grid-cols-3 gap-1 sm:gap-4">
        <li class="timeline-day flex min-w-0 flex-col items-center text-center">
          <span class="text-sm font-bold text-[#173E3D]">Day 1</span>
          <time class="mt-1 text-sm font-semibold text-[#536361]" datetime="07:00">7:00</time>
          <span class="timeline-dot mt-2 h-4 w-4 rounded-full border-4 border-white bg-[#F5A623] shadow-[0_0_0_2px_#C96C13]" aria-hidden="true"></span>
          <span class="mt-3 text-sm font-semibold leading-5 text-[#173E3D]">I wake up at 7.</span>
        </li>
        <li class="timeline-day flex min-w-0 flex-col items-center text-center">
          <span class="text-sm font-bold text-[#173E3D]">Day 2</span>
          <time class="mt-1 text-sm font-semibold text-[#536361]" datetime="07:00">7:00</time>
          <span class="timeline-dot mt-2 h-4 w-4 rounded-full border-4 border-white bg-[#F5A623] shadow-[0_0_0_2px_#C96C13]" aria-hidden="true"></span>
          <span class="mt-3 text-sm font-semibold leading-5 text-[#173E3D]">I wake up at 7.</span>
        </li>
        <li class="timeline-day flex min-w-0 flex-col items-center text-center">
          <span class="text-sm font-bold text-[#173E3D]">Day 3</span>
          <time class="mt-1 text-sm font-semibold text-[#536361]" datetime="07:00">7:00</time>
          <span class="timeline-dot mt-2 h-4 w-4 rounded-full border-4 border-white bg-[#F5A623] shadow-[0_0_0_2px_#C96C13]" aria-hidden="true"></span>
          <span class="mt-3 text-sm font-semibold leading-5 text-[#173E3D]">I wake up at 7.</span>
        </li>
      </ol>
      <figcaption class="mt-5 text-center font-display text-base font-extrabold text-[#0B3B3B] sm:text-lg">Same action. Again and again. That's a habit.</figcaption>
    </figure>
  `,
  styles: [`
    .timeline-track::before { content: ''; position: absolute; z-index: 0; left: 16.67%; right: 16.67%; top: 3.75rem; border-top: 2px dashed #91B8A8; }
    .timeline-dot { position: relative; z-index: 1; animation: repeated-pulse 3s ease-in-out infinite; }
    .timeline-day:nth-child(1) .timeline-dot { animation-delay: 0s; }
    .timeline-day:nth-child(2) .timeline-dot { animation-delay: 1s; }
    .timeline-day:nth-child(3) .timeline-dot { animation-delay: 2s; }
    @keyframes repeated-pulse {
      0%, 100% { opacity: .7; transform: scale(.86); }
      8% { opacity: 1; transform: scale(1.2); box-shadow: 0 0 0 .55rem rgba(245, 166, 35, .22), 0 0 0 2px #C96C13; }
      24% { opacity: .9; transform: scale(1); box-shadow: 0 0 0 0 rgba(245, 166, 35, 0), 0 0 0 2px #C96C13; }
    }
    @media (prefers-reduced-motion: reduce) {
      .timeline-dot { animation: none; opacity: 1; transform: none; }
    }
  `],
})
export class TenseTimelineComponent {
  readonly mode = input<TenseTimelineMode>('repeated');
}
