import { DOCUMENT } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { LoginGateModalComponent } from '../../../shared/login-gate-modal.component';
import { LoginGateService, SaveChoice } from '../../../shared/login-gate.service';

interface QuizQuestion {
  id: string;
  group: string;
  prompt: string;
  options: string[];
  answer: string;
  explanation: string;
}

@Component({
  selector: 'app-unit-5-grammar-lesson',
  standalone: true,
  imports: [RouterLink, LoginGateModalComponent],
  styles: [`
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { scroll-behavior: auto !important; animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
    }
  `],
  template: `
    <main class="min-h-screen bg-[#F7F5F0] px-4 py-6 text-[#344C4B] sm:px-6 sm:py-10 lg:px-10">
      <div class="mx-auto max-w-4xl">
        <a routerLink="/2-bac/unit/5" class="inline-flex min-h-11 items-center rounded-md text-sm font-semibold text-[#0A6B6B] hover:text-[#084F4F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]"><span aria-hidden="true" class="mr-2">←</span> Back to Unit 5</a>
        <header class="mt-5 rounded-2xl bg-[#0B3B3B] p-5 text-white shadow-sm sm:p-8">
          <p class="text-xs font-bold uppercase tracking-[.18em] text-[#F5C56D]">2BAC English · Unit 5 · Women and Power</p>
          <h1 class="font-display mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Passive Voice: put the receiver first</h1>
          <p class="mt-2 max-w-2xl text-sm leading-6 text-white/90 sm:text-base">Start with familiar examples. Then use the same pattern to talk about women, rights, equality, and leadership.</p>
          <div class="mt-5 flex flex-wrap items-center gap-3"><span class="rounded-full bg-white/15 px-3 py-2 text-sm font-semibold">9 cards · about 10 minutes</span><a href="#lesson-card" class="inline-flex min-h-11 items-center rounded-lg bg-[#F5A623] px-5 text-sm font-extrabold text-[#273A36] hover:bg-[#F7B94B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Start the lesson <span class="ml-2" aria-hidden="true">↓</span></a></div>
        </header>

        <section aria-label="Lesson progress" class="mt-5 rounded-2xl border border-[#DDE6E1] bg-white p-4 sm:p-5">
          <div class="flex flex-wrap items-center justify-between gap-2"><p class="text-sm font-bold text-[#0B3B3B]">Card {{ currentCard() }} of 9 <span class="font-medium text-[#53615F]">· {{ cardTitles[currentCard() - 1] }}</span></p><p class="text-xs font-semibold text-[#53615F]">{{ progressPercent() }}% through the lesson</p></div>
          <div class="mt-3 h-3 overflow-hidden rounded-full bg-[#E5ECE8]" role="progressbar" [attr.aria-valuenow]="currentCard()" aria-valuemin="1" aria-valuemax="9" [attr.aria-valuetext]="'Card ' + currentCard() + ' of 9: ' + cardTitles[currentCard() - 1]"><div class="h-full rounded-full bg-[#0A6B6B] transition-[width] duration-300" [style.width.%]="progressPercent()"></div></div>
          <nav aria-label="Lesson cards" class="mt-3 -mx-1 overflow-x-auto px-1 pb-1"><ol class="flex min-w-max gap-2">@for (title of cardTitles; track title; let i = $index) {<li><button type="button" (click)="goToCard(i + 1)" [attr.aria-current]="currentCard() === i + 1 ? 'step' : null" [attr.aria-label]="'Go to card ' + (i + 1) + ': ' + title" class="inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 text-xs font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]" [class.border-[#0A6B6B]]="currentCard() === i + 1" [class.bg-[#E8F2F0]]="currentCard() === i + 1" [class.text-[#075B5B]]="currentCard() === i + 1" [class.border-[#E5E7E5]]="currentCard() !== i + 1" [class.bg-white]="currentCard() !== i + 1" [class.text-[#53615F]]="currentCard() !== i + 1"><span class="grid h-5 w-5 place-items-center rounded-full bg-[#F1F5F3] text-[11px]">{{ i + 1 }}</span>{{ title }}</button></li>}</ol></nav>
          <p class="sr-only" role="status" aria-live="polite">Showing card {{ currentCard() }} of 9: {{ cardTitles[currentCard() - 1] }}.</p>
        </section>

        <section id="lesson-card" aria-labelledby="lesson-card-title" class="scroll-mt-4 mt-5 rounded-2xl border border-[#DDE6E1] bg-white p-5 shadow-sm sm:p-8">
          @switch (currentCard()) {
            @case (1) {
              <div><p class="text-xs font-extrabold uppercase tracking-[.16em] text-[#0A6B6B]">Card 1 · Start simple</p><h2 id="lesson-card-title" tabindex="-1" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] focus:outline-none sm:text-3xl">What changes?</h2>
                <div class="mt-5 grid gap-4 sm:grid-cols-2"><article class="rounded-2xl border border-[#DDE6E1] bg-[#FAFCFB] p-5"><p class="text-xs font-bold uppercase tracking-wide text-[#53615F]">Same event · two sentences</p><p class="mt-3 text-sm font-bold text-[#53615F]">WHO did it first</p><p class="mt-1 text-lg font-extrabold text-[#0B3B3B]">Someone broke the glass.</p><p class="mt-3 text-sm font-bold text-[#53615F]">WHAT received the action first</p><p class="mt-1 text-lg font-extrabold text-[#0A6B6B]">The glass was broken.</p></article><article class="rounded-2xl border border-[#DDE6E1] bg-[#FAFCFB] p-5"><p class="text-xs font-bold uppercase tracking-wide text-[#53615F]">Same event · two sentences</p><p class="mt-3 text-sm font-bold text-[#53615F]">WHO did it first</p><p class="mt-1 text-lg font-extrabold text-[#0B3B3B]">The teacher corrected the exams.</p><p class="mt-3 text-sm font-bold text-[#53615F]">WHAT received the action first</p><p class="mt-1 text-lg font-extrabold text-[#0A6B6B]">The exams were corrected.</p></article></div>
                <p class="mt-5 max-w-3xl leading-7">Same event. Different focus. In the first sentence, we look at <strong>WHO</strong> did it. In the second, we look at <strong>WHAT</strong> received the action.</p>
              </div>
            }
            @case (2) {
              <div><p class="text-xs font-extrabold uppercase tracking-[.16em] text-[#0A6B6B]">Card 2 · A simple choice</p><h2 id="lesson-card-title" tabindex="-1" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] focus:outline-none sm:text-3xl">Who first, or what first?</h2>
                <div class="mt-5 grid gap-4 sm:grid-cols-2"><article class="rounded-2xl border-2 border-[#B9DAD1] bg-[#E8F2F0] p-5"><p class="text-xl font-black text-[#0B3B3B]">Who did it?</p><p class="mt-2 text-sm font-bold text-[#075B5B]">WHO first · active</p><p class="mt-2 text-lg font-extrabold">The teacher corrected the exams.</p></article><article class="rounded-2xl border-2 border-[#F1D59E] bg-[#FFF4DC] p-5"><p class="text-xl font-black text-[#0B3B3B]">What received the action?</p><p class="mt-2 text-sm font-bold text-[#805300]">WHAT first · passive</p><p class="mt-2 text-lg font-extrabold">The exams were corrected.</p></article></div>
                <p class="mt-5 rounded-xl bg-[#F1F8F6] p-4 leading-7">If the person who did it is important, use active. If the thing that received the action is more important, use passive.</p>
              </div>
            }
            @case (3) {
              <div><p class="text-xs font-extrabold uppercase tracking-[.16em] text-[#0A6B6B]">Card 3 · The formula</p><h2 id="lesson-card-title" tabindex="-1" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] focus:outline-none sm:text-3xl">BE + done-word (past participle)</h2><p class="mt-3 max-w-3xl leading-7">The done-word tells what happened to the receiver. In grammar books, it is called a past participle. BE is the time word: it changes with now, yesterday, or tomorrow.</p>
                <div class="mt-5 overflow-x-auto rounded-2xl border border-[#DDE6E1]"><table class="w-full min-w-[32rem] border-collapse text-left text-sm"><caption class="sr-only">BE changes with time while cleaned stays the same done-word.</caption><thead class="bg-[#F1F8F6] text-xs font-extrabold uppercase tracking-wide text-[#075B5B]"><tr><th scope="col" class="p-3 sm:p-4">Time</th><th scope="col" class="p-3 sm:p-4">BE</th><th scope="col" class="p-3 sm:p-4">Done-word</th><th scope="col" class="p-3 sm:p-4">Result</th></tr></thead><tbody class="divide-y divide-[#E5ECE8]"><tr><th scope="row" class="p-3 font-bold">Now</th><td class="p-3">is</td><td class="p-3 font-bold text-[#805300]">cleaned</td><td class="p-3 font-extrabold text-[#0A6B6B]">The room is cleaned.</td></tr><tr><th scope="row" class="p-3 font-bold">Yesterday</th><td class="p-3">was</td><td class="p-3 font-bold text-[#805300]">cleaned</td><td class="p-3 font-extrabold text-[#0A6B6B]">The room was cleaned.</td></tr><tr><th scope="row" class="p-3 font-bold">Tomorrow</th><td class="p-3">will be</td><td class="p-3 font-bold text-[#805300]">cleaned</td><td class="p-3 font-extrabold text-[#0A6B6B]">The room will be cleaned.</td></tr></tbody></table></div>
                <p class="mt-4 rounded-xl bg-[#0B3B3B] p-4 text-center text-lg font-extrabold text-white">Rule: BE carries the time. The done-word stays the same.</p>
              </div>
            }
            @case (4) {
              <div><p class="text-xs font-extrabold uppercase tracking-[.16em] text-[#0A6B6B]">Card 4 · Why use passive?</p><h2 id="lesson-card-title" tabindex="-1" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] focus:outline-none sm:text-3xl">Three useful reasons</h2><div class="mt-5 grid gap-3">
                <article class="rounded-xl border border-[#DDE6E1] bg-[#FAFCFB] p-4"><h3 class="font-bold text-[#0B3B3B]">1. We do not know who did it.</h3><p class="mt-2">The window was broken. <span class="text-[#53615F]">We do not know who.</span></p></article>
                <article class="rounded-xl border border-[#DDE6E1] bg-[#FAFCFB] p-4"><h3 class="font-bold text-[#0B3B3B]">2. We know who did it.</h3><p class="mt-2">The exams were corrected. <span class="text-[#53615F]">By the teacher, obviously.</span></p></article>
                <article class="rounded-xl border border-[#DDE6E1] bg-[#FAFCFB] p-4"><h3 class="font-bold text-[#0B3B3B]">3. The receiver matters more.</h3><p class="mt-2">The book was written in 1950. <span class="text-[#53615F]">The book is our focus.</span></p></article>
              </div></div>
            }
            @case (5) {
              <div><p class="text-xs font-extrabold uppercase tracking-[.16em] text-[#0A6B6B]">Card 5 · Add “by” when it matters</p><h2 id="lesson-card-title" tabindex="-1" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] focus:outline-none sm:text-3xl">Name the person who did it</h2>
                <div class="mt-5 grid gap-4 sm:grid-cols-2"><article class="rounded-2xl border border-[#F1D59E] bg-[#FFF4DC] p-5"><p class="text-xs font-extrabold uppercase tracking-wide text-[#805300]">The writer matters · keep “by”</p><p class="mt-3 text-lg font-extrabold text-[#0B3B3B]">The novel was written <span class="rounded bg-[#F5A623] px-1.5">by a Moroccan woman.</span></p><p class="mt-2 text-sm">The writer is important to this story.</p></article><article class="rounded-2xl border border-[#DDE6E1] bg-[#FAFCFB] p-5"><p class="text-xs font-extrabold uppercase tracking-wide text-[#075B5B]">The doer is unknown · leave it out</p><p class="mt-3 text-lg font-extrabold text-[#0B3B3B]">The glass was broken.</p><p class="mt-2 text-sm">No need to add “by someone.”</p></article></div>
                <p class="mt-4 rounded-xl bg-[#F1F8F6] p-4 font-bold text-[#0B3B3B]">Simple rule: Only add BY if the doer is important or surprising.</p>
              </div>
            }
            @case (6) {
              <div><p class="text-xs font-extrabold uppercase tracking-[.16em] text-[#0A6B6B]">Card 6 · Unit 5 · Women and Power</p><h2 id="lesson-card-title" tabindex="-1" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] focus:outline-none sm:text-3xl">Use the same pattern with Unit 5 ideas</h2><p class="mt-3 max-w-3xl leading-7">First read who did it. Then notice how the sentence changes when the receiver comes first.</p>
                <ol class="mt-5 space-y-3">
                  <li class="rounded-xl border border-[#DDE6E1] bg-[#FAFCFB] p-4"><p class="text-xs font-bold uppercase tracking-wide text-[#53615F]">Active · who first</p><p class="mt-1">Society gave women the right to vote.</p><p class="mt-2 text-xs font-bold uppercase tracking-wide text-[#0A6B6B]">Passive · receiver first</p><p class="mt-1">Women <strong class="text-[#0A6B6B]">were given the right to vote.</strong></p></li>
                  <li class="rounded-xl border border-[#DDE6E1] bg-[#FAFCFB] p-4"><p class="text-xs font-bold uppercase tracking-wide text-[#53615F]">Active · who first</p><p class="mt-1">People elected her as a leader.</p><p class="mt-2 text-xs font-bold uppercase tracking-wide text-[#0A6B6B]">Passive · receiver first</p><p class="mt-1">She <strong class="text-[#0A6B6B]">was elected as a leader.</strong></p></li>
                  <li class="rounded-xl border border-[#DDE6E1] bg-[#FAFCFB] p-4"><p class="text-xs font-bold uppercase tracking-wide text-[#53615F]">Active · who first</p><p class="mt-1">The government passed a new law for equality.</p><p class="mt-2 text-xs font-bold uppercase tracking-wide text-[#0A6B6B]">Passive · receiver first</p><p class="mt-1">A new law for equality <strong class="text-[#0A6B6B]">was passed.</strong></p></li>
                  <li class="rounded-xl border border-[#DDE6E1] bg-[#FAFCFB] p-4"><p class="text-xs font-bold uppercase tracking-wide text-[#53615F]">Active · who first</p><p class="mt-1">They have achieved great progress in women’s rights.</p><p class="mt-2 text-xs font-bold uppercase tracking-wide text-[#0A6B6B]">Passive · receiver first</p><p class="mt-1">Great progress <strong class="text-[#0A6B6B]">has been achieved</strong> in women’s rights.</p></li>
                  <li class="rounded-xl border border-[#DDE6E1] bg-[#FAFCFB] p-4"><p class="text-xs font-bold uppercase tracking-wide text-[#53615F]">Active · who first</p><p class="mt-1">Many women are leading important projects.</p><p class="mt-2 text-xs font-bold uppercase tracking-wide text-[#0A6B6B]">Passive · receiver first</p><p class="mt-1">Important projects <strong class="text-[#0A6B6B]">are being led</strong> by women.</p></li>
                  <li class="rounded-xl border border-[#DDE6E1] bg-[#FAFCFB] p-4"><p class="text-xs font-bold uppercase tracking-wide text-[#53615F]">Active · who first</p><p class="mt-1">People will remember her achievements.</p><p class="mt-2 text-xs font-bold uppercase tracking-wide text-[#0A6B6B]">Passive · receiver first</p><p class="mt-1">Her achievements <strong class="text-[#0A6B6B]">will be remembered.</strong></p></li>
                </ol>
              </div>
            }
            @case (7) {
              <div><p class="text-xs font-extrabold uppercase tracking-[.16em] text-[#A86400]">Card 7 · Common mistakes</p><h2 id="lesson-card-title" tabindex="-1" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] focus:outline-none sm:text-3xl">Check the done-word and BE</h2><div class="mt-5 space-y-3">
                <article class="rounded-xl border border-[#E7C5BD] bg-[#FFF8F6] p-4"><p class="font-bold text-[#763B30]">❌ The glass was broke.</p><p class="mt-1 font-bold text-[#176346]">✅ The glass was broken.</p><p class="mt-2 text-sm">Use the done-word “broken,” not “broke.”</p></article>
                <article class="rounded-xl border border-[#E7C5BD] bg-[#FFF8F6] p-4"><p class="font-bold text-[#763B30]">❌ The law was passed by the government was.</p><p class="mt-1 font-bold text-[#176346]">✅ The law was passed by the government.</p><p class="mt-2 text-sm">Use BE once. Do not add another “was.”</p></article>
                <article class="rounded-xl border border-[#E7C5BD] bg-[#FFF8F6] p-4"><p class="font-bold text-[#763B30]">❌ Women were gave the right to vote.</p><p class="mt-1 font-bold text-[#176346]">✅ Women were given the right to vote.</p><p class="mt-2 text-sm">“Given” is the done-word. “Gave” is the action form.</p></article>
                <article class="rounded-xl border border-[#E7C5BD] bg-[#FFF8F6] p-4"><p class="font-bold text-[#763B30]">❌ A new law was pass.</p><p class="mt-1 font-bold text-[#176346]">✅ A new law was passed.</p><p class="mt-2 text-sm">Use the done-word “passed” after BE.</p></article>
              </div></div>
            }
            @case (8) {
              <div><p class="text-xs font-extrabold uppercase tracking-[.16em] text-[#0A6B6B]">Card 8 · Quiz</p><h2 id="lesson-card-title" tabindex="-1" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] focus:outline-none sm:text-3xl">Ten quick checks</h2><p class="mt-3 max-w-3xl leading-7">Choose the sentence that puts the right person or thing first. Answer all ten to see your score and feedback. If you are not signed in, you can continue without saving.</p>
                <div class="mt-5 space-y-4">@for (question of quizQuestions; track question.id; let i = $index) {<fieldset class="rounded-xl border border-[#E5ECE8] bg-[#FCFDFC] p-4 sm:p-5"><legend class="max-w-full px-1"><span class="block text-[11px] font-extrabold uppercase tracking-wide text-[#0A6B6B]">{{ question.group }}</span><span class="mt-1 block font-semibold leading-6 text-[#173E3D]">{{ i + 1 }}. {{ question.prompt }}</span></legend><div class="mt-3 grid gap-2">@for (option of question.options; track option) {<label class="flex min-h-12 cursor-pointer items-start gap-3 rounded-lg border border-[#D8E0DC] bg-white px-3 py-3 hover:bg-[#F5F8F6] has-[:checked]:border-[#0A6B6B] has-[:checked]:bg-[#E8F2F0] has-[:disabled]:cursor-default"><input type="radio" [name]="'main-' + question.id" [value]="option" [checked]="mainAnswers()[question.id] === option" (change)="setMainAnswer(question.id, option)" [disabled]="mainChecked()" class="mt-0.5 h-4 w-4 shrink-0 accent-[#0A6B6B]"><span class="text-sm font-semibold leading-5 text-[#173E3D]">{{ option }}</span></label>}</div>@if (mainChecked()) {<p class="mt-3 rounded-lg p-3 text-sm leading-6" role="status" [class.bg-[#E8F3EC]]="mainAnswers()[question.id] === question.answer" [class.text-[#176346]]="mainAnswers()[question.id] === question.answer" [class.bg-[#FFF4DC]]="mainAnswers()[question.id] !== question.answer" [class.text-[#805300]]="mainAnswers()[question.id] !== question.answer">{{ mainAnswers()[question.id] === question.answer ? 'Correct.' : 'Not quite.' }} {{ question.explanation }}</p>}</fieldset>}</div>
                @if (!mainChecked()) {<button type="button" (click)="submitMainQuiz()" [disabled]="!mainComplete() || mainSaveState() === 'saving'" class="mt-5 inline-flex min-h-12 items-center justify-center rounded-lg bg-[#0A6B6B] px-5 text-sm font-bold text-white hover:bg-[#084F4F] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Check my answers</button>@if (!mainComplete()) {<p class="mt-2 text-sm text-[#53615F]">Choose one answer for each question.</p>}} @else {<div class="mt-5 rounded-xl border border-[#DDE6E1] bg-[#F6FAF8] p-4 sm:p-5" aria-live="polite"><p class="text-lg font-extrabold text-[#0B3B3B]">You got {{ mainScore() }} out of 10.</p>@if (mainSaveState() === 'saving') {<p class="mt-1 text-sm">Saving the score…</p>}@if (mainSaveState() === 'saved') {<p class="mt-1 text-sm font-semibold text-[#176346]">Score saved to Unit 5 grammar progress.</p>}@if (mainSaveState() === 'skipped') {<p class="mt-1 text-sm">Score not saved. You chose to continue without saving.</p>}@if (mainSaveState() === 'error' || mainSaveState() === 'cancelled') {<p class="mt-1 text-sm text-[#805300]">The score is ready, but it was not saved.</p><button type="button" (click)="saveMainScore()" class="mt-2 min-h-10 rounded-lg border border-[#0A6B6B] px-4 text-sm font-bold text-[#075B5B] focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Try saving again</button>}<button type="button" (click)="resetMainQuiz()" class="mt-3 block min-h-10 rounded-lg px-3 text-sm font-bold text-[#0A6B6B] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Try the quiz again</button></div>}
              </div>
            }
            @case (9) {
              <div><p class="text-xs font-extrabold uppercase tracking-[.16em] text-[#A86400]">Card 9 · Optional challenge</p><h2 id="lesson-card-title" tabindex="-1" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] focus:outline-none sm:text-3xl">Try the pattern with other times</h2><p class="mt-3 max-w-3xl leading-7">These extra questions use actions that were in progress in the past, results that matter now, and future actions. The five-question bonus score is saved separately from the main quiz score.</p>
                <div class="mt-5 space-y-4">@for (question of bonusQuestions; track question.id; let i = $index) {<fieldset class="rounded-xl border border-[#E5ECE8] bg-[#FCFDFC] p-4 sm:p-5"><legend class="max-w-full px-1"><span class="block text-[11px] font-extrabold uppercase tracking-wide text-[#A86400]">{{ question.group }}</span><span class="mt-1 block font-semibold leading-6 text-[#173E3D]">{{ i + 1 }}. {{ question.prompt }}</span></legend><div class="mt-3 grid gap-2">@for (option of question.options; track option) {<label class="flex min-h-12 cursor-pointer items-start gap-3 rounded-lg border border-[#D8E0DC] bg-white px-3 py-3 hover:bg-[#F5F8F6] has-[:checked]:border-[#0A6B6B] has-[:checked]:bg-[#E8F2F0] has-[:disabled]:cursor-default"><input type="radio" [name]="'bonus-' + question.id" [value]="option" [checked]="bonusAnswers()[question.id] === option" (change)="setBonusAnswer(question.id, option)" [disabled]="bonusChecked()" class="mt-0.5 h-4 w-4 shrink-0 accent-[#0A6B6B]"><span class="text-sm font-semibold leading-5 text-[#173E3D]">{{ option }}</span></label>}</div>@if (bonusChecked()) {<p class="mt-3 rounded-lg p-3 text-sm leading-6" role="status" [class.bg-[#E8F3EC]]="bonusAnswers()[question.id] === question.answer" [class.text-[#176346]]="bonusAnswers()[question.id] === question.answer" [class.bg-[#FFF4DC]]="bonusAnswers()[question.id] !== question.answer" [class.text-[#805300]]="bonusAnswers()[question.id] !== question.answer">{{ bonusAnswers()[question.id] === question.answer ? 'Correct.' : 'Not quite.' }} {{ question.explanation }}</p>}</fieldset>}</div>
                @if (!bonusChecked()) {<button type="button" (click)="submitBonusQuiz()" [disabled]="!bonusComplete() || bonusSaveState() === 'saving'" class="mt-5 inline-flex min-h-12 items-center justify-center rounded-lg bg-[#0A6B6B] px-5 text-sm font-bold text-white hover:bg-[#084F4F] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Check bonus answers</button>@if (!bonusComplete()) {<p class="mt-2 text-sm text-[#53615F]">Choose an answer for all five questions, or finish the lesson.</p>}} @else {<div class="mt-5 rounded-xl border border-[#DDE6E1] bg-[#F6FAF8] p-4 sm:p-5" aria-live="polite"><p class="text-lg font-extrabold text-[#0B3B3B]">Bonus score: {{ bonusScore() }} out of 5.</p>@if (bonusSaveState() === 'saving') {<p class="mt-1 text-sm">Saving the separate bonus score…</p>}@if (bonusSaveState() === 'saved') {<p class="mt-1 text-sm font-semibold text-[#176346]">Bonus score saved separately to Unit 5 grammar progress.</p>}@if (bonusSaveState() === 'skipped') {<p class="mt-1 text-sm">Bonus score not saved. You chose to continue without saving.</p>}@if (bonusSaveState() === 'error' || bonusSaveState() === 'cancelled') {<p class="mt-1 text-sm text-[#805300]">The bonus score is ready, but it was not saved.</p><button type="button" (click)="saveBonusScore()" class="mt-2 min-h-10 rounded-lg border border-[#0A6B6B] px-4 text-sm font-bold text-[#075B5B] focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Try saving again</button>}<button type="button" (click)="resetBonusQuiz()" class="mt-3 block min-h-10 rounded-lg px-3 text-sm font-bold text-[#0A6B6B] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Try the bonus again</button></div>}
                <div class="mt-6 border-t border-[#E5ECE8] pt-5"><a routerLink="/2-bac/unit/5" class="inline-flex min-h-12 items-center justify-center rounded-lg bg-[#F5A623] px-5 font-extrabold text-[#273A36] hover:bg-[#F7B94B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Finish and return to Unit 5</a></div>
              </div>
            }
          }
        </section>
        <nav aria-label="Previous or next lesson card" class="my-5 flex items-center justify-between gap-3"><button type="button" (click)="goToCard(currentCard() - 1)" [disabled]="currentCard() === 1" class="inline-flex min-h-11 items-center rounded-lg border border-[#0A6B6B] bg-white px-4 text-sm font-bold text-[#075B5B] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]"><span aria-hidden="true" class="mr-2">←</span> Previous</button>@if (currentCard() < 9) {<button type="button" (click)="goToCard(currentCard() + 1)" class="inline-flex min-h-12 items-center rounded-lg bg-[#0A6B6B] px-5 text-sm font-extrabold text-white hover:bg-[#084F4F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">{{ currentCard() === 8 ? 'Go to optional challenge' : 'Next card' }} <span aria-hidden="true" class="ml-2">→</span></button>} @else {<a routerLink="/2-bac/unit/5" class="inline-flex min-h-12 items-center rounded-lg bg-[#0A6B6B] px-5 text-sm font-extrabold text-white hover:bg-[#084F4F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Finish lesson <span aria-hidden="true" class="ml-2">→</span></a>}</nav>
      </div>
      <app-login-gate-modal />
    </main>
  `,
})
export class Unit5GrammarLessonComponent {
  private readonly gate = inject(LoginGateService);
  private readonly document = inject(DOCUMENT);
  private readonly route = inject(ActivatedRoute);

  protected readonly cardTitles = ['Start simple', 'The simple choice', 'The formula', 'Why use passive?', 'Add “by”', 'Women and Power', 'Common mistakes', 'Quiz', 'Optional challenge'];
  protected readonly currentCard = signal(Number(this.route.snapshot.data['startCard']) || 1);
  protected readonly progressPercent = computed(() => Math.round((this.currentCard() / this.cardTitles.length) * 100));
  protected readonly mainAnswers = signal<Record<string, string>>({});
  protected readonly mainChecked = signal(false);
  protected readonly mainSaveState = signal<'idle' | 'saving' | 'saved' | 'skipped' | 'cancelled' | 'error'>('idle');
  protected readonly bonusAnswers = signal<Record<string, string>>({});
  protected readonly bonusChecked = signal(false);
  protected readonly bonusSaveState = signal<'idle' | 'saving' | 'saved' | 'skipped' | 'cancelled' | 'error'>('idle');

  protected readonly quizQuestions: QuizQuestion[] = [
    { id: 'identify-active', group: 'Who first, or what first?', prompt: '“Someone broke the glass.” Which sentence puts WHO did it first?', options: ['Active: Someone broke the glass.', 'Passive: The glass was broken.'], answer: 'Active: Someone broke the glass.', explanation: 'The sentence starts with the person who did it: someone.' },
    { id: 'identify-passive', group: 'Who first, or what first?', prompt: '“The exams were corrected.” Which sentence puts WHAT received the action first?', options: ['Active: The teacher corrected the exams.', 'Passive: The exams were corrected.'], answer: 'Passive: The exams were corrected.', explanation: 'The sentence starts with the exams, which received the action.' },
    { id: 'active-glass', group: 'Move from WHO first to WHAT first', prompt: 'Someone broke the glass. Put the glass first.', options: ['The glass was broken.', 'Someone was broken by the glass.', 'The glass broke someone.'], answer: 'The glass was broken.', explanation: 'Put the glass first, then was + the done-word broken.' },
    { id: 'active-exams', group: 'Move from WHO first to WHAT first', prompt: 'The teacher corrected the exams. Put the exams first.', options: ['The exams were corrected by the teacher.', 'The teacher was corrected by the exams.', 'The exams corrected the teacher.'], answer: 'The exams were corrected by the teacher.', explanation: 'The exams are plural, so use were + corrected.' },
    { id: 'active-equality-law', group: 'Move from WHO first to WHAT first · Unit 5', prompt: 'The government passed a new law for equality. Put the law first.', options: ['A new law for equality was passed.', 'The government was passed by a new law.', 'A new law passed the government.'], answer: 'A new law for equality was passed.', explanation: 'The law comes first. Was passed is the correct form.' },
    { id: 'passive-window', group: 'Move from WHAT first to WHO first', prompt: '“The window was opened by Omar.” Put Omar first.', options: ['Omar opened the window.', 'The window opened Omar.', 'Omar was opened by the window.'], answer: 'Omar opened the window.', explanation: 'Omar did the action, so put Omar first.' },
    { id: 'passive-rights', group: 'Move from WHAT first to WHO first', prompt: '“Women’s rights were protected by the law.” Put the law first.', options: ['The law protected women’s rights.', 'Women’s rights protected the law.', 'The law was protected by women’s rights.'], answer: 'The law protected women’s rights.', explanation: 'The law did the action, so it goes first.' },
    { id: 'participle-broken', group: 'Choose the correct done-word (past participle)', prompt: 'The glass was ___.', options: ['broken', 'broke', 'breaking'], answer: 'broken', explanation: 'After was, use the done-word broken. Broke is the action form.' },
    { id: 'participle-given', group: 'Choose the correct done-word (past participle)', prompt: 'Women were ___ the right to vote.', options: ['given', 'gave', 'giving'], answer: 'given', explanation: 'Given is the done-word. Gave is the action form.' },
    { id: 'by-writer', group: 'Keep or drop “by + doer”?', prompt: 'The writer matters: a Moroccan woman wrote the novel. Choose the best sentence.', options: ['The novel was written by a Moroccan woman.', 'The novel was written.'], answer: 'The novel was written by a Moroccan woman.', explanation: 'Keep “by a Moroccan woman” because the writer is important here.' },
  ];

  protected readonly bonusQuestions: QuizQuestion[] = [
    { id: 'bonus-equality', group: 'Result that matters now (present perfect)', prompt: 'They have achieved equality. Put equality first.', options: ['Equality has been achieved.', 'Equality was being achieved.', 'They have been achieved by equality.'], answer: 'Equality has been achieved.', explanation: 'Has been achieved shows a result that matters now; equality comes first.' },
    { id: 'bonus-rights', group: 'Action in progress in the past (past continuous)', prompt: 'They were discussing women’s rights. Put women’s rights first.', options: ['Women’s rights were being discussed.', 'Women’s rights have been discussed.', 'They were being discussed by women’s rights.'], answer: 'Women’s rights were being discussed.', explanation: 'Were being discussed shows the discussion was in progress in the past.' },
    { id: 'bonus-vote', group: 'Action in progress in the past (past continuous)', prompt: 'They were counting the votes. Put the votes first.', options: ['The votes were being counted.', 'The votes have been counted.', 'They were being counted by votes.'], answer: 'The votes were being counted.', explanation: 'Were being counted shows the counting was in progress.' },
    { id: 'bonus-voices', group: 'Result that matters now (present perfect)', prompt: 'People have heard women’s voices. Put women’s voices first.', options: ['Women’s voices have been heard.', 'Women’s voices were being heard.', 'People have been heard by women’s voices.'], answer: 'Women’s voices have been heard.', explanation: 'Have been heard shows a result that matters now; voices is plural, so use have.' },
    { id: 'bonus-election', group: 'Future action', prompt: 'People will elect more women. Put more women first.', options: ['More women will be elected.', 'More women have been elected.', 'People will be elected by more women.'], answer: 'More women will be elected.', explanation: 'Will be elected puts the action in the future and women first.' },
  ];

  protected mainComplete(): boolean { return this.quizQuestions.every((question) => Boolean(this.mainAnswers()[question.id])); }
  protected bonusComplete(): boolean { return this.bonusQuestions.every((question) => Boolean(this.bonusAnswers()[question.id])); }
  protected mainScore(): number { return this.quizQuestions.filter((question) => this.mainAnswers()[question.id] === question.answer).length; }
  protected bonusScore(): number { return this.bonusQuestions.filter((question) => this.bonusAnswers()[question.id] === question.answer).length; }
  protected setMainAnswer(id: string, answer: string): void { this.mainAnswers.update((answers) => ({ ...answers, [id]: answer })); }
  protected setBonusAnswer(id: string, answer: string): void { this.bonusAnswers.update((answers) => ({ ...answers, [id]: answer })); }

  protected goToCard(card: number): void {
    if (card < 1 || card > this.cardTitles.length) return;
    this.currentCard.set(card);
    this.document.defaultView?.requestAnimationFrame(() => {
      const heading = this.document.getElementById('lesson-card-title');
      const reduceMotion = this.document.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches ?? false;
      heading?.focus({ preventScroll: true });
      this.document.getElementById('lesson-card')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    });
  }

  protected submitMainQuiz(): void { if (!this.mainComplete() || this.mainChecked()) return; this.mainChecked.set(true); void this.saveMainScore(); }
  protected async saveMainScore(): Promise<void> { await this.saveScore('grammar-unit-5:passive-voice-quiz', this.mainScore(), this.mainSaveState, 10); }
  protected submitBonusQuiz(): void { if (!this.bonusComplete() || this.bonusChecked()) return; this.bonusChecked.set(true); void this.saveBonusScore(); }
  protected async saveBonusScore(): Promise<void> { await this.saveScore('grammar-unit-5:passive-voice-bonus', this.bonusScore(), this.bonusSaveState, 5); }
  protected resetMainQuiz(): void { this.mainAnswers.set({}); this.mainChecked.set(false); this.mainSaveState.set('idle'); }
  protected resetBonusQuiz(): void { this.bonusAnswers.set({}); this.bonusChecked.set(false); this.bonusSaveState.set('idle'); }

  private async saveScore(activityId: string, score: number, state: typeof this.mainSaveState, maxScore: number): Promise<void> {
    state.set('saving');
    try {
      const choice: SaveChoice = await this.gate.requestSave({ unitNumber: 5, skill: 'GRAMMAR', score, maxScore, activityId }, { allowSkip: true });
      state.set(choice === 'saved' ? 'saved' : choice === 'skipped' ? 'skipped' : 'cancelled');
    } catch { state.set('error'); }
  }
}
