import { Component, input } from '@angular/core';

export type TenseTimelineMode = 'repeated' | 'completed' | 'ongoing' | 'past_to_present' | 'ordered_past' | 'ongoing_to_present' | 'ongoing_until_past' | 'future_point' | 'future_ongoing' | 'future_completed' | 'future_ongoing_duration' | 'past_interrupted' | 'past_simultaneous' | 'past_experience' | 'past_result' | 'past_unfinished';
export type TenseTimelineTimeframe = 'present' | 'past';

@Component({
  selector: 'app-tense-timeline',
  standalone: true,
  template: `
    <figure class="rounded-xl border border-[#DDE9E4] bg-[#F4F9F6] p-4 sm:p-6" [attr.data-mode]="mode()">
      @if (mode() === 'repeated') {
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
      } @else if (mode() === 'completed') {
        <div class="completed-timeline relative mt-2" role="img" aria-label="An action happened in the past, finished, and is separate from now">
          <div class="completed-line" aria-hidden="true"></div>
          <div class="completed-marker" aria-hidden="true"><span class="completed-dot"></span><span class="completion-ring"></span></div>
          <div class="relative flex justify-between text-sm font-bold text-[#173E3D]"><span>Past</span><span>Now</span></div>
          <p class="mb-0 mt-4 max-w-xs text-sm font-semibold leading-5 text-[#173E3D]">The action happened and finished before now.</p>
        </div>
        <figcaption class="mt-5 text-center font-display text-base font-extrabold text-[#0B3B3B] sm:text-lg">A finished action in the past.</figcaption>
      } @else if (mode() === 'future_point') {
        <div class="future-point-timeline mt-2" role="img" aria-label="A future action is marked at one point after now">
          <div class="relative flex justify-between text-sm font-bold text-[#173E3D]"><span>Now</span><span>Future</span></div>
          <div class="future-point-track" aria-hidden="true">
            <span class="future-point-line"></span>
            <span class="future-point-now-line"></span>
            <span class="future-point-dot"></span>
          </div>
          <p class="mb-0 mt-4 text-center text-sm font-semibold leading-5 text-[#173E3D]">The action happens at a later moment.</p>
        </div>
        <figcaption class="mt-5 text-center font-display text-base font-extrabold text-[#0B3B3B] sm:text-lg">I will call you tomorrow.</figcaption>
      } @else if (mode() === 'future_ongoing') {
        <div class="future-ongoing-timeline mt-2" role="img" aria-label="An action will be in progress during a specific time in the future">
          <div class="relative flex justify-between text-sm font-bold text-[#173E3D]"><span>Now</span><span>Future time</span></div>
          <div class="future-ongoing-track" aria-hidden="true">
            <span class="future-ongoing-line"></span>
            <span class="future-ongoing-now-line"></span>
            <span class="future-ongoing-window"></span>
            <span class="future-ongoing-pulse future-ongoing-pulse-one"></span>
            <span class="future-ongoing-pulse future-ongoing-pulse-two"></span>
            <span class="future-ongoing-moment"></span>
          </div>
          <p class="mb-0 mt-4 text-center text-sm font-semibold leading-5 text-[#173E3D]">At that future time, the action will be in progress.</p>
        </div>
        <figcaption class="mt-5 text-center font-display text-base font-extrabold text-[#0B3B3B] sm:text-lg">At 8 pm tomorrow, I will be watching the match.</figcaption>
      } @else if (mode() === 'future_completed') {
        <div class="logic-timeline" role="group" aria-label="Future Perfect: an action completes before a future deadline">
          <div class="logic-axis-labels"><span>Past</span><span>Now</span><span>Future</span></div>
          <div class="logic-track future-complete-track" aria-hidden="true">
            <span class="logic-rail"></span><span class="logic-now-marker"></span>
            <span class="logic-event-label future-complete-action">Action completes</span>
            <span class="logic-event-label future-complete-deadline-label">Deadline</span>
            <span class="logic-dot future-complete-dot"></span><span class="logic-arrow future-complete-arrow">→</span><span class="logic-deadline future-complete-deadline"></span>
          </div>
          <p class="logic-relationship">The action finishes before the deadline.</p>
        </div>
        <figcaption class="mt-5 text-center font-display text-base font-extrabold text-[#0B3B3B] sm:text-lg">Future Perfect shows an action completed before a future deadline.</figcaption>
      } @else if (mode() === 'future_ongoing_duration') {
        <div class="logic-timeline" role="group" aria-label="Future Perfect Continuous: an action lasts until a future deadline">
          <div class="logic-axis-labels"><span>Past</span><span>Now</span><span>Future</span></div>
          <div class="logic-track future-duration-logic-track" aria-hidden="true">
            <span class="logic-rail"></span><span class="logic-now-marker"></span>
            <span class="logic-event-label future-duration-action-label">Action 1</span>
            <span class="logic-duration-label future-duration-label">⏱ 3 years</span>
            <span class="logic-duration-bar"></span><span class="logic-deadline future-duration-deadline"></span>
            <span class="logic-event-label future-duration-deadline-label">Deadline</span>
          </div>
          <p class="logic-relationship">The action continues for three years up to the deadline.</p>
        </div>
        <figcaption class="mt-5 text-center font-display text-base font-extrabold text-[#0B3B3B] sm:text-lg">Future Perfect Continuous shows duration up to a future deadline.</figcaption>
      } @else if (mode() === 'ongoing_to_present') {
        <div class="ongoing-to-present-timeline relative mt-2" role="img" aria-label="An action started in the past, continues now, and is still in progress">
          <div class="relative flex justify-between text-sm font-bold text-[#173E3D]"><span>Past</span><span>Now</span></div>
          <div class="duration-track" aria-hidden="true">
            <span class="duration-origin"></span><span class="duration-bar"></span>
            <span class="duration-pulse duration-pulse-one"></span><span class="duration-pulse duration-pulse-two"></span><span class="duration-pulse duration-pulse-three"></span>
            <span class="duration-arrow">→</span><span class="duration-now-line"></span>
          </div>
          <p class="mb-0 mt-4 text-center text-sm font-semibold leading-5 text-[#173E3D]">It started earlier and is still happening now.</p>
        </div>
        <figcaption class="mt-5 text-center font-display text-base font-extrabold text-[#0B3B3B] sm:text-lg">She has been studying English for three hours.</figcaption>
      } @else if (mode() === 'ordered_past') {
        <div class="logic-timeline" role="group" aria-label="Past Perfect: Action 1 happens before Action 2 in the past">
          <div class="logic-axis-labels"><span>Past</span><span>Now</span><span>Future</span></div>
          <div class="logic-track ordered-logic-track" aria-hidden="true">
            <span class="logic-rail"></span><span class="logic-now-marker"></span>
            <span class="logic-event-label ordered-action-one-label">Action 1 · earlier</span>
            <span class="logic-event-label ordered-action-two-label">Action 2 · later</span>
            <span class="logic-dot ordered-action-one-dot"></span><span class="logic-arrow ordered-actions-arrow">→</span><span class="logic-dot ordered-action-two-dot"></span>
          </div>
          <p class="logic-relationship">Action 1 happens before Action 2.</p>
        </div>
        <figcaption class="mt-5 text-center font-display text-base font-extrabold text-[#0B3B3B] sm:text-lg">Past Perfect classifies the order of two past actions.</figcaption>
      } @else if (mode() === 'ongoing_until_past') {
        <div class="logic-timeline" role="group" aria-label="Past Perfect Continuous: an action lasted for a duration before another past action">
          <div class="logic-axis-labels"><span>Past</span><span>Now</span><span>Future</span></div>
          <div class="logic-track past-duration-logic-track" aria-hidden="true">
            <span class="logic-rail"></span><span class="logic-now-marker"></span>
            <span class="logic-event-label past-duration-action-label">Action 1</span>
            <span class="logic-duration-label">⏱ 3 hours</span>
            <span class="logic-duration-bar past-duration-bar"></span>
            <span class="logic-event-label past-duration-action-two-label">Action 2</span><span class="logic-dot past-duration-stop"></span>
          </div>
          <p class="logic-relationship">Action 1 continued for three hours before Action 2.</p>
        </div>
        <figcaption class="mt-5 text-center font-display text-base font-extrabold text-[#0B3B3B] sm:text-lg">Past Perfect Continuous shows the duration of an action before another past action.</figcaption>
      } @else if (mode() === 'past_experience') {
        <div class="logic-timeline" role="group" aria-label="Present Perfect life experience connects an unspecified past action to now">
          <div class="logic-axis-labels"><span>Past</span><span>Now</span><span>Future</span></div>
          <div class="logic-track experience-logic-track" aria-hidden="true">
            <span class="logic-rail"></span><span class="logic-now-marker"></span>
            <span class="logic-event-label experience-action-label">Action</span>
            <span class="logic-past-dot experience-action-dot"></span><span class="logic-connection-bar experience-connection-bar"></span><span class="logic-arrow experience-arrow">→</span>
          </div>
          <p class="logic-relationship">No specific time — life experience.</p>
        </div>
        <figcaption class="mt-5 text-center font-display text-base font-extrabold text-[#0B3B3B] sm:text-lg">Present Perfect for life experience: 'I have visited Paris.'</figcaption>
      } @else if (mode() === 'past_result') {
        <div class="logic-timeline" role="group" aria-label="A past action has a result that matters now">
          <div class="logic-axis-labels"><span>Past</span><span>Now</span><span>Future</span></div>
          <div class="logic-track result-logic-track" aria-hidden="true">
            <span class="logic-rail"></span><span class="logic-now-marker"></span>
            <span class="logic-event-label result-action-label">Action</span>
            <span class="logic-event-label result-label">Result</span>
            <span class="logic-past-dot result-action-dot"></span><span class="logic-connection-bar result-connection-bar"></span><span class="logic-arrow result-arrow">→</span>
          </div>
          <p class="logic-relationship">The past action has a result that matters now.</p>
        </div>
        <figcaption class="mt-5 text-center font-display text-base font-extrabold text-[#0B3B3B] sm:text-lg">Present Perfect for a recent action whose result matters now: 'I have lost my keys.'</figcaption>
      } @else if (mode() === 'past_unfinished') {
        <div class="logic-timeline" role="group" aria-label="An action started in the past and continues up to now, measured over an unfinished time period">
          <div class="logic-axis-labels"><span>Past</span><span>Now</span><span>Future</span></div>
          <div class="logic-track unfinished-logic-track" aria-hidden="true">
            <span class="logic-rail"></span><span class="logic-now-marker"></span>
            <span class="logic-past-dot unfinished-action-dot"></span><span class="logic-duration-bar unfinished-duration-bar"></span>
            <span class="unfinished-pulse unfinished-pulse-one"></span><span class="unfinished-pulse unfinished-pulse-two"></span><span class="unfinished-pulse unfinished-pulse-three"></span>
            <span class="logic-duration-label unfinished-duration-label">⏱ for 5 years</span>
            <span class="logic-arrow unfinished-arrow">→</span>
          </div>
          <p class="logic-relationship">The time period is unfinished; the action continues to now.</p>
        </div>
        <figcaption class="mt-5 text-center font-display text-base font-extrabold text-[#0B3B3B] sm:text-lg">Present Perfect for unfinished time (with for/since): 'I have lived here for 5 years.'</figcaption>
      } @else if (mode() === 'past_to_present') {
        <div class="logic-timeline" role="group" aria-label="Present Perfect: an action connects the past to the present">
          <div class="logic-axis-labels"><span>Past</span><span>Now</span><span>Future</span></div>
          <div class="logic-track past-present-logic-track" aria-hidden="true">
            <span class="logic-rail"></span><span class="logic-past-dot"></span><span class="logic-connection-bar"></span><span class="logic-arrow past-present-arrow">→</span><span class="logic-now-marker"></span>
          </div>
          <p class="logic-relationship">The action began in the past and connects to now.</p>
        </div>
        <figcaption class="mt-5 text-center font-display text-base font-extrabold text-[#0B3B3B] sm:text-lg">Present Perfect connects the past to the present.</figcaption>
      } @else if (mode() === 'past_interrupted') {
        <div class="logic-timeline" role="group" aria-label="Past Continuous action interrupted by a shorter Past Simple action">
          <div class="logic-axis-labels"><span>Past</span><span>Now</span><span>Future</span></div>
          <div class="logic-track past-interrupted-logic-track" aria-hidden="true">
            <span class="logic-rail"></span><span class="logic-now-marker"></span>
            <span class="logic-event-label past-interrupted-action-label">Action 1 (Past Continuous)</span>
            <span class="logic-event-label past-interrupted-interrupter-label">Action 2 (Past Simple)</span>
            <span class="past-interrupted-bar"></span><span class="past-interrupted-marker"></span>
          </div>
          <p class="logic-relationship">Action 2 interrupts Action 1.</p>
        </div>
        <figcaption class="mt-5 text-center font-display text-base font-extrabold text-[#0B3B3B] sm:text-lg">A long past action is interrupted by a shorter one.</figcaption>
      } @else if (mode() === 'past_simultaneous') {
        <div class="logic-timeline" role="group" aria-label="Two Past Continuous actions happening at the same time in the past">
          <div class="logic-axis-labels"><span>Past</span><span>Now</span><span>Future</span></div>
          <div class="logic-track simultaneous-logic-track" aria-hidden="true">
            <span class="logic-rail"></span><span class="logic-now-marker"></span>
            <span class="logic-event-label simultaneous-action-one-label">Action 1</span>
            <span class="logic-event-label simultaneous-action-two-label">Action 2</span>
            <span class="simultaneous-action-bar simultaneous-action-bar-one"></span>
            <span class="simultaneous-action-bar simultaneous-action-bar-two"></span>
          </div>
          <p class="logic-relationship">Both actions are happening at the same time.</p>
        </div>
        <figcaption class="mt-5 text-center font-display text-base font-extrabold text-[#0B3B3B] sm:text-lg">Two ongoing actions happen simultaneously in the past.</figcaption>
      } @else if (timeframe() === 'past') {
        <div class="past-ongoing-timeline mt-2" role="img" aria-label="An action was in progress at 7 pm when another action happened at 8 pm">
          <div class="grid grid-cols-3 items-end text-center text-xs font-bold text-[#173E3D] sm:text-sm">
            <span>7 pm</span><span>8 pm <span class="block font-semibold text-[#536361]">He called</span></span><span>9 pm</span>
          </div>
          <div class="past-event-track" aria-hidden="true"><span class="past-event-span"></span><span class="past-interruption"></span></div>
          <p class="mb-0 mt-4 text-center text-sm font-semibold leading-5 text-[#173E3D]">Reading was in progress when the call happened.</p>
        </div>
        <figcaption class="mt-5 text-center font-display text-base font-extrabold text-[#0B3B3B] sm:text-lg">I was reading when he called.</figcaption>
      } @else {
        <div class="ongoing-timeline relative mt-2" role="img" aria-label="An action began earlier and is still happening now">
          <div class="ongoing-base" aria-hidden="true"></div>
          <div class="ongoing-span" aria-hidden="true"></div>
          <span class="ongoing-pulse" aria-hidden="true"></span>
          <div class="relative flex justify-between text-sm font-bold text-[#173E3D]"><span>Earlier</span><span>Now</span></div>
          <p class="mb-0 mt-4 max-w-xs text-sm font-semibold leading-5 text-[#173E3D]">The action continues through the present moment.</p>
        </div>
        <figcaption class="mt-5 text-center font-display text-base font-extrabold text-[#0B3B3B] sm:text-lg">Still in progress now.</figcaption>
      }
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
    .completed-timeline { min-height: 7rem; padding-top: .25rem; }
    .completed-line { position: absolute; top: 1.35rem; left: .25rem; right: .25rem; border-top: 2px dashed #91B8A8; }
    .completed-marker { position: absolute; z-index: 1; top: .86rem; left: 22%; width: 1rem; height: 1rem; }
    .completed-dot { position: absolute; inset: .2rem; border-radius: 9999px; background: #F5A623; box-shadow: 0 0 0 2px #C96C13; animation: completed-flash 2.8s ease-out infinite; }
    .completion-ring { position: absolute; inset: -.2rem; border: 2px solid #C96C13; border-radius: 9999px; transform: scale(1); animation: completion-close 2.8s ease-out infinite; }
    @keyframes completed-flash {
      0%, 14% { opacity: 0; transform: scale(.45); }
      22% { opacity: 1; transform: scale(1.25); }
      34%, 100% { opacity: 1; transform: scale(1); }
    }
    @keyframes completion-close {
      0%, 18% { opacity: 0; transform: scale(1.8); }
      24% { opacity: 1; transform: scale(1.35); }
      40%, 100% { opacity: 1; transform: scale(.75); }
    }
    .ongoing-timeline { min-height: 7rem; padding-top: .25rem; }
    .ongoing-base { position: absolute; top: 1.35rem; left: .25rem; right: .25rem; height: .25rem; border-radius: 9999px; background: #D4E5DE; }
    .ongoing-span { position: absolute; top: 1.35rem; left: 10%; width: 68%; height: .25rem; border-radius: 9999px; background: #0A6B6B; transform-origin: left center; animation: ongoing-stretch 2.4s ease-in-out infinite; }
    .ongoing-pulse { position: absolute; z-index: 1; top: 1.05rem; left: 77%; width: .85rem; height: .85rem; border-radius: 9999px; background: #F5A623; box-shadow: 0 0 0 2px #C96C13; animation: ongoing-pulse 1.8s ease-in-out infinite; }
    @keyframes ongoing-stretch {
      0%, 100% { transform: scaleX(.84); opacity: .82; }
      50% { transform: scaleX(1); opacity: 1; }
    }
    @keyframes ongoing-pulse {
      0%, 100% { box-shadow: 0 0 0 2px #C96C13, 0 0 0 0 rgba(10, 107, 107, 0); }
      50% { box-shadow: 0 0 0 2px #C96C13, 0 0 0 .55rem rgba(10, 107, 107, .2); }
    }
    .past-ongoing-timeline { min-height: 7rem; padding: .5rem .25rem 0; }
    .past-event-track { position: relative; height: 1rem; margin-top: .55rem; }
    .past-event-track::before { content: ''; position: absolute; top: .35rem; left: 8%; right: 8%; height: .25rem; border-radius: 9999px; background: #D4E5DE; }
    .past-event-span { position: absolute; top: .35rem; left: 8%; width: 78%; height: .25rem; border-radius: 9999px; background: #0A6B6B; transform-origin: left center; animation: past-event-stretch 2.4s ease-in-out infinite; }
    .past-interruption { position: absolute; z-index: 1; top: .06rem; left: calc(50% - .35rem); width: .9rem; height: .9rem; border: 2px solid #fff; border-radius: 9999px; background: #F5A623; box-shadow: 0 0 0 2px #C96C13; }
    @keyframes past-event-stretch {
      0%, 100% { transform: scaleX(.88); opacity: .86; }
      50% { transform: scaleX(1); opacity: 1; }
    }
    .past-to-present-timeline { min-height: 7rem; }
    .connection-track { position: relative; height: 1.25rem; margin-top: 1rem; }
    .connection-origin { position: absolute; z-index: 1; top: .2rem; left: 8%; width: .8rem; height: .8rem; border: 2px solid #fff; border-radius: 9999px; background: #F5A623; box-shadow: 0 0 0 2px #C96C13; }
    .connection-bar { position: absolute; top: .46rem; left: 8%; right: 10%; height: .25rem; border-radius: 9999px; background: #0A6B6B; }
    .connection-arrow { position: absolute; top: -.05rem; right: 7%; color: #0A6B6B; font-size: 1.4rem; font-weight: 900; animation: now-arrow-pulse 1.8s ease-in-out infinite; }
    .connection-now-line { position: absolute; top: -.2rem; right: 5%; height: 1.25rem; border-right: 2px solid #0B3B3B; }
    @keyframes now-arrow-pulse { 0%, 100% { opacity: .7; } 50% { opacity: 1; } }
    @media (prefers-reduced-motion: reduce) {
      .timeline-dot { animation: none; opacity: 1; transform: none; }
      .completed-dot, .completion-ring { animation: none; opacity: 1; transform: none; }
      .ongoing-span, .ongoing-pulse { animation: none; opacity: 1; transform: none; }
      .past-event-span { animation: none; opacity: 1; transform: none; }
      .connection-arrow { animation: none; opacity: 1; transform: none; }
    }
  `],
})
export class TenseTimelineComponent {
  readonly mode = input<TenseTimelineMode>('repeated');
  readonly timeframe = input<TenseTimelineTimeframe>('present');
}
