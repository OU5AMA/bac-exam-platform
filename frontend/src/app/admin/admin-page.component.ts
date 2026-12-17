import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AdminTeacherRequestsComponent } from './admin-teacher-requests.component';

@Component({
  selector: 'app-admin-page',
  standalone: true,
  imports: [RouterLink, AdminTeacherRequestsComponent],
  template: `
    <main class="min-h-screen bg-[#F7F5F0] px-4 py-6 text-[#344C4B] sm:px-6 sm:py-10">
      <div class="mx-auto max-w-4xl">
        <a routerLink="/dashboard" class="inline-flex min-h-11 items-center font-semibold text-[#0A6B6B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6B6B]">← Back to dashboard</a>
        <header class="mt-5 rounded-2xl bg-[#0B3B3B] p-5 text-white sm:p-8">
          <p class="text-xs font-bold uppercase tracking-[.18em] text-[#F5C56D]">Administrator</p>
          <h1 class="font-display mt-3 text-3xl font-extrabold sm:text-4xl">Teacher request management</h1>
          <p class="mt-3 max-w-2xl text-sm leading-6 text-white/90 sm:text-base">Review teacher account requests. Approving a request gives the teacher access to teacher tools.</p>
        </header>
        <app-admin-teacher-requests class="mt-5 block" />
      </div>
    </main>
  `,
})
export class AdminPageComponent {}
