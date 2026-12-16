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
    .cave-line { stroke: #0B3B3B; stroke-linecap: round; stroke-linejoin: round; }
    .cave-faded { opacity: .34; }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { scroll-behavior: auto !important; animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
    }
  `],
  template: `
    <main class="min-h-screen bg-[#F7F5F0] px-4 py-6 text-[#344C4B] sm:px-6 sm:py-10 lg:px-10">
      <div class="mx-auto max-w-4xl">
        <a routerLink="/2-bac/unit/5" class="inline-flex min-h-11 items-center rounded-md text-sm font-semibold text-[#0A6B6B] hover:text-[#084F4F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]"><span aria-hidden="true" class="mr-2 text-lg">←</span> Back to Unit 5</a>

        <header class="mt-5 rounded-2xl bg-[#0B3B3B] p-5 text-white shadow-sm sm:p-8">
          <p class="text-xs font-bold uppercase tracking-[.18em] text-[#F5C56D]">2BAC English · Unit 5 · Grammar</p>
          <h1 class="font-display mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Point at what got hit</h1>
          <p class="mt-2 max-w-2xl text-sm leading-6 text-white/90 sm:text-base">Put the hit thing in front when that is the part of the story to show first. This is the passive voice. First understand the camera; then build the sentence.</p>
          <div class="mt-5 flex flex-wrap items-center gap-3">
            <span class="rounded-full bg-white/15 px-3 py-2 text-sm font-semibold">8 cards · about 10 minutes</span>
            <a href="#lesson-card" class="inline-flex min-h-11 items-center rounded-lg bg-[#F5A623] px-5 text-sm font-extrabold text-[#273A36] hover:bg-[#F7B94B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Start the lesson <span class="ml-2" aria-hidden="true">↓</span></a>
          </div>
        </header>

        <section aria-label="Lesson progress" class="mt-5 rounded-2xl border border-[#DDE6E1] bg-white p-4 sm:p-5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <p class="text-sm font-bold text-[#0B3B3B]">Card {{ currentCard() }} of 8 <span class="font-medium text-[#53615F]">· {{ cardTitles[currentCard() - 1] }}</span></p>
            <p class="text-xs font-semibold text-[#53615F]">{{ progressPercent() }}% through the lesson</p>
          </div>
          <div class="mt-3 h-3 overflow-hidden rounded-full bg-[#E5ECE8]" role="progressbar" [attr.aria-valuenow]="currentCard()" aria-valuemin="1" aria-valuemax="8" [attr.aria-valuetext]="'Card ' + currentCard() + ' of 8: ' + cardTitles[currentCard() - 1]">
            <div class="h-full rounded-full bg-[#0A6B6B] transition-[width] duration-300" [style.width.%]="progressPercent()"></div>
          </div>
          <nav aria-label="Lesson cards" class="mt-3 -mx-1 overflow-x-auto px-1 pb-1">
            <ol class="flex min-w-max gap-2">
              @for (title of cardTitles; track title; let i = $index) {
                <li><button type="button" (click)="goToCard(i + 1)" [attr.aria-current]="currentCard() === i + 1 ? 'step' : null" [attr.aria-label]="'Go to card ' + (i + 1) + ': ' + title" class="inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 text-xs font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]" [class.border-[#0A6B6B]]="currentCard() === i + 1" [class.bg-[#E8F2F0]]="currentCard() === i + 1" [class.text-[#075B5B]]="currentCard() === i + 1" [class.border-[#E5E7E5]]="currentCard() !== i + 1" [class.bg-white]="currentCard() !== i + 1" [class.text-[#53615F]]="currentCard() !== i + 1"><span class="grid h-5 w-5 place-items-center rounded-full bg-[#F1F5F3] text-[11px]">{{ i + 1 }}</span>{{ title }}</button></li>
              }
            </ol>
          </nav>
          <p class="sr-only" role="status" aria-live="polite">Showing card {{ currentCard() }} of 8: {{ cardTitles[currentCard() - 1] }}.</p>
        </section>

        <section id="lesson-card" aria-labelledby="lesson-card-title" class="scroll-mt-4 mt-5 rounded-2xl border border-[#DDE6E1] bg-white p-5 shadow-sm sm:p-8">
          @switch (currentCard()) {
            @case (1) {
              <div>
                <p class="text-xs font-extrabold uppercase tracking-[.16em] text-[#0A6B6B]">Card 1 · The cave story</p>
                <h2 id="lesson-card-title" tabindex="-1" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] focus:outline-none sm:text-3xl">Same hit. Different camera.</h2>
                <p class="mt-3 max-w-3xl leading-7">A mammoth is on the ground. Grog has his club. The event stays the same; the sentence camera moves.</p>

                <div class="mt-5 grid gap-4 md:grid-cols-2">
                  <article class="overflow-hidden rounded-2xl border border-[#DDE6E1] bg-[#FAFCFB]">
                    <div class="flex items-center justify-between gap-3 border-b border-[#E5ECE8] px-4 py-3"><h3 class="font-display text-lg font-extrabold text-[#0B3B3B]">Picture A · Grog in front</h3><span aria-hidden="true" class="text-2xl">📷</span></div>
                    <svg viewBox="0 0 320 170" role="img" aria-labelledby="grog-scene-title grog-scene-desc" class="block h-40 w-full bg-[#F4F0E5] p-2 sm:h-44">
                      <title id="grog-scene-title">Grog hits the mammoth</title><desc id="grog-scene-desc">Grog stands large with a raised club. A mammoth lies on the ground beside him.</desc>
                      <path d="M14 145H306" class="cave-line" fill="none" stroke-width="4" />
                      <circle cx="72" cy="48" r="17" fill="#E8B980" stroke="#0B3B3B" stroke-width="3" />
                      <path d="M56 43q16-20 32 0M72 65v39m0-24L48 91m24-11 23-20m-23 43-17 31m17-31 18 31" class="cave-line" fill="none" stroke-width="7" />
                      <path d="M94 60 119 31" class="cave-line" fill="none" stroke-width="6" /><path d="m115 29 20-11" class="cave-line" fill="none" stroke-width="10" />
                      <ellipse cx="225" cy="111" rx="52" ry="25" fill="#A9A18D" stroke="#0B3B3B" stroke-width="3" />
                      <circle cx="270" cy="94" r="18" fill="#BEB6A1" stroke="#0B3B3B" stroke-width="3" />
                      <path d="M282 103q20 17 4 34m-35-4v13m-36-13v13m-20-31q-18 3-23 20m101-49q16-7 20 5" class="cave-line" fill="none" stroke-width="5" />
                      <path d="M289 106q20-2 16 11q-5 8-14 0" fill="none" stroke="#0B3B3B" stroke-width="3" />
                    </svg>
                    <p class="px-4 py-3 text-center font-mono text-sm font-extrabold tracking-wide text-[#0B3B3B] sm:text-base">GROG HIT MAMMOTH.</p>
                  </article>

                  <article class="overflow-hidden rounded-2xl border border-[#DDE6E1] bg-[#FAFCFB]">
                    <div class="flex items-center justify-between gap-3 border-b border-[#E5ECE8] px-4 py-3"><h3 class="font-display text-lg font-extrabold text-[#0B3B3B]">Picture B · Mammoth in front</h3><span aria-hidden="true" class="text-2xl">📷</span></div>
                    <svg viewBox="0 0 320 170" role="img" aria-labelledby="mammoth-scene-title mammoth-scene-desc" class="block h-40 w-full bg-[#F4F0E5] p-2 sm:h-44">
                      <title id="mammoth-scene-title">The mammoth is hit</title><desc id="mammoth-scene-desc">The mammoth fills the foreground on the ground. Grog is small and faded in the background.</desc>
                      <path d="M14 145H306" class="cave-line" fill="none" stroke-width="4" />
                      <g class="cave-faded"><circle cx="273" cy="36" r="11" fill="#E8B980" stroke="#0B3B3B" stroke-width="3" /><path d="M263 34q10-13 20 0m-10 14v24m0-13-13 13m13-13 12 11m-12 2-11 17m11-17 11 17m-10-41 13-15" class="cave-line" fill="none" stroke-width="4" /><path d="m285 27 12-6" class="cave-line" fill="none" stroke-width="6" /></g>
                      <ellipse cx="147" cy="103" rx="76" ry="37" fill="#A9A18D" stroke="#0B3B3B" stroke-width="3" />
                      <circle cx="224" cy="85" r="26" fill="#BEB6A1" stroke="#0B3B3B" stroke-width="3" />
                      <path d="M242 98q28 26 8 45m-61-5v12m-46-12v12m-51-41q-25 4-31 29m161-72q21-8 27 7" class="cave-line" fill="none" stroke-width="7" />
                      <path d="M237 101q24-1 19 14q-6 9-18 0" fill="none" stroke="#0B3B3B" stroke-width="4" />
                      <path d="M95 112q-13 6-20 2m63-54q12-7 26-1" fill="none" stroke="#0B3B3B" stroke-width="3" />
                    </svg>
                    <p class="px-4 py-3 text-center font-mono text-sm font-extrabold tracking-wide text-[#0B3B3B] sm:text-base">MAMMOTH WAS HIT.</p>
                  </article>
                </div>
                <p class="mt-5 rounded-xl border-l-4 border-[#F5A623] bg-[#FFF4DC] p-4 leading-7 text-[#3F3B32]">Which one is the story about? In Picture A, we watch <strong>GROG</strong>. In Picture B, we watch <strong>MAMMOTH</strong>. Same event. Different camera.</p>
              </div>
            }
            @case (2) {
              <div>
                <p class="text-xs font-extrabold uppercase tracking-[.16em] text-[#0A6B6B]">Card 2 · Two questions</p>
                <h2 id="lesson-card-title" tabindex="-1" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] focus:outline-none sm:text-3xl">Point first. Choose the sentence after.</h2>
                <p class="mt-3 max-w-3xl leading-7">Cave people do not care about grammar books. They care about what they point at. Point at the doer for one camera; point at the hit thing for the other.</p>
                <div class="mt-5 grid gap-4 sm:grid-cols-2">
                  <button type="button" (click)="selectedLens.set('doer')" [attr.aria-pressed]="selectedLens() === 'doer'" class="min-h-40 rounded-2xl border-2 p-5 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]" [class.border-[#0A6B6B]]="selectedLens() === 'doer'" [class.bg-[#E8F2F0]]="selectedLens() === 'doer'" [class.border-[#DDE6E1]]="selectedLens() !== 'doer'" [class.bg-[#FAFCFB]]="selectedLens() !== 'doer'"><span class="text-xs font-extrabold uppercase tracking-wide text-[#0A6B6B]">Camera A · doer first (active)</span><span class="mt-3 block text-xl font-black text-[#0B3B3B]">WHO DID IT?</span><span class="mt-2 block leading-6">Grog hit mammoth.</span></button>
                  <button type="button" (click)="selectedLens.set('receiver')" [attr.aria-pressed]="selectedLens() === 'receiver'" class="min-h-40 rounded-2xl border-2 p-5 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]" [class.border-[#0A6B6B]]="selectedLens() === 'receiver'" [class.bg-[#E8F2F0]]="selectedLens() === 'receiver'" [class.border-[#DDE6E1]]="selectedLens() !== 'receiver'" [class.bg-[#FAFCFB]]="selectedLens() !== 'receiver'"><span class="text-xs font-extrabold uppercase tracking-wide text-[#0A6B6B]">Camera B · hit thing first (passive)</span><span class="mt-3 block text-xl font-black text-[#0B3B3B]">WHAT GOT HIT?</span><span class="mt-2 block leading-6">Mammoth was hit.</span></button>
                </div>
                @if (selectedLens()) {
                  <p class="mt-4 rounded-xl bg-[#F1F8F6] p-4 leading-7" role="status" aria-live="polite">{{ selectedLens() === 'doer' ? 'You point at the one swinging the club: Grog goes first.' : 'You point at the one on the ground: mammoth goes first.' }} Same club. Same mammoth. You choose what gets the camera.</p>
                }
              </div>
            }
            @case (3) {
              <div>
                <p class="text-xs font-extrabold uppercase tracking-[.16em] text-[#0A6B6B]">Card 3 · The magic recipe</p>
                <h2 id="lesson-card-title" tabindex="-1" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] focus:outline-none sm:text-3xl">BE + done-word (past participle)</h2>
                <p class="mt-3 max-w-3xl leading-7">Build the sentence like a campfire meal: put the time word first, then the done-word. The thing that got hit stays in front.</p>
                <div class="mt-5 grid gap-4 sm:grid-cols-2">
                  <div class="rounded-2xl border border-[#B9DAD1] bg-[#E8F2F0] p-5"><p class="text-xs font-extrabold uppercase tracking-wide text-[#075B5B]">Part 1 · BE = time word</p><p class="mt-2 text-xl font-black text-[#0B3B3B]">am · is · are · was · were · will be</p><p class="mt-2 text-sm leading-6">BE moves the scene to now, before, or later.</p></div>
                  <div class="rounded-2xl border border-[#F1D59E] bg-[#FFF4DC] p-5"><p class="text-xs font-extrabold uppercase tracking-wide text-[#805300]">Part 2 · Done-word</p><p class="mt-2 text-xl font-black text-[#3F3B32]">hit · broken · eaten · stolen</p><p class="mt-2 text-sm leading-6">The done-word says what happened to the thing.</p></div>
                </div>
                <div class="mt-5 overflow-x-auto rounded-2xl border border-[#DDE6E1]">
                  <table class="w-full min-w-[34rem] border-collapse text-left text-sm">
                    <caption class="sr-only">The BE time word changes; eaten stays the same done-word.</caption>
                    <thead class="bg-[#F1F8F6] text-xs font-extrabold uppercase tracking-wide text-[#075B5B]"><tr><th scope="col" class="p-3 sm:p-4">Time</th><th scope="col" class="p-3 sm:p-4">BE · time word</th><th scope="col" class="p-3 sm:p-4">Done-word</th><th scope="col" class="p-3 sm:p-4">Whole sentence</th></tr></thead>
                    <tbody class="divide-y divide-[#E5ECE8] bg-white"><tr><th scope="row" class="p-3 font-bold sm:p-4">Now</th><td class="p-3 sm:p-4">is</td><td class="p-3 font-bold text-[#805300] sm:p-4">eaten</td><td class="p-3 font-extrabold text-[#0B3B3B] sm:p-4">Mammoth IS EATEN.</td></tr><tr><th scope="row" class="p-3 font-bold sm:p-4">Yesterday</th><td class="p-3 sm:p-4">was</td><td class="p-3 font-bold text-[#805300] sm:p-4">eaten</td><td class="p-3 font-extrabold text-[#0B3B3B] sm:p-4">Mammoth WAS EATEN.</td></tr><tr><th scope="row" class="p-3 font-bold sm:p-4">Tomorrow</th><td class="p-3 sm:p-4">will be</td><td class="p-3 font-bold text-[#805300] sm:p-4">eaten</td><td class="p-3 font-extrabold text-[#0B3B3B] sm:p-4">Mammoth WILL BE EATEN.</td></tr></tbody>
                  </table>
                </div>
                <p class="mt-4 rounded-xl bg-[#0B3B3B] p-4 text-center text-lg font-extrabold text-white">Cave rule: BE carries the time. The done-word stays the same.</p>
              </div>
            }
            @case (4) {
              <div>
                <p class="text-xs font-extrabold uppercase tracking-[.16em] text-[#0A6B6B]">Card 4 · Why cave people use it</p>
                <h2 id="lesson-card-title" tabindex="-1" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] focus:outline-none sm:text-3xl">Point at what matters.</h2>
                <p class="mt-3 leading-7">Cave people had no grammar books. They pointed at the important thing and told what happened to it.</p>
                <div class="mt-5 grid gap-3 sm:grid-cols-3">
                  <article class="rounded-2xl border border-[#DDE6E1] bg-[#FAFCFB] p-5"><span aria-hidden="true" class="text-3xl">👻</span><h3 class="font-display mt-3 text-lg font-extrabold text-[#0B3B3B]">Nobody saw the doer</h3><p class="mt-2 text-sm leading-6">“Mammoth was stolen.” Who took it? Nobody knows. Maybe a ghost.</p></article>
                  <article class="rounded-2xl border border-[#DDE6E1] bg-[#FAFCFB] p-5"><span aria-hidden="true" class="text-3xl">🔥</span><h3 class="font-display mt-3 text-lg font-extrabold text-[#0B3B3B]">The doer is obvious</h3><p class="mt-2 text-sm leading-6">“Fire was made.” Who made it? Us. Obviously.</p></article>
                  <article class="rounded-2xl border border-[#DDE6E1] bg-[#FAFCFB] p-5"><span aria-hidden="true" class="text-3xl">🪨</span><h3 class="font-display mt-3 text-lg font-extrabold text-[#0B3B3B]">The hit thing matters more</h3><p class="mt-2 text-sm leading-6">“The cave was painted.” We care about the cave, not the painter.</p></article>
                </div>
              </div>
            }
            @case (5) {
              <div>
                <p class="text-xs font-extrabold uppercase tracking-[.16em] text-[#0A6B6B]">Card 5 · The BY tag</p>
                <h2 id="lesson-card-title" tabindex="-1" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] focus:outline-none sm:text-3xl">Name the doer only when it matters.</h2>
                <p class="mt-3 max-w-3xl leading-7">The word <strong>by</strong> is a little tag that tells who swung the club. Keep the tag when the doer is important or surprising. Drop it when the doer is boring, obvious, or unknown.</p>
                <div class="mt-5 grid gap-4 sm:grid-cols-2">
                  <article class="rounded-2xl border border-[#F1D59E] bg-[#FFF4DC] p-5"><p class="text-xs font-extrabold uppercase tracking-wide text-[#805300]">Grog matters · keep BY</p><p class="mt-3 text-lg font-extrabold text-[#273A36]">Mammoth was killed <span class="rounded bg-[#F5A623] px-1.5">BY GROG.</span></p><p class="mt-2 text-sm leading-6">Grog is the hero. Say his name.</p></article>
                  <article class="rounded-2xl border border-[#DDE6E1] bg-[#FAFCFB] p-5"><p class="text-xs font-extrabold uppercase tracking-wide text-[#075B5B]">Doer does not matter · drop BY</p><p class="mt-3 text-lg font-extrabold text-[#0B3B3B]">Mammoth was killed.</p><p class="mt-2 text-sm leading-6">Who did it? Not important here. Let the mammoth keep the camera.</p></article>
                </div>
                <p class="mt-4 rounded-xl bg-[#F1F8F6] p-4 font-bold text-[#0B3B3B]">Cave rule: Only say BY GROG if Grog matters.</p>
              </div>
            }
            @case (6) {
              <div>
                <p class="text-xs font-extrabold uppercase tracking-[.16em] text-[#A86400]">Card 6 · Cave warnings</p>
                <h2 id="lesson-card-title" tabindex="-1" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] focus:outline-none sm:text-3xl">Three ways to trip over the club.</h2>
                <div class="mt-5 space-y-3">
                  <article class="rounded-xl border border-[#E7C5BD] bg-[#FFF8F6] p-4 sm:p-5"><p class="font-bold text-[#763B30]">❌ Mammoth was ate.</p><p class="mt-1 font-bold text-[#176346]">✅ Mammoth was eaten.</p><p class="mt-2 text-sm leading-6">After BE, use the done-word (past participle): <strong>eaten</strong>. “Ate” is the action word for “Grog ate.”</p></article>
                  <article class="rounded-xl border border-[#E7C5BD] bg-[#FFF8F6] p-4 sm:p-5"><p class="font-bold text-[#763B30]">❌ Mammoth was hit by Grog was.</p><p class="mt-1 font-bold text-[#176346]">✅ Mammoth was hit by Grog.</p><p class="mt-2 text-sm leading-6">Build BE once. Do not drag a second “was” behind the doer.</p></article>
                  <article class="rounded-xl border border-[#E7C5BD] bg-[#FFF8F6] p-4 sm:p-5"><p class="font-bold text-[#763B30]">❌ Mammoth was hit. <span class="font-normal">(when you mean Grog did it)</span></p><p class="mt-1 font-bold text-[#176346]">✅ Grog hit mammoth.</p><p class="mt-2 text-sm leading-6">Do not hide Grog in the background just to sound fancy. Put the doer in front when the doer is your story.</p></article>
                </div>
              </div>
            }
            @case (7) {
              <div>
                <p class="text-xs font-extrabold uppercase tracking-[.16em] text-[#0A6B6B]">Card 7 · Practice quiz</p>
                <h2 id="lesson-card-title" tabindex="-1" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] focus:outline-none sm:text-3xl">Ten cave checks.</h2>
                <p class="mt-3 max-w-3xl leading-7">Point the camera, move the doer, and pick the right done-word (past participle). Answer all ten, then check your work. You may skip saving if you are not signed in.</p>
                <div class="mt-5 space-y-4">
                  @for (question of quizQuestions; track question.id; let i = $index) {
                    <fieldset class="rounded-xl border border-[#E5ECE8] bg-[#FCFDFC] p-4 sm:p-5">
                      <legend class="max-w-full px-1"><span class="block text-[11px] font-extrabold uppercase tracking-wide text-[#0A6B6B]">{{ question.group }}</span><span class="mt-1 block font-semibold leading-6 text-[#173E3D]">{{ i + 1 }}. {{ question.prompt }}</span></legend>
                      <div class="mt-3 grid gap-2">
                        @for (option of question.options; track option) {
                          <label class="flex min-h-12 cursor-pointer items-start gap-3 rounded-lg border border-[#D8E0DC] bg-white px-3 py-3 hover:bg-[#F5F8F6] has-[:checked]:border-[#0A6B6B] has-[:checked]:bg-[#E8F2F0] has-[:disabled]:cursor-default">
                            <input type="radio" [name]="'main-' + question.id" [value]="option" [checked]="mainAnswers()[question.id] === option" (change)="setMainAnswer(question.id, option)" [disabled]="mainChecked()" class="mt-0.5 h-4 w-4 shrink-0 accent-[#0A6B6B]">
                            <span class="text-sm font-semibold leading-5 text-[#173E3D]">{{ option }}</span>
                          </label>
                        }
                      </div>
                      @if (mainChecked()) {
                        <p class="mt-3 rounded-lg p-3 text-sm leading-6" role="status" [class.bg-[#E8F3EC]]="mainAnswers()[question.id] === question.answer" [class.text-[#176346]]="mainAnswers()[question.id] === question.answer" [class.bg-[#FFF4DC]]="mainAnswers()[question.id] !== question.answer" [class.text-[#805300]]="mainAnswers()[question.id] !== question.answer">{{ mainAnswers()[question.id] === question.answer ? 'Correct.' : 'Not quite.' }} {{ question.explanation }}</p>
                      }
                    </fieldset>
                  }
                </div>
                @if (!mainChecked()) {
                  <button type="button" (click)="submitMainQuiz()" [disabled]="!mainComplete() || mainSaveState() === 'saving'" class="mt-5 inline-flex min-h-12 items-center justify-center rounded-lg bg-[#0A6B6B] px-5 text-sm font-bold text-white hover:bg-[#084F4F] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Check my answers</button>
                  @if (!mainComplete()) { <p class="mt-2 text-sm text-[#53615F]">Choose one answer for each of the ten checks.</p> }
                } @else {
                  <div class="mt-5 rounded-xl border border-[#DDE6E1] bg-[#F6FAF8] p-4 sm:p-5" aria-live="polite">
                    <p class="text-lg font-extrabold text-[#0B3B3B]">You got {{ mainScore() }} out of 10.</p>
                    @if (mainSaveState() === 'saving') { <p class="mt-1 text-sm">Saving the score…</p> }
                    @if (mainSaveState() === 'saved') { <p class="mt-1 text-sm font-semibold text-[#176346]">Score saved to Unit 5 grammar progress.</p> }
                    @if (mainSaveState() === 'skipped') { <p class="mt-1 text-sm">Score not saved. You chose to continue without saving.</p> }
                    @if (mainSaveState() === 'error' || mainSaveState() === 'cancelled') { <p class="mt-1 text-sm text-[#805300]">The score is ready, but it was not saved.</p><button type="button" (click)="saveMainScore()" class="mt-2 min-h-10 rounded-lg border border-[#0A6B6B] px-4 text-sm font-bold text-[#075B5B] focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Try saving again</button> }
                    <button type="button" (click)="resetMainQuiz()" class="mt-3 block min-h-10 rounded-lg px-3 text-sm font-bold text-[#0A6B6B] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Try the ten checks again</button>
                  </div>
                }
              </div>
            }
            @case (8) {
              <div>
                <p class="text-xs font-extrabold uppercase tracking-[.16em] text-[#A86400]">Card 8 · Optional cave challenge</p>
                <h2 id="lesson-card-title" tabindex="-1" class="font-display mt-2 text-2xl font-extrabold text-[#0B3B3B] focus:outline-none sm:text-3xl">Keep the camera. Add more time.</h2>
                <p class="mt-3 max-w-3xl leading-7">Now the action is still moving in the past (past continuous), or it is finished and leaves a mark now (present perfect). Keep the thing that got hit in front (passive). This five-question bonus saves as a separate score from the ten-question quiz.</p>
                <div class="mt-5 space-y-4">
                  @for (question of bonusQuestions; track question.id; let i = $index) {
                    <fieldset class="rounded-xl border border-[#E5ECE8] bg-[#FCFDFC] p-4 sm:p-5">
                      <legend class="max-w-full px-1"><span class="block text-[11px] font-extrabold uppercase tracking-wide text-[#A86400]">{{ question.group }}</span><span class="mt-1 block font-semibold leading-6 text-[#173E3D]">{{ i + 1 }}. {{ question.prompt }}</span></legend>
                      <div class="mt-3 grid gap-2">
                        @for (option of question.options; track option) {
                          <label class="flex min-h-12 cursor-pointer items-start gap-3 rounded-lg border border-[#D8E0DC] bg-white px-3 py-3 hover:bg-[#F5F8F6] has-[:checked]:border-[#0A6B6B] has-[:checked]:bg-[#E8F2F0] has-[:disabled]:cursor-default">
                            <input type="radio" [name]="'bonus-' + question.id" [value]="option" [checked]="bonusAnswers()[question.id] === option" (change)="setBonusAnswer(question.id, option)" [disabled]="bonusChecked()" class="mt-0.5 h-4 w-4 shrink-0 accent-[#0A6B6B]">
                            <span class="text-sm font-semibold leading-5 text-[#173E3D]">{{ option }}</span>
                          </label>
                        }
                      </div>
                      @if (bonusChecked()) {
                        <p class="mt-3 rounded-lg p-3 text-sm leading-6" role="status" [class.bg-[#E8F3EC]]="bonusAnswers()[question.id] === question.answer" [class.text-[#176346]]="bonusAnswers()[question.id] === question.answer" [class.bg-[#FFF4DC]]="bonusAnswers()[question.id] !== question.answer" [class.text-[#805300]]="bonusAnswers()[question.id] !== question.answer">{{ bonusAnswers()[question.id] === question.answer ? 'Correct.' : 'Not quite.' }} {{ question.explanation }}</p>
                      }
                    </fieldset>
                  }
                </div>
                @if (!bonusChecked()) {
                  <button type="button" (click)="submitBonusQuiz()" [disabled]="!bonusComplete()" class="mt-5 inline-flex min-h-12 items-center justify-center rounded-lg bg-[#0A6B6B] px-5 text-sm font-bold text-white hover:bg-[#084F4F] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Check bonus</button>
                  @if (!bonusComplete()) { <p class="mt-2 text-sm text-[#53615F]">Choose an answer for all five bonus questions, or finish the lesson below.</p> }
                } @else {
                  <div class="mt-5 rounded-xl border border-[#DDE6E1] bg-[#F6FAF8] p-4 sm:p-5" aria-live="polite">
                    <p class="text-lg font-extrabold text-[#0B3B3B]">Bonus score: {{ bonusScore() }} out of 5.</p>
                    @if (bonusSaveState() === 'saving') { <p class="mt-1 text-sm">Saving the separate bonus score…</p> }
                    @if (bonusSaveState() === 'saved') { <p class="mt-1 text-sm font-semibold text-[#176346]">Bonus score saved separately to Unit 5 grammar progress.</p> }
                    @if (bonusSaveState() === 'skipped') { <p class="mt-1 text-sm">Bonus score not saved. You chose to continue without saving.</p> }
                    @if (bonusSaveState() === 'error' || bonusSaveState() === 'cancelled') { <p class="mt-1 text-sm text-[#805300]">The bonus score is ready, but it was not saved.</p><button type="button" (click)="saveBonusScore()" class="mt-2 min-h-10 rounded-lg border border-[#0A6B6B] px-4 text-sm font-bold text-[#075B5B] focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Try saving again</button> }
                    <button type="button" (click)="resetBonusQuiz()" class="mt-3 block min-h-10 rounded-lg px-3 text-sm font-bold text-[#0A6B6B] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-[#0A6B6B]">Try the bonus again</button>
                  </div>
                }
                <div class="mt-6 border-t border-[#E5ECE8] pt-5"><p class="font-bold text-[#0B3B3B]">Cave work done?</p><p class="mt-1 text-sm leading-6">Your main quiz score is saved separately. This extra challenge is optional.</p><a routerLink="/2-bac/unit/5" class="mt-3 inline-flex min-h-12 items-center justify-center rounded-lg bg-[#F5A623] px-5 font-extrabold text-[#273A36] hover:bg-[#F7B94B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Finish and return to Unit 5</a></div>
              </div>
            }
          }
        </section>

        <nav aria-label="Previous or next lesson card" class="my-5 flex items-center justify-between gap-3">
          <button type="button" (click)="goToCard(currentCard() - 1)" [disabled]="currentCard() === 1" class="inline-flex min-h-11 items-center rounded-lg border border-[#0A6B6B] bg-white px-4 text-sm font-bold text-[#075B5B] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]"><span aria-hidden="true" class="mr-2">←</span> Previous</button>
          @if (currentCard() < 8) {
            <button type="button" (click)="goToCard(currentCard() + 1)" class="inline-flex min-h-12 items-center rounded-lg bg-[#0A6B6B] px-5 text-sm font-extrabold text-white hover:bg-[#084F4F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">{{ currentCard() === 7 ? 'Go to optional bonus' : 'Next card' }} <span aria-hidden="true" class="ml-2">→</span></button>
          } @else {
            <a routerLink="/2-bac/unit/5" class="inline-flex min-h-12 items-center rounded-lg bg-[#0A6B6B] px-5 text-sm font-extrabold text-white hover:bg-[#084F4F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Finish lesson <span aria-hidden="true" class="ml-2">→</span></a>
          }
        </nav>
      </div>
      <app-login-gate-modal />
    </main>
  `,
})
export class Unit5GrammarLessonComponent {
  private readonly gate = inject(LoginGateService);
  private readonly document = inject(DOCUMENT);
  private readonly route = inject(ActivatedRoute);

  protected readonly cardTitles = ['Cave story', 'Two questions', 'Magic recipe', 'Why use it?', 'The BY tag', 'Cave warnings', 'Practice quiz', 'Bonus challenge'];
  protected readonly currentCard = signal(Number(this.route.snapshot.data['startCard']) || 1);
  protected readonly progressPercent = computed(() => Math.round((this.currentCard() / this.cardTitles.length) * 100));
  protected readonly selectedLens = signal<'doer' | 'receiver' | null>(null);
  protected readonly mainAnswers = signal<Record<string, string>>({});
  protected readonly mainChecked = signal(false);
  protected readonly mainSaveState = signal<'idle' | 'saving' | 'saved' | 'skipped' | 'cancelled' | 'error'>('idle');
  protected readonly bonusAnswers = signal<Record<string, string>>({});
  protected readonly bonusChecked = signal(false);
  protected readonly bonusSaveState = signal<'idle' | 'saving' | 'saved' | 'skipped' | 'cancelled' | 'error'>('idle');

  protected readonly quizQuestions: QuizQuestion[] = [
    { id: 'identify-doer', group: 'Camera check · doer or hit thing?', prompt: '“Grog hit the mammoth.” Who gets the camera?', options: ['The doer: active (Grog is in front)', 'The hit thing: passive (mammoth is in front)'], answer: 'The doer: active (Grog is in front)', explanation: 'Grog is the doer, and Grog goes first.' },
    { id: 'identify-hit-thing', group: 'Camera check · doer or hit thing?', prompt: '“The mammoth was hit.” Who gets the camera?', options: ['The doer: active (Grog is in front)', 'The hit thing: passive (mammoth is in front)'], answer: 'The hit thing: passive (mammoth is in front)', explanation: 'Mammoth goes first. The one swinging the club can stay out of view.' },
    { id: 'active-to-passive-fire', group: 'Move camera · doer first to hit thing first', prompt: 'Grog made the fire. Put the fire in front.', options: ['The fire was made by Grog.', 'Grog was made by the fire.', 'The fire made Grog.'], answer: 'The fire was made by Grog.', explanation: 'The fire moves to the front; was + made builds the sentence; by Grog names the doer.' },
    { id: 'active-to-passive-fish', group: 'Move camera · doer first to hit thing first', prompt: 'The hunters caught the fish. Put the fish in front.', options: ['The fish was caught by the hunters.', 'The hunters were caught by the fish.', 'The fish caught the hunters.'], answer: 'The fish was caught by the hunters.', explanation: 'The fish gets the camera. Was carries yesterday; caught is the done-word.' },
    { id: 'active-to-passive-berries', group: 'Move camera · doer first to hit thing first', prompt: 'The mammoth ate the berries. Put the berries in front.', options: ['The berries were eaten by the mammoth.', 'The mammoth was eaten by the berries.', 'The berries ate the mammoth.'], answer: 'The berries were eaten by the mammoth.', explanation: 'Berries are more than one, so use were. Eaten is the done-word.' },
    { id: 'passive-to-active-wall', group: 'Move camera · hit thing first to doer first', prompt: '“The wall was painted by Nia.” Put Nia in front.', options: ['Nia painted the wall.', 'The wall painted Nia.', 'Nia was painted by the wall.'], answer: 'Nia painted the wall.', explanation: 'Nia is the doer. Put Nia first and use painted.' },
    { id: 'passive-to-active-meat', group: 'Move camera · hit thing first to doer first', prompt: '“The meat was cooked by Grog.” Put Grog in front.', options: ['Grog cooked the meat.', 'The meat cooked Grog.', 'Grog was cooked by the meat.'], answer: 'Grog cooked the meat.', explanation: 'Grog is the doer. Put Grog first; the meat receives the action.' },
    { id: 'done-word-eaten', group: 'Choose the right done-word (past participle)', prompt: 'The meat was ___.', options: ['eaten', 'ate', 'eating'], answer: 'eaten', explanation: 'Was needs the done-word: eaten.' },
    { id: 'done-word-broken', group: 'Choose the right done-word (past participle)', prompt: 'The club was ___ by Grog.', options: ['broken', 'broke', 'breaking'], answer: 'broken', explanation: 'Was needs the done-word: broken.' },
    { id: 'by-or-drop', group: 'Keep or drop the BY tag?', prompt: 'The cave is the important news. We know an elder painted it, but the name does not matter. Choose the better sentence.', options: ['The cave was painted.', 'The cave was painted by the elder.'], answer: 'The cave was painted.', explanation: 'Drop the BY tag when the doer does not matter. Keep the cave in front.' },
  ];

  protected readonly bonusQuestions: QuizQuestion[] = [
    { id: 'past-continuous-cave', group: 'Action still moving in the past (past continuous)', prompt: 'They were building the cave. Put the cave in front.', options: ['The cave was being built.', 'The cave has been built.', 'The cave was built by they.'], answer: 'The cave was being built.', explanation: 'Was being keeps the building in motion in the past; built is the done-word.' },
    { id: 'present-perfect-mammoth', group: 'Done now, mark remains (present perfect)', prompt: 'They have eaten the mammoth. Put the mammoth in front.', options: ['The mammoth has been eaten.', 'The mammoth was being eaten.', 'The mammoth have eaten.'], answer: 'The mammoth has been eaten.', explanation: 'Has been shows the eating is done and matters now; eaten is the done-word.' },
    { id: 'past-continuous-paint', group: 'Action still moving in the past (past continuous)', prompt: 'The tribe was painting the cave. Put the cave in front.', options: ['The cave was being painted by the tribe.', 'The cave has been painted by the tribe.', 'The tribe was being painted by the cave.'], answer: 'The cave was being painted by the tribe.', explanation: 'Was being keeps the painting moving in the past; the cave stays in front.' },
    { id: 'present-perfect-club', group: 'Done now, mark remains (present perfect)', prompt: 'Grog has broken the club. Put the club in front.', options: ['The club has been broken by Grog.', 'The club was being broken by Grog.', 'Grog has been broken by the club.'], answer: 'The club has been broken by Grog.', explanation: 'Has been shows the break is done and matters now; broken is the done-word.' },
    { id: 'past-continuous-fire', group: 'Action still moving in the past (past continuous)', prompt: 'The hunters were making a fire. Put the fire in front.', options: ['A fire was being made by the hunters.', 'A fire has been made by the hunters.', 'The hunters were being made by a fire.'], answer: 'A fire was being made by the hunters.', explanation: 'Was being keeps the making in motion in the past; made is the done-word.' },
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

  protected submitMainQuiz(): void {
    if (!this.mainComplete() || this.mainChecked()) return;
    this.mainChecked.set(true);
    void this.saveMainScore();
  }

  protected async saveMainScore(): Promise<void> {
    await this.saveScore('grammar-unit-5:passive-voice-cave-quiz', this.mainScore(), this.mainSaveState);
  }

  protected submitBonusQuiz(): void {
    if (!this.bonusComplete() || this.bonusChecked()) return;
    this.bonusChecked.set(true);
    void this.saveBonusScore();
  }

  protected async saveBonusScore(): Promise<void> {
    await this.saveScore('grammar-unit-5:passive-voice-cave-bonus', this.bonusScore(), this.bonusSaveState);
  }

  protected resetMainQuiz(): void {
    this.mainAnswers.set({});
    this.mainChecked.set(false);
    this.mainSaveState.set('idle');
  }

  protected resetBonusQuiz(): void {
    this.bonusAnswers.set({});
    this.bonusChecked.set(false);
    this.bonusSaveState.set('idle');
  }

  private async saveScore(
    activityId: string,
    score: number,
    state: typeof this.mainSaveState,
  ): Promise<void> {
    state.set('saving');
    try {
      const choice: SaveChoice = await this.gate.requestSave({ unitNumber: 5, skill: 'GRAMMAR', score, maxScore: activityId.endsWith('-bonus') ? 5 : 10, activityId }, { allowSkip: true });
      state.set(choice === 'saved' ? 'saved' : choice === 'skipped' ? 'skipped' : 'cancelled');
    } catch {
      state.set('error');
    }
  }
}
