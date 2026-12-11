import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IrregularVerbsPopupComponent } from '../shared/irregular-verbs-popup.component';
import { TenseTimelineComponent } from './tense-timeline.component';
import { TENSES } from './tense-data';

@Component({
  selector: 'app-tense-lesson',
  standalone: true,
  imports: [RouterLink, TenseTimelineComponent, IrregularVerbsPopupComponent],
  template: `
    <main class="min-h-screen bg-[#F7F5F0] px-5 py-8 text-[#4B5B5B] sm:px-8 sm:py-12"><div [class]="tense()?.slug === 'present-simple' ? 'mx-auto max-w-5xl' : 'mx-auto max-w-3xl'">
      <a routerLink="/2-bac/tenses" class="inline-flex min-h-11 items-center font-semibold text-[#0A6B6B] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]">← All tenses</a>
      @if (tense(); as item) {
        @if (item.slug === 'present-simple') {
          <header class="tenses-top-header mt-6 rounded-2xl border border-[#E5E7E5] p-6 text-white shadow-sm sm:p-9">
            <p class="text-xs font-bold uppercase tracking-[0.18em] text-[#F5C56D]">English Tenses</p>
            <h1 class="font-display mt-3 text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">Present Simple</h1>
            <p class="mt-4 max-w-3xl text-lg font-semibold leading-7 text-white/90">You already use this tense every single day. You just don't know its name.</p>
          </header>

          <nav aria-label="Lesson sections" class="sticky top-0 z-10 -mx-4 mt-5 overflow-x-auto border-y border-[#E1E6E3] bg-[#F7F5F0]/95 px-4 py-2 backdrop-blur sm:mx-0 sm:rounded-xl sm:border sm:px-3">
            <ul class="flex min-w-max gap-2 text-sm font-semibold">
              <li><a href="#timeline" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Timeline</a></li>
              <li><a href="#three-uses" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Three uses</a></li>
              <li><a href="#form-table" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Form</a></li>
              <li><a href="#common-mistakes" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Common mistakes</a></li>
              <li><a href="#signal-words" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Signal words</a></li>
            </ul>
          </nav>

          <section id="timeline" aria-labelledby="timeline-title" class="scroll-mt-24 mt-6 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">01 · Habits &amp; routines</p>
            <h2 id="timeline-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">The same action, day after day</h2>
            <app-tense-timeline mode="repeated" class="mt-5 block" />
          </section>

          <!-- No timeline for facts/schedules on purpose — do not add one for visual consistency. -->
          <section id="three-uses" aria-labelledby="uses-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">02 · When we use it</p>
            <h2 id="uses-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Three uses</h2>
            <div class="mt-4 overflow-x-auto rounded-xl border border-[#DDE6E1]">
              <table class="w-full min-w-[680px] border-collapse text-left text-sm">
                <caption class="sr-only">Three uses of the Present Simple, with examples and whether a timeline helps.</caption>
                <thead class="bg-[#F1F8F6] text-[#0B3B3B]"><tr><th scope="col" class="p-4 font-extrabold">Use</th><th scope="col" class="p-4 font-extrabold">Rule</th><th scope="col" class="p-4 font-extrabold">Example</th><th scope="col" class="p-4 font-extrabold">Timeline</th></tr></thead>
                <tbody class="divide-y divide-[#E5E7E5]">
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Habits &amp; routines</th><td class="p-4 leading-6">Things you do again and again</td><td class="p-4 font-semibold text-[#173E3D]">I wake up at 7.</td><td class="p-4"><span class="font-extrabold text-[#176346]">YES</span> <span class="text-[#536361]">(the timeline above)</span></td></tr>
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Facts &amp; general truths</th><td class="p-4 leading-6">Things that are always true</td><td class="p-4 font-semibold text-[#173E3D]">Water boils at 100°C.</td><td class="p-4"><span class="font-extrabold text-[#536361]">NO</span></td></tr>
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Schedules &amp; timetables</th><td class="p-4 leading-6">Fixed times, even in the future</td><td class="p-4 font-semibold text-[#173E3D]">The train leaves at 6.</td><td class="p-4"><span class="font-extrabold text-[#536361]">NO</span></td></tr>
                </tbody>
              </table>
            </div>
          </section>

          <section id="form-table" aria-labelledby="form-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">03 · How to form it</p>
            <h2 id="form-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Affirmative, negative, and questions</h2>
            <div class="mt-4 overflow-x-auto rounded-xl border border-[#DDE6E1]">
              <table class="w-full min-w-[600px] border-collapse text-left text-sm">
                <caption class="sr-only">Present Simple forms for I, you, we, they, he, she, and it.</caption>
                <thead class="bg-[#F1F8F6] text-[#0B3B3B]"><tr><th scope="col" class="p-4 font-extrabold">Subject</th><th scope="col" class="p-4 font-extrabold">Affirmative</th><th scope="col" class="p-4 font-extrabold">Negative</th><th scope="col" class="p-4 font-extrabold">Question</th></tr></thead>
                <tbody class="divide-y divide-[#E5E7E5]"><tr><th scope="row" class="p-4 font-bold text-[#173E3D]">I/you/we/they</th><td class="p-4">I work</td><td class="p-4">I don't work</td><td class="p-4">Do I work?</td></tr><tr class="bg-[#FFFAEF]"><th scope="row" class="p-4 font-bold text-[#173E3D]">he/she/it</th><td class="p-4 font-bold text-[#805300]">He works</td><td class="p-4">He doesn't work</td><td class="p-4">Does he work?</td></tr></tbody>
              </table>
            </div>
            <aside class="mt-5 rounded-xl border-l-4 border-[#F5A623] bg-[#FFF7E8] p-4 text-sm leading-6 text-[#71420C]" aria-label="Third-person s rule">
              <p><strong>The -s rule:</strong> with he/she/it the verb takes -s. In negatives/questions the -s moves to does and the main verb goes back to base form: He doesn't work (not 'doesn't works').</p>
            </aside>
          </section>

          <section id="common-mistakes" aria-labelledby="mistakes-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">04 · Check the form</p>
            <h2 id="mistakes-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Common mistakes</h2>
            <ul class="mt-4 grid gap-3">
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">He go to school.</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">He goes to school.</span><span class="sr-only">Correct form:</span></li>
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">She don't like tea.</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">She doesn't like tea.</span><span class="sr-only">Correct form:</span></li>
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">Do he play football?</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">Does he play football?</span><span class="sr-only">Correct form:</span></li>
            </ul>
          </section>

          <section id="signal-words" aria-labelledby="signal-words-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">05 · Words to notice</p>
            <h2 id="signal-words-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Signal words</h2>
            <ul class="mt-4 flex flex-wrap gap-2" aria-label="Common Present Simple signal words">
              @for (word of signalWords; track word) { <li class="rounded-full border border-[#D5E5DE] bg-[#F1F8F5] px-4 py-2 text-sm font-bold text-[#075B5B]">{{ word }}</li> }
            </ul>
          </section>
        } @else if (item.slug === 'present-continuous') {
          <header class="tenses-top-header mt-6 rounded-2xl border border-[#E5E7E5] p-6 text-white shadow-sm sm:p-9">
            <p class="text-xs font-bold uppercase tracking-[0.18em] text-[#F5C56D]">English Tenses</p>
            <h1 class="font-display mt-3 text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">Present Continuous</h1>
            <p class="mt-4 max-w-3xl text-lg font-semibold leading-7 text-white/90">We use this tense for actions happening right now, or around now.</p>
          </header>

          <nav aria-label="Lesson sections" class="sticky top-0 z-10 -mx-4 mt-5 overflow-x-auto border-y border-[#E1E6E3] bg-[#F7F5F0]/95 px-4 py-2 backdrop-blur sm:mx-0 sm:rounded-xl sm:border sm:px-3">
            <ul class="flex min-w-max gap-2 text-sm font-semibold">
              <li><a href="#continuous-timeline" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Timeline</a></li>
              <li><a href="#continuous-form" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Form</a></li>
              <li><a href="#continuous-mistakes" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Common mistakes</a></li>
              <li><a href="#continuous-signal-words" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Signal words</a></li>
            </ul>
          </nav>

          <section id="continuous-timeline" aria-labelledby="continuous-timeline-title" class="scroll-mt-24 mt-6 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">01 · An action around now</p>
            <h2 id="continuous-timeline-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">In progress at this moment</h2>
            <app-tense-timeline mode="ongoing" class="mt-5 block" />
          </section>

          <section id="continuous-form" aria-labelledby="continuous-form-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">02 · How to form it</p>
            <h2 id="continuous-form-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Affirmative, negative, and questions</h2>
            <div class="mt-4 overflow-x-auto rounded-xl border border-[#DDE6E1]">
              <table class="w-full min-w-[620px] border-collapse text-left text-sm">
                <caption class="sr-only">Present Continuous affirmative, negative, and question forms.</caption>
                <thead class="bg-[#F1F8F6] text-[#0B3B3B]"><tr><th scope="col" class="p-4 font-extrabold">Form</th><th scope="col" class="p-4 font-extrabold">Structure</th><th scope="col" class="p-4 font-extrabold">Example</th></tr></thead>
                <tbody class="divide-y divide-[#E5E7E5]">
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Affirmative</th><td class="p-4 leading-6">Subject + am/is/are + verb-ing</td><td class="p-4 font-semibold text-[#173E3D]">I am working. / She is reading.</td></tr>
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Negative</th><td class="p-4 leading-6">Subject + am/is/are + not + verb-ing</td><td class="p-4 font-semibold text-[#173E3D]">He is not working. / They are not reading.</td></tr>
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Question</th><td class="p-4 leading-6">Am/Is/Are + subject + verb-ing?</td><td class="p-4 font-semibold text-[#173E3D]">Is she working? / Are they reading?</td></tr>
                </tbody>
              </table>
            </div>
          </section>

          <section id="continuous-mistakes" aria-labelledby="continuous-mistakes-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">03 · Check the form</p>
            <h2 id="continuous-mistakes-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Common mistakes</h2>
            <ul class="mt-4 grid gap-3">
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">He is go.</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">He is going.</span><span class="sr-only">Correct form:</span></li>
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">I am working here since 2020.</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">I have been working here since 2020.</span></li>
            </ul>
            <aside class="mt-4 rounded-xl border-l-4 border-[#F5A623] bg-[#FFF7E8] p-4 text-sm leading-6 text-[#71420C]" aria-label="Since with an action continuing from the past">
              <p class="m-0">For an action that began in the past and continues now, use the Present Perfect Continuous with <strong>since</strong>.</p>
            </aside>
          </section>

          <section id="continuous-signal-words" aria-labelledby="continuous-signal-words-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">04 · Words to notice</p>
            <h2 id="continuous-signal-words-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Signal words</h2>
            <ul class="mt-4 flex flex-wrap gap-2" aria-label="Common Present Continuous signal words">
              @for (word of presentContinuousSignalWords; track word) { <li class="rounded-full border border-[#D5E5DE] bg-[#F1F8F5] px-4 py-2 text-sm font-bold text-[#075B5B]">{{ word }}</li> }
            </ul>
          </section>
        } @else if (item.slug === 'present-perfect') {
          <header class="tenses-top-header mt-6 rounded-2xl border border-[#E5E7E5] p-6 text-white shadow-sm sm:p-9">
            <p class="text-xs font-bold uppercase tracking-[0.18em] text-[#F5C56D]">English Tenses</p>
            <h1 class="font-display mt-3 text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">Present Perfect</h1>
            <p class="mt-4 max-w-3xl text-lg font-semibold leading-7 text-white/90">We use this tense for actions that happened in the past but are still connected to the present — either the result matters now, or the time period is still going.</p>
          </header>

          <nav aria-label="Lesson sections" class="sticky top-0 z-10 -mx-4 mt-5 overflow-x-auto border-y border-[#E1E6E3] bg-[#F7F5F0]/95 px-4 py-2 backdrop-blur sm:mx-0 sm:rounded-xl sm:border sm:px-3">
            <ul class="flex min-w-max gap-2 text-sm font-semibold">
              <li><a href="#present-perfect-timeline" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Timeline</a></li>
              <li><a href="#present-perfect-form" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Form</a></li>
              <li><a href="#present-perfect-mistakes" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Common mistakes</a></li>
              <li><a href="#present-perfect-signal-words" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Signal words</a></li>
            </ul>
          </nav>

          <section id="present-perfect-timeline" aria-labelledby="present-perfect-timeline-title" class="scroll-mt-24 mt-6 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">01 · How the past connects to now</p>
            <h2 id="present-perfect-timeline-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Three uses of the Present Perfect</h2>

            <section class="mt-6 rounded-xl border border-[#DDE9E4] bg-[#F8FBF9] p-4 sm:p-6" aria-labelledby="present-perfect-experience-title">
              <h3 id="present-perfect-experience-title" class="font-display text-lg font-extrabold text-[#0B3B3B] sm:text-xl">Use Case 1 — Life Experience</h3>
              <app-tense-timeline mode="past_experience" class="mt-4 block" />
              <p class="mb-0 mt-4 leading-7">Present Perfect describes life experience without saying exactly when it happened. Example: 'I have visited Paris.'</p>
            </section>

            <section class="mt-5 rounded-xl border border-[#DDE9E4] bg-[#F8FBF9] p-4 sm:p-6" aria-labelledby="present-perfect-result-title">
              <h3 id="present-perfect-result-title" class="font-display text-lg font-extrabold text-[#0B3B3B] sm:text-xl">Use Case 2 — Recent Result</h3>
              <app-tense-timeline mode="past_result" class="mt-4 block" />
              <p class="mb-0 mt-4 leading-7">Present Perfect describes a recent action when its result matters now. Example: 'I have lost my keys.'</p>
            </section>

            <section class="mt-5 rounded-xl border border-[#DDE9E4] bg-[#F8FBF9] p-4 sm:p-6" aria-labelledby="present-perfect-unfinished-title">
              <h3 id="present-perfect-unfinished-title" class="font-display text-lg font-extrabold text-[#0B3B3B] sm:text-xl">Use Case 3 — Unfinished Time (for/since)</h3>
              <app-tense-timeline mode="past_unfinished" class="mt-4 block" />
              <p class="mb-0 mt-4 leading-7">Present Perfect describes an action that continues through an unfinished time period. Use for with a duration and since with a starting point. Example: 'I have lived here for 5 years.'</p>
            </section>
          </section>

          <section id="present-perfect-form" aria-labelledby="present-perfect-form-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">02 · How to form it</p>
            <h2 id="present-perfect-form-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Affirmative, negative, and questions</h2>
            <div class="mt-4 overflow-x-auto rounded-xl border border-[#DDE6E1]">
              <table class="w-full min-w-[620px] border-collapse text-left text-sm">
                <caption class="sr-only">Present Perfect affirmative, negative, and question forms.</caption>
                <thead class="bg-[#F1F8F6] text-[#0B3B3B]"><tr><th scope="col" class="p-4 font-extrabold">Form</th><th scope="col" class="p-4 font-extrabold">Structure</th><th scope="col" class="p-4 font-extrabold">Example</th></tr></thead>
                <tbody class="divide-y divide-[#E5E7E5]">
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Affirmative</th><td class="p-4 leading-6">Subject + have/has + past participle</td><td class="p-4 font-semibold text-[#173E3D]">I have finished. / She has gone.</td></tr>
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Negative</th><td class="p-4 leading-6">Subject + have/has + not + past participle</td><td class="p-4 font-semibold text-[#173E3D]">I have not finished. / She has not gone.</td></tr>
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Question</th><td class="p-4 leading-6">Have/Has + subject + past participle?</td><td class="p-4 font-semibold text-[#173E3D]">Have you finished? / Has she gone?</td></tr>
                </tbody>
              </table>
            </div>
            <aside class="mt-5 flex flex-col items-start justify-between gap-3 rounded-xl border border-[#E8D6A9] bg-[#FFF7E8] p-4 sm:flex-row sm:items-center" aria-label="Irregular verbs resource">
              <p class="m-0 text-sm font-semibold leading-6 text-[#71420C]">📥 You'll need the past participles.</p>
              <app-irregular-verbs-popup triggerLabel="Open Irregular Verbs List" />
            </aside>
          </section>

          <section id="present-perfect-mistakes" aria-labelledby="present-perfect-mistakes-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">03 · Check the form</p>
            <h2 id="present-perfect-mistakes-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Common mistakes</h2>
            <ul class="mt-4 grid gap-3">
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">I have went.</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">I have gone.</span><span class="sr-only">Correct form:</span></li>
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">She has ate.</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">She has eaten.</span><span class="sr-only">Correct form:</span></li>
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">I have seen him yesterday.</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">I saw him yesterday.</span><span class="sr-only">Correct form:</span></li>
            </ul>
            <aside class="mt-4 rounded-xl border-l-4 border-[#F5A623] bg-[#FFF7E8] p-4 text-sm leading-6 text-[#71420C]" aria-label="Specific past time rule">
              <p class="m-0">Use the Past Simple with a specific finished past time, such as <strong>yesterday</strong>.</p>
            </aside>
          </section>

          <section id="present-perfect-signal-words" aria-labelledby="present-perfect-signal-words-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">04 · Words to notice</p>
            <h2 id="present-perfect-signal-words-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Signal words</h2>
            <ul class="mt-4 flex flex-wrap gap-2" aria-label="Common Present Perfect signal words">
              @for (word of presentPerfectSignalWords; track word) { <li class="rounded-full border border-[#D5E5DE] bg-[#F1F8F5] px-4 py-2 text-sm font-bold text-[#075B5B]">{{ word }}</li> }
            </ul>
          </section>
        } @else if (item.slug === 'present-perfect-continuous') {
          <header class="tenses-top-header mt-6 rounded-2xl border border-[#E5E7E5] p-6 text-white shadow-sm sm:p-9">
            <p class="text-xs font-bold uppercase tracking-[0.18em] text-[#F5C56D]">English Tenses</p>
            <h1 class="font-display mt-3 text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">Present Perfect Continuous</h1>
            <p class="mt-4 max-w-3xl text-lg font-semibold leading-7 text-white/90">We use this tense for an action that started in the past and is still happening now — often with a focus on how long it has been going on.</p>
          </header>

          <nav aria-label="Lesson sections" class="sticky top-0 z-10 -mx-4 mt-5 overflow-x-auto border-y border-[#E1E6E3] bg-[#F7F5F0]/95 px-4 py-2 backdrop-blur sm:mx-0 sm:rounded-xl sm:border sm:px-3">
            <ul class="flex min-w-max gap-2 text-sm font-semibold">
              <li><a href="#ppc-timeline" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Timeline</a></li>
              <li><a href="#ppc-form" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Form</a></li>
              <li><a href="#ppc-mistakes" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Common mistakes</a></li>
              <li><a href="#ppc-signal-words" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Signal words</a></li>
            </ul>
          </nav>

          <section id="ppc-timeline" aria-labelledby="ppc-timeline-title" class="scroll-mt-24 mt-6 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">01 · Past continuing to now</p>
            <h2 id="ppc-timeline-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">An action and its duration</h2>
            <app-tense-timeline mode="ongoing_to_present" class="mt-5 block" />
          </section>

          <section id="ppc-form" aria-labelledby="ppc-form-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">02 · How to form it</p>
            <h2 id="ppc-form-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Affirmative, negative, and questions</h2>
            <div class="mt-4 overflow-x-auto rounded-xl border border-[#DDE6E1]">
              <table class="w-full min-w-[640px] border-collapse text-left text-sm">
                <caption class="sr-only">Present Perfect Continuous affirmative, negative, and question forms.</caption>
                <thead class="bg-[#F1F8F6] text-[#0B3B3B]"><tr><th scope="col" class="p-4 font-extrabold">Form</th><th scope="col" class="p-4 font-extrabold">Structure</th><th scope="col" class="p-4 font-extrabold">Example</th></tr></thead>
                <tbody class="divide-y divide-[#E5E7E5]">
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Affirmative</th><td class="p-4 leading-6">Subject + have/has + been + verb-ing</td><td class="p-4 font-semibold text-[#173E3D]">I have been waiting. / She has been studying.</td></tr>
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Negative</th><td class="p-4 leading-6">Subject + have/has + not + been + verb-ing</td><td class="p-4 font-semibold text-[#173E3D]">I have not been waiting. / She has not been studying.</td></tr>
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Question</th><td class="p-4 leading-6">Have/Has + subject + been + verb-ing?</td><td class="p-4 font-semibold text-[#173E3D]">Have you been waiting? / Has she been studying?</td></tr>
                </tbody>
              </table>
            </div>
          </section>

          <section id="ppc-mistakes" aria-labelledby="ppc-mistakes-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">03 · Check the form</p>
            <h2 id="ppc-mistakes-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Common mistakes</h2>
            <ul class="mt-4 grid gap-3">
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">I have been knowing.</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">I have known.</span><span class="sr-only">Correct form:</span></li>
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">I am waiting for two hours.</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">I have been waiting for two hours.</span><span class="sr-only">Correct form:</span></li>
            </ul>
            <aside class="mt-4 rounded-xl border-l-4 border-[#F5A623] bg-[#FFF7E8] p-4 text-sm leading-6 text-[#71420C]" aria-label="Stative verbs note">
              <p class="m-0"><strong>Know</strong> is a stative verb, so it is not normally used in a continuous form.</p>
            </aside>
          </section>

          <section id="ppc-signal-words" aria-labelledby="ppc-signal-words-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">04 · Words to notice</p>
            <h2 id="ppc-signal-words-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Signal words</h2>
            <ul class="mt-4 flex flex-wrap gap-2" aria-label="Common Present Perfect Continuous signal words">
              @for (word of presentPerfectContinuousSignalWords; track word) { <li class="rounded-full border border-[#D5E5DE] bg-[#F1F8F5] px-4 py-2 text-sm font-bold text-[#075B5B]">{{ word }}</li> }
            </ul>
          </section>

          <aside class="mt-5 flex flex-col items-start justify-between gap-3 rounded-xl border border-[#E8D6A9] bg-[#FFF7E8] p-4 sm:flex-row sm:items-center" aria-label="Irregular verbs resource">
            <p class="m-0 text-sm font-semibold leading-6 text-[#71420C]">Quickly check past participles while you study.</p>
            <app-irregular-verbs-popup triggerLabel="Check irregular verbs" />
          </aside>

          <aside class="mt-5 rounded-2xl border border-[#CFE2D9] bg-[#F1F8F5] p-5 sm:p-6" aria-label="Compare with Present Perfect">
            <p class="m-0 text-sm font-semibold leading-6 text-[#173E3D]">💡 Compare with Present Perfect: <strong>'I have read the book'</strong> (finished) vs <strong>'I have been reading the book'</strong> (still going).</p>
          </aside>
        } @else if (item.slug === 'future-simple') {
          <header class="tenses-top-header mt-6 rounded-2xl border border-[#E5E7E5] p-6 text-white shadow-sm sm:p-9">
            <p class="text-xs font-bold uppercase tracking-[0.18em] text-[#F5C56D]">English Tenses</p>
            <h1 class="font-display mt-3 text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">Future Simple</h1>
            <p class="mt-4 max-w-3xl text-lg font-semibold leading-7 text-white/90">We use this tense to talk about actions that will happen in the future — decisions, predictions, promises, and offers.</p>
          </header>

          <nav aria-label="Lesson sections" class="sticky top-0 z-10 -mx-4 mt-5 overflow-x-auto border-y border-[#E1E6E3] bg-[#F7F5F0]/95 px-4 py-2 backdrop-blur sm:mx-0 sm:rounded-xl sm:border sm:px-3">
            <ul class="flex min-w-max gap-2 text-sm font-semibold">
              <li><a href="#future-simple-timeline" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Timeline</a></li>
              <li><a href="#future-simple-form" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Form</a></li>
              <li><a href="#future-simple-mistakes" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Common mistakes</a></li>
              <li><a href="#future-simple-signal-words" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Signal words</a></li>
            </ul>
          </nav>

          <section id="future-simple-timeline" aria-labelledby="future-simple-timeline-title" class="scroll-mt-24 mt-6 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">01 · A point in the future</p>
            <h2 id="future-simple-timeline-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">An action that will happen later</h2>
            <app-tense-timeline mode="future_point" class="mt-5 block" />
          </section>

          <section id="future-simple-form" aria-labelledby="future-simple-form-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">02 · How to form it</p>
            <h2 id="future-simple-form-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Affirmative, negative, and questions</h2>
            <div class="mt-4 overflow-x-auto rounded-xl border border-[#DDE6E1]">
              <table class="w-full min-w-[640px] border-collapse text-left text-sm">
                <caption class="sr-only">Future Simple affirmative, negative, and question forms.</caption>
                <thead class="bg-[#F1F8F6] text-[#0B3B3B]"><tr><th scope="col" class="p-4 font-extrabold">Form</th><th scope="col" class="p-4 font-extrabold">Structure</th><th scope="col" class="p-4 font-extrabold">Example</th></tr></thead>
                <tbody class="divide-y divide-[#E5E7E5]">
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Affirmative</th><td class="p-4 leading-6">Subject + will + base verb</td><td class="p-4 font-semibold text-[#173E3D]">I will call you.</td></tr>
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Negative</th><td class="p-4 leading-6">Subject + will + not + base verb</td><td class="p-4 font-semibold text-[#173E3D]">I will not call you.</td></tr>
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Question</th><td class="p-4 leading-6">Will + subject + base verb?</td><td class="p-4 font-semibold text-[#173E3D]">Will you call me?</td></tr>
                </tbody>
              </table>
            </div>
            <aside class="mt-4 rounded-xl border-l-4 border-[#F5A623] bg-[#FFF7E8] p-4 text-sm leading-6 text-[#71420C]" aria-label="Shall note">
              <p class="m-0"><strong>Shall</strong> is also an option with I and we, mostly in formal or British English.</p>
            </aside>
          </section>

          <section id="future-simple-mistakes" aria-labelledby="future-simple-mistakes-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">03 · Check the form</p>
            <h2 id="future-simple-mistakes-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Common mistakes</h2>
            <ul class="mt-4 grid gap-3">
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">I will to go.</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">I will go.</span><span class="sr-only">Correct form:</span></li>
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">He wills come.</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">He will come.</span><span class="sr-only">Correct form:</span></li>
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">I will call you yesterday.</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">I will call you tomorrow.</span><span class="sr-only">Correct form:</span></li>
            </ul>
          </section>

          <section id="future-simple-signal-words" aria-labelledby="future-simple-signal-words-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">04 · Words to notice</p>
            <h2 id="future-simple-signal-words-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Signal words</h2>
            <ul class="mt-4 flex flex-wrap gap-2" aria-label="Common Future Simple signal words">
              @for (word of futureSimpleSignalWords; track word) { <li class="rounded-full border border-[#D5E5DE] bg-[#F1F8F5] px-4 py-2 text-sm font-bold text-[#075B5B]">{{ word }}</li> }
            </ul>
          </section>
        } @else if (item.slug === 'be-going-to') {
          <header class="tenses-top-header mt-6 rounded-2xl border border-[#E5E7E5] p-6 text-white shadow-sm sm:p-9">
            <p class="text-xs font-bold uppercase tracking-[0.18em] text-[#F5C56D]">English Tenses · Future form</p>
            <h1 class="font-display mt-3 text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">Be Going To</h1>
            <p class="mt-4 max-w-3xl text-lg font-semibold leading-7 text-white/90">We use 'be going to' to talk about plans we've already decided, and predictions based on what we can see right now.</p>
          </header>

          <nav aria-label="Lesson sections" class="sticky top-0 z-10 -mx-4 mt-5 overflow-x-auto border-y border-[#E1E6E3] bg-[#F7F5F0]/95 px-4 py-2 backdrop-blur sm:mx-0 sm:rounded-xl sm:border sm:px-3">
            <ul class="flex min-w-max gap-2 text-sm font-semibold">
              <li><a href="#be-going-to-timeline" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Timeline</a></li>
              <li><a href="#be-going-to-uses" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Uses</a></li>
              <li><a href="#be-going-to-form" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Form</a></li>
              <li><a href="#be-going-to-mistakes" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Common mistakes</a></li>
              <li><a href="#be-going-to-signal-words" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Signal words</a></li>
            </ul>
          </nav>

          <section id="be-going-to-timeline" aria-labelledby="be-going-to-timeline-title" class="scroll-mt-24 mt-6 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">01 · A future plan or prediction</p>
            <h2 id="be-going-to-timeline-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">A future action</h2>
            <app-tense-timeline mode="future_point" class="mt-5 block" />
            <p class="mb-0 mt-4 leading-7">Be Going To marks a future plan or prediction — like a point already fixed on the future line.</p>
          </section>

          <section id="be-going-to-uses" aria-labelledby="be-going-to-uses-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">02 · When we use it</p>
            <h2 id="be-going-to-uses-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Two uses</h2>
            <ol class="mt-4 grid gap-3">
              <li class="rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6">
                <h3 class="font-bold text-[#173E3D]">Plans &amp; intentions</h3>
                <p class="mb-0 mt-1">“I'm going to visit my aunt tomorrow.” <span class="text-[#536361]">(already decided)</span></p>
              </li>
              <li class="rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6">
                <h3 class="font-bold text-[#173E3D]">Predictions based on evidence</h3>
                <p class="mb-0 mt-1">“Look at those clouds — it's going to rain.” <span class="text-[#536361]">(we can see the evidence)</span></p>
              </li>
            </ol>
          </section>

          <section id="be-going-to-form" aria-labelledby="be-going-to-form-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">03 · How to form it</p>
            <h2 id="be-going-to-form-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Affirmative, negative, and questions</h2>
            <div class="mt-4 overflow-x-auto rounded-xl border border-[#DDE6E1]">
              <table class="w-full min-w-[640px] border-collapse text-left text-sm">
                <caption class="sr-only">Be Going To affirmative, negative, and question forms.</caption>
                <thead class="bg-[#F1F8F6] text-[#0B3B3B]"><tr><th scope="col" class="p-4 font-extrabold">Form</th><th scope="col" class="p-4 font-extrabold">Structure</th><th scope="col" class="p-4 font-extrabold">Example</th></tr></thead>
                <tbody class="divide-y divide-[#E5E7E5]">
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Affirmative</th><td class="p-4 leading-6">Subject + am/is/are + going to + base verb</td><td class="p-4 font-semibold text-[#173E3D]">I am going to study.</td></tr>
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Negative</th><td class="p-4 leading-6">Subject + am/is/are + not + going to + base verb</td><td class="p-4 font-semibold text-[#173E3D]">I am not going to study.</td></tr>
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Question</th><td class="p-4 leading-6">Am/Is/Are + subject + going to + base verb?</td><td class="p-4 font-semibold text-[#173E3D]">Are you going to study?</td></tr>
                </tbody>
              </table>
            </div>
            <aside class="mt-5 rounded-2xl border border-[#CFE2D9] bg-[#F1F8F5] p-5 sm:p-6" aria-label="Compare with Future Simple">
              <p class="m-0 text-sm font-semibold leading-6 text-[#173E3D]">💡 Compare with Future Simple: <strong>“I will help you”</strong> (spontaneous offer) vs <strong>“I'm going to help you”</strong> (already planned).</p>
            </aside>
          </section>

          <section id="be-going-to-mistakes" aria-labelledby="be-going-to-mistakes-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">04 · Check the form</p>
            <h2 id="be-going-to-mistakes-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Common mistakes</h2>
            <ul class="mt-4 grid gap-3">
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">I am go to school.</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">I am going to school.</span><span class="sr-only">Correct form:</span></li>
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">I am going to went.</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">I am going to go.</span><span class="sr-only">Correct form:</span></li>
              <li class="rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6">
                <p class="m-0"><span class="font-semibold text-[#173E3D]">“I'm going to visit my aunt tomorrow”</span> (plan) <span aria-hidden="true" class="font-bold text-[#70807C]">vs</span> <span class="font-semibold text-[#173E3D]">“I'll visit my aunt tomorrow”</span> (spontaneous decision).</p>
                <p class="mb-0 mt-2 text-sm text-[#536361]">Both are future, but the meaning differs: going to = planned, will = spontaneous.</p>
              </li>
            </ul>
          </section>

          <section id="be-going-to-signal-words" aria-labelledby="be-going-to-signal-words-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">05 · Words to notice</p>
            <h2 id="be-going-to-signal-words-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Signal words</h2>
            <ul class="mt-4 flex flex-wrap gap-2" aria-label="Common Be Going To signal words">
              @for (word of beGoingToSignalWords; track word) { <li class="rounded-full border border-[#D5E5DE] bg-[#F1F8F5] px-4 py-2 text-sm font-bold text-[#075B5B]">{{ word }}</li> }
            </ul>
          </section>

        } @else if (item.slug === 'future-perfect-continuous') {
          <header class="tenses-top-header mt-6 rounded-2xl border border-[#E5E7E5] p-6 text-white shadow-sm sm:p-9">
            <p class="text-xs font-bold uppercase tracking-[0.18em] text-[#F5C56D]">English Tenses</p>
            <h1 class="font-display mt-3 text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">Future Perfect Continuous</h1>
            <p class="mt-4 max-w-3xl text-lg font-semibold leading-7 text-white/90">We use this tense for actions that will have been going on for a certain amount of time by a specific future moment. It's the rarest English tense, and it emphasizes duration.</p>
          </header>

          <nav aria-label="Lesson sections" class="sticky top-0 z-10 -mx-4 mt-5 overflow-x-auto border-y border-[#E1E6E3] bg-[#F7F5F0]/95 px-4 py-2 backdrop-blur sm:mx-0 sm:rounded-xl sm:border sm:px-3">
            <ul class="flex min-w-max gap-2 text-sm font-semibold">
              <li><a href="#future-perfect-continuous-timeline" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Timeline</a></li>
              <li><a href="#future-perfect-continuous-form" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Form</a></li>
              <li><a href="#future-perfect-continuous-mistakes" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Common mistakes</a></li>
              <li><a href="#future-perfect-continuous-signal-words" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Signal words</a></li>
            </ul>
          </nav>

          <section id="future-perfect-continuous-timeline" aria-labelledby="future-perfect-continuous-timeline-title" class="scroll-mt-24 mt-6 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">01 · Duration by a future moment</p>
            <h2 id="future-perfect-continuous-timeline-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">An ongoing action measured at a future point</h2>
            <app-tense-timeline mode="future_ongoing_duration" class="mt-5 block" />
          </section>

          <section id="future-perfect-continuous-form" aria-labelledby="future-perfect-continuous-form-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">02 · How to form it</p>
            <h2 id="future-perfect-continuous-form-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Affirmative, negative, and questions</h2>
            <div class="mt-4 overflow-x-auto rounded-xl border border-[#DDE6E1]">
              <table class="w-full min-w-[640px] border-collapse text-left text-sm">
                <caption class="sr-only">Future Perfect Continuous affirmative, negative, and question forms.</caption>
                <thead class="bg-[#F1F8F6] text-[#0B3B3B]"><tr><th scope="col" class="p-4 font-extrabold">Form</th><th scope="col" class="p-4 font-extrabold">Structure</th><th scope="col" class="p-4 font-extrabold">Example</th></tr></thead>
                <tbody class="divide-y divide-[#E5E7E5]">
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Affirmative</th><td class="p-4 leading-6">Subject + will have been + verb-ing</td><td class="p-4 font-semibold text-[#173E3D]">I will have been studying.</td></tr>
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Negative</th><td class="p-4 leading-6">Subject + will not have been + verb-ing</td><td class="p-4 font-semibold text-[#173E3D]">I will not have been studying.</td></tr>
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Question</th><td class="p-4 leading-6">Will + subject + have been + verb-ing?</td><td class="p-4 font-semibold text-[#173E3D]">Will you have been studying?</td></tr>
                </tbody>
              </table>
            </div>
          </section>

          <section id="future-perfect-continuous-mistakes" aria-labelledby="future-perfect-continuous-mistakes-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">03 · Check the form</p>
            <h2 id="future-perfect-continuous-mistakes-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Common mistakes</h2>
            <ul class="mt-4 grid gap-3">
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">I will have been work.</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">I will have been working.</span><span class="sr-only">Correct form:</span></li>
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">I will have been knowing.</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">I will have known.</span><span class="sr-only">Correct form:</span></li>
            </ul>
            <aside class="mt-4 rounded-xl border-l-4 border-[#F5A623] bg-[#FFF7E8] p-4 text-sm leading-6 text-[#71420C]" aria-label="Stative verbs note">
              <p class="m-0"><strong>Know</strong> is a stative verb, so it is not normally used in a continuous form.</p>
            </aside>
          </section>

          <section id="future-perfect-continuous-signal-words" aria-labelledby="future-perfect-continuous-signal-words-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">04 · Words to notice</p>
            <h2 id="future-perfect-continuous-signal-words-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Signal words</h2>
            <ul class="mt-4 flex flex-wrap gap-2" aria-label="Common Future Perfect Continuous signal words">
              @for (word of futurePerfectContinuousSignalWords; track word) { <li class="rounded-full border border-[#D5E5DE] bg-[#F1F8F5] px-4 py-2 text-sm font-bold text-[#075B5B]">{{ word }}</li> }
            </ul>
          </section>

          <aside class="mt-5 flex flex-col items-start justify-between gap-3 rounded-xl border border-[#E8D6A9] bg-[#FFF7E8] p-4 sm:flex-row sm:items-center" aria-label="Irregular verbs resource">
            <p class="m-0 text-sm font-semibold leading-6 text-[#71420C]">Quickly check past participles while you study.</p>
            <app-irregular-verbs-popup triggerLabel="Check irregular verbs" />
          </aside>

          <aside class="mt-5 rounded-2xl border border-[#E8D6A9] bg-[#FFF7E8] p-5 text-sm leading-6 text-[#71420C] sm:p-6" aria-label="Future Perfect Continuous usage note">
            <p class="m-0">This tense is rare in everyday English; usually the Future Perfect or Future Continuous is preferred. But it does appear in exams and formal contexts.</p>
          </aside>
        } @else if (item.slug === 'future-perfect') {
          <header class="tenses-top-header mt-6 rounded-2xl border border-[#E5E7E5] p-6 text-white shadow-sm sm:p-9">
            <p class="text-xs font-bold uppercase tracking-[0.18em] text-[#F5C56D]">English Tenses</p>
            <h1 class="font-display mt-3 text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">Future Perfect</h1>
            <p class="mt-4 max-w-3xl text-lg font-semibold leading-7 text-white/90">We use this tense for actions that will be completed before a specific future time or event.</p>
          </header>

          <nav aria-label="Lesson sections" class="sticky top-0 z-10 -mx-4 mt-5 overflow-x-auto border-y border-[#E1E6E3] bg-[#F7F5F0]/95 px-4 py-2 backdrop-blur sm:mx-0 sm:rounded-xl sm:border sm:px-3">
            <ul class="flex min-w-max gap-2 text-sm font-semibold">
              <li><a href="#future-perfect-timeline" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Timeline</a></li>
              <li><a href="#future-perfect-form" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Form</a></li>
              <li><a href="#future-perfect-mistakes" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Common mistakes</a></li>
              <li><a href="#future-perfect-signal-words" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Signal words</a></li>
            </ul>
          </nav>

          <section id="future-perfect-timeline" aria-labelledby="future-perfect-timeline-title" class="scroll-mt-24 mt-6 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">01 · Finished before a future time</p>
            <h2 id="future-perfect-timeline-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">An action completed before a deadline</h2>
            <app-tense-timeline mode="future_completed" class="mt-5 block" />
          </section>

          <section id="future-perfect-form" aria-labelledby="future-perfect-form-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">02 · How to form it</p>
            <h2 id="future-perfect-form-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Affirmative, negative, and questions</h2>
            <div class="mt-4 overflow-x-auto rounded-xl border border-[#DDE6E1]">
              <table class="w-full min-w-[640px] border-collapse text-left text-sm">
                <caption class="sr-only">Future Perfect affirmative, negative, and question forms.</caption>
                <thead class="bg-[#F1F8F6] text-[#0B3B3B]"><tr><th scope="col" class="p-4 font-extrabold">Form</th><th scope="col" class="p-4 font-extrabold">Structure</th><th scope="col" class="p-4 font-extrabold">Example</th></tr></thead>
                <tbody class="divide-y divide-[#E5E7E5]">
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Affirmative</th><td class="p-4 leading-6">Subject + will have + past participle</td><td class="p-4 font-semibold text-[#173E3D]">I will have finished school.</td></tr>
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Negative</th><td class="p-4 leading-6">Subject + will not have + past participle</td><td class="p-4 font-semibold text-[#173E3D]">I will not have finished school.</td></tr>
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Question</th><td class="p-4 leading-6">Will + subject + have + past participle?</td><td class="p-4 font-semibold text-[#173E3D]">Will you have finished school?</td></tr>
                </tbody>
              </table>
            </div>
            <aside class="mt-5 flex flex-col items-start justify-between gap-3 rounded-xl border border-[#E8D6A9] bg-[#FFF7E8] p-4 sm:flex-row sm:items-center" aria-label="Irregular verbs resource">
              <p class="m-0 text-sm font-semibold leading-6 text-[#71420C]">📥 You'll need the past participles.</p>
              <app-irregular-verbs-popup triggerLabel="Open Irregular Verbs List" />
            </aside>
          </section>

          <section id="future-perfect-mistakes" aria-labelledby="future-perfect-mistakes-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">03 · Check the form</p>
            <h2 id="future-perfect-mistakes-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Common mistakes</h2>
            <ul class="mt-4 grid gap-3">
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">I will have finish.</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">I will have finished.</span><span class="sr-only">Correct form:</span></li>
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">I will finished.</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">I will have finished.</span><span class="sr-only">Correct form:</span></li>
            </ul>
          </section>

          <section id="future-perfect-signal-words" aria-labelledby="future-perfect-signal-words-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">04 · Words to notice</p>
            <h2 id="future-perfect-signal-words-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Signal words</h2>
            <ul class="mt-4 flex flex-wrap gap-2" aria-label="Common Future Perfect signal words">
              @for (word of futurePerfectSignalWords; track word) { <li class="rounded-full border border-[#D5E5DE] bg-[#F1F8F5] px-4 py-2 text-sm font-bold text-[#075B5B]">{{ word }}</li> }
            </ul>
          </section>
        } @else if (item.slug === 'future-continuous') {
          <header class="tenses-top-header mt-6 rounded-2xl border border-[#E5E7E5] p-6 text-white shadow-sm sm:p-9">
            <p class="text-xs font-bold uppercase tracking-[0.18em] text-[#F5C56D]">English Tenses</p>
            <h1 class="font-display mt-3 text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">Future Continuous</h1>
            <p class="mt-4 max-w-3xl text-lg font-semibold leading-7 text-white/90">We use this tense for actions that will be in progress at a specific time in the future.</p>
          </header>

          <nav aria-label="Lesson sections" class="sticky top-0 z-10 -mx-4 mt-5 overflow-x-auto border-y border-[#E1E6E3] bg-[#F7F5F0]/95 px-4 py-2 backdrop-blur sm:mx-0 sm:rounded-xl sm:border sm:px-3">
            <ul class="flex min-w-max gap-2 text-sm font-semibold">
              <li><a href="#future-continuous-timeline" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Timeline</a></li>
              <li><a href="#future-continuous-form" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Form</a></li>
              <li><a href="#future-continuous-mistakes" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Common mistakes</a></li>
              <li><a href="#future-continuous-signal-words" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Signal words</a></li>
            </ul>
          </nav>

          <section id="future-continuous-timeline" aria-labelledby="future-continuous-timeline-title" class="scroll-mt-24 mt-6 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">01 · In progress at a future time</p>
            <h2 id="future-continuous-timeline-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">An action in progress at a future moment</h2>
            <app-tense-timeline mode="future_ongoing" class="mt-5 block" />
          </section>

          <section id="future-continuous-form" aria-labelledby="future-continuous-form-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">02 · How to form it</p>
            <h2 id="future-continuous-form-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Affirmative, negative, and questions</h2>
            <div class="mt-4 overflow-x-auto rounded-xl border border-[#DDE6E1]">
              <table class="w-full min-w-[640px] border-collapse text-left text-sm">
                <caption class="sr-only">Future Continuous affirmative, negative, and question forms.</caption>
                <thead class="bg-[#F1F8F6] text-[#0B3B3B]"><tr><th scope="col" class="p-4 font-extrabold">Form</th><th scope="col" class="p-4 font-extrabold">Structure</th><th scope="col" class="p-4 font-extrabold">Example</th></tr></thead>
                <tbody class="divide-y divide-[#E5E7E5]">
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Affirmative</th><td class="p-4 leading-6">Subject + will be + verb-ing</td><td class="p-4 font-semibold text-[#173E3D]">I will be watching.</td></tr>
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Negative</th><td class="p-4 leading-6">Subject + will not be + verb-ing</td><td class="p-4 font-semibold text-[#173E3D]">I will not be watching.</td></tr>
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Question</th><td class="p-4 leading-6">Will + subject + be + verb-ing?</td><td class="p-4 font-semibold text-[#173E3D]">Will you be watching?</td></tr>
                </tbody>
              </table>
            </div>
          </section>

          <section id="future-continuous-mistakes" aria-labelledby="future-continuous-mistakes-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">03 · Check the form</p>
            <h2 id="future-continuous-mistakes-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Common mistakes</h2>
            <ul class="mt-4 grid gap-3">
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">I will be go.</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">I will be going.</span><span class="sr-only">Correct form:</span></li>
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">I will watching.</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">I will be watching.</span><span class="sr-only">Correct form:</span></li>
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">I will be knowing.</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">I will know.</span><span class="sr-only">Correct form:</span></li>
            </ul>
            <aside class="mt-4 rounded-xl border-l-4 border-[#F5A623] bg-[#FFF7E8] p-4 text-sm leading-6 text-[#71420C]" aria-label="Stative verbs note">
              <p class="m-0"><strong>Know</strong> is a stative verb, so it is not normally used in a continuous form.</p>
            </aside>
          </section>

          <section id="future-continuous-signal-words" aria-labelledby="future-continuous-signal-words-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">04 · Words to notice</p>
            <h2 id="future-continuous-signal-words-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Signal words</h2>
            <ul class="mt-4 flex flex-wrap gap-2" aria-label="Common Future Continuous signal words">
              @for (word of futureContinuousSignalWords; track word) { <li class="rounded-full border border-[#D5E5DE] bg-[#F1F8F5] px-4 py-2 text-sm font-bold text-[#075B5B]">{{ word }}</li> }
            </ul>
          </section>
        } @else if (item.slug === 'past-perfect-continuous') {
          <header class="tenses-top-header mt-6 rounded-2xl border border-[#E5E7E5] p-6 text-white shadow-sm sm:p-9">
            <p class="text-xs font-bold uppercase tracking-[0.18em] text-[#F5C56D]">English Tenses</p>
            <h1 class="font-display mt-3 text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">Past Perfect Continuous</h1>
            <p class="mt-4 max-w-3xl text-lg font-semibold leading-7 text-white/90">We use this tense for an ongoing action in the past that had been happening for some time before another past action.</p>
          </header>

          <nav aria-label="Lesson sections" class="sticky top-0 z-10 -mx-4 mt-5 overflow-x-auto border-y border-[#E1E6E3] bg-[#F7F5F0]/95 px-4 py-2 backdrop-blur sm:mx-0 sm:rounded-xl sm:border sm:px-3">
            <ul class="flex min-w-max gap-2 text-sm font-semibold">
              <li><a href="#past-perfect-continuous-timeline" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Timeline</a></li>
              <li><a href="#past-perfect-continuous-form" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Form</a></li>
              <li><a href="#past-perfect-continuous-mistakes" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Common mistakes</a></li>
              <li><a href="#past-perfect-continuous-signal-words" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Signal words</a></li>
            </ul>
          </nav>

          <section id="past-perfect-continuous-timeline" aria-labelledby="past-perfect-continuous-timeline-title" class="scroll-mt-24 mt-6 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">01 · Ongoing action before a past event</p>
            <h2 id="past-perfect-continuous-timeline-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">An action continuing up to another past moment</h2>
            <app-tense-timeline mode="ongoing_until_past" class="mt-5 block" />
          </section>

          <section id="past-perfect-continuous-form" aria-labelledby="past-perfect-continuous-form-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">02 · How to form it</p>
            <h2 id="past-perfect-continuous-form-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Affirmative, negative, and questions</h2>
            <div class="mt-4 overflow-x-auto rounded-xl border border-[#DDE6E1]">
              <table class="w-full min-w-[640px] border-collapse text-left text-sm">
                <caption class="sr-only">Past Perfect Continuous affirmative, negative, and question forms.</caption>
                <thead class="bg-[#F1F8F6] text-[#0B3B3B]"><tr><th scope="col" class="p-4 font-extrabold">Form</th><th scope="col" class="p-4 font-extrabold">Structure</th><th scope="col" class="p-4 font-extrabold">Example</th></tr></thead>
                <tbody class="divide-y divide-[#E5E7E5]">
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Affirmative</th><td class="p-4 leading-6">Subject + had + been + verb-ing</td><td class="p-4 font-semibold text-[#173E3D]">She had been studying.</td></tr>
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Negative</th><td class="p-4 leading-6">Subject + had + not + been + verb-ing</td><td class="p-4 font-semibold text-[#173E3D]">She had not been studying.</td></tr>
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Question</th><td class="p-4 leading-6">Had + subject + been + verb-ing?</td><td class="p-4 font-semibold text-[#173E3D]">Had she been studying?</td></tr>
                </tbody>
              </table>
            </div>
          </section>

          <section id="past-perfect-continuous-mistakes" aria-labelledby="past-perfect-continuous-mistakes-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">03 · Check the form</p>
            <h2 id="past-perfect-continuous-mistakes-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Common mistakes</h2>
            <ul class="mt-4 grid gap-3">
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">I had been knowing.</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">I had known.</span><span class="sr-only">Correct form:</span></li>
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">I was waiting for two hours when he arrived.</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">I had been waiting for two hours when he arrived.</span><span class="sr-only">Correct form:</span></li>
            </ul>
            <aside class="mt-4 rounded-xl border-l-4 border-[#F5A623] bg-[#FFF7E8] p-4 text-sm leading-6 text-[#71420C]" aria-label="Stative verbs note">
              <p class="m-0"><strong>Know</strong> is a stative verb, so it is not normally used in a continuous form.</p>
            </aside>
          </section>

          <section id="past-perfect-continuous-signal-words" aria-labelledby="past-perfect-continuous-signal-words-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">04 · Words to notice</p>
            <h2 id="past-perfect-continuous-signal-words-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Signal words</h2>
            <ul class="mt-4 flex flex-wrap gap-2" aria-label="Common Past Perfect Continuous signal words">
              @for (word of pastPerfectContinuousSignalWords; track word) { <li class="rounded-full border border-[#D5E5DE] bg-[#F1F8F5] px-4 py-2 text-sm font-bold text-[#075B5B]">{{ word }}</li> }
            </ul>
          </section>

          <aside class="mt-5 flex flex-col items-start justify-between gap-3 rounded-xl border border-[#E8D6A9] bg-[#FFF7E8] p-4 sm:flex-row sm:items-center" aria-label="Irregular verbs resource">
            <p class="m-0 text-sm font-semibold leading-6 text-[#71420C]">Quickly check past participles while you study.</p>
            <app-irregular-verbs-popup triggerLabel="Check irregular verbs" />
          </aside>

          <aside class="mt-5 rounded-2xl border border-[#CFE2D9] bg-[#F1F8F5] p-5 sm:p-6" aria-label="Compare past perfect continuous and past perfect">
            <p class="m-0 text-sm font-semibold leading-6 text-[#173E3D]">💡 Compare: <strong>'I had been reading'</strong> (ongoing until a past moment) vs <strong>'I had read'</strong> (finished before a past moment).</p>
          </aside>
        } @else if (item.slug === 'past-perfect') {
          <header class="tenses-top-header mt-6 rounded-2xl border border-[#E5E7E5] p-6 text-white shadow-sm sm:p-9">
            <p class="text-xs font-bold uppercase tracking-[0.18em] text-[#F5C56D]">English Tenses</p>
            <h1 class="font-display mt-3 text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">Past Perfect</h1>
            <p class="mt-4 max-w-3xl text-lg font-semibold leading-7 text-white/90">We use this tense for an action that happened before another action in the past. It's the 'past of the past.'</p>
          </header>

          <nav aria-label="Lesson sections" class="sticky top-0 z-10 -mx-4 mt-5 overflow-x-auto border-y border-[#E1E6E3] bg-[#F7F5F0]/95 px-4 py-2 backdrop-blur sm:mx-0 sm:rounded-xl sm:border sm:px-3">
            <ul class="flex min-w-max gap-2 text-sm font-semibold">
              <li><a href="#past-perfect-timeline" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Timeline</a></li>
              <li><a href="#past-perfect-form" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Form</a></li>
              <li><a href="#past-perfect-mistakes" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Common mistakes</a></li>
              <li><a href="#past-perfect-signal-words" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Signal words</a></li>
              <li><a href="#practice-footer" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Practice sets</a></li>
            </ul>
          </nav>

          <section id="past-perfect-timeline" aria-labelledby="past-perfect-timeline-title" class="scroll-mt-24 mt-6 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">01 · The past before the past</p>
            <h2 id="past-perfect-timeline-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Two past actions, in order</h2>
            <app-tense-timeline mode="ordered_past" class="mt-5 block" />
          </section>

          <section id="past-perfect-form" aria-labelledby="past-perfect-form-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">02 · How to form it</p>
            <h2 id="past-perfect-form-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Affirmative, negative, and questions</h2>
            <div class="mt-4 overflow-x-auto rounded-xl border border-[#DDE6E1]">
              <table class="w-full min-w-[620px] border-collapse text-left text-sm">
                <caption class="sr-only">Past Perfect affirmative, negative, and question forms.</caption>
                <thead class="bg-[#F1F8F6] text-[#0B3B3B]"><tr><th scope="col" class="p-4 font-extrabold">Form</th><th scope="col" class="p-4 font-extrabold">Structure</th><th scope="col" class="p-4 font-extrabold">Example</th></tr></thead>
                <tbody class="divide-y divide-[#E5E7E5]">
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Affirmative</th><td class="p-4 leading-6">Subject + had + past participle</td><td class="p-4 font-semibold text-[#173E3D]">The train had left.</td></tr>
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Negative</th><td class="p-4 leading-6">Subject + had + not + past participle</td><td class="p-4 font-semibold text-[#173E3D]">The train had not left.</td></tr>
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Question</th><td class="p-4 leading-6">Had + subject + past participle?</td><td class="p-4 font-semibold text-[#173E3D]">Had the train left?</td></tr>
                </tbody>
              </table>
            </div>
            <aside class="mt-5 flex flex-col items-start justify-between gap-3 rounded-xl border border-[#E8D6A9] bg-[#FFF7E8] p-4 sm:flex-row sm:items-center" aria-label="Irregular verbs resource">
              <p class="m-0 text-sm font-semibold leading-6 text-[#71420C]">📥 You'll need the past participles.</p>
              <app-irregular-verbs-popup triggerLabel="Open Irregular Verbs List" />
            </aside>
          </section>

          <section id="past-perfect-mistakes" aria-labelledby="past-perfect-mistakes-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">03 · Check the form</p>
            <h2 id="past-perfect-mistakes-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Common mistakes</h2>
            <ul class="mt-4 grid gap-3">
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">I had went.</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">I had gone.</span><span class="sr-only">Correct form:</span></li>
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">When I arrived, the train already left.</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">When I arrived, the train had already left.</span><span class="sr-only">Correct form:</span></li>
            </ul>
            <aside class="mt-4 rounded-xl border-l-4 border-[#F5A623] bg-[#FFF7E8] p-4 text-sm leading-6 text-[#71420C]" aria-label="Past Perfect helper rule">
              <p class="m-0">Use <strong>had + past participle</strong> for the action that happened first.</p>
            </aside>
          </section>

          <section id="past-perfect-signal-words" aria-labelledby="past-perfect-signal-words-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">04 · Words to notice</p>
            <h2 id="past-perfect-signal-words-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Signal words</h2>
            <ul class="mt-4 flex flex-wrap gap-2" aria-label="Common Past Perfect signal words">
              @for (word of pastPerfectSignalWords; track word) { <li class="rounded-full border border-[#D5E5DE] bg-[#F1F8F5] px-4 py-2 text-sm font-bold text-[#075B5B]">{{ word }}</li> }
            </ul>
          </section>

        } @else if (item.slug === 'past-continuous') {
          <header class="tenses-top-header mt-6 rounded-2xl border border-[#E5E7E5] p-6 text-white shadow-sm sm:p-9">
            <p class="text-xs font-bold uppercase tracking-[0.18em] text-[#F5C56D]">English Tenses</p>
            <h1 class="font-display mt-3 text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">Past Continuous</h1>
            <p class="mt-4 max-w-3xl text-lg font-semibold leading-7 text-white/90">We use this tense for actions that were in progress at a specific time in the past.</p>
          </header>

          <nav aria-label="Lesson sections" class="sticky top-0 z-10 -mx-4 mt-5 overflow-x-auto border-y border-[#E1E6E3] bg-[#F7F5F0]/95 px-4 py-2 backdrop-blur sm:mx-0 sm:rounded-xl sm:border sm:px-3">
            <ul class="flex min-w-max gap-2 text-sm font-semibold">
              <li><a href="#past-continuous-timeline" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Timeline</a></li>
              <li><a href="#past-continuous-form" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Form</a></li>
              <li><a href="#past-continuous-mistakes" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Common mistakes</a></li>
              <li><a href="#past-continuous-signal-words" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Signal words</a></li>
            </ul>
          </nav>

          <section id="past-continuous-timeline" aria-labelledby="past-continuous-timeline-title" class="scroll-mt-24 mt-6 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">01 · How past actions relate</p>
            <h2 id="past-continuous-timeline-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Two uses of the Past Continuous</h2>

            <section class="mt-6 rounded-xl border border-[#DDE9E4] bg-[#F8FBF9] p-4 sm:p-6" aria-labelledby="past-continuous-interruption-title">
              <h3 id="past-continuous-interruption-title" class="font-display text-lg font-extrabold text-[#0B3B3B] sm:text-xl">Use Case 1 — Interruption</h3>
              <app-tense-timeline mode="past_interrupted" class="mt-4 block" />
              <p class="mb-0 mt-4 leading-7">We use Past Continuous for the long action that is interrupted. The interrupting action is in Past Simple. Example: 'I was walking when it started to rain.'</p>
            </section>

            <section class="mt-5 rounded-xl border border-[#DDE9E4] bg-[#F8FBF9] p-4 sm:p-6" aria-labelledby="past-continuous-simultaneous-title">
              <h3 id="past-continuous-simultaneous-title" class="font-display text-lg font-extrabold text-[#0B3B3B] sm:text-xl">Use Case 2 — Simultaneous Actions</h3>
              <app-tense-timeline mode="past_simultaneous" class="mt-4 block" />
              <p class="mb-0 mt-4 leading-7">We use Past Continuous for two actions happening at the same time in the past. Example: 'I was cooking while she was cleaning.'</p>
            </section>
          </section>

          <section id="past-continuous-form" aria-labelledby="past-continuous-form-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">02 · How to form it</p>
            <h2 id="past-continuous-form-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Affirmative, negative, and questions</h2>
            <div class="mt-4 overflow-x-auto rounded-xl border border-[#DDE6E1]">
              <table class="w-full min-w-[620px] border-collapse text-left text-sm">
                <caption class="sr-only">Past Continuous affirmative, negative, and question forms.</caption>
                <thead class="bg-[#F1F8F6] text-[#0B3B3B]"><tr><th scope="col" class="p-4 font-extrabold">Form</th><th scope="col" class="p-4 font-extrabold">Structure</th><th scope="col" class="p-4 font-extrabold">Example</th></tr></thead>
                <tbody class="divide-y divide-[#E5E7E5]">
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Affirmative</th><td class="p-4 leading-6">Subject + was/were + verb-ing</td><td class="p-4 font-semibold text-[#173E3D]">I was reading. / They were playing.</td></tr>
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Negative</th><td class="p-4 leading-6">Subject + was/were + not + verb-ing</td><td class="p-4 font-semibold text-[#173E3D]">I was not reading. / They were not playing.</td></tr>
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Question</th><td class="p-4 leading-6">Was/Were + subject + verb-ing?</td><td class="p-4 font-semibold text-[#173E3D]">Was she reading? / Were they playing?</td></tr>
                </tbody>
              </table>
            </div>
          </section>

          <section id="past-continuous-mistakes" aria-labelledby="past-continuous-mistakes-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">03 · Check the form</p>
            <h2 id="past-continuous-mistakes-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Common mistakes</h2>
            <ul class="mt-4 grid gap-3">
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">I was go.</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">I was going.</span><span class="sr-only">Correct form:</span></li>
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">They was playing.</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">They were playing.</span><span class="sr-only">Correct form:</span></li>
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">I was knowing.</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">I knew.</span><span class="sr-only">Correct form:</span></li>
            </ul>
            <aside class="mt-4 rounded-xl border-l-4 border-[#F5A623] bg-[#FFF7E8] p-4 text-sm leading-6 text-[#71420C]" aria-label="Stative verbs note">
              <p class="m-0">Stative verbs such as <strong>know</strong> usually describe a state, so they are not normally used in continuous forms.</p>
            </aside>
          </section>

          <section id="past-continuous-signal-words" aria-labelledby="past-continuous-signal-words-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">04 · Words to notice</p>
            <h2 id="past-continuous-signal-words-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Signal words</h2>
            <ul class="mt-4 flex flex-wrap gap-2" aria-label="Common Past Continuous signal words">
              @for (word of pastContinuousSignalWords; track word) { <li class="rounded-full border border-[#D5E5DE] bg-[#F1F8F5] px-4 py-2 text-sm font-bold text-[#075B5B]">{{ word }}</li> }
            </ul>
          </section>
        } @else if (item.slug === 'past-simple') {
          <header class="tenses-top-header mt-6 rounded-2xl border border-[#E5E7E5] p-6 text-white shadow-sm sm:p-9">
            <p class="text-xs font-bold uppercase tracking-[0.18em] text-[#F5C56D]">English Tenses</p>
            <h1 class="font-display mt-3 text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">Past Simple</h1>
            <p class="mt-4 max-w-3xl text-lg font-semibold leading-7 text-white/90">We use this tense to talk about things that happened and finished in the past.</p>
          </header>

          <aside class="mt-5 flex flex-col items-start justify-between gap-3 rounded-2xl border border-[#E8D6A9] bg-[#FFF7E8] p-5 sm:flex-row sm:items-center" aria-label="Irregular verbs resource">
            <p class="m-0 text-sm font-semibold leading-6 text-[#71420C]">Review common irregular past forms.</p>
            <app-irregular-verbs-popup triggerLabel="Open Irregular Verbs List" />
          </aside>

          <nav aria-label="Lesson sections" class="sticky top-0 z-10 -mx-4 mt-5 overflow-x-auto border-y border-[#E1E6E3] bg-[#F7F5F0]/95 px-4 py-2 backdrop-blur sm:mx-0 sm:rounded-xl sm:border sm:px-3">
            <ul class="flex min-w-max gap-2 text-sm font-semibold">
              <li><a href="#past-timeline" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Timeline</a></li>
              <li><a href="#past-form" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Form</a></li>
              <li><a href="#past-mistakes" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Common mistakes</a></li>
              <li><a href="#past-signal-words" class="inline-flex min-h-10 items-center rounded-lg px-3 text-[#0A6B6B] hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Signal words</a></li>
            </ul>
          </nav>

          <section id="past-timeline" aria-labelledby="past-timeline-title" class="scroll-mt-24 mt-6 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">01 · A finished action</p>
            <h2 id="past-timeline-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Before now, and finished</h2>
            <app-tense-timeline mode="completed" class="mt-5 block" />
          </section>

          <section id="past-form" aria-labelledby="past-form-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">02 · How to form it</p>
            <h2 id="past-form-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Affirmative, negative, and questions</h2>
            <div class="mt-4 overflow-x-auto rounded-xl border border-[#DDE6E1]">
              <table class="w-full min-w-[600px] border-collapse text-left text-sm">
                <caption class="sr-only">Past Simple affirmative, negative, and question forms.</caption>
                <thead class="bg-[#F1F8F6] text-[#0B3B3B]"><tr><th scope="col" class="p-4 font-extrabold">Form</th><th scope="col" class="p-4 font-extrabold">Structure</th><th scope="col" class="p-4 font-extrabold">Example</th></tr></thead>
                <tbody class="divide-y divide-[#E5E7E5]">
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Affirmative</th><td class="p-4 leading-6">Regular verb + -ed, or an irregular past form</td><td class="p-4 font-semibold text-[#173E3D]">I worked. / I went.</td></tr>
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Negative</th><td class="p-4 leading-6">Subject + didn’t + base verb</td><td class="p-4 font-semibold text-[#173E3D]">I didn’t work. / I didn’t go.</td></tr>
                  <tr><th scope="row" class="p-4 font-bold text-[#173E3D]">Question</th><td class="p-4 leading-6">Did + subject + base verb?</td><td class="p-4 font-semibold text-[#173E3D]">Did you work? / Did you go?</td></tr>
                </tbody>
              </table>
            </div>
            <aside class="mt-5 rounded-xl border-l-4 border-[#F5A623] bg-[#FFF7E8] p-4 text-sm leading-6 text-[#71420C]" aria-label="Past Simple helper rule">
              <p class="m-0">After <strong>did</strong> or <strong>didn’t</strong>, use the base form of the verb.</p>
            </aside>
          </section>

          <section id="past-mistakes" aria-labelledby="past-mistakes-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">03 · Check the form</p>
            <h2 id="past-mistakes-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Common mistakes</h2>
            <ul class="mt-4 grid gap-3">
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">I did went.</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">I went.</span><span class="sr-only">Correct form:</span></li>
              <li class="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-[#E6ECE9] bg-[#FAFCFB] p-4 leading-6"><span class="font-semibold text-[#9B3D2D]">I didn't went.</span><span aria-hidden="true" class="font-bold text-[#70807C]">→</span><span class="font-bold text-[#176346]">I didn't go.</span><span class="sr-only">Correct form:</span></li>
            </ul>
          </section>

          <section id="past-signal-words" aria-labelledby="past-signal-words-title" class="scroll-mt-24 mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-8">
            <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">04 · Words to notice</p>
            <h2 id="past-signal-words-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Signal words</h2>
            <ul class="mt-4 flex flex-wrap gap-2" aria-label="Common Past Simple signal words">
              @for (word of pastSimpleSignalWords; track word) { <li class="rounded-full border border-[#D5E5DE] bg-[#F1F8F5] px-4 py-2 text-sm font-bold text-[#075B5B]">{{ word }}</li> }
            </ul>
          </section>
        } @else {
          <article class="mt-6 rounded-2xl border border-[#E5E7E5] bg-white p-6 shadow-sm sm:p-8"><p class="text-xs font-bold uppercase tracking-[.18em] text-[#0A6B6B]">{{ item.time }} · {{ item.aspect }}</p><h1 class="font-display mt-2 text-3xl font-extrabold text-[#0B3B3B] sm:text-4xl">{{ item.title }}</h1><p class="mt-4 leading-7">This lesson is coming soon. You can start with the practice sets below.</p>@if (['present-perfect', 'past-perfect'].includes(item.slug)) { <aside class="mt-5 rounded-xl border border-[#E8D6A9] bg-[#FFF7E8] p-4"><app-irregular-verbs-popup triggerLabel="Check irregular verbs" /></aside> }</article>
        }
        <section id="practice-footer" aria-labelledby="practice-footer-title" class="mt-8 rounded-2xl border border-[#CFE2D9] bg-[#F1F8F5] p-5 shadow-sm sm:p-8">
          <p class="text-xs font-bold uppercase tracking-[0.16em] text-[#0A6B6B]">Practice</p>
          <h2 id="practice-footer-title" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] sm:text-3xl">Practice {{ item.title }}</h2>
          <p class="mt-3 max-w-2xl leading-7 text-[#405452]">Choose a practice set for affirmative, negative, or mixed forms. Sets include fill-in and multiple-choice exercises when available.</p>
          <a [routerLink]="['/2-bac/tenses', item.slug, 'practice']" class="mt-5 inline-flex min-h-12 items-center justify-center rounded-lg bg-[#0A6B6B] px-5 font-extrabold text-white hover:bg-[#084F4F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Browse practice sets <span aria-hidden="true" class="ml-2">→</span></a>
        </section>
      } @else {
        <section class="mt-6 rounded-2xl border border-[#E5E7E5] bg-white p-6" role="alert"><h1 class="font-display text-2xl font-extrabold text-[#0B3B3B]">Tense not found</h1><p class="mt-2">Choose one of the 12 tenses to continue.</p><a routerLink="/2-bac/tenses" class="mt-4 inline-flex min-h-11 items-center font-semibold text-[#0A6B6B] underline">Browse tenses</a></section>
      }
    </div></main>
  `,
})
export class TenseLessonComponent {
  readonly slug = input.required<string>();
  protected readonly signalWords = ['always', 'usually', 'often', 'sometimes', 'never', 'every day', 'on Mondays'];
  protected readonly presentContinuousSignalWords = ['now', 'right now', 'at the moment', 'currently', 'this week'];
  protected readonly pastContinuousSignalWords = ['while', 'when', 'at 8 pm yesterday', 'all day yesterday', 'at that moment'];
  protected readonly pastPerfectSignalWords = ['before', 'after', 'already', 'just', 'never', 'by the time', 'when'];
  protected readonly pastPerfectContinuousSignalWords = ['for', 'since', 'all day', 'before', 'when', 'by the time'];
  protected readonly futureSimpleSignalWords = ['tomorrow', 'next week', 'soon', 'in the future', 'later', 'in 2030'];
  protected readonly futureContinuousSignalWords = ['at 8 pm tomorrow', 'this time next week', 'at this time next year', 'in five minutes'];
  protected readonly futurePerfectSignalWords = ['by', 'by then', 'by the time', 'before', 'by next year'];
  protected readonly futurePerfectContinuousSignalWords = ['by next month', 'for 3 years', 'since 2020'];
  protected readonly beGoingToSignalWords = ['tonight', 'this weekend', 'next week', 'tomorrow', 'soon', 'look!', 'watch out!'];
  protected readonly presentPerfectContinuousSignalWords = ['for', 'since', 'all day', 'lately', 'recently', 'how long'];
  protected readonly presentPerfectSignalWords = ['just', 'already', 'yet', 'ever', 'never', 'since', 'for', 'so far', 'recently'];
  protected readonly pastSimpleSignalWords = ['yesterday', 'last week', 'in 2010', 'ago'];
  protected readonly tense = computed(() => TENSES.find((item) => item.slug === this.slug()) ?? null);
}
