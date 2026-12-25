import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, finalize, of } from 'rxjs';

import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="min-h-screen bg-white text-[#475569]">
      <main>
        <section aria-labelledby="hero-title" class="mx-auto grid max-w-7xl items-center gap-10 bg-gradient-to-br from-white via-white to-[#F1F8F6] px-4 py-12 sm:gap-12 sm:px-6 sm:py-16 lg:grid-cols-[1.05fr_.95fr] lg:gap-16 lg:px-10 lg:py-20">
          <div class="max-w-2xl">
            <p class="mb-5 inline-flex items-center gap-2 rounded-full border border-[#CFE4DE] bg-[#F1F8F6] px-3 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#075B5B] sm:text-xs">
              <span class="h-2 w-2 rounded-full bg-[#F5A623]" aria-hidden="true"></span>
              One place for your class to grow
            </p>
            <h1 id="hero-title" class="font-display text-4xl font-extrabold leading-[1.08] tracking-[-0.045em] text-[#0B3B3B] sm:text-5xl lg:text-6xl">
              Your class, <span class="text-[#0A6B6B]">wherever</span> you are.
            </h1>
            <p class="mt-5 max-w-xl text-base leading-7 text-[#526273] sm:mt-6 sm:text-lg sm:leading-8">
              9issemi brings students and teachers together to practice, teach, and follow progress in one clear, welcoming space.
            </p>
            <div class="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:items-center sm:gap-4">
              <a routerLink="/2-bac" class="auth-btn min-h-12 w-full rounded-xl px-6 shadow-md shadow-[#0A6B6B]/15 sm:w-auto sm:max-w-[240px]">Explore 2 Bac</a>
              @if (!sessionLoading() && auth.currentUser()) {
                <a routerLink="/dashboard" class="inline-flex min-h-12 items-center gap-2 self-start rounded-sm px-2 font-semibold text-[#0A6B6B] underline decoration-[#0A6B6B]/40 underline-offset-4 hover:decoration-[#0A6B6B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Go to your dashboard <span aria-hidden="true">→</span></a>
              } @else if (!sessionLoading()) {
                <a routerLink="/sign-up" class="inline-flex min-h-12 items-center gap-2 self-start rounded-sm px-2 font-semibold text-[#0A6B6B] underline decoration-[#0A6B6B]/40 underline-offset-4 hover:decoration-[#0A6B6B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Create an account <span aria-hidden="true">→</span></a>
              }
            </div>
          </div>

          <figure class="mx-auto w-full max-w-xl overflow-hidden rounded-[2rem] border border-[#DCE8E4] bg-white shadow-[0_20px_60px_rgba(11,59,59,0.12)]">
            <div class="relative overflow-hidden bg-[#E8F2F0]">
              <img src="classroom-study.jpg" alt="Three students working together around a table in a bright library" class="aspect-[4/3] w-full object-cover object-[center_68%]" />
            </div>
            <figcaption class="border-t border-[#E6ECEA] px-5 py-5 text-center sm:px-7 sm:py-6">
              <p class="font-display text-2xl font-extrabold tracking-[-0.04em] text-[#0B3B3B] sm:text-3xl">Learn. Grow. Shine.</p>
              <p class="mt-2 text-sm leading-6 text-[#526273] sm:text-base">Your class has a place to thrive.</p>
            </figcaption>
          </figure>
        </section>

        <section aria-labelledby="benefits-title" class="border-y border-[#E6ECEA] bg-[#F8FAFC]">
          <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-10 lg:py-20">
            <div class="mb-10 max-w-xl">
              <p class="text-xs font-bold uppercase tracking-[0.2em] text-[#0A6B6B]">Made for the whole classroom</p>
              <h2 id="benefits-title" class="font-display mt-3 text-3xl font-extrabold tracking-[-0.035em] text-[#0B3B3B] sm:text-4xl">A better rhythm for learning</h2>
            </div>
            <div class="grid gap-4 md:grid-cols-3 md:gap-5">
              <article class="rounded-2xl border border-[#E2EAE7] bg-white p-6 shadow-sm transition-shadow hover:shadow-md motion-reduce:transition-none sm:p-7">
                <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8F4F1]"><svg class="h-7 w-7 text-[#0A6B6B]" viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M7 8.5A3.5 3.5 0 0 1 10.5 5H19v27h-8.5A3.5 3.5 0 0 0 7 35.5v-27ZM33 8.5A3.5 3.5 0 0 0 29.5 5H21v27h8.5a3.5 3.5 0 0 1 3.5 3.5v-27Z" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="m14 15 2.2 2.2L21 12" stroke="#F5A623" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
                <h3 class="font-display mt-6 text-xl font-extrabold tracking-[-0.025em] text-[#0B3B3B]">Practice at your pace</h3>
                <p class="mt-3 text-sm leading-6">Take exams when you’re ready, then see your results and keep moving forward.</p>
              </article>
              <article class="rounded-2xl border border-[#E2EAE7] bg-white p-6 shadow-sm transition-shadow hover:shadow-md motion-reduce:transition-none sm:p-7">
                <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8F4F1]"><svg class="h-7 w-7 text-[#0A6B6B]" viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M6 31V9m0 22h29M12 25l7-8 6 4 9-11" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M28 10h6v6" stroke="#F5A623" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
                <h3 class="font-display mt-6 text-xl font-extrabold tracking-[-0.025em] text-[#0B3B3B]">Teach with insight</h3>
                <p class="mt-3 text-sm leading-6">Create exams and get a clearer view of how your students are progressing.</p>
              </article>
              <article class="rounded-2xl border border-[#E2EAE7] bg-white p-6 shadow-sm transition-shadow hover:shadow-md motion-reduce:transition-none sm:p-7">
                <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8F4F1]"><svg class="h-7 w-7 text-[#0A6B6B]" viewBox="0 0 40 40" fill="none" aria-hidden="true"><circle cx="15" cy="13" r="5" stroke="currentColor" stroke-width="2.2"/><circle cx="27" cy="15" r="4" stroke="currentColor" stroke-width="2.2"/><path d="M5 33v-3a10 10 0 0 1 20 0v3H5Zm21-11a8 8 0 0 1 9 8v3h-7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="m29 4 1.3 2.7L33 8l-2.7 1.3L29 12l-1.3-2.7L25 8l2.7-1.3L29 4Z" fill="#F5A623"/></svg></span>
                <h3 class="font-display mt-6 text-xl font-extrabold tracking-[-0.025em] text-[#0B3B3B]">Learn together</h3>
                <p class="mt-3 text-sm leading-6">Keep your class connected in one place to learn, share progress, and grow.</p>
              </article>
            </div>
          </div>
        </section>
      </main>

      <footer class="border-t border-[#E5E7E5]">
        <div class="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-7 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-10">
          <a routerLink="/" class="inline-flex items-center gap-3 self-start rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]">
            <img src="tiny_logo.png" alt="" class="h-6 w-6 object-contain" />
            <span class="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#4B5B5B]">My class. Learn. Grow. Shine.</span>
          </a>
          <nav aria-label="Footer navigation" class="flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium">
            <a routerLink="/sign-in" class="rounded-sm hover:text-[#0A6B6B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]">Sign in</a>
            <a routerLink="/sign-up" class="rounded-sm hover:text-[#0A6B6B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]">Sign up</a>
            <a href="mailto:hello@9issemi.ma" class="rounded-sm hover:text-[#0A6B6B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]">Contact</a>
          </nav>
        </div>
      </footer>
    </div>
  `,
})
export class HomeComponent {
  protected readonly auth = inject(AuthService);
  protected readonly sessionLoading = signal(true);

  constructor() {
    this.auth
      .me()
      .pipe(
        catchError(() => of(null)),
        finalize(() => this.sessionLoading.set(false)),
      )
      .subscribe();
  }
}
